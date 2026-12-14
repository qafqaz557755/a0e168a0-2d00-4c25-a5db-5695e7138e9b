import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": Deno.env.get("ALLOWED_ORIGIN") ?? "",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);

  const authorization = request.headers.get("Authorization");
  if (!authorization) return json({ error: "Authentication required." }, 401);

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return json({ error: "Server is missing required configuration." }, 500);

  const adminClient = createClient(url, serviceKey, { auth: { persistSession: false } });
  const token = authorization.replace(/^Bearer\s+/i, "");
  const { data: { user }, error: authError } = await adminClient.auth.getUser(token);
  if (authError || !user) return json({ error: "Invalid session." }, 401);

  const { data: role, error: roleError } = await adminClient
    .from("admin_roles").select("role").eq("user_id", user.id).maybeSingle();
  if (roleError || role?.role !== "admin") return json({ error: "Administrator permission required." }, 403);

  let body: { userId?: string; action?: string };
  try { body = await request.json(); } catch { return json({ error: "Invalid request body." }, 400); }
  if (!body.userId || !["suspend", "reactivate", "delete"].includes(body.action ?? "")) {
    return json({ error: "Provide a user ID and a supported action." }, 400);
  }
  if (body.userId === user.id) return json({ error: "You cannot change your own administrator account." }, 400);

  if (body.action === "delete") {
    const { data: targetRole, error: targetRoleError } = await adminClient
      .from("admin_roles").select("role").eq("user_id", body.userId).maybeSingle();
    if (targetRoleError) return json({ error: targetRoleError.message }, 400);
    if (targetRole?.role === "admin") {
      const { count, error: countError } = await adminClient.from("admin_roles")
        .select("*", { count: "exact", head: true }).eq("role", "admin");
      if (countError) return json({ error: countError.message }, 400);
      if ((count ?? 0) <= 1) return json({ error: "The last administrator account cannot be deleted." }, 400);
    }
    const { data: audit, error: auditError } = await adminClient.from("admin_activity").insert({
      actor_id: user.id, action: "delete", entity: "user", entity_id: body.userId,
      details: { label: "User account deleted" }
    }).select("id").single();
    if (auditError) return json({ error: `Deletion cancelled because activity logging failed: ${auditError.message}` }, 500);
    const { error } = await adminClient.auth.admin.deleteUser(body.userId);
    if (error) {
      const { error: cleanupError } = await adminClient.from("admin_activity").delete().eq("id", audit.id);
      return json({ error: cleanupError ? `${error.message}; failed to remove the pending audit record: ${cleanupError.message}` : error.message }, 400);
    }
    return json({ success: true });
  }

  const suspended = body.action === "suspend";
  const { data: oldProfile, error: profileReadError } = await adminClient.from("profiles")
    .select("is_suspended").eq("id", body.userId).single();
  if (profileReadError) return json({ error: profileReadError.message }, 400);
  const { error: profileError } = await adminClient.from("profiles")
    .update({ is_suspended: suspended }).eq("id", body.userId);
  if (profileError) return json({ error: profileError.message }, 400);

  const restore = async () => {
    const profileRestore = await adminClient.from("profiles")
      .update({ is_suspended: oldProfile.is_suspended }).eq("id", body.userId);
    const authRestore = await adminClient.auth.admin.updateUserById(body.userId, {
      ban_duration: oldProfile.is_suspended ? "876000h" : "none"
    });
    return [profileRestore.error?.message, authRestore.error?.message].filter(Boolean);
  };
  const { error: authUpdateError } = await adminClient.auth.admin.updateUserById(body.userId, {
    ban_duration: suspended ? "876000h" : "none"
  });
  if (authUpdateError) {
    const restoreErrors = await restore();
    return json({ error: [authUpdateError.message, ...restoreErrors.map(message => `rollback failed: ${message}`)].join("; ") }, 400);
  }

  const { error: logError } = await adminClient.from("admin_activity").insert({
    actor_id: user.id, action: suspended ? "suspend" : "reactivate", entity: "user", entity_id: body.userId,
    details: { label: suspended ? "User account suspended" : "User account reactivated" }
  });
  if (logError) {
    const restoreErrors = await restore();
    return json({ error: [`Activity logging failed: ${logError.message}`, ...restoreErrors.map(message => `rollback failed: ${message}`)].join("; ") }, 500);
  }
  return json({ success: true });
});

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" }
  });
}
