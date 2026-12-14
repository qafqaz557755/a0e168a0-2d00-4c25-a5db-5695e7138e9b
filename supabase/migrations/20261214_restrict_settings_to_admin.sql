begin;

create or replace function public.has_permission(area text)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists(
    select 1 from public.admin_roles
    where user_id=auth.uid() and (
      role='admin'
      or (role='editor' and area in ('games','catalog','media','downloads','banners','news','homepage'))
      or (role='moderator' and area in ('reviews','reports'))
    )
  )
$$;

commit;
