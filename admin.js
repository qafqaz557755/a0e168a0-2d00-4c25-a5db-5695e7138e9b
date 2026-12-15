import { getSupabaseClient, hasSupabaseConfig } from "./supabase-client.js";
import { formatDate, getLocale, languagePickerMarkup, localeLabelMarkup, localizedContent, t } from "./i18n.js";
import { getAdsStatus, getAdPlacementDefinitions, isValidAdSlotId, isValidCmpScriptUrl, isValidPublisherId, onAdsStatusChange, validateAdsTxtEntry } from "./ads.js";
import { optimizeImageFile } from "./image-processing.js";
import "./admin.css";

const app = document.querySelector("#app");
let db;
let currentRole = "";
let toastTimer;
let initialized = false;
let adsStatusUnsubscribe;
const pageSize = 10;
const languageSelectMarkup = () => languagePickerMarkup();

const resources = {
  games: {
    title: "Oyunlar", table: "games", search: "title", order: "created_at",
    columns: [["title","Oyun"],["status","Durum"],["developer","Geliştirici"],["release_date","Çıkış tarihi"],["view_count","Görüntülenme"]],
    fields: [
      ["title","Oyun adı","text",true],["slug","URL kısa adı","slug",true],
      ["description","Oyun açıklaması","textarea",true],["short_description","Kısa açıklama","textarea"],
      ["translations","Çeviriler","translations",{fields:[{name:"title",label:"Oyun adı"},{name:"short_description",label:"Kısa açıklama",type:"textarea"},{name:"description",label:"Oyun açıklaması",type:"textarea"}]}],
      ["cover_url","Oyun kapağı","image",true],["background_url","Banner görseli","image"],
      ["release_date","Çıkış tarihi","date"],["developer","Geliştirici","text"],["publisher","Yayıncı","text"],
      ["game_version","Sürüm","text"],["file_size","Dosya boyutu","text"],["languages","Diller (virgülle ayırın)","list"],
      ["age_rating","Yaş derecelendirmesi","text"],["price","Fiyat değeri (0 = ücretsiz)","number",null,null,true],
      ["system_requirements","Sistem gereksinimleri (JSON)","json"],["official_url","Resmî web sitesi","url"],
      ["rating","Oyun puanı (0-5)","number"],["features","Oyun özellikleri (her satıra bir tane)","list"],
      ["is_upcoming","Yakında çıkacak","boolean"],["download_count","İndirme sayısı","number"],
      ["category_ids","Kategoriler","relation","categories","category_id"],["platform_ids","Platformlar","relation","platforms","platform_id"],
      ["meta_title","SEO başlığı","text"],["meta_description","SEO açıklaması","textarea"],
      ["status","Yayın durumu","select",["draft","published","unpublished"]],
      ["is_featured","Öne çıkan","boolean"],["is_trending","Trend","boolean"],["is_popular","Popüler","boolean"],["is_new_release","Yeni çıkan","boolean"]
    ],
    addActions: true
  },
  categories: { title:"Kategoriler",table:"categories",search:"name",order:"display_order",columns:[["name","Kategori"],["slug","Kısa ad"],["display_order","Sıra"],["is_active","Durum"]],fields:[["name","Kategori adı","text",true],["slug","Kısa ad","slug",true],["description","Açıklama","textarea"],["translations","Çeviriler","translations",{fields:[{name:"name",label:"Kategori adı"},{name:"description",label:"Açıklama",type:"textarea"}]}],["icon_url","Simge URL'si","image"],["image_url","Kategori görseli","image"],["display_order","Görüntüleme sırası","number"],["is_active","Etkin","boolean"]] },
  platforms: { title:"Platformlar",table:"platforms",search:"name",order:"display_order",columns:[["name","Platform"],["display_order","Sıra"],["is_active","Durum"]],fields:[["name","Platform adı","text",true],["logo_url","Platform logosu","image"],["description","Açıklama","textarea"],["translations","Çeviriler","translations",{fields:[{name:"name",label:"Platform adı"},{name:"description",label:"Açıklama",type:"textarea"}]}],["banner_url","Platform bannerı","image"],["display_order","Görüntüleme sırası","number"],["is_active","Etkin","boolean"]] },
  game_images: { title:"Görseller ve ekran görüntüleri",table:"game_images",search:"alt_text",order:"display_order",columns:[["alt_text","Görsel"],["game_id","Oyun"],["is_cover","Kapak"],["display_order","Sıra"]],fields:[["game_id","Oyun","reference","games","title",true],["image_url","Görsel URL'si veya dosya yükle","image",true],["alt_text","Alternatif metin","text"],["translations","Çeviriler","translations",{fields:[{name:"alt_text",label:"Alternatif metin"}]}],["is_cover","Kapak görseli yap","boolean"],["display_order","Görüntüleme sırası","number"]] },
  game_videos: { title:"Oyun videoları",table:"game_videos",search:"title",order:"display_order",columns:[["title","Video"],["game_id","Oyun"],["youtube_url","YouTube URL'si"],["display_order","Sıra"]],fields:[["game_id","Oyun","reference","games","title",true],["title","Video başlığı","text"],["translations","Çeviriler","translations",{fields:[{name:"title",label:"Video başlığı"}]}],["youtube_url","YouTube URL'si","youtube",true],["display_order","Görüntüleme sırası","number"]] },
  download_links: { title:"İndirme bağlantıları",table:"download_links",search:"title",order:"display_order",columns:[["title","Bağlantı"],["game_id","Oyun"],["source_name","Kaynak"],["status","Durum"]],fields:[["game_id","Oyun","reference","games","title",true],["title","Bağlantı etiketi","text",true],["translations","Çeviriler","translations",{fields:[{name:"title",label:"Bağlantı etiketi"},{name:"source_name",label:"Kaynak web sitesi"}]}],["platform_id","Platform","reference","platforms","name"],["source_name","Kaynak web sitesi","text"],["destination_url","Hedef URL","url",true],["file_size","Dosya boyutu","text"],["version","Sürüm","text"],["language","Dil","text"],["status","Durum","select",["active","inactive"]],["source_authorized","Rəsmi və ya icazəli olduğunu təsdiqlədim","boolean"],["display_order","Görüntüleme sırası","number"]], note:"Yalnızca oyunla eşleşen, resmî veya dağıtım izni bulunan kaynakları doğrulayın. Onaylanmamış bağlantılar ziyaretçilere gösterilmez." },
  reviews: { title:"İncelemeler ve moderasyon",table:"reviews",search:"review_text",order:"created_at",columns:[["user_id","Kullanıcı"],["game_id","Oyun"],["rating","Puan"],["status","Durum"],["created_at","Gönderilme tarihi"]],fields:[["game_id","Oyun","reference","games","title",true],["rating","Puan (1–5)","number",true],["review_text","İnceleme","textarea",true],["admin_reply","Yönetici yanıtı","textarea"],["translations","Çeviriler","translations",{fields:[{name:"review_text",label:"İnceleme",type:"textarea"},{name:"admin_reply",label:"Yönetici yanıtı",type:"textarea"}]}],["status","Moderasyon durumu","select",["pending","published","hidden"]]],note:"Meşru eleştirileri koruyun. İçeriği yalnızca yayımlanmış inceleme kurallarını ihlal ediyorsa gizleyin veya kaldırın." },
  review_reports: { title:"Şikâyet edilen incelemeler",table:"review_reports",search:"reason",order:"created_at",columns:[["review_id","İnceleme"],["reason","Neden"],["status","Şikâyet durumu"],["created_at","Gönderilme tarihi"]],fields:[["review_id","İnceleme","reference","reviews","id",true],["reason","Şikâyet nedeni","textarea",true],["status","Durum","select",["pending","resolved","dismissed"]]] },
  banners: { title:"Bannerlar",table:"banners",search:"title",order:"display_order",columns:[["title","Banner"],["is_active","Etkin"],["display_order","Sıra"],["starts_at","Başlangıç"],["ends_at","Bitiş"]],fields:[["title","Başlık","text",true],["description","Açıklama","textarea"],["button_text","Buton metni","text"],["translations","Çeviriler","translations",{fields:[{name:"title",label:"Başlık"},{name:"description",label:"Açıklama",type:"textarea"},{name:"button_text",label:"Buton metni"}]}],["image_url","Masaüstü görseli","image"],["mobile_image_url","Mobil görsel","image"],["destination_url","Hedef URL","url"],["display_order","Görüntüleme sırası","number"],["is_active","Etkin","boolean"],["starts_at","Yayın başlangıcı","datetime"],["ends_at","Yayın bitişi","datetime"]] },
  profiles: { title:"Kullanıcılar",table:"profiles",search:"email",order:"created_at",columns:[["email","E-posta"],["display_name","Ad"],["is_public","Herkese açık"],["is_suspended","Askıya alındı"],["created_at","Kayıt tarihi"]],fields:[["email","E-posta","readonly"],["display_name","Görünen ad","text"],["profile_slug","Profil adresi","slug"],["bio","Hakkında","textarea"],["avatar_url","Avatar URL'si","image"],["banner_url","Banner URL'si","image"],["website_url","Web sitesi","url"],["country","Ülke","text"],["favorite_genres","Favori türler (her satıra bir tane)","list"],["favorite_platforms","Favori platformlar (her satıra bir tane)","list"],["is_public","Profili herkese aç","boolean"],["is_suspended","Hesabı askıya al","boolean"]],note:"Hesap silme işlemi kalıcıdır ve güvenli admin-user-action işlevinin dağıtılmış olmasını gerektirir." },
  news: { title:"Oyun haberleri",table:"news",search:"title",order:"created_at",columns:[["title","Haber"],["status","Durum"],["is_featured","Öne çıkan"],["published_at","Yayın tarihi"]],fields:[["title","Başlık","text",true],["slug","URL kısa adı","slug",true],["summary","Özet","textarea"],["content","Haber içeriği","textarea"],["translations","Çeviriler","translations",{fields:[{name:"title",label:"Başlık"},{name:"summary",label:"Özet",type:"textarea"},{name:"content",label:"Haber içeriği",type:"textarea"}]}],["cover_url","Kapak görseli","image"],["status","Yayın durumu","select",["draft","published","unpublished"]],["is_featured","Öne çıkan","boolean"],["published_at","Yayın tarihi","datetime"]] },
  homepage_sections: { title:"Ana sayfa bölümleri",table:"homepage_sections",search:"title",order:"display_order",columns:[["title","Bölüm"],["section_key","Anahtar"],["is_active","Etkin"],["display_order","Sıra"]],fields:[["title","Bölüm başlığı","text",true],["section_key","Bölüm anahtarı","slug",true],["translations","Çeviriler","translations",{fields:[{name:"title",label:"Bölüm başlığı"}]}],["game_ids","Öne çıkarılan oyun kimlikleri (her satıra bir tane)","list"],["is_active","Etkin","boolean"],["display_order","Görüntüleme sırası","number"]] },
  website_settings: { title:"Web sitesi ayarları",table:"website_settings",pk:"setting_key",search:"setting_key",order:"setting_key",columns:[["setting_key","Ayar"],["setting_value","Değer"],["updated_at","Güncellenme"]],fields:[["setting_key","Ayar anahtarı","text",true],["setting_value","Ayar değeri (JSON)","json",true]] },
  admin_roles: { title:"Yönetici rolleri",table:"admin_roles",search:"role",order:"created_at",columns:[["user_id","Kullanıcı kimliği"],["role","Rol"],["created_at","Atanma tarihi"]],fields:[["user_id","Kullanıcı hesabı","reference","profiles","email",true],["role","Rol","select",["admin","editor","moderator"]]] },
  admin_activity: { title:"Yönetici etkinlikleri",table:"admin_activity",search:"entity",order:"created_at",columns:[["action","İşlem"],["entity","Bölüm"],["entity_id","Kayıt"],["actor_id","Yönetici"],["created_at","Tarih"]],readOnly:true }
};

const labels = {
  active:"Etkin", inactive:"Devre dışı", draft:"Taslak", published:"Yayında", unpublished:"Yayında değil",
  pending:"Beklemede", hidden:"Gizli", resolved:"Çözüldü", dismissed:"Reddedildi",
  admin:"Yönetici", editor:"Editör", moderator:"Moderatör",
  suspend:"Askıya al", reactivate:"Yeniden etkinleştir", delete:"Sil", update:"Güncelle",
  insert:"Eklendi", create:"Oluşturuldu", publish:"Yayınlandı", unpublish:"Yayından kaldırıldı",
  login:"Giriş yaptı", review:"İnceleme", game:"Oyun", profile:"Kullanıcı", category:"Kategori", platform:"Platform",
  games:"Oyunlar", profiles:"Kullanıcılar", categories:"Kategoriler", platforms:"Platformlar",
  game_images:"Oyun görselleri", game_videos:"Oyun videoları", download_links:"İndirme bağlantıları",
  reviews:"İncelemeler", review_reports:"İnceleme şikâyetleri", banners:"Bannerlar", news:"Haberler",
  homepage_sections:"Ana sayfa bölümleri", website_settings:"Web sitesi ayarları",
  admin_roles:"Yönetici rolleri", admin_activity:"Yönetici etkinlikleri"
};
const labelFor = value => labels[value] || value;

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[char]));
}

function renderPasswordReset() {
  app.innerHTML=`<section class="admin-login-wrap">${languageSelectMarkup()}<form class="admin-login-card" id="adminPasswordReset">
    <a class="admin-brand" href="#/">GAME<span>EXORA</span><small>YÖNETİM MERKEZİ</small></a>
    <p class="admin-kicker">HESAP GÜVENLİĞİ</p><h1>Yeni bir<br />şifre belirleyin.</h1>
    <label>Yeni şifre<input name="password" type="password" minlength="12" autocomplete="new-password" required></label>
    <label>Şifreyi doğrulayın<input name="confirm" type="password" minlength="12" autocomplete="new-password" required></label>
    <button class="admin-primary" type="submit">Şifreyi güncelle</button>
  </form></section>`;
  document.querySelector("#adminPasswordReset").addEventListener("submit",async event=>{
    event.preventDefault();
    const form=event.currentTarget;
    if(form.password.value!==form.confirm.value){showNotice("Şifreler eşleşmiyor.",true);return;}
    const {error}=await db.auth.updateUser({password:form.password.value});
    if(error){showNotice(error.message,true);return;}
    await db.auth.signOut();
    renderLogin("Şifreniz güncellendi. Yeni şifrenizle giriş yapın.");
  });
}

function showNotice(message, error = false) {
  let node = document.querySelector(".admin-toast");
  if (!node) {
    node = document.createElement("div");
    node.className = "admin-toast";
    node.setAttribute("role","status");
    document.body.append(node);
  }
  node.textContent = message;
  node.classList.toggle("error",error);
  node.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>node.classList.remove("visible"),3200);
}

function setBusy(button,busy,label="Kaydediliyor…") {
  if (!button) return;
  if (busy) {
    button.dataset.originalText = button.textContent;
    button.disabled = true;
    button.textContent = label;
  } else {
    button.disabled = false;
    button.textContent = button.dataset.originalText || "Kaydet";
  }
}

function renderSetup() {
  app.innerHTML = `<section class="admin-login-wrap">${languageSelectMarkup()}<div class="admin-login-card">
    <a class="admin-brand" href="#/">GAME<span>EXORA</span><small>YÖNETİM MERKEZİ</small></a>
    <p class="admin-kicker">KURULUM GEREKLİ</p><h1>Çalışma alanınızı<br />bağlayın.</h1>
    <p class="admin-muted">Supabase proje URL'sini ve herkese açık anon anahtarını <code>.env.local</code> dosyasına ekleyin, ardından <code>supabase/schema.sql</code> dosyasındaki SQL'i çalıştırın. Yönetici şifresini veya service key'i ön yüz koduna eklemeyin.</p>
    <div class="admin-setup-steps"><span>01</span> Supabase projesi oluşturun <span>02</span> Şemayı uygulayın <span>03</span> İlk yönetici rolünü verin</div>
  </div></section>`;
}

function renderLogin(message="") {
  app.innerHTML = `<section class="admin-login-wrap">${languageSelectMarkup()}<form class="admin-login-card" id="adminLogin">
    <a class="admin-brand" href="#/">GAME<span>EXORA</span><small>YÖNETİM MERKEZİ</small></a>
    <p class="admin-kicker">GÜVENLİ YÖNETİCİ GİRİŞİ</p><h1>Tekrar hoş geldiniz.</h1>
    ${message?`<p class="admin-error">${esc(message)}</p>`:""}
    <label>E-posta adresi<input name="email" type="email" autocomplete="username" required /></label>
    <label>Şifre<input name="password" type="password" autocomplete="current-password" required /></label>
    <button class="admin-primary" type="submit">Giriş yap <span>↗</span></button>
    <button class="admin-auth-link" id="adminForgotPassword" type="button">Şifrenizi mi unuttunuz?</button>
    <p class="admin-muted">Yönetici hesapları Supabase Auth üzerinden güvenli şekilde oluşturulur. Herkese açık yönetici kaydı kapalıdır.</p>
  </form></section>`;
  document.querySelector("#adminForgotPassword").addEventListener("click",async()=>{
    const form=document.querySelector("#adminLogin");
    const email=form.email.value.trim();
    if(!email){form.email.focus();renderLogin("Önce yönetici e-posta adresinizi girin.");return;}
    const {error}=await db.auth.resetPasswordForEmail(email,{redirectTo:`${location.origin}${location.pathname}#/admin`});
    if(error){renderLogin(error.message);return;}
    renderLogin("Bu yönetici hesabı mevcutsa şifre sıfırlama e-postası gönderildi.");
  });
  document.querySelector("#adminLogin").addEventListener("submit",async event=>{
    event.preventDefault();
    const form=event.currentTarget;
    const button=form.querySelector("button");
    setBusy(button,true,"Giriş yapılıyor…");
    const {error}=await db.auth.signInWithPassword({email:form.email.value,password:form.password.value});
    if(error){setBusy(button,false);renderLogin(error.message);return;}
    await startAdmin();
  });
}

function shell(email) {
  app.innerHTML = `<div class="admin-shell">
    <aside class="admin-sidebar" id="adminSidebar">
      <a class="admin-brand" href="#/admin">GAME<span>EXORA</span><small>YÖNETİM MERKEZİ</small></a>
      <nav class="admin-navigation" aria-label="Administration">
        <p>ÇALIŞMA ALANI</p>
        <a href="#/" data-page="public-home"><i>⌂</i>Site ana sayfası</a>
        <a href="#/admin/dashboard" data-page="dashboard"><i>▦</i>Kontrol paneli</a>
        <a href="#/admin/my-profile" data-page="my-profile"><i>◎</i>Profilim</a>
        <a href="#/admin/games" data-page="games"><i>◈</i>Oyunlar</a>
        <a href="#/admin/games/new" data-page="new-game"><i>＋</i>Yeni oyun ekle</a>
        <a href="#/admin/categories" data-page="categories"><i>▤</i>Kategoriler</a>
        <a href="#/admin/platforms" data-page="platforms"><i>▱</i>Platformlar</a>
        <a href="#/admin/media" data-page="media"><i>▧</i>Görseller ve videolar</a>
        <a href="#/admin/reviews" data-page="reviews"><i>✳</i>İncelemeler ve yorumlar</a>
        <a href="#/admin/banners" data-page="banners"><i>▰</i>Bannerlar</a>
        <a href="#/admin/profiles" data-page="profiles"><i>◎</i>Kullanıcılar</a>
        <a href="#/admin/news" data-page="news"><i>▣</i>Oyun haberleri</a>
        <a href="#/admin/homepage_sections" data-page="homepage_sections"><i>⌘</i>Ana sayfa içeriği</a>
        <a href="#/admin/ads" data-page="ads"><i>▧</i>Reklam yönetimi</a>
        <a href="#/admin/website_settings" data-page="website_settings"><i>⚙</i>Web sitesi ayarları</a>
        <a href="#/admin/admin_roles" data-page="admin_roles"><i>♙</i>Yönetici rolleri</a>
        <a href="#/admin/admin_activity" data-page="admin_activity"><i>≋</i>Yönetici etkinlikleri</a>
      </nav>
      <button class="admin-logout" id="adminLogout"><i>⇥</i> Çıkış yap</button>
    </aside>
    <div class="admin-main">
      <header class="admin-topbar"><button class="admin-mobile-menu" id="adminMenuButton" aria-label="Menüyü aç">☰</button><div class="admin-breadcrumb">GAMEEXORA <span>/</span> <b id="adminPageTitle">Kontrol paneli</b></div><div class="admin-topbar-actions">${languageSelectMarkup()}<div class="admin-user"><span class="admin-status-dot"></span><span>${esc(email)}</span><button id="adminTopLogout" aria-label="Çıkış yap">↗</button></div></div></header>
      <section id="adminView" class="admin-view" aria-live="polite"></section>
    </div>
  </div>`;
  document.querySelectorAll(".admin-navigation a").forEach(link=>link.addEventListener("click",()=>document.querySelector("#adminSidebar").classList.remove("open")));
  document.querySelectorAll(".admin-navigation a").forEach(link=>{if(!canAccess(link.dataset.page))link.hidden=true;});
  document.querySelectorAll(".admin-navigation a").forEach(link=>link.classList.toggle("active",link.getAttribute("href")===location.hash));
  const logOut=async()=>{await db.auth.signOut();currentRole="";renderLogin();};
  document.querySelector("#adminLogout").addEventListener("click",logOut);
  document.querySelector("#adminTopLogout").addEventListener("click",logOut);
  document.querySelector("#adminMenuButton").addEventListener("click",()=>document.querySelector("#adminSidebar").classList.toggle("open"));
}

function canAccess(page) {
  if(page==="public-home")return true;
  if(page==="my-profile")return true;
  if(currentRole==="admin")return true;
  if(currentRole==="editor")return ["dashboard","games","new-game","categories","platforms","download_links","media","banners","news","homepage_sections"].includes(page);
  if(currentRole==="moderator")return ["dashboard","reviews"].includes(page);
  return false;
}

async function startAdmin() {
  const {data:{user},error:userError}=await db.auth.getUser();
  if(userError||!user){renderLogin();return;}
  const {data:role,error}=await db.from("admin_roles").select("role").eq("user_id",user.id).maybeSingle();
  if(error){renderLogin(`Yönetici erişimi doğrulanamadı: ${error.message}`);return;}
  if(!role){await db.auth.signOut();renderLogin("Bu hesapta yönetici erişimi bulunmuyor.");return;}
  currentRole=role.role;
  shell(user.email||"Yönetici");
  if(currentRole==="admin")await db.rpc("record_admin_login");
  await routeAdmin();
}

function routeAdmin() {
  const url=location.hash.replace(/^#\/admin\/?/,"");
  const [page,argument]=url.split("/");
  if(!document.querySelector(".admin-shell")) return;
  if(page!=="ads"){adsStatusUnsubscribe?.();adsStatusUnsubscribe=undefined;}
  const resolvedPage=page==="games"&&argument==="new"?"new-game":page==="reviews"&&argument==="reports"?"reviews":page||"dashboard";
  document.querySelectorAll(".admin-navigation a").forEach(link=>link.classList.toggle("active",link.dataset.page===resolvedPage));
  if(!canAccess(resolvedPage)){document.querySelector("#adminView").innerHTML=`${pageHeader("Erişim kısıtlandı","Yönetici rolünüz bu bölümü yönetme iznine sahip değil.")}`;return;}
  if(!page||page==="dashboard") return renderDashboard();
  if(page==="games"&&argument==="new") return editRecord("games",null);
  if(page==="games"&&argument) return editRecord("games",argument);
  if(page==="media") return renderMedia();
  if(page==="ads") return renderAdsManagement();
  if(page==="my-profile") return renderAdminProfile();
  if(page==="reviews"&&argument==="reports") return renderResource("review_reports");
  if(resources[page]) return renderResource(page);
  return renderDashboard();
}

const adPageTypes = [
  ["home","Ana səhifə"],
  ["catalog","Oyun kataloqu"],
  ["detail","Oyun detalları"],
  ["news","Xəbərlər"],
  ["footer","Footer"]
];

function defaultAdvertisingSettings() {
  const placements = Object.fromEntries(Object.keys(getAdPlacementDefinitions()).map(id=>[id,{enabled:false,slotId:""}]));
  return {
    enabled:false,
    publisherId:"",
    approvalConfirmed:false,
    cmpCertified:false,
    autoAdsDisabledConfirmed:false,
    cmpScriptUrl:"",
    cmpPreferencesUrl:"",
    desktopEnabled:true,
    mobileEnabled:true,
    catalogInterval:8,
    pageTypes:Object.fromEntries(adPageTypes.map(([id])=>[id,false])),
    placements,
    adsTxtEntry:""
  };
}

function normalizeAdvertisingSettings(value) {
  const defaults=defaultAdvertisingSettings();
  if(!value||typeof value!=="object"||Array.isArray(value))return defaults;
  return {
    ...defaults,
    ...value,
    pageTypes:{...defaults.pageTypes,...(value.pageTypes||{})},
    placements:Object.fromEntries(Object.entries(defaults.placements).map(([id,placement])=>[
      id,{...placement,...(value.placements?.[id]||{})}
    ]))
  };
}

function advertisingStatus(config) {
  const status=getAdsStatus();
  const placements=Object.values(config.placements||{});
  const hasUnit=placements.some(item=>item.enabled&&isValidAdSlotId(item.slotId));
  if(status.filled||status.ads==="active")return {label:"Ads Active",tone:"good",detail:"A real ad fill was observed in this browser session."};
  if(!isValidPublisherId(config.publisherId)||!hasUnit||!isValidCmpScriptUrl(config.cmpScriptUrl)||!config.cmpCertified||!config.autoAdsDisabledConfirmed)return {label:"Configuration Missing",tone:"warn",detail:"Publisher, enabled ad unit, certified TCF CMP setup, and controlled Auto ads settings are required."};
  if(!config.approvalConfirmed)return {label:"Ads Not Approved",tone:"warn",detail:"Approval has not been confirmed by the site administrator."};
  if(status.ads==="connected")return {label:"AdSense Connected",tone:"good",detail:"The official AdSense script loaded. This does not confirm ad approval or a filled ad."};
  if(status.ads==="error"||status.cmp==="error")return {label:"Configuration Missing",tone:"bad",detail:"The CMP or AdSense script failed to load; check the browser console and configuration."};
  return {label:"Configuration Ready",tone:"warn",detail:"No live ad fill has been observed yet. This is not a revenue or approval signal."};
}

async function renderAdsManagement() {
  const view=document.querySelector("#adminView");
  view.innerHTML=`${pageHeader("Reklam yönetimi","Google AdSense ayarları, yerleşimler, CMP durumu ve ads.txt.")}<div class="admin-loading"><span></span>Reklam ayarları yükleniyor…</div>`;
  const {data,error}=await db.from("website_settings").select("setting_value").eq("setting_key","advertising").maybeSingle();
  if(error) {
    view.innerHTML=`${pageHeader("Reklam yönetimi","Google AdSense ayarları yüklenemedi.")}<div class="admin-error-card">${esc(error.message)}</div>`;
    return;
  }
  const config=normalizeAdvertisingSettings(data?.setting_value);
  const definitions=getAdPlacementDefinitions();
  const currentStatus=advertisingStatus(config);
  const placementRows=Object.entries(definitions).map(([id,placement])=>{
    const saved=config.placements[id]||{};
    return `<article class="ads-placement-card">
      <div class="ads-placement-top"><strong>${esc(placement.label)}</strong><label class="admin-checkbox"><input type="checkbox" name="placementEnabled:${id}" ${saved.enabled?"checked":""}><span></span>Etkin</label></div>
      <p>${esc(placement.page==="detail"?"Only emitted on detail pages without download links.":placement.page==="footer"?"Shown above the footer when the footer placement is enabled.":"Responsive manual ad unit; it is kept separate from game cards and navigation.")}</p>
      <label class="admin-field">Ad unit ID<input name="slotId:${id}" inputmode="numeric" pattern="[0-9]+" value="${esc(saved.slotId||"")}" placeholder="Google AdSense-dən götürülmüş slot ID"></label>
      <div class="ads-preview" aria-label="Placement preview"><span>Ad placement preview</span><small>${esc(placement.label)} · live ad is not loaded in this preview</small></div>
    </article>`;
  }).join("");
  view.innerHTML=`${pageHeader("Reklam yönetimi","Gerçek Google AdSense yapılandırması. Boş veya doğrulanmamış kimliklerle reklam isteği gönderilmez.")}
    <div class="ads-status-card"><span class="ads-status-dot ${esc(currentStatus.tone)}"></span><div><strong id="adsStatusLabel">${esc(currentStatus.label)}</strong><p id="adsStatusDetail">${esc(currentStatus.detail)}</p></div></div>
    <form class="ads-settings-form" id="adminAdsForm">
      <section class="editor-card ads-config-section"><div class="panel-heading"><div><h2>Hesap ve rıza yönetimi</h2><p>Publisher ID ve CMP məlumatları rəsmi hesabınızdan daxil edin.</p></div></div>
        <div class="ads-config-grid">
          <label class="admin-field">AdSense publisher ID<input name="publisherId" value="${esc(config.publisherId)}" placeholder="ca-pub-..."><small>Google AdSense hesabınızda göstərilən real publisher ID. Saxta ID daxil etməyin.</small></label>
          <label class="admin-field">Google-certified CMP script URL<input name="cmpScriptUrl" type="url" value="${esc(config.cmpScriptUrl)}" placeholder="https://..."><small>CMP panelindən götürülmüş HTTPS skript URL-si. TCF API v2 dəstəyi tələb olunur.</small></label>
                <label class="admin-field">CMP tercihlerini idarəetmə keçidi<input name="cmpPreferencesUrl" type="url" value="${esc(config.cmpPreferencesUrl)}" placeholder="https://..."><small>Google Funding Choices istifadə olunursa bu sahə boş qala bilər. Digər CMP-lər üçün seçimləri dəyişmək üçün keçid əlavə edin.</small></label>
          <label class="admin-field">ads.txt sətri<input name="adsTxtEntry" value="${esc(config.adsTxtEntry)}" placeholder="google.com, pub-..., DIRECT, f08c47fec0942fa0"><small>AdSense hesabında verilən sətri olduğu kimi daxil edin; burada yalnız Google sətri qəbul edilir.</small></label>
          <label class="admin-field">Catalog ad interval<input name="catalogInterval" type="number" min="4" max="24" required value="${esc(config.catalogInterval)}"><small>Kataloqda neçə oyun kartından sonra placement yerləşdirilsin (4–24).</small></label>
        </div>
        <div class="ads-check-grid">
          <label class="admin-checkbox"><input type="checkbox" name="enabled" ${config.enabled?"checked":""}><span></span>Reklam sistemini aktiv et</label>
          <label class="admin-checkbox"><input type="checkbox" name="approvalConfirmed" ${config.approvalConfirmed?"checked":""}><span></span>Saytın AdSense-də təsdiqləndiyini hesabdan yoxladım</label>
          <label class="admin-checkbox"><input type="checkbox" name="cmpCertified" ${config.cmpCertified?"checked":""}><span></span>CMP Google-certified və IAB TCF inteqrasiyalıdır</label>
          <label class="admin-checkbox"><input type="checkbox" name="autoAdsDisabledConfirmed" ${config.autoAdsDisabledConfirmed?"checked":""}><span></span>AdSense hesabında Auto ads söndürülüb</label>
          <label class="admin-checkbox"><input type="checkbox" name="desktopEnabled" ${config.desktopEnabled?"checked":""}><span></span>Masaüstü cihazlarda göstər</label>
          <label class="admin-checkbox"><input type="checkbox" name="mobileEnabled" ${config.mobileEnabled?"checked":""}><span></span>Mobil cihazlarda göstər</label>
        </div>
        <p class="ads-compliance-note">Təsdiq qutusu yalnız sizin hesabdan yoxladığınızı qeyd edir; Google təsdiqini texniki olaraq yoxlamır. EEA, UK və İsveçrədə fərdiləşdirilmiş reklam üçün Google-certified və TCF inteqrasiyalı CMP tələb olunur. AdSense özü razılıq siqnallarını idarə edir; sayt CMP siqnalı gələnədək AdSense skriptini yükləmir.</p>
      </section>
      <section class="editor-card ads-config-section"><div class="panel-heading"><div><h2>Səhifə və cihaz idarəetməsi</h2><p>Yalnız uyğun, idarəçi tərəfindən nəzərdən keçirilmiş səhifə növlərini seçin.</p></div></div>
        <div class="ads-check-grid">${adPageTypes.map(([id,label])=>`<label class="admin-checkbox"><input type="checkbox" name="pageType:${id}" ${config.pageTypes[id]?"checked":""}><span></span>${esc(label)} səhifələri</label>`).join("")}</div>
        <p class="ads-compliance-note">Oyun detalları səhifələrində yükləmə keçidi olan oyunlara reklam göstərilmir. Reklamlar yükləmə düymələrindən və naviqasiyadan ayrı saxlanılır. Hash əsaslı SPA-da Auto ads səhifə istisnalarını etibarlı tətbiq etmək mümkün olmadığından bu inteqrasiya yalnız idarə olunan manual placement-lərdən istifadə edir; AdSense hesabında Auto ads söndürülməlidir.</p>
      </section>
      <section class="editor-card ads-config-section"><div class="panel-heading"><div><h2>Reklam yerləşdirmələri</h2><p>Yerləşdirmələr standartda sönülüdür; hər biri üçün Google-dan aldığınız unit ID daxil edin.</p></div></div><div class="ads-placement-grid">${placementRows}</div></section>
      <div class="editor-actions"><button class="admin-outline" type="button" id="downloadAdsTxt">ads.txt faylını yüklə</button><button class="admin-primary" type="submit">Reklam ayarlarını yadda saxla</button></div>
    </form>
    <section class="editor-card ads-config-section ads-reporting-note"><div class="panel-heading"><div><h2>Statistika və AdSense checklist</h2><p>Gəlir göstəriciləri uydurulmur.</p></div></div>
      <p>AdSense reporting API bağlantısı qurulmadığı üçün gəlir, impression, klik, RPM və CTR göstəriciləri burada göstərilmir. “Ads Active” statusu yalnız bu brauzer sessiyasında Google tərəfindən doldurulmuş unit müşahidə edildikdə görünür.</p>
      <ul><li>Sayt sahibliyini Google-da təsdiqləyin.</li><li>Publisher ID və unit ID-ləri AdSense hesabından götürün.</li><li>Hesabın və saytın AdSense təsdiqini hesabınızda yoxlayın.</li><li>ads.txt faylını saytın root qovluğunda yayımlayıb URL-ni yoxlayın.</li><li>Məxfilik siyasəti, Əlaqə və Haqqımızda səhifələrini tamamlayın.</li><li>Orijinal məzmun və Google siyasətlərinə uyğunluğu yoxlayın.</li></ul>
    </section>`;

  const form=view.querySelector("#adminAdsForm");
  const refreshStatus=()=> {
    const status=advertisingStatus(normalizeAdvertisingSettings(readAdsForm(form)));
    const label=view.querySelector("#adsStatusLabel");
    const detail=view.querySelector("#adsStatusDetail");
    const dot=view.querySelector(".ads-status-dot");
    if(label)label.textContent=status.label;
    if(detail)detail.textContent=status.detail;
    if(dot)dot.className=`ads-status-dot ${status.tone}`;
  };
  form.addEventListener("input",refreshStatus);
  form.addEventListener("change",refreshStatus);
  adsStatusUnsubscribe?.();
  adsStatusUnsubscribe=onAdsStatusChange(refreshStatus);
  form.addEventListener("submit",async event=>{
    event.preventDefault();
    const next=normalizeAdvertisingSettings(readAdsForm(form));
    const validEntry=next.adsTxtEntry?validateAdsTxtEntry(next.adsTxtEntry):"";
    if(next.adsTxtEntry&&!validEntry){showNotice("ads.txt sətrini Google AdSense hesabınızdakı formatla daxil edin.",true);return;}
    if(next.cmpScriptUrl&&!isValidCmpScriptUrl(next.cmpScriptUrl)){showNotice("CMP skript URL-si etibarlı HTTPS keçidi olmalıdır.",true);return;}
    if(next.cmpPreferencesUrl&&!isValidCmpScriptUrl(next.cmpPreferencesUrl)){showNotice("CMP seçimləri URL-si etibarlı HTTPS keçidi olmalıdır.",true);return;}
    if(!Number.isInteger(next.catalogInterval)||next.catalogInterval<4||next.catalogInterval>24){showNotice("Kataloq reklam intervalı 4–24 arasında tam ədəd olmalıdır.",true);return;}
    next.adsTxtEntry=validEntry;
    if(next.enabled) {
      if(!isValidPublisherId(next.publisherId)){showNotice("Etibarlı AdSense publisher ID tələb olunur.",true);return;}
      if(!isValidCmpScriptUrl(next.cmpScriptUrl)||!next.cmpCertified){showNotice("Aktiv reklamlar üçün təsdiqlənmiş TCF CMP URL-si və təsdiqi tələb olunur.",true);return;}
      if(!next.autoAdsDisabledConfirmed){showNotice("Bu təhlükəsiz inteqrasiya üçün AdSense hesabında Auto ads söndürülməlidir.",true);return;}
      if(!next.approvalConfirmed){showNotice("Reklamları aktiv etməzdən əvvəl AdSense sayt təsdiqini hesabınızda yoxlayın.",true);return;}
      const activePlacements=Object.entries(next.placements).filter(([,item])=>item.enabled);
      if(!activePlacements.length||activePlacements.some(([,item])=>!isValidAdSlotId(item.slotId))){showNotice("Hər aktiv placement üçün real Google ad unit ID daxil edin.",true);return;}
    }
    const button=form.querySelector('[type="submit"]');
    setBusy(button,true);
    try {
      const {error:saveError}=await db.from("website_settings").upsert(
        {setting_key:"advertising",setting_value:next,updated_at:new Date().toISOString()},
        {onConflict:"setting_key"}
      );
      if(saveError){showNotice(`Reklam ayarları saxlanmadı: ${saveError.message}`,true);return;}
      showNotice("Reklam ayarları saxlanıldı.");
      refreshStatus();
    } catch(error) {
      showNotice(`Reklam ayarları saxlanmadı: ${error.message}`,true);
    } finally {
      setBusy(button,false);
    }
  });
  view.querySelector("#downloadAdsTxt").addEventListener("click",()=>{
    const entry=validateAdsTxtEntry(form.elements.adsTxtEntry.value);
    if(!entry){showNotice("Yükləməzdən əvvəl Google hesabınızdan götürdüyünüz ads.txt sətrini daxil edin.",true);return;}
    const url=URL.createObjectURL(new Blob([`${entry}\n`],{type:"text/plain;charset=utf-8"}));
    const link=document.createElement("a");
    link.href=url;
    link.download="ads.txt";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  });
}

function readAdsForm(form) {
  const placements=Object.fromEntries(Object.keys(getAdPlacementDefinitions()).map(id=>[id,{
    enabled:form.elements[`placementEnabled:${id}`].checked,
    slotId:form.elements[`slotId:${id}`].value.trim()
  }]));
  const pageTypes=Object.fromEntries(adPageTypes.map(([id])=>[id,form.elements[`pageType:${id}`].checked]));
  return {
    enabled:form.elements.enabled.checked,
    publisherId:form.elements.publisherId.value.trim(),
    approvalConfirmed:form.elements.approvalConfirmed.checked,
    cmpCertified:form.elements.cmpCertified.checked,
    autoAdsDisabledConfirmed:form.elements.autoAdsDisabledConfirmed.checked,
    cmpScriptUrl:form.elements.cmpScriptUrl.value.trim(),
    cmpPreferencesUrl:form.elements.cmpPreferencesUrl.value.trim(),
    desktopEnabled:form.elements.desktopEnabled.checked,
    mobileEnabled:form.elements.mobileEnabled.checked,
    catalogInterval:Number(form.elements.catalogInterval.value),
    pageTypes,placements,
    adsTxtEntry:form.elements.adsTxtEntry.value.trim()
  };
}

function pageHeader(title,description,button="") {
  document.querySelector("#adminPageTitle").textContent=title;
  return `<div class="admin-page-heading"><div><p class="admin-kicker">GAMEEXORA / ${esc(title.toLocaleUpperCase("tr-TR"))}</p><h1>${esc(title)}</h1><p>${esc(description)}</p></div>${button}</div>`;
}

async function renderAdminProfile() {
  const view=document.querySelector("#adminView");
  view.innerHTML=`<div class="admin-loading"><span></span>Profil yükleniyor…</div>`;
  try {
    const {data:{user},error:userError}=await db.auth.getUser();
    if(userError)throw userError;
    if(!user)throw new Error("Oturumunuz sona erdi. Yeniden giriş yapın.");
    const {data:profile,error}=await db.from("profiles").select("id,email,display_name,avatar_url").eq("id",user.id).single();
    if(error)throw error;
    const avatar=externalImageUrl(profile.avatar_url);
    const initial=esc(Array.from(profile.display_name||profile.email||"Y")[0]?.toLocaleUpperCase(getLocale())||"Y");
    view.innerHTML=`${pageHeader("Profilim","Yönetici profilinizi ve profil fotoğrafınızı yönetin.")}
      <form class="admin-profile-form" id="adminProfileForm">
        <section class="admin-profile-card">
          <div class="admin-profile-photo" id="adminProfilePreview">${avatar?`<img src="${avatar}" alt="">`:`<span>${initial}</span>`}</div>
          <div class="admin-profile-fields">
            <label class="admin-field">Görünen ad<input name="display_name" maxlength="60" value="${esc(profile.display_name)}" required></label>
            <label class="admin-field">E-posta<input value="${esc(profile.email||user.email||"")}" readonly></label>
            <label class="admin-field">Profil fotoğrafı<input name="avatar" type="file" accept="image/jpeg,image/png,image/webp,image/avif"><small>JPEG, PNG, WebP veya AVIF · en fazla 10 MB</small></label>
            <button type="submit" class="admin-primary">Kaydet</button>
          </div>
        </section>
      </form>`;
    const form=view.querySelector("#adminProfileForm");
    form.elements.avatar.addEventListener("change",()=>{
      const file=form.elements.avatar.files[0];
      if(!file)return;
      if(!["image/jpeg","image/png","image/webp","image/avif"].includes(file.type)||file.size>10*1024*1024) {
        form.elements.avatar.value="";
        showNotice(t("10 MB'dan küçük JPEG, PNG, WebP veya AVIF görsel seçin."),true);
        return;
      }
      const url=URL.createObjectURL(file);
      const image=document.createElement("img");
      image.alt="";
      image.onload=()=>URL.revokeObjectURL(url);
      image.onerror=()=>{URL.revokeObjectURL(url);showNotice(t("Fotoğraf önizlemesi açılamadı."),true);};
      image.src=url;
      view.querySelector("#adminProfilePreview").replaceChildren(image);
    });
    form.addEventListener("submit",async event=>{
      event.preventDefault();
      const button=form.querySelector('[type="submit"]');
      setBusy(button,true);
      try {
        const file=form.elements.avatar.files[0];
        const avatarUrl=file?await uploadImage(file,"avatars"):profile.avatar_url||"";
        const {error:saveError}=await db.rpc("update_my_profile",{
          profile_display_name:form.elements.display_name.value.trim(),
          profile_avatar_url:avatarUrl
        });
        if(saveError)throw saveError;
        showNotice(t("Profil güncellendi."));
        await renderAdminProfile();
      } catch(error) {
        setBusy(button,false);
        showNotice(`${t("Profil güncellenemedi:")} ${error.message}`,true);
      }
    });
  } catch(error) {
    view.innerHTML=`${pageHeader("Profilim","Yönetici profilinizi ve profil fotoğrafınızı yönetin.")}<div class="admin-error-card">${esc(error.message)}</div>`;
  }
}

function externalImageUrl(value) {
  try {
    const url=new URL(value);
    return ["http:","https:"].includes(url.protocol)?esc(url.href):"";
  } catch {
    return "";
  }
}

async function countRows(table,filter) {
  let query=db.from(table).select("*",{count:"exact",head:true});
  if(filter) query=filter(query);
  const {count,error}=await query;
  if(error) throw error;
  return count||0;
}

async function renderDashboard() {
  const view=document.querySelector("#adminView");
  if(!view)return;
  view.innerHTML=`<div class="admin-loading"><span></span>Genel bakış yükleniyor…</div>`;
  try {
    if(currentRole!=="admin") {
      const [gamesResult,reviewsResult,reportsResult]=await Promise.all([
        countRows("games",q=>q.eq("status","published")),
        currentRole==="moderator"?countRows("reviews",q=>q.eq("status","pending")):Promise.resolve(0),
        currentRole==="moderator"?countRows("review_reports",q=>q.eq("status","pending")):Promise.resolve(0)
      ]);
      view.innerHTML=`${pageHeader("Kontrol paneli","Rolünüze göre yetkilendirilmiş çalışma alanı özeti.")}
        <div class="admin-stats-grid">${[[currentRole==="editor"?"Yayındaki oyunlar":"İnceleme kuyruğu",currentRole==="editor"?gamesResult:reviewsResult,"◈"],["Bekleyen şikâyetler",reportsResult,"✳"]].map(([label,value,icon])=>`<article class="admin-stat"><span class="stat-icon">${icon}</span><p>${label}</p><strong>${Number(value).toLocaleString(getLocale())}</strong><small>Canlı veritabanı sayısı</small></article>`).join("")}</div>`;
      return;
    }
    const [gameCount,userCount,categoryCount,platformCount,reviewCount,viewCount,pendingCount,reportCount,recentGames,recentUsers,topGames,activity]=await Promise.all([
      countRows("games"),countRows("profiles"),countRows("categories"),countRows("platforms"),countRows("reviews"),countRows("site_views"),
      countRows("reviews",q=>q.eq("status","pending")),countRows("review_reports",q=>q.eq("status","pending")),
      db.from("games").select("id,title,cover_url,status,created_at").order("created_at",{ascending:false}).limit(5),
      db.from("profiles").select("id,email,display_name,created_at").order("created_at",{ascending:false}).limit(5),
      db.from("games").select("id,title,view_count").order("view_count",{ascending:false}).limit(5),
      db.from("admin_activity").select("action,entity,entity_id,details,created_at").order("created_at",{ascending:false}).limit(6)
    ]);
    for(const result of [recentGames,recentUsers,topGames,activity]) if(result.error) throw result.error;
    const maxView=Math.max(1,...(topGames.data||[]).map(g=>g.view_count||0));
    view.innerHTML=`${pageHeader("Kontrol paneli","Oyun platformunuzun anlık genel görünümü.")}
      <div class="admin-stats-grid">${[["Oyunlar",gameCount,"◈"],["Kayıtlı kullanıcılar",userCount,"◎"],["Kategoriler",categoryCount,"▤"],["Platformlar",platformCount,"▱"],["İncelemeler",reviewCount,"✳"],["Web sitesi görüntülenmeleri",viewCount,"⌁"]].map(([label,value,icon])=>`<article class="admin-stat"><span class="stat-icon">${icon}</span><p>${label}</p><strong>${Number(value).toLocaleString(getLocale())}</strong><small>Canlı veritabanı sayısı</small></article>`).join("")}</div>
      <div class="admin-alert-row"><a href="#/admin/reviews"><span class="alert-dot amber"></span><b>${pendingCount}</b> bekleyen inceleme <span>İnceleme kuyruğu ↗</span></a><a href="#/admin/reviews/reports"><span class="alert-dot red"></span><b>${reportCount}</b> açık şikâyet <span>Şikâyet edilen içerikler ↗</span></a></div>
      <div class="admin-dashboard-grid">
       <section class="admin-panel"><div class="panel-heading"><div><h2>En çok görüntülenen oyunlar</h2><p>Oyun sayfası görüntülenme sayılarına göre</p></div><a href="#/admin/games">Oyunları görüntüle ↗</a></div>
        ${(topGames.data||[]).length?topGames.data.map(g=>`<div class="bar-row"><span>${esc(localizedContent(g,"title"))}</span><div class="bar-track"><i style="width:${Math.max(3,Math.round((g.view_count||0)/maxView*100))}%"></i></div><b>${Number(g.view_count||0).toLocaleString(getLocale())}</b></div>`).join(""):`<p class="admin-empty">Henüz görüntülenen oyun yok.</p>`}
       </section>
       <section class="admin-panel"><div class="panel-heading"><div><h2>Son eklenen oyunlar</h2><p>En yeni oyun kayıtları</p></div><a href="#/admin/games">Tüm oyunlar ↗</a></div>
        ${(recentGames.data||[]).length?`<div class="recent-list">${recentGames.data.map(g=>`<div class="recent-item">${g.cover_url?`<img src="${esc(g.cover_url)}" alt="" loading="lazy">`:`<span class="recent-placeholder">◈</span>`}<div><b>${esc(g.title)}</b><small>${esc(labelFor(g.status))} · ${dateLabel(g.created_at)}</small></div><a href="#/admin/games/${esc(g.id)}">Düzenle</a></div>`).join("")}</div>`:`<p class="admin-empty">Veritabanında henüz oyun yok.</p>`}
       </section>
       <section class="admin-panel"><div class="panel-heading"><div><h2>Yeni kullanıcılar</h2><p>Son kayıt olan kullanıcılar</p></div><a href="#/admin/profiles">Kullanıcıları görüntüle ↗</a></div>
        ${(recentUsers.data||[]).length?`<div class="recent-list">${recentUsers.data.map(u=>`<div class="recent-item"><span class="user-avatar">${esc((u.display_name||u.email||"?").slice(0,1).toUpperCase())}</span><div><b>${esc(u.display_name||"Oyuncu")}</b><small>${esc(u.email)} · ${dateLabel(u.created_at)}</small></div></div>`).join("")}</div>`:`<p class="admin-empty">Henüz kayıtlı kullanıcı yok.</p>`}
       </section>
       <section class="admin-panel"><div class="panel-heading"><div><h2>Etkinlik kaydı</h2><p>Son yönetici işlemleri</p></div><a href="#/admin/admin_activity">Tüm kayıtlar ↗</a></div>
        ${(activity.data||[]).length?`<div class="activity-list">${activity.data.map(a=>`<div><span class="activity-icon">${esc((a.action||"?").slice(0,1).toUpperCase())}</span><p><b>${esc(labelFor(a.action))}</b> ${esc(labelFor(a.entity))} <small>${esc(a.details?.label||a.entity_id||"")} · ${dateLabel(a.created_at)}</small></p></div>`).join("")}</div>`:`<p class="admin-empty">Henüz etkinlik kaydı yok.</p>`}
       </section>
      </div>`;
  } catch(error) {
    view.innerHTML=`${pageHeader("Kontrol paneli","Genel bakış yüklenemedi.")}<div class="admin-error-card">${esc(error.message)}<button class="admin-outline" id="retryDashboard">Tekrar dene</button></div>`;
    document.querySelector("#retryDashboard")?.addEventListener("click",renderDashboard);
  }
}

function dateLabel(value) { return formatDate(value); }

async function renderResource(key,page=0,search="",target=null,filters={}) {
  const config=resources[key];
  if(!config)return;
  const view=target||document.querySelector("#adminView");
  const searchWasFocused=document.activeElement?.id==="resourceSearch";
  view.innerHTML=`<div class="admin-loading"><span></span>${esc(config.title)} yükleniyor…</div>`;
  try {
    let categoryOptions=[],platformOptions=[];
    if(key==="games") {
      [categoryOptions,platformOptions]=await Promise.all([optionsFor("categories","name"),optionsFor("platforms","name")]);
    }
    const sortField=key==="games"?(filters.sort||"created_at"):config.order;
    const sortAscending=sortField==="display_order"||sortField==="title"||sortField==="setting_key";
    let query=db.from(config.table).select("*",{count:"exact"}).order(sortField,{ascending:sortAscending}).range(page*pageSize,(page+1)*pageSize-1);
    if(search&&config.search) query=query.ilike(config.search,`%${search.replace(/[%_,]/g," ")}%`);
    if(key==="games"&&filters.category) {
      const {data,error}=await db.from("game_categories").select("game_id").eq("category_id",filters.category);
      if(error)throw error;
      query=query.in("id",data.length?data.map(row=>row.game_id):["00000000-0000-0000-0000-000000000000"]);
    }
    if(key==="games"&&filters.platform) {
      const {data,error}=await db.from("game_platforms").select("game_id").eq("platform_id",filters.platform);
      if(error)throw error;
      query=query.in("id",data.length?data.map(row=>row.game_id):["00000000-0000-0000-0000-000000000000"]);
    }
    if(key==="games"&&/^\d{4}$/.test(filters.year||"")) {
      query=query.gte("release_date",`${filters.year}-01-01`).lt("release_date",`${Number(filters.year)+1}-01-01`);
    }
    if(key==="games"&&filters.status)query=query.eq("status",filters.status);
    const {data,error,count}=await query;
    if(error)throw error;
    const actions=config.readOnly||key==="profiles"?"":`${key==="reviews"?`<a class="admin-outline small-link" href="#/admin/reviews/reports">Şikâyetleri görüntüle ↗</a>`:""}<button class="admin-primary small" id="createRecord">＋ ${esc(key==="games"?"Oyun":key==="categories"?"Kategori":key==="platforms"?"Platform":"Kayıt")} ekle</button>`;
    view.innerHTML=`${pageHeader(config.title,resourceDescription(key),actions)}
      ${config.note?`<div class="admin-note"><span>i</span>${esc(config.note)}</div>`:""}
      ${key==="games"?`<div class="game-filters"><label>Kategori<select id="filterCategory"><option value="">Tüm kategoriler</option>${categoryOptions.map(item=>`<option value="${esc(item.id)}" ${filters.category===item.id?"selected":""}>${esc(item.name)}</option>`).join("")}</select></label><label>Platform<select id="filterPlatform"><option value="">Tüm platformlar</option>${platformOptions.map(item=>`<option value="${esc(item.id)}" ${filters.platform===item.id?"selected":""}>${esc(item.name)}</option>`).join("")}</select></label><label>Çıkış yılı<input id="filterYear" inputmode="numeric" maxlength="4" placeholder="YYYY" value="${esc(filters.year||"")}"></label><label>Yayın durumu<select id="filterStatus"><option value="">Tüm durumlar</option>${["draft","published","unpublished"].map(status=>`<option value="${status}" ${filters.status===status?"selected":""}>${labelFor(status)}</option>`).join("")}</select></label><label>Sıralama<select id="filterSort">${[["created_at","Son eklenen"],["title","Başlık (A–Z)"],["release_date","Çıkış tarihi"],["view_count","En çok görüntülenen"]].map(([value,label])=>`<option value="${value}" ${sortField===value?"selected":""}>${label}</option>`).join("")}</select></label></div>`:""}
        <div class="admin-table-tools"><label class="admin-search"><span>⌕</span><input id="resourceSearch" placeholder="${esc(config.title)} içinde ara..." value="${esc(search)}"></label><span>${Number(count||0).toLocaleString(getLocale())} kayıt</span></div>
      <div class="admin-table-wrap"><table class="data-table"><thead><tr>${config.columns.map(([,label])=>`<th>${esc(label)}</th>`).join("")}<th>İşlemler</th></tr></thead><tbody>${(data||[]).map(row=>`<tr>${config.columns.map(([field])=>`<td>${renderCell(field,row[field],row)}</td>`).join("")}<td><div class="row-actions">${key==="games"?`<button data-action="duplicate" data-id="${esc(row.id)}" title="Çoğalt">⧉</button>${row.status!=="published"?`<button data-action="publish" data-id="${esc(row.id)}" title="Yayınla">↗</button>`:`<button data-action="unpublish" data-id="${esc(row.id)}" title="Yayından kaldır">◌</button>`}`:""}${key==="reviews"?`<button data-action="reply" data-id="${esc(row.id)}" title="Yanıtla">↩</button>`:""}${key==="profiles"?`<button data-action="reviews" data-id="${esc(row.id)}" title="Kullanıcı incelemelerini görüntüle">▤</button>`:""}${!config.readOnly?`<button data-action="edit" data-id="${esc(row[config.pk||"id"])}" title="Düzenle">✎</button>`:""}${key==="profiles"?`<button data-action="${row.is_suspended?"reactivate":"suspend"}" data-id="${esc(row.id)}" title="${row.is_suspended?"Yeniden etkinleştir":"Askıya al"}">${row.is_suspended?"▶":"Ⅱ"}</button>`:""}${!config.readOnly&&key!=="profiles"?`<button class="danger" data-action="delete" data-id="${esc(row[config.pk||"id"])}" title="Sil">×</button>`:""}${key==="profiles"?`<button class="danger" data-action="delete-user" data-id="${esc(row.id)}" title="Hesabı sil">×</button>`:""}</div></td></tr>`).join("")||`<tr><td class="table-empty" colspan="${config.columns.length+1}">${esc(config.title)} bulunamadı. Başlamak için ilk kaydınızı oluşturun.</td></tr>`}</tbody></table></div>
      <footer class="table-footer"><span>${data?.length?`${page*pageSize+1}–${page*pageSize+data.length}`:0} / ${Number(count||0).toLocaleString(getLocale())} kayıt gösteriliyor</span><div><button class="admin-outline" id="pagePrev" ${page===0?"disabled":""}>← Önceki</button><span>Sayfa ${page+1} / ${Math.max(1,Math.ceil((count||0)/pageSize))}</span><button class="admin-outline" id="pageNext" ${pageSize*(page+1)>=(count||0)?"disabled":""}>Sonraki →</button></div></footer>`;
    if(searchWasFocused){const input=view.querySelector("#resourceSearch");input.focus();input.setSelectionRange(input.value.length,input.value.length);}
    view.querySelector("#resourceSearch").addEventListener("input",debounce(e=>renderResource(key,0,e.target.value,target,filters),250));
    if(key==="games") {
      const updateFilters=()=>renderResource(key,0,view.querySelector("#resourceSearch").value,target,{
        category:view.querySelector("#filterCategory").value,platform:view.querySelector("#filterPlatform").value,
        year:view.querySelector("#filterYear").value.trim(),status:view.querySelector("#filterStatus").value,sort:view.querySelector("#filterSort").value
      });
      view.querySelector("#filterCategory").addEventListener("change",updateFilters);
      view.querySelector("#filterPlatform").addEventListener("change",updateFilters);
      view.querySelector("#filterStatus").addEventListener("change",updateFilters);
      view.querySelector("#filterSort").addEventListener("change",updateFilters);
      view.querySelector("#filterYear").addEventListener("input",debounce(updateFilters,350));
    }
    view.querySelector("#createRecord")?.addEventListener("click",()=>editRecord(key,null));
    view.querySelector("#pagePrev").addEventListener("click",()=>renderResource(key,page-1,search,target,filters));
    view.querySelector("#pageNext").addEventListener("click",()=>renderResource(key,page+1,search,target,filters));
    view.querySelectorAll("[data-action]").forEach(button=>button.addEventListener("click",()=>resourceAction(key,button.dataset.action,button.dataset.id,page,search)));
  } catch(error) {
    view.innerHTML=`${pageHeader(config.title,"Kayıtlar yüklenemedi.")}<div class="admin-error-card">${esc(error.message)}<button class="admin-outline" id="retryRecords">Tekrar dene</button></div>`;
    view.querySelector("#retryRecords")?.addEventListener("click",()=>renderResource(key,page,search,target,filters));
  }
}

function resourceDescription(key) {
  return ({
    games:"Oyun kataloğunuzu oluşturun, düzenleyin ve yayınlayın.",
    categories:"Oyunları etkin ve sıralanabilir kategorilerle düzenleyin.",
    platforms:"Katalogda desteklenen platformları yönetin.",
    game_images:"Görsel URL'leri ekleyin veya oyun görsellerinizi yükleyin.",
    game_videos:"YouTube oynanış videolarını yönetin.",
    download_links:"İzinli indirme ve resmî bilgi bağlantılarını yönetin.",
    reviews:"Adil ve meşru eleştirileri koruyarak şikâyet edilen içerikleri denetleyin.",
    review_reports:"Kullanıcı şikâyetlerini inceleyin ve kayıtlı işlem uygulayın.",
    banners:"Duyarlı ana sayfa bannerlarını planlayın.",
    profiles:"Kayıtları inceleyin ve hesap erişimini yönetin.",
    news:"Oyun haberleri yazın, planlayın ve yayınlayın.",
    homepage_sections:"Ana sayfada gösterilen bölüm başlıklarını, sıralamayı ve öne çıkan oyunları yönetin.",
    website_settings:"Site kimliğini, meta verileri, iletişim ve sosyal medya ayarlarını yönetin.",
    admin_activity:"Yönetici işlemlerinin denetlenebilir kaydı."
  })[key]||"Platform içeriğini yönetin.";
}

function renderCell(field,value,row) {
  if(row?.translations)value=localizedContent(row,field);
  if(field==="cover_url"||field==="image_url"||field==="logo_url"){
    return value?`<span class="table-image"><img src="${esc(value)}" alt="" loading="lazy"><span>${esc(value)}</span></span>`:"—";
  }
  if(typeof value==="boolean")return `<span class="status-pill ${value?"good":"muted"}">${value?"Evet":"Hayır"}</span>`;
  if(field==="status"||field==="role")return `<span class="status-pill ${value==="published"||value==="active"?"good":value==="pending"?"warning":"muted"}">${esc(labelFor(value))}</span>`;
  if(field==="rating")return `${esc(value)} / 5`;
  if(field==="created_at"||field==="published_at"||field==="starts_at"||field==="ends_at")return dateLabel(value);
  if(value&&typeof value==="object")return esc(JSON.stringify(value));
  return esc(value||"—");
}

function debounce(fn,delay) {
  let timer;
  return (...args)=>{clearTimeout(timer);timer=setTimeout(()=>fn(...args),delay);};
}

async function resourceAction(key,action,id,page,search) {
  const config=resources[key];
  if(action==="edit"||action==="reply")return editRecord(key,id,action==="reply");
  if(action==="reviews")return renderUserReviews(id);
  if(action==="suspend"||action==="reactivate"||action==="delete-user") {
    const prompt=action==="delete-user"?"Bu kullanıcı hesabı ve ilişkili kimlik doğrulama verileri kalıcı olarak silinsin mi?":`Bu kullanıcı hesabı ${action==="suspend"?"askıya alınsın mı":"yeniden etkinleştirilsin mi"}?`;
    if(!window.confirm(prompt))return;
    const operation=action==="delete-user"?"delete":action;
    const {data:{session}}=await db.auth.getSession();
    const {data,error}=await db.functions.invoke("admin-user-action",{body:{userId:id,action:operation},headers:{Authorization:`Bearer ${session.access_token}`}});
    if(error||data?.error){showNotice(error?.message||data?.error||"Kullanıcı işlemi başarısız oldu.",true);return;}
    showNotice(operation==="delete"?"Kullanıcı hesabı silindi.":`Kullanıcı ${operation==="suspend"?"askıya alındı":"yeniden etkinleştirildi"}.`);
    await renderResource(key,page,search);
    return;
  }
  const pk=config.pk||"id";
  const {data:record,error}=await db.from(config.table).select("*").eq(pk,id).maybeSingle();
  if(error){showNotice(error.message,true);return;}
  if(action==="delete") {
    const confirmed=window.confirm(`Bu ${config.title.toLocaleLowerCase("tr-TR")} kaydı kalıcı olarak silinsin mi? Bu işlem geri alınamaz.`);
    if(!confirmed)return;
    if(key==="admin_roles"&&record.role==="admin") {
      const {count,error:countError}=await db.from("admin_roles").select("*",{count:"exact",head:true}).eq("role","admin");
      if(countError){showNotice(countError.message,true);return;}
      const {data:{user}}=await db.auth.getUser();
      if(count<=1||id===user?.id){showNotice("En az bir etkin yönetici hesabı kalmalıdır.",true);return;}
    }
    const result=await db.from(config.table).delete().eq(pk,id);
    if(result.error){showNotice(result.error.message,true);return;}
    showNotice("Kayıt silindi.");
  }
  if(action==="publish"||action==="unpublish") {
    const result=await db.from("games").update({status:action==="publish"?"published":"unpublished"}).eq("id",id);
    if(result.error){showNotice(result.error.message,true);return;}
    showNotice(`Oyun ${action==="publish"?"yayınlandı":"yayından kaldırıldı"}.`);
  }
  if(action==="duplicate") {
    const result=await db.rpc("duplicate_game",{source_game:id});
    if(result.error){showNotice(result.error.message,true);return;}
    showNotice("Taslak kopya oluşturuldu.");
  }
  await renderResource(key,page,search);
}

async function renderUserReviews(userId) {
  const view=document.querySelector("#adminView");
  view.innerHTML=`<div class="admin-loading"><span></span>Oyuncu profili yükleniyor…</div>`;
  const [profileResult,reviewsResult]=await Promise.all([
    db.from("profiles").select("id,email,display_name,is_suspended,created_at").eq("id",userId).single(),
    db.from("reviews").select("id,game_id,rating,status,review_text,created_at,games(title)").eq("user_id",userId).order("created_at",{ascending:false})
  ]);
  if(profileResult.error||reviewsResult.error){view.innerHTML=`<div class="admin-error-card">${esc(profileResult.error?.message||reviewsResult.error?.message||"Oyuncu yüklenemedi.")}</div>`;return;}
  const player=profileResult.data;
  view.innerHTML=`${pageHeader("Oyuncu profili","Kayıt bilgileri ve gönderilen incelemeler.",`<a class="admin-outline small-link" href="#/admin/profiles">← Tüm kullanıcılar</a>`)}
    <div class="profile-summary"><div class="user-avatar large">${esc((player.display_name||player.email||"?").slice(0,1).toUpperCase())}</div><div><h2>${esc(player.display_name||"Oyuncu")}</h2><p>${esc(player.email)} · Kayıt: ${dateLabel(player.created_at)}</p><span class="status-pill ${player.is_suspended?"warning":"good"}">${player.is_suspended?"Askıya alındı":"Etkin"}</span></div><strong>${reviewsResult.data.length}<small> inceleme</small></strong></div>
    <div class="admin-table-wrap"><table class="data-table"><thead><tr><th>Oyun</th><th>Puan</th><th>Moderasyon</th><th>Gönderilme tarihi</th><th>İnceleme</th><th>İşlem</th></tr></thead><tbody>${reviewsResult.data.map(review=>`<tr><td>${esc(review.games?.title||"Oyun")}</td><td>${esc(review.rating)} / 5</td><td>${renderCell("status",review.status)}</td><td>${dateLabel(review.created_at)}</td><td>${esc(review.review_text.slice(0,110))}</td><td><button class="admin-outline small" data-review-edit="${esc(review.id)}">Denetle</button></td></tr>`).join("")||`<tr><td class="table-empty" colspan="6">Bu kullanıcı henüz inceleme göndermedi.</td></tr>`}</tbody></table></div>`;
  view.querySelectorAll("[data-review-edit]").forEach(button=>button.addEventListener("click",()=>editRecord("reviews",button.dataset.reviewEdit)));
}

async function optionsFor(table,labelField) {
  const fields=`id,${labelField}`;
  const {data,error}=await db.from(table).select(fields).order(labelField);
  if(error)throw error;
  return data||[];
}

function renderDownloadLinkRow(link,platforms,index) {
  const platformOptions=platforms.map(platform=>`<option value="${esc(platform.id)}" ${link.platform_id===platform.id?"selected":""}>${esc(localizedContent(platform,"name"))}</option>`).join("");
  return `<div class="download-link-row" data-download-link data-link-id="${esc(link.id||"")}">
    <div class="download-link-heading"><strong>Bağlantı ${index+1}</strong><button type="button" class="admin-outline small" data-remove-download-link>Bağlantıyı kaldır</button></div>
    <div class="download-link-fields">
      <label class="admin-field">Bağlantı başlığı<input data-link-field="title" value="${esc(link.title||"")}" placeholder="Resmî indirme" /></label>
      <label class="admin-field">Platform (isteğe bağlı)<select data-link-field="platform_id"><option value="">Platform seçin</option>${platformOptions}</select></label>
      <label class="admin-field">Kaynak adı (isteğe bağlı)<input data-link-field="source_name" value="${esc(link.source_name||"")}" placeholder="Resmî web sitesi" /></label>
      <label class="admin-field">İndirme URL'si<input data-link-field="destination_url" type="url" value="${esc(link.destination_url||"")}" placeholder="https://..." /></label>
      <label class="admin-field">Dosya boyutu (isteğe bağlı)<input data-link-field="file_size" value="${esc(link.file_size||"")}" placeholder="Örn. 25 GB" /></label>
      <label class="admin-field">Sürüm (isteğe bağlı)<input data-link-field="version" value="${esc(link.version||"")}" /></label>
      <label class="admin-field">Dil (isteğe bağlı)<input data-link-field="language" value="${esc(link.language||"")}" /></label>
      <label class="admin-field">Durum<select data-link-field="status"><option value="active" ${link.status!=="inactive"?"selected":""}>Etkin</option><option value="inactive" ${link.status==="inactive"?"selected":""}>Devre dışı</option></select></label>
      <label class="admin-field">Görüntüleme sırası (otomatik)<input data-link-field="display_order" type="number" min="0" value="${Number(link.display_order??index)}" /></label>
      <label class="admin-checkbox download-source-verification"><input data-link-field="source_authorized" type="checkbox" ${link.source_authorized?"checked":""}><span></span>Bu oyuna ait resmî veya dağıtımına izin verilmiş kaynak olduğunu doğruladım</label>
    </div>
    ${renderTranslationEditor("download-link-translations",link.translations,{fields:[{name:"title",label:"Bağlantı başlığı"},{name:"source_name",label:"Kaynak web sitesi"}]})}
  </div>`;
}

function attachDownloadLinkEditor(platforms) {
  const list=document.querySelector("#downloadLinksList");
  if(!list)return;
  const renumber=()=>{
    const rows=[...list.querySelectorAll("[data-download-link]")];
    rows.forEach((row,index)=>{
      row.querySelector(".download-link-heading strong").textContent=`Bağlantı ${index+1}`;
    });
    const empty=list.querySelector("[data-download-links-empty]");
    if(!rows.length&&!empty)list.innerHTML='<p class="download-links-empty" data-download-links-empty>Henüz indirme bağlantısı eklenmedi.</p>';
    else if(rows.length)empty?.remove();
  };
  document.querySelector("#addDownloadLink").addEventListener("click",()=>{
    const index=list.querySelectorAll("[data-download-link]").length;
    list.insertAdjacentHTML("beforeend",renderDownloadLinkRow({status:"active",display_order:index},platforms,index));
    renumber();
  });
  list.addEventListener("click",event=>{
    const button=event.target.closest("[data-remove-download-link]");
    if(!button)return;
    button.closest("[data-download-link]").remove();
    renumber();
  });
  renumber();
}

function readDownloadLinksEditor() {
  return [...document.querySelectorAll("#downloadLinksList [data-download-link]")].map((row,index)=>{
    const read=name=>row.querySelector(`[data-link-field="${name}"]`).value.trim();
    const values={
      title:read("title"),platform_id:read("platform_id")||null,source_name:read("source_name"),
      destination_url:read("destination_url"),file_size:read("file_size"),version:read("version"),
      language:read("language"),status:read("status"),display_order:Number(read("display_order")||index),
      source_authorized:row.querySelector('[data-link-field="source_authorized"]').checked,
      translations:readTranslationEditor("download-link-translations",row)
    };
    const hasContent=Object.entries(values).some(([key,value])=>!["status","display_order","translations"].includes(key)&&value);
    const hasTranslations=Object.values(values.translations).some(locale=>Object.values(locale).some(Boolean));
    if(!hasContent&&!hasTranslations)return null;
    if(!values.title)throw new Error(`İndirme bağlantısı ${index+1}: bağlantı başlığını girin.`);
    if(!values.destination_url)throw new Error(`İndirme bağlantısı ${index+1}: hedef URL'yi girin.`);
    validateWebUrl(values.destination_url,"Hedef URL");
    return {id:row.dataset.linkId||null,element:row,...values};
  }).filter(Boolean);
}

async function saveGameDownloadLinks(gameId,entries,existingLinks) {
  const savedIds=[];
  let translationsSkipped=false;
  let translationsUnavailable=false;
  for(const entry of entries) {
    const {element,id,translations,...link}=entry;
    const hasTranslations=Object.values(translations||{}).some(locale=>Object.values(locale).some(Boolean));
    const payload={...link,game_id:gameId};
    if(hasTranslations&&!translationsUnavailable)payload.translations=translations;
    const save=values=>id
      ?db.from("download_links").upsert({...values,id},{onConflict:"id"}).select("id").single()
      :db.from("download_links").insert(values).select("id").single();
    let {data,error}=await save(payload);
    if(error&&hasTranslations&&!translationsUnavailable&&isMissingColumnError(error,"download_links","translations")) {
      translationsUnavailable=true;
      translationsSkipped=true;
      const {translations:discarded,...compatiblePayload}=payload;
      ({data,error}=await save(compatiblePayload));
    }
    if(error)throw error;
    element.dataset.linkId=data.id;
    savedIds.push(data.id);
  }
  const removedIds=existingLinks.map(link=>link.id).filter(linkId=>!savedIds.includes(linkId));
  if(removedIds.length) {
    const {error}=await db.from("download_links").delete().in("id",removedIds);
    if(error)throw error;
  }
  return {translationsSkipped};
}

function isMissingColumnError(error,table,column) {
  const message=String(error?.message||"").toLowerCase();
  return (error?.code==="PGRST204"&&message.includes(`'${column}' column of '${table}'`))
    ||(error?.code==="42703"&&message.includes(`column "${column}" of relation "${table}" does not exist`));
}

function renderGameMediaEditor(record) {
  const images=record._gameImages||[];
  const videos=record._gameVideos||[];
  return `<section class="editor-card game-media-editor">
    <div class="editor-card-heading"><div><span>OYUN QALEREYASI</span><h2>Şəkillər və YouTube videoları</h2></div></div>
    <p class="download-links-note">Şəkillər üçün birbaşa URL daxil edin və ya fayl yükləyin. YouTube izləmə, qısa və paylaşım keçidləri qəbul edilir. Sıra rəqəmi aşağı olan media əvvəl göstərilir.</p>
    <div class="game-media-group">
      <div class="game-media-group-heading"><h3>Ekran görüntüləri</h3><button type="button" class="admin-outline small" id="addGameImage">＋ Şəkil əlavə et</button></div>
      <div id="gameImageRows">${images.map((image,index)=>renderGameMediaRow("image",image,index)).join("")||'<p class="download-links-empty" data-game-media-empty="image">Əlavə ekran görüntüsü yoxdur. Oyun kapak şəkli avtomatik görünəcək.</p>'}</div>
    </div>
    <div class="game-media-group">
      <div class="game-media-group-heading"><h3>YouTube videoları</h3><button type="button" class="admin-outline small" id="addGameVideo">＋ Video əlavə et</button></div>
      <div id="gameVideoRows">${videos.map((video,index)=>renderGameMediaRow("video",video,index)).join("")||'<p class="download-links-empty" data-game-media-empty="video">Əlavə video yoxdur.</p>'}</div>
    </div>
  </section>`;
}

function renderGameMediaRow(kind,media,index) {
  const isImage=kind==="image";
  const isCover=isImage&&media.is_cover;
  const id=isImage?media.image_url:media.youtube_url;
  const preview=isImage
    ?(id?`<img src="${esc(id)}" alt="Görsel önizlemesi" loading="lazy">`:"")
    :(parseYoutubeId(id)?`<iframe src="https://www.youtube-nocookie.com/embed/${esc(parseYoutubeId(id))}" title="YouTube önizlemesi" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`:"");
  return `<article class="game-media-row" data-game-media-row="${kind}" data-media-id="${esc(media.id||"")}" data-cover="${isImage&&media.is_cover?"true":"false"}">
    <div class="game-media-row-heading"><strong>${isImage?`Görsel ${index+1}${isCover?" · Kapak":""}`:`Video ${index+1}`}</strong>${isCover?'<small>Kapak görselini əsas oyun sahəsində dəyişin.</small>':`<button type="button" class="admin-outline small" data-remove-game-media="${kind}">${isImage?"Görseli kaldır":"Videoyu kaldır"}</button>`}</div>
    <div class="game-media-fields">
      ${isImage?`<label class="admin-field">Görsel URL'si<div class="asset-input-wrap"><input type="url" data-media-url value="${esc(media.image_url||"")}" placeholder="https://example.com/screenshot.jpg" ${isCover?"readonly":""}>${isCover?"":'<span class="upload-button">Dosya yükle<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" data-media-file></span>'}</div></label>
        <label class="admin-field">Alternatif metin<input data-media-title value="${esc(media.alt_text||"")}" placeholder="Oyunun ekran görüntüsü" ${isCover?"readonly":""}></label>`
        :`<label class="admin-field">YouTube URL'si<input type="url" data-media-url value="${esc(media.youtube_url||"")}" placeholder="https://www.youtube.com/watch?v=…"></label>
        <label class="admin-field">Video başlığı<input data-media-title value="${esc(media.title||"")}" placeholder="Oynanış fragmanı"></label>`}
      <label class="admin-field">Görüntüleme sırası<input type="number" min="0" data-media-order value="${Number(media.display_order??index)}" ${isCover?"readonly":""}></label>
    </div>
    <div class="game-media-preview" data-media-preview>${preview}</div>
  </article>`;
}

function attachGameMediaEditor() {
  const form=document.querySelector("#recordForm");
  if(!form)return;
  const rowList=kind=>document.querySelector(kind==="image"?"#gameImageRows":"#gameVideoRows");
  const renumber=kind=>{
    const list=rowList(kind);
    const rows=[...list.querySelectorAll("[data-game-media-row]")];
    rows.forEach((row,index)=>{
      const label=kind==="image"?"Görsel":"Video";
      const suffix=row.dataset.cover==="true"?" · Kapak":"";
      row.querySelector(".game-media-row-heading strong").textContent=`${label} ${index+1}${suffix}`;
    });
    const empty=list.querySelector("[data-game-media-empty]");
    if(!rows.length&&!empty)list.innerHTML=`<p class="download-links-empty" data-game-media-empty="${kind}">${kind==="image"?"Əlavə ekran görüntüsü yoxdur. Oyun kapak şəkli avtomatik görünəcək.":"Əlavə video yoxdur."}</p>`;
    else if(rows.length)empty?.remove();
  };
  document.querySelector("#addGameImage").addEventListener("click",()=>{
    const list=rowList("image"),index=list.querySelectorAll("[data-game-media-row]").length;
    list.insertAdjacentHTML("beforeend",renderGameMediaRow("image",{},index));renumber("image");
  });
  document.querySelector("#addGameVideo").addEventListener("click",()=>{
    const list=rowList("video"),index=list.querySelectorAll("[data-game-media-row]").length;
    list.insertAdjacentHTML("beforeend",renderGameMediaRow("video",{},index));renumber("video");
  });
  form.addEventListener("click",event=>{
    const button=event.target.closest("[data-remove-game-media]");
    if(!button)return;
    const row=button.closest("[data-game-media-row]"),kind=row.dataset.gameMediaRow;
    row.remove();renumber(kind);
  });
  const updatePreview=row=>{
    const preview=row.querySelector("[data-media-preview]"),url=row.querySelector("[data-media-url]").value.trim();
    preview.replaceChildren();
    if(row.dataset.gameMediaRow==="image") {
      try{if(!["http:","https:"].includes(new URL(url).protocol))return;}catch{return;}
      const img=document.createElement("img");img.src=url;img.alt="Görsel önizlemesi";img.loading="lazy";
      img.onerror=()=>{if(preview.contains(img))preview.textContent="Önizleme yüklenemedi. Görsel dosyasına doğrudan URL verin veya görseli dosya olarak yükleyin.";};
      preview.append(img);
    } else {
      const id=parseYoutubeId(url);if(!id)return;
      const iframe=document.createElement("iframe");iframe.src=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`;iframe.title="YouTube video önizlemesi";iframe.loading="lazy";
      iframe.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";iframe.allowFullscreen=true;
      preview.append(iframe);
    }
  };
  form.addEventListener("input",event=>{
    const row=event.target.closest("[data-game-media-row]");
    if(row&&event.target.matches("[data-media-url]"))updatePreview(row);
  });
  form.addEventListener("change",event=>{
    if(!event.target.matches("[data-media-file]"))return;
    const file=event.target.files?.[0],row=event.target.closest("[data-game-media-row]");
    if(!file||!row)return;
    if(!["image/jpeg","image/png","image/webp","image/avif"].includes(file.type)||file.size>10*1024*1024){
      showNotice("10 MB'dan küçük JPEG, PNG, WebP veya AVIF görsel seçin.",true);event.target.value="";return;
    }
    const urlInput=row.querySelector("[data-media-url]");urlInput.value="";
    const preview=row.querySelector("[data-media-preview]");preview.replaceChildren();
    const img=document.createElement("img"),objectUrl=URL.createObjectURL(file);img.alt="Seçilen görselin önizlemesi";img.src=objectUrl;
    img.onload=()=>URL.revokeObjectURL(objectUrl);img.onerror=()=>{URL.revokeObjectURL(objectUrl);};
    preview.append(img);
  });
}

function readGameMediaEditor(form) {
  const readRows=(selector,kind)=>[...form.querySelectorAll(selector)].map((row,index)=>{
    if(row.dataset.cover==="true")return null;
    const url=row.querySelector("[data-media-url]").value.trim();
    const file=kind==="image"?row.querySelector("[data-media-file]").files?.[0]||null:null;
    if(!url&&!file)return null;
    const title=row.querySelector("[data-media-title]").value.trim();
    const orderValue=row.querySelector("[data-media-order]").value;
    const display_order=orderValue===""?index:Number(orderValue);
    if(!Number.isInteger(display_order)||display_order<0)throw new Error(`${kind==="image"?"Görsel":"Video"} ${index+1}: görüntüleme sırası sıfır veya daha büyük tam sayı olmalıdır.`);
    if(kind==="image") {
      if(!file)validateWebUrl(url,`Görsel ${index+1} URL'si`);
      return {id:row.dataset.mediaId||null,row,file,url,title,display_order,is_cover:row.dataset.cover==="true"};
    }
    const videoId=parseYoutubeId(url);
    if(!videoId)throw new Error(`Video ${index+1}: geçerli bir YouTube izleme veya paylaşım bağlantısı girin.`);
    return {id:row.dataset.mediaId||null,row,url:`https://www.youtube.com/watch?v=${videoId}`,title,display_order};
  }).filter(Boolean);
  return {
    images:readRows("#gameImageRows [data-game-media-row]","image"),
    videos:readRows("#gameVideoRows [data-game-media-row]","video")
  };
}

async function saveGameMedia(gameId,media,existingImages,existingVideos) {
  const saveEntries=async(kind,entries,existing)=>{
    const ids=[];
    for(const entry of entries) {
      const imageUrl=kind==="image"&&entry.file
        ?await uploadImage(entry.file,`games/${gameId}/screenshots`)
        :entry.url;
      const payload=kind==="image"
        ?{game_id:gameId,image_url:imageUrl,alt_text:entry.title,display_order:entry.is_cover?0:entry.display_order}
        :{game_id:gameId,youtube_url:entry.url,title:entry.title,display_order:entry.display_order};
      const query=entry.id
        ?db.from(kind==="image"?"game_images":"game_videos").update(payload).eq("id",entry.id).select("id").single()
        :db.from(kind==="image"?"game_images":"game_videos").insert(payload).select("id").single();
      const {data,error}=await query;
      if(error)throw error;
      entry.row.dataset.mediaId=data.id;
      ids.push(data.id);
    }
    const removed=existing.filter(item=>kind!=="image"||!item.is_cover).map(item=>item.id).filter(id=>!ids.includes(id));
    if(removed.length) {
      const {error}=await db.from(kind==="image"?"game_images":"game_videos").delete().in("id",removed);
      if(error)throw error;
    }
  };
  await saveEntries("image",media.images,existingImages);
  await saveEntries("video",media.videos,existingVideos);
}

async function editRecord(key,id,reply=false) {
  const config=resources[key];
  const view=document.querySelector("#adminView");
  let record={};
  if(id) {
    const {data,error}=await db.from(config.table).select("*").eq(config.pk||"id",id).single();
    if(error){showNotice(error.message,true);return;}
    record=data;
  }
  if(reply){record.status="published";}
  const relations=new Map();
  for(const field of config.fields||[]) if(field[2]==="relation"||field[2]==="reference") relations.set(field[3],await optionsFor(field[3],field[2]==="relation"?"name":field[4]));
  if(key==="games"&&id) {
    const [cats,plats,links,images,videos]=await Promise.all([
      db.from("game_categories").select("category_id").eq("game_id",id),
      db.from("game_platforms").select("platform_id").eq("game_id",id),
      db.from("download_links").select("*").eq("game_id",id).order("display_order"),
      db.from("game_images").select("*").eq("game_id",id).order("display_order"),
      db.from("game_videos").select("*").eq("game_id",id).order("display_order")
    ]);
    if(cats.error||plats.error||links.error||images.error||videos.error){showNotice(cats.error?.message||plats.error?.message||links.error?.message||images.error?.message||videos.error?.message,true);return;}
    record._relations={categories:cats.data,platforms:plats.data};
    record._downloadLinks=links.data||[];
    record._gameImages=images.data||[];
    record._gameVideos=videos.data||[];
  }
  const singularTitle={games:"oyun",categories:"kategori",platforms:"platform",game_images:"görsel",game_videos:"video",download_links:"indirme bağlantısı",reviews:"inceleme",review_reports:"şikâyet",banners:"banner",profiles:"kullanıcı",news:"haber",homepage_sections:"ana sayfa bölümü",website_settings:"web sitesi ayarı",admin_roles:"yönetici rolü"}[key]||"kayıt";
  view.innerHTML=`${pageHeader(id?(reply?"İncelemeyi yanıtla":`${singularTitle[0].toLocaleUpperCase("tr-TR")}${singularTitle.slice(1)} düzenle`):`${singularTitle[0].toLocaleUpperCase("tr-TR")}${singularTitle.slice(1)} ekle`,"Değişiklikler bağlı veritabanına kaydedilir.")}
    <form class="admin-editor" id="recordForm"><div class="editor-main"><div class="editor-card"><div class="editor-card-heading"><div><span>İÇERİK</span><h2>${id?"Kaydı düzenle":"Yeni kayıt"}</h2></div><span class="editor-step">01 / 01</span></div>
      <div class="editor-fields">${(config.fields||[]).map(field=>renderField(field,record[field[0]],relations,record)).join("")}</div></div>
      ${key==="games"?renderGameMediaEditor(record):""}
      ${key==="games"?`<section class="editor-card download-links-editor"><div class="editor-card-heading"><div><span>OYUN İNDİRME SEÇENEKLERİ</span><h2>İndirme bağlantıları</h2></div><button type="button" class="admin-outline small" id="addDownloadLink">＋ İndirme bağlantısı ekle</button></div><p class="download-links-note">İstediğiniz kadar bağlantı ekleyebilirsiniz. Yalnızca oyunla eşleşen, resmî veya dağıtım izni bulunan kaynakları onaylayın. Onaylanmamış bağlantılar veritabanında korunur, ancak ziyaretçilere gösterilmez. Her bağlantıda başlık ve URL zorunludur.</p><div id="downloadLinksList">${(record._downloadLinks||[]).map((link,index)=>renderDownloadLinkRow(link,relations.get("platforms")||[],index)).join("")||'<p class="download-links-empty" data-download-links-empty>Henüz indirme bağlantısı eklenmedi.</p>'}</div></section>`:""}
      <div class="editor-actions"><button type="button" class="admin-outline" id="cancelEdit">İptal</button><button type="submit" class="admin-primary">${record.status==="draft"?"Taslağı kaydet":"Değişiklikleri kaydet"}</button></div>
    </div><aside class="editor-aside"><div class="editor-card"><span class="aside-kicker">YAYINLAMA</span><h3>Kayıt durumu</h3><p>Canlı veritabanına kaydetmeden önce değişikliklerinizi gözden geçirin.</p><span class="security-note"><i></i> Veritabanı erişim politikaları etkin</span></div><div class="editor-card"><span class="aside-kicker">GÜVENLİ İÇERİK</span><p>Yalnızca sahibi olduğunuz veya dağıtım izniniz bulunan görsel ve videoları kullanın. İndirme bağlantıları resmî ya da izinli kaynaklara yönlendirmelidir.</p></div></aside></form>`;
  document.querySelector("#cancelEdit").addEventListener("click",()=>key==="games"?location.hash="#/admin/games":routeAdmin());
  attachPreviews();
  attachTranslationShortcuts(document.querySelector("#recordForm"));
  if(key==="games") {
    attachDownloadLinkEditor(relations.get("platforms")||[]);
    attachGameMediaEditor();
  }
  if(key==="games") {
    document.querySelector('[name="title"]')?.addEventListener("input",e=>{const slug=document.querySelector('[name="slug"]');if(slug&&!slug.dataset.touched)slug.value=slugify(e.target.value);});
    document.querySelector('[name="slug"]')?.addEventListener("input",e=>e.target.dataset.touched="true");
  }
  let savedRecordId=id;
  document.querySelector("#recordForm").addEventListener("submit",async event=>{
    event.preventDefault();
    const form=event.currentTarget;
    const button=form.querySelector('[type="submit"]');
    setBusy(button,true);
    let downloadTranslationsSkipped=false;
    try {
      const {payload,files}=await collectForm(config.fields,form);
      const downloadLinks=key==="games"?readDownloadLinksEditor():[];
      const gameMedia=key==="games"?readGameMediaEditor(form):null;
      for(const entry of files)payload[entry.name]=await uploadImage(entry.file);
      if(key==="profiles") {
        const {error}=await db.from("profiles").update({display_name:payload.display_name}).eq("id",id);
        if(error)throw error;
        if(Boolean(record.is_suspended)!==Boolean(payload.is_suspended)){
          const {data:{session}}=await db.auth.getSession();
          const action=payload.is_suspended?"suspend":"reactivate";
          const {data,error:invokeError}=await db.functions.invoke("admin-user-action",{body:{userId:id,action},headers:{Authorization:`Bearer ${session.access_token}`}});
          if(invokeError||data?.error)throw new Error(invokeError?.message||data?.error||"Kullanıcı durumu güncellenemedi.");
        }
      } else {
        if(key==="admin_roles") {
          const {data:{user}}=await db.auth.getUser();
          if(id===user?.id&&payload.role!=="admin")throw new Error("Kendi yönetici erişiminizi kaldıramazsınız.");
          if(!id&&payload.user_id===user?.id&&payload.role!=="admin")throw new Error("Hesabınız yönetici erişimini korumalıdır.");
        }
        const writePayload={...payload};
        let data,error;
        if(key==="games") {
          const preservedFields=["translations","short_description","background_url","release_date","developer","publisher","game_version","file_size","languages","age_rating","price","system_requirements","official_url","is_featured","is_trending","is_popular","is_new_release"];
          preservedFields.forEach(field=>{
            if(!(field in writePayload))writePayload[field]=record[field]??(field==="translations"?{}:field==="price"?0:null);
          });
          writePayload.short_description=payload.description?.slice(0,180)||record.short_description||"";
          writePayload.price=Number(record.price??0);
          const categorySelect=form.elements.namedItem("category_ids");
          const platformSelect=form.elements.namedItem("platform_ids");
          const result=await db.rpc("save_game",{
            game_uuid:savedRecordId,
            game_data:writePayload,
            category_ids:[...(categorySelect?.selectedOptions||[])].map(option=>option.value),
            platform_ids:[...(platformSelect?.selectedOptions||[])].map(option=>option.value)
          });
          data=result.data;error=result.error;
        } else {
          const pk=config.pk||"id";
          if(key==="game_images"&&payload.is_cover)writePayload.is_cover=false;
          const query=id?db.from(config.table).update(writePayload).eq(pk,id).select().single():db.from(config.table).insert(writePayload).select().single();
          const result=await query;data=result.data;error=result.error;
        }
        if(error)throw error;
        if(key==="games") {
          savedRecordId=savedRecordId||data?.id;
          if(!savedRecordId)throw new Error("Oyun kaydedildi ancak kayıt kimliği alınamadı.");
          try {
            const result=await saveGameDownloadLinks(savedRecordId,downloadLinks,record._downloadLinks||[]);
            downloadTranslationsSkipped=result.translationsSkipped;
          } catch(linkError) {
            throw new Error(`Oyun kaydedildi ancak indirme bağlantıları kaydedilemedi. Bağlantıları kontrol edip yeniden deneyin. ${linkError.message}`);
          }
          try {
            await saveGameMedia(savedRecordId,gameMedia,record._gameImages||[],record._gameVideos||[]);
          } catch(mediaError) {
            throw new Error(`Oyun kaydedildi ancak görsel ve video kayıtları tamamlanamadı. Medya alanlarını kontrol edip yeniden deneyin. ${mediaError.message}`);
          }
        }
        if(key==="game_images"&&payload.is_cover){
          const cover=await db.rpc("set_game_cover",{game_uuid:payload.game_id,image_uuid:data.id});
          if(cover.error)throw cover.error;
        }
      }
      const successMessage=key==="games"?(id?"Oyun ve indirme bağlantıları güncellendi.":"Oyun ve indirme bağlantıları oluşturuldu."):id?"Değişiklikler kaydedildi.":"Kayıt oluşturuldu.";
      showNotice(downloadTranslationsSkipped?`${successMessage} Bağlantı çevirileri kaydedilmedi; bunun için Supabase SQL Editor'de supabase/migrations/20261213_add_content_translations.sql dosyasını çalıştırın.`:successMessage);
      if(key==="games")location.hash="#/admin/games";
      else if(key==="profiles")renderResource("profiles");
      else renderResource(key);
    } catch(error) {
      setBusy(button,false);
      showNotice(error.message||"Kayıt kaydedilemedi.",true);
    }
  });
}

function renderField(field,value,relations,record) {
  const [name,label,type,options,optionValue,required]=field;
  const isRequired=required===true||options===true;
  const attr=`name="${esc(name)}" ${isRequired?"required":""}`;
  if(type==="readonly")return `<label class="admin-field">${esc(label)}<input ${attr} value="${esc(value)}" readonly></label>`;
  if(type==="boolean")return `<label class="admin-checkbox"><input type="checkbox" ${attr} ${value?"checked":""}><span></span>${esc(label)}</label>`;
  if(type==="select")return `<label class="admin-field">${esc(label)}<select ${attr}>${options.map(o=>`<option value="${esc(o)}" ${value===o?"selected":""}>${esc(labelFor(o))}</option>`).join("")}</select></label>`;
  if(type==="relation") {
    const choices=relations.get(options)||[];
    const joinTable=options==="categories"?"game_categories":"game_platforms";
    const keyField=options==="categories"?"category_id":"platform_id";
    const selected=(record._relations?.[options]||[]).map(v=>v[keyField]);
    return `<label class="admin-field">${esc(label)}<select ${attr} multiple data-relation-table="${joinTable}" data-relation-key="${keyField}">${choices.map(item=>`<option value="${esc(item.id)}" ${selected.includes(item.id)?"selected":""}>${esc(localizedContent(item,"name"))}</option>`).join("")}</select><small>Birden fazla seçim için Ctrl veya ⌘ tuşunu basılı tutun.</small></label>`;
  }
  if(type==="reference") {
    const choices=relations.get(options)||[];
    return `<label class="admin-field">${esc(label)}<select ${attr}>${!isRequired?`<option value="">Seçilmedi</option>`:""}${choices.map(item=>`<option value="${esc(item.id)}" ${value===item.id?"selected":""}>${esc(localizedContent(item,optionValue)||item.id)}</option>`).join("")}</select></label>`;
  }
  if(type==="translations")return renderTranslationEditor(name,value,options);
  if(type==="image"||type==="youtube") {
    const isVideo=type==="youtube";
    return `<label class="admin-field">${esc(label)}<div class="asset-input-wrap"><input ${attr} type="url" value="${esc(value)}" placeholder="${isVideo?"https://www.youtube.com/watch?v=…":"https://example.com/image.jpg"}" data-asset-kind="${isVideo?"youtube":"image"}">${isVideo?"":`<span class="upload-button">Dosya yükle<input type="file" accept="image/jpeg,image/png,image/webp,image/avif" data-upload-for="${esc(name)}"></span>`}</div><small>${isVideo?"YouTube izleme, kısa ve paylaşım bağlantıları desteklenir.":"HTTP/HTTPS görsel URL'si veya dosya yükleyin (JPEG, PNG, WebP, AVIF; en fazla 10 MB)."}</small><div class="asset-preview" data-preview="${esc(name)}"></div></label>`;
  }
  if(type==="json")return `<label class="admin-field">${esc(label)}<textarea ${attr} rows="5" placeholder='{"minimum": "..."}'>${esc(value?JSON.stringify(value,null,2):"")}</textarea></label>`;
  if(type==="textarea")return `<label class="admin-field">${esc(label)}<textarea ${attr} rows="${name==="content"?10:4}">${esc(value)}</textarea></label>`;
  if(type==="list")return `<label class="admin-field">${esc(label)}<textarea ${attr} rows="3" placeholder="Her satıra bir değer">${esc(Array.isArray(value)?value.join("\n"):value||"")}</textarea></label>`;
  const inputType={date:"date",datetime:"datetime-local",number:"number",url:"url",slug:"text"}[type]||"text";
  const formatted=type==="datetime"&&value?new Date(value).toISOString().slice(0,16):value;
  return `<label class="admin-field">${esc(label)}<input ${attr} type="${inputType}" value="${esc(formatted)}" ${type==="number"?`min="0" ${name==="rating"?`max="5" step="0.1"`:name==="price"?`step="0.01"`:""}`:""} ${type==="slug"?'pattern="[a-z0-9]+(?:-[a-z0-9]+)*" title="Küçük harf, rakam ve kısa çizgi kullanın."':""}></label>`;
}

function renderTranslationEditor(name,value,options={}) {
  const locales=["en","ru","az"];
  const fields=options.fields||[];
  return `<section class="translation-editor"><div><h3>Çeviriler</h3><p>Türkçe kaynak aşağıda görünür. Google Translate küçük bir pencerede açılır; sonucu kontrol edip hedef alana yapıştırın. Metin yalnızca tıkladığınızda Google'a gönderilir.</p></div><div class="translation-source-panel"><div class="translation-source-heading"><strong>${localeLabelMarkup("tr")} kaynak metin</strong><small>Kaynak, yukarıdaki Türkçe içerik alanından alınır.</small></div><div class="translation-source-fields">${fields.map(field=>`<div class="translation-source-entry"><span>${esc(field.label)}</span><div class="translation-source-value" data-translation-source-field="${esc(field.name)}">Türkçe metin girilmedi.</div></div>`).join("")}</div></div>${locales.map(locale=>`<fieldset><legend>${localeLabelMarkup(locale)}</legend>${fields.map(field=>{
    const current=value?.[locale]?.[field.name]||"";
    const control=field.type==="textarea"
      ?`<textarea class="translation-editor-control" aria-label="${esc(field.label)}" data-translation-owner="${esc(name)}" data-translation-locale="${locale}" data-translation-field="${esc(field.name)}" rows="3">${esc(current)}</textarea>`
      :`<input class="translation-editor-control" aria-label="${esc(field.label)}" data-translation-owner="${esc(name)}" data-translation-locale="${locale}" data-translation-field="${esc(field.name)}" value="${esc(current)}">`;
    return `<div class="translation-field"><div class="translation-field-heading"><span>${esc(field.label)}</span><a class="google-translate-link" href="https://translate.google.com/?hl=tr&amp;sl=tr&amp;tl=${locale}&amp;op=translate" target="_blank" rel="noopener noreferrer" data-google-translate data-translate-field="${esc(field.name)}" data-translate-locale="${locale}">Google Translate ↗</a></div>${control}</div>`;
  }).join("")}</fieldset>`).join("")}</section>`;
}

function attachTranslationShortcuts(form) {
  const sourceFor=(editor,fieldName)=>{
    const linkRow=editor.closest(".download-link-row");
    return linkRow?.querySelector(`[data-link-field="${CSS.escape(fieldName)}"]`)
      ||form.querySelector(`[name="${CSS.escape(fieldName)}"]`);
  };
  const syncSources=()=>{
    form.querySelectorAll(".translation-editor").forEach(editor=>{
      editor.querySelectorAll("[data-translation-source-field]").forEach(display=>{
        const source=sourceFor(editor,display.dataset.translationSourceField);
        display.textContent=source?.value.trim()||"Türkçe metin girilmedi.";
      });
    });
  };
  form.addEventListener("input",syncSources);
  form.addEventListener("change",syncSources);
  syncSources();
  form.addEventListener("click",event=>{
    const link=event.target.closest("[data-google-translate]");
    if(!link)return;
    const source=sourceFor(link.closest(".translation-editor"),link.dataset.translateField);
    const text=source?.value.trim();
    if(!text) {
      event.preventDefault();
      showNotice("Önce Türkçe kaynak metni girin.",true);
      return;
    }
    const url=new URL("https://translate.google.com/");
    url.searchParams.set("hl","tr");
    url.searchParams.set("sl","tr");
    url.searchParams.set("tl",link.dataset.translateLocale);
    url.searchParams.set("text",text);
    url.searchParams.set("op","translate");
    const popup=window.open(url.href,"gameexora-google-translate","popup,width=980,height=720,resizable=yes,scrollbars=yes");
    if(popup) {
      popup.opener=null;
      event.preventDefault();
    } else {
      link.href=url.href;
      showNotice("Tarayıcı küçük pencereyi engelledi; Google Translate yeni sekmede açılacak.");
    }
  });
}

function readTranslationEditor(name,root) {
  const translations={};
  root.querySelectorAll(`[data-translation-owner="${CSS.escape(name)}"]`).forEach(input=>{
    const locale=input.dataset.translationLocale;
    const fieldName=input.dataset.translationField;
    const text=input.value.trim();
    if(text)(translations[locale]||={})[fieldName]=text;
  });
  return translations;
}

async function collectForm(fields,form) {
  const payload={};
  const files=[];
  for(const field of fields) {
    const [name,,type]=field;
    if(type==="relation")continue;
    if(type==="translations") {
      payload[name]=readTranslationEditor(name,form);
      continue;
    }
    const input=form.elements.namedItem(name);
    if(!input)continue;
    if(type==="boolean")payload[name]=input.checked;
    else if(type==="number")payload[name]=input.value===""?null:Number(input.value);
    else if(type==="list")payload[name]=input.value.split(/\n|,/).map(v=>v.trim()).filter(Boolean);
    else if(type==="json") {
      try{payload[name]=input.value.trim()?JSON.parse(input.value):{};}catch{throw new Error(`${field[1]} geçerli JSON içermelidir.`);}
    } else if(type==="datetime")payload[name]=input.value?new Date(input.value).toISOString():null;
    else if(type==="image"||type==="youtube"||type==="url")payload[name]=input.value.trim();
    else payload[name]=input.value.trim();
    const upload=form.querySelector(`[data-upload-for="${CSS.escape(name)}"]`);
    if(upload?.files?.[0])files.push({name,file:upload.files[0]});
  }
  for(const field of fields) {
    const [name,label,type]=field;
    if(type==="image"||type==="url")validateWebUrl(payload[name],label);
    if(type==="youtube"&&payload[name]) {
      const id=parseYoutubeId(payload[name]);
      if(!id)throw new Error(`${label} geçerli bir YouTube izleme veya youtu.be URL'si olmalıdır.`);
      payload[name]=`https://www.youtube.com/watch?v=${id}`;
    }
    if(type==="slug"&&payload[name]&&!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(payload[name]))throw new Error(`${label} yalnızca küçük harf, rakam ve kısa çizgi içerebilir.`);
  }
  return {payload,files};
}

function validateWebUrl(value,label) {
  if(!value)return;
  let url;
  try{url=new URL(value);}catch{throw new Error(`${label} geçerli bir HTTP veya HTTPS URL'si olmalıdır.`);}
  if(!["https:","http:"].includes(url.protocol))throw new Error(`${label} HTTP veya HTTPS kullanmalıdır.`);
}

function parseYoutubeId(value) {
  try{
    const url=new URL(value);
    let id="";
    if(url.hostname==="youtu.be")id=url.pathname.split("/").filter(Boolean)[0]||"";
    if(["youtube.com","www.youtube.com","m.youtube.com","youtube-nocookie.com","www.youtube-nocookie.com"].includes(url.hostname)){
      if(url.pathname==="/watch")id=url.searchParams.get("v")||"";
      else {
        const match=url.pathname.match(/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})(?:\/|$)/);
        id=match?.[1]||"";
      }
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id)?id:"";
  }catch{return "";}
}

function attachPreviews() {
  document.querySelectorAll("[data-asset-kind]").forEach(input=>{
    const update=()=>{
      const target=document.querySelector(`[data-preview="${CSS.escape(input.name)}"]`);
      target.replaceChildren();
      if(!input.value)return;
      if(input.dataset.assetKind==="youtube") {
        const id=parseYoutubeId(input.value);
        if(!id)return;
        const iframe=document.createElement("iframe");
        iframe.src=`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}`;
        iframe.title="YouTube video önizlemesi";iframe.loading="lazy";iframe.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";iframe.allowFullscreen=true;
        target.append(iframe);
      } else {
        try{const u=new URL(input.value);if(!["http:","https:"].includes(u.protocol))return;}catch{return;}
        const img=document.createElement("img");img.src=input.value;img.alt="Görsel önizlemesi";img.loading="lazy";
        img.onerror=()=>{if(target.contains(img))target.textContent="Görsel önizlemesi yüklenemedi. Görsel dosyasına doğrudan bağlantı verin veya bilgisayarınızdan yükleyin.";};
        target.append(img);
      }
    };
    input.addEventListener("input",update);
    update();
  });
  document.querySelectorAll("[data-upload-for]").forEach(fileInput=>fileInput.addEventListener("change",()=>{
    const file=fileInput.files[0];
    if(!file)return;
    if(!["image/jpeg","image/png","image/webp","image/avif"].includes(file.type)||file.size>10*1024*1024){showNotice("10 MB'dan küçük JPEG, PNG, WebP veya AVIF görsel seçin.",true);fileInput.value="";return;}
    const urlInput=document.querySelector(`[name="${CSS.escape(fileInput.dataset.uploadFor)}"]`);
    if(urlInput){urlInput.value="";urlInput.dispatchEvent(new Event("input",{bubbles:true}));}
    const target=document.querySelector(`[data-preview="${CSS.escape(fileInput.dataset.uploadFor)}"]`);
    target.replaceChildren();
    const img=document.createElement("img");img.alt="Seçilen görselin önizlemesi";img.src=URL.createObjectURL(file);img.onload=()=>URL.revokeObjectURL(img.src);target.append(img);
  }));
}

async function uploadImage(file,folder="images") {
  const {data:{user},error:userError}=await db.auth.getUser();
  if(userError||!user)throw new Error("Oturumunuz sona erdi. Dosya yüklemeden önce yeniden giriş yapın.");
  if(!["image/jpeg","image/png","image/webp","image/avif"].includes(file.type)||file.size>10*1024*1024)throw new Error("10 MB'dan küçük JPEG, PNG, WebP veya AVIF görsel seçin.");
  const optimizedFile=await optimizeImageFile(file);
  const extension=optimizedFile.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g,"")||"img";
  const path=`${folder}/${user.id}/${crypto.randomUUID()}.${extension}`;
  const {error}=await db.storage.from("game-assets").upload(path,optimizedFile,{cacheControl:"31536000",upsert:false,contentType:optimizedFile.type});
  if(error)throw error;
  const {data}=db.storage.from("game-assets").getPublicUrl(path);
  return data.publicUrl;
}

async function renderMedia() {
  const view=document.querySelector("#adminView");
  view.innerHTML=`${pageHeader("Görseller ve videolar","Her oyun için ekran görüntülerini ve gömülü oynanış videolarını yönetin.",`<button class="admin-primary small" id="mediaAdd">＋ Medya ekle</button>`)}
    <div class="media-switch"><button class="active" data-media="game_images">Görseller ve ekran görüntüleri</button><button data-media="game_videos">YouTube videoları</button></div><div id="mediaPanel"></div>`;
  let selected="game_images";
  const render=()=>renderResource(selected,0,"",document.querySelector("#mediaPanel"));
  view.querySelectorAll("[data-media]").forEach(button=>button.addEventListener("click",()=>{selected=button.dataset.media;view.querySelectorAll("[data-media]").forEach(b=>b.classList.toggle("active",b===button));render();}));
  document.querySelector("#mediaAdd").addEventListener("click",()=>editRecord(selected,null));
  await render();
}

function slugify(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/ı/g,"i").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
}

export async function initAdmin() {
  if(initialized&&db) {
    if(document.querySelector(".admin-shell")){await routeAdmin();return;}
    await startAdmin();
    return;
  }
  initialized=true;
  if(!hasSupabaseConfig()){renderSetup();return;}
  try{
    db=getSupabaseClient();
    const {data:{session},error}=await db.auth.getSession();
    if(error)throw error;
    if(session)await startAdmin();else renderLogin();
    db.auth.onAuthStateChange((event,newSession)=>{
      if(event==="PASSWORD_RECOVERY"){renderPasswordReset();return;}
      if(!newSession&&!location.hash.startsWith("#/admin"))renderLogin();
    });
  }catch(error){renderLogin(`Supabase'e ulaşılamadı: ${error.message}`);}
}

document.addEventListener("localechange",()=>{
  if(document.querySelector(".admin-shell")&&!document.querySelector("#recordForm"))void routeAdmin();
});
