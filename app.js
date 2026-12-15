import { getSupabaseClient, hasSupabaseConfig } from "./supabase-client.js";
import { formatDate, getLocale, initializeI18n, languagePickerMarkup, localizedContent, t } from "./i18n.js";
import { privacyPolicyContent } from "./privacy-policy.js";
import { legalPages } from "./legal-pages.js";
import { optimizeImageFile } from "./image-processing.js";
import { activateAds, openConsentPreferences, renderAdSlot } from "./ads.js";

let games = [];

const state = { query: "", genre: "all", platform: "all", releaseYear: "all", priceType: "all", sortBy: "recent", featured:false, editor:false, upcoming:false };
const app = document.querySelector("#app");
document.querySelector("#localePicker").innerHTML = languagePickerMarkup();
const dateLabel = value => formatDate(value);
let backendDataActive = false;
let publicClient = null;
let activeBanners = [];
let publicSections = [];
let publicCategories = [];
let publicPlatforms = [];
let publicSettings = {};
let publicNews = [];
let publicDataLoaded = false;
let isMaintenanceMode = false;
let detailRequest = 0;
let bannerRotationTimer;
let signedInUser = null;
let favoriteGameIds = new Set();
let publicAuthListenerRegistered = false;
let recentlyViewedIds = [];
let revealObserver;
let parallaxFrame;
const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[char]));
function slugify(value) {
  return String(value??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase(getLocale()).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
}
function imageUrl(value) {
  try {
    const url = new URL(value);
    if (!["http:","https:"].includes(url.protocol)) return "";
    return `url(${encodeURI(url.href).replace(/[()'"]/g, char => `%${char.charCodeAt(0).toString(16)}`)})`;
  } catch { return ""; }
}
function externalUrl(value) {
  try {
    const url=new URL(value);
    return ["http:","https:"].includes(url.protocol)?escapeHTML(url.href):"";
  } catch { return ""; }
}
function localizedValue(value) {
  if(typeof value==="string")return value;
  if(value&&typeof value==="object"&&!Array.isArray(value))return value[getLocale()]||value.tr||"";
  return "";
}
function parseYoutubeUrl(value) {
  try {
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
    return /^[A-Za-z0-9_-]{11}$/.test(id)?{id}:{id:""};
  } catch {}
  return {id:""};
}

function loadRecentlyViewed() {
  try {
    const stored=JSON.parse(localStorage.getItem("gameexora.recentlyViewed")||"[]");
    recentlyViewedIds=Array.isArray(stored)?stored.filter(id=>typeof id==="string").slice(0,12):[];
  } catch {
    recentlyViewedIds=[];
  }
}

function rememberRecentlyViewed(gameId) {
  if(!gameId)return;
  recentlyViewedIds=[gameId,...recentlyViewedIds.filter(id=>id!==gameId)].slice(0,12);
  try {localStorage.setItem("gameexora.recentlyViewed",JSON.stringify(recentlyViewedIds));} catch {}
  if(signedInUser&&publicClient) {
    void (async()=>{
      const {error}=await publicClient.rpc("record_user_game_view",{game_uuid:gameId});
      if(error&&error.code!=="PGRST202")console.error("Could not save game history:",error.message);
    })();
  }
}

function renderLoadingState() {
  app.setAttribute("aria-busy","true");
  app.innerHTML=`<section class="page-loading" aria-label="${escapeHTML(t("Loading GAMEEXORA…"))}">
    <div class="loading-brand"><span class="brand-mark">GX</span><strong>GAMEEXORA</strong></div>
    <div class="skeleton-hero"></div>
    <div class="skeleton-grid">${Array.from({length:4},()=>'<span></span>').join("")}</div>
  </section>`;
}

function initializeTheme() {
  let storedTheme="";
  try {storedTheme=localStorage.getItem("gameexora.theme")||"";} catch {}
  const preferred="dark";
  const theme=storedTheme==="light"||storedTheme==="dark"?storedTheme:preferred;
  applyTheme(theme);
}

function applyTheme(theme) {
  document.documentElement.dataset.theme=theme;
  document.body.dataset.theme=theme;
  const toggle=document.querySelector("#themeToggle");
  if(toggle) {
    toggle.textContent=theme==="dark"?"☼":"☾";
    toggle.setAttribute("aria-pressed",String(theme==="light"));
    toggle.setAttribute("aria-label",t(theme==="dark"?"Switch to light theme":"Switch to dark theme"));
  }
}

function toggleTheme() {
  const next=document.documentElement.dataset.theme==="dark"?"light":"dark";
  applyTheme(next);
  try {localStorage.setItem("gameexora.theme",next);} catch {}
  showToast(t(next==="dark"?"Dark theme enabled.":"Light theme enabled."));
}

function renderNotifications() {
  const list=document.querySelector("#notificationList");
  if(!list)return;
  const latest=[...games].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at)).slice(0,4);
  list.innerHTML=latest.length?latest.map(game=>`<article class="notification-item"><a href="#/game/${escapeHTML(game.id)}">${escapeHTML(game.title)}</a><small>${escapeHTML(game.is_upcoming?t("Coming soon"):t("New game added"))} · ${escapeHTML(dateLabel(game.created_at))}</small></article>`).join(""):`<p class="detail-muted">${escapeHTML(t("No notifications yet."))}</p>`;
}

function profileUrl(profile) {
  return `#/player/${encodeURIComponent(profile.profile_slug||profile.id)}`;
}

function profileInitial(name) {
  return Array.from(name||"G")[0]?.toLocaleUpperCase(getLocale())||"G";
}

async function loadProfileHistory(userId) {
  const result=await publicClient.from("user_game_history").select("game_id,last_viewed_at").eq("user_id",userId).order("last_viewed_at",{ascending:false}).limit(12);
  if(result.error&&(result.error.code==="42P01"||result.error.code==="PGRST205"))return {data:[]};
  return result;
}

async function renderProfilePage(profileSlug="") {
  if(!publicClient){renderNotFound();return;}
  const isOwn=!profileSlug;
  if(isOwn&&!signedInUser) {
    app.innerHTML=`<section class="public-empty profile-signin"><span class="eyebrow">GAMEEXORA PLAYER</span><h1>${escapeHTML(t("Sign in to view your profile."))}</h1><button class="primary-button" type="button" id="profileSignIn">${escapeHTML(t("Sign in"))}</button></section>`;
    document.querySelector("#profileSignIn").addEventListener("click",openAccountModal);
    return;
  }
  app.innerHTML=`<section class="page-loading profile-loading"><div class="loading-brand"><span class="brand-mark">GX</span><strong>GAMEEXORA</strong></div><div class="skeleton-hero"></div></section>`;
  const profileFields="id,profile_slug,display_name,avatar_url,banner_url,bio,is_public,website_url,country,favorite_genres,favorite_platforms,created_at";
  let profileResult=isOwn
    ?await publicClient.from("profiles").select(`${profileFields},email`).eq("id",signedInUser.id).single()
    :await publicClient.from("public_profiles").select(profileFields).eq("profile_slug",profileSlug).maybeSingle();
  if(profileResult.error&&["42703","PGRST204","PGRST205","42P01"].includes(profileResult.error.code)) {
    profileResult=isOwn
      ?await publicClient.from("profiles").select("id,email,display_name,avatar_url,created_at").eq("id",signedInUser.id).single()
      :await publicClient.from("profiles").select("id,display_name,avatar_url,created_at").eq("id",profileSlug).maybeSingle();
  }
  if(profileResult.error||!profileResult.data) {
    app.innerHTML=`<section class="public-empty not-found"><span class="eyebrow">404 / PLAYER</span><h1>${escapeHTML(t("Profile not found"))}</h1><a class="primary-button" href="#/">${escapeHTML(t("Back to homepage"))}</a></section>`;
    return;
  }
  const profile=profileResult.data;
  profile.profile_slug=profile.profile_slug||`player-${profile.id.slice(0,8)}`;
  profile.bio=profile.bio||"";
  profile.banner_url=profile.banner_url||"";
  profile.website_url=profile.website_url||"";
  profile.country=profile.country||"";
  profile.favorite_genres=Array.isArray(profile.favorite_genres)?profile.favorite_genres:[];
  profile.favorite_platforms=Array.isArray(profile.favorite_platforms)?profile.favorite_platforms:[];
  profile.is_public=profile.is_public!==false;
  const [favoritesResult,historyResult,reviewsResult]=await Promise.all([
    isOwn?publicClient.from("user_favorites").select("game_id,created_at").eq("user_id",profile.id).order("created_at",{ascending:false}).limit(12):Promise.resolve({data:[]}),
    isOwn?loadProfileHistory(profile.id):Promise.resolve({data:[]}),
    publicClient.from("reviews").select("id,rating,status,review_text,created_at,games(title,slug)").eq("user_id",profile.id).eq("status","published").order("created_at",{ascending:false}).limit(12)
  ]);
  const loadError=favoritesResult.error||historyResult.error||reviewsResult.error;
  if(loadError){showToast(`${t("Unable to load profile:")} ${loadError.message}`);return;}
  const favoriteGames=(favoritesResult.data||[]).map(item=>games.find(game=>game.id===item.game_id)).filter(Boolean);
  const historyGames=(historyResult.data||[]).map(item=>games.find(game=>game.id===item.game_id)).filter(Boolean);
  const reviews=reviewsResult.data||[];
  const averageRating=reviews.length?reviews.reduce((sum,review)=>sum+Number(review.rating||0),0)/reviews.length:0;
  const displayName=profile.display_name||profile.email?.split("@")[0]||t("Player");
  const avatar=externalUrl(profile.avatar_url);
  const banner=externalUrl(profile.banner_url);
  const website=externalUrl(profile.website_url);
  const publicLink=`${location.origin}/${profileUrl(profile).replace(/^#/,"")}`;
  app.innerHTML=`<section class="profile-page">
    <header class="profile-hero" style="${banner?`--profile-banner:url('${banner}')`:""}">
      <div class="profile-hero-overlay"></div>
      <div class="profile-identity">
        <span class="profile-avatar" style="${avatar?`background-image:url('${avatar}')`:""}">${avatar?"":escapeHTML(profileInitial(displayName))}</span>
        <div><span class="profile-kicker">GAMEEXORA PLAYER</span><h1>${escapeHTML(displayName)}</h1><p>@${escapeHTML(profile.profile_slug||profile.id.slice(0,8))} · ${escapeHTML(t("Member since"))} ${escapeHTML(dateLabel(profile.created_at))}</p></div>
      </div>
      ${isOwn?`<button class="profile-edit-button" type="button" data-profile-edit>${escapeHTML(t("Edit profile"))}</button>`:`<button class="profile-share-button" type="button" data-copy-profile>${escapeHTML(t("Share profile"))}</button>`}
    </header>
    <div class="profile-layout">
      <aside class="profile-sidebar">
        <section class="profile-panel"><span class="profile-panel-label">${escapeHTML(t("About"))}</span><p>${escapeHTML(profile.bio||t("This player has not added a bio yet."))}</p>${profile.country?`<small>${escapeHTML(t("Country"))}: ${escapeHTML(profile.country)}</small>`:""}${website?`<a href="${website}" target="_blank" rel="noopener noreferrer">${escapeHTML(t("Website"))} ↗</a>`:""}</section>
        <section class="profile-panel"><span class="profile-panel-label">${escapeHTML(t("Favorite genres"))}</span><div class="profile-tags">${profile.favorite_genres?.length?profile.favorite_genres.map(value=>`<span>${escapeHTML(value)}</span>`).join(""):`<p>${escapeHTML(t("No preferences added."))}</p>`}</div></section>
        <section class="profile-panel"><span class="profile-panel-label">${escapeHTML(t("Favorite platforms"))}</span><div class="profile-tags">${profile.favorite_platforms?.length?profile.favorite_platforms.map(value=>`<span>${escapeHTML(value)}</span>`).join(""):`<p>${escapeHTML(t("No preferences added."))}</p>`}</div></section>
      </aside>
      <div class="profile-content">
        <section class="profile-stats">
          <article><strong>${favoriteGames.length}</strong><span>${escapeHTML(t("Favorites"))}</span></article>
          <article><strong>${historyGames.length}</strong><span>${escapeHTML(t("Recently viewed"))}</span></article>
          <article><strong>${reviews.length}</strong><span>${escapeHTML(t("Reviews"))}</span></article>
          <article><strong>${averageRating?averageRating.toFixed(1):"—"}</strong><span>${escapeHTML(t("Average rating"))}</span></article>
        </section>
        ${isOwn?`<section class="profile-panel profile-editor" id="profileEditor" hidden><div class="profile-panel-heading"><div><span class="profile-panel-label">${escapeHTML(t("Profile settings"))}</span><h2>${escapeHTML(t("Edit profile"))}</h2></div></div><form id="profileEditForm">
          <label>${escapeHTML(t("Display name"))}<input name="display_name" maxlength="60" value="${escapeHTML(profile.display_name||"")}" required></label>
          <label>${escapeHTML(t("About"))}<textarea name="bio" maxlength="500" rows="4">${escapeHTML(profile.bio||"")}</textarea></label>
          <label>${escapeHTML(t("Country"))}<input name="country" maxlength="80" value="${escapeHTML(profile.country||"")}" ></label>
          <label>${escapeHTML(t("Website"))}<input name="website_url" type="url" value="${escapeHTML(profile.website_url||"")}" placeholder="https://..."></label>
          <label>${escapeHTML(t("Avatar URL"))}<input name="avatar_url" type="url" value="${escapeHTML(profile.avatar_url||"")}" placeholder="https://..."></label>
          <label>${escapeHTML(t("Upload avatar"))}<input name="avatar_file" type="file" accept="image/jpeg,image/png,image/webp,image/avif"></label>
          <label>${escapeHTML(t("Banner URL"))}<input name="banner_url" type="url" value="${escapeHTML(profile.banner_url||"")}" placeholder="https://..."></label>
          <label>${escapeHTML(t("Upload banner"))}<input name="banner_file" type="file" accept="image/jpeg,image/png,image/webp,image/avif"></label>
          <label>${escapeHTML(t("Favorite genres"))}<textarea name="favorite_genres" rows="3" placeholder="${escapeHTML(t("One item per line"))}">${escapeHTML(profile.favorite_genres?.join("\n")||"")}</textarea></label>
          <label>${escapeHTML(t("Favorite platforms"))}<textarea name="favorite_platforms" rows="3" placeholder="${escapeHTML(t("One item per line"))}">${escapeHTML(profile.favorite_platforms?.join("\n")||"")}</textarea></label>
          <label class="profile-checkbox"><input name="is_public" type="checkbox" ${profile.is_public?"checked":""}><span>${escapeHTML(t("Show this profile publicly"))}</span></label>
          <button class="primary-button" type="submit">${escapeHTML(t("Save profile"))}</button>
        </form></section>`:""}
        <section class="profile-panel"><div class="profile-panel-heading"><div><span class="profile-panel-label">${escapeHTML(t("Game collection"))}</span><h2>${escapeHTML(t("Favorite games"))}</h2></div><a href="#/catalog">${escapeHTML(t("Explore games"))} ↗</a></div><div class="profile-game-grid">${favoriteGames.length?favoriteGames.map(game=>card(game,0)).join(""):`<p>${escapeHTML(t("No favorite games yet."))}</p>`}</div></section>
        <section class="profile-panel"><div class="profile-panel-heading"><div><span class="profile-panel-label">${escapeHTML(t("Activity"))}</span><h2>${escapeHTML(t("Recently viewed"))}</h2></div></div><div class="profile-game-grid">${historyGames.length?historyGames.map(game=>card(game,0)).join(""):`<p>${escapeHTML(t("No recently viewed games yet."))}</p>`}</div></section>
        <section class="profile-panel"><div class="profile-panel-heading"><div><span class="profile-panel-label">${escapeHTML(t("Community"))}</span><h2>${escapeHTML(t("Player reviews"))}</h2></div></div><div class="profile-review-list">${reviews.length?reviews.map(review=>`<article><div><strong>${escapeHTML(review.games?.title||t("Game"))}</strong><span>★ ${review.rating}/5</span></div><p>${escapeHTML(review.review_text)}</p><small>${escapeHTML(dateLabel(review.created_at))}</small></article>`).join(""):`<p>${escapeHTML(t("No published reviews yet."))}</p>`}</div></section>
      </div>
    </div>
    <span class="visually-hidden" data-profile-link>${escapeHTML(publicLink)}</span>
  </section>`;
  document.querySelector("[data-profile-edit]")?.addEventListener("click",()=>document.querySelector("#profileEditor").hidden=false);
  document.querySelector("[data-copy-profile]")?.addEventListener("click",async()=>{
    try {await navigator.clipboard.writeText(publicLink);showToast(t("Profile link copied."));}
    catch {showToast(t("Unable to copy profile link."));}
  });
  document.querySelector("#profileEditForm")?.addEventListener("submit",event=>saveProfilePage(event));
  setupPremiumEffects();
}

async function saveProfilePage(event) {
  event.preventDefault();
  const form=event.currentTarget;
  const button=form.querySelector('[type="submit"]');
  const displayName=form.elements.display_name.value.trim();
  const bio=form.elements.bio.value.trim();
  const country=form.elements.country.value.trim();
  let websiteUrl=form.elements.website_url.value.trim();
  let avatarUrl=form.elements.avatar_url.value.trim();
  let bannerUrl=form.elements.banner_url.value.trim();
  const avatarFile=form.elements.avatar_file.files?.[0];
  const bannerFile=form.elements.banner_file.files?.[0];
  const favoriteGenres=form.elements.favorite_genres.value.split(/\n|,/).map(value=>value.trim()).filter(Boolean).slice(0,12);
  const favoritePlatforms=form.elements.favorite_platforms.value.split(/\n|,/).map(value=>value.trim()).filter(Boolean).slice(0,12);
  if(!displayName||displayName.length>60){showToast(t("Display name must be between 1 and 60 characters."));return;}
  for(const [value,label] of [[websiteUrl,t("Website")],[avatarUrl,t("Avatar URL")],[bannerUrl,t("Banner URL")]]) {
    if(!value)continue;
    try {const url=new URL(value);if(!["http:","https:"].includes(url.protocol))throw new Error();}
    catch {showToast(`${label}: ${t("Use a valid HTTP or HTTPS URL.")}`);return;}
  }
  for(const file of [avatarFile,bannerFile]) {
    if(file&&(!["image/jpeg","image/png","image/webp","image/avif"].includes(file.type)||file.size>10*1024*1024)){showToast(t("Choose a supported image under 10 MB."));return;}
  }
  button.disabled=true;
  try {
    if(avatarFile) {
      const optimized=await optimizeImageFile(avatarFile);
      const path=`avatars/${signedInUser.id}/${crypto.randomUUID()}.${optimized.name.split(".").pop()}`;
      const upload=await publicClient.storage.from("game-assets").upload(path,optimized,{cacheControl:"31536000",upsert:false,contentType:optimized.type});
      if(upload.error)throw upload.error;
      avatarUrl=publicClient.storage.from("game-assets").getPublicUrl(path).data.publicUrl;
    }
    if(bannerFile) {
      const optimized=await optimizeImageFile(bannerFile);
      const path=`banners/${signedInUser.id}/${crypto.randomUUID()}.${optimized.name.split(".").pop()}`;
      const upload=await publicClient.storage.from("game-assets").upload(path,optimized,{cacheControl:"31536000",upsert:false,contentType:optimized.type});
      if(upload.error)throw upload.error;
      bannerUrl=publicClient.storage.from("game-assets").getPublicUrl(path).data.publicUrl;
    }
    let {error}=await publicClient.rpc("update_my_profile",{
      profile_display_name:displayName,
      profile_avatar_url:avatarUrl,
      profile_banner_url:bannerUrl,
      profile_bio:bio,
      profile_website_url:websiteUrl,
      profile_country:country,
      profile_is_public:form.elements.is_public.checked,
      profile_favorite_genres:favoriteGenres,
      profile_favorite_platforms:favoritePlatforms
    });
    if(error&&error.code==="PGRST202") {
      ({error}=await publicClient.rpc("update_my_profile",{
        profile_display_name:displayName,
        profile_avatar_url:avatarUrl
      }));
    }
    if(error)throw error;
    showToast(t("Profile updated."));
    await renderProfilePage();
  } catch(error) {
    showToast(`${t("Profile update failed:")} ${error.message}`);
  } finally {
    button.disabled=false;
  }
}

function setupPremiumEffects() {
  app.removeAttribute("aria-busy");
  document.body.classList.add("page-ready");
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  revealObserver?.disconnect();
  revealObserver=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },{rootMargin:"0px 0px -8%",threshold:.08});
  app.querySelectorAll(".reveal,.game-card").forEach((element,index)=>{
    element.classList.add("reveal");
    element.style.setProperty("--reveal-delay",`${Math.min(index%4,3)*70}ms`);
    revealObserver.observe(element);
  });
}

function updateHeroParallax() {
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  cancelAnimationFrame(parallaxFrame);
  parallaxFrame=requestAnimationFrame(()=>{
    const hero=document.querySelector(".hero");
    if(!hero)return;
    const offset=Math.min(window.scrollY,hero.offsetHeight)*.08;
    hero.querySelector(".hero-media")?.style.setProperty("--parallax-offset",`${offset}px`);
  });
}

async function loadPublishedGames(includePremiumFields=false) {
  const premiumFields="rating,features,is_upcoming,download_count,meta_title,meta_description";
  const baseFields="id,title,slug,short_description,description,cover_url,background_url,release_date,developer,publisher,age_rating,price,status,is_featured,is_trending,is_popular,is_new_release,created_at,view_count,game_categories(categories(name)),game_platforms(platforms(name))";
  return publicClient.from("games").select(includePremiumFields?`${baseFields},${premiumFields}`:baseFields).eq("status","published").order("created_at",{ascending:false});
}

async function loadPublicData() {
  if(publicDataLoaded)return;
  loadRecentlyViewed();
  publicClient=getSupabaseClient();
  if(!publicClient){backendDataActive=false;return;}
  if(!publicAuthListenerRegistered) {
    publicAuthListenerRegistered=true;
    publicClient.auth.onAuthStateChange((_event,session)=>{
      signedInUser=session?.user||null;
      document.querySelector("#accountButton").textContent=signedInUser?"Profil":"Giriş yap";
      syncReviewLoginAction();
      favoriteGameIds=new Set();
      updateFavoriteButtons();
      if(signedInUser)void loadFavoriteIds().catch(error=>console.error("Could not load favorites:",error.message));
    });
    const {data:{session},error:authError}=await publicClient.auth.getSession();
    if(authError&&authError.message!=="Auth session missing!")console.error("Could not check the current account:",authError.message);
    signedInUser=session?.user||null;
    document.querySelector("#accountButton").textContent=signedInUser?"Profil":"Giriş yap";
    syncReviewLoginAction();
    if(signedInUser)await loadFavoriteIds();
  }
  const settingsResult=await publicClient.from("website_settings").select("setting_key,setting_value");
  if(settingsResult.error)throw settingsResult.error;
  publicSettings=Object.fromEntries((settingsResult.data||[]).map(setting=>[setting.setting_key,setting.setting_value]));
  const premiumSchemaReady=publicSettings["platform.premium"]===true;
  const [gameResult,bannerResult,sectionResult,categoryResult,platformResult,newsResult,reviewResult]=await Promise.all([
    loadPublishedGames(premiumSchemaReady),
    publicClient.from("banners").select("id,title,description,image_url,mobile_image_url,destination_url,button_text,display_order").eq("is_active",true).order("display_order"),
    publicClient.from("homepage_sections").select("id,title,section_key,game_ids,is_active,display_order").eq("is_active",true).order("display_order"),
    publicClient.from("categories").select("id,name,display_order").eq("is_active",true).order("display_order"),
    publicClient.from("platforms").select("id,name,display_order").eq("is_active",true).order("display_order"),
    publicClient.from("news").select("id,title,slug,summary,content,cover_url,status,is_featured,published_at,created_at").eq("status","published").order("published_at",{ascending:false}),
    publicClient.from("reviews").select("game_id,rating").eq("status","published")
  ]);
  const failure=[gameResult,bannerResult,sectionResult,categoryResult,platformResult,newsResult,reviewResult].find(result=>result.error);
  if(failure)throw failure.error;
  const reviewStats=new Map();
  (reviewResult.data||[]).forEach(review=>{
    const current=reviewStats.get(review.game_id)||{total:0,count:0};
    current.total+=Number(review.rating)||0;
    current.count+=1;
    reviewStats.set(review.game_id,current);
  });
  games=(gameResult.data||[]).map(game=>{
    const genres=(game.game_categories||[]).map(item=>t(localizedContent(item.categories,"name"))).filter(Boolean);
    const platforms=(game.game_platforms||[]).map(item=>t(localizedContent(item.platforms,"name"))).filter(Boolean);
    const stats=reviewStats.get(game.id);
    const communityRating=stats?.count?stats.total/stats.count:0;
    const releaseDate=game.release_date?new Date(`${game.release_date}T00:00:00`):null;
    return {
      ...game,id:game.id,title:localizedContent(game,"title"),short_description:localizedContent(game,"short_description"),
      description:localizedContent(game,"description")||localizedContent(game,"short_description"),cover:game.cover_url,hero:game.background_url||game.cover_url,
      genre:genres[0]||"",genres,platform:platforms.join(" · "),
      rating:Number(game.rating)||Number(communityRating.toFixed(1)),
      features:Array.isArray(game.features)?game.features.filter(feature=>typeof feature==="string"&&feature.trim()).slice(0,8):[],
      is_upcoming:Boolean(game.is_upcoming)||(releaseDate?releaseDate.getTime()>Date.now():false),
      download_count:Number(game.download_count)||0,
      meta_title:game.meta_title||"",
      meta_description:game.meta_description||""
    };
  });
  activeBanners=bannerResult.data||[];
  publicSections=(sectionResult.data||[]).map(section=>({
    ...section,
    games:section.game_ids?.length?section.game_ids.map(id=>games.find(game=>game.id===id)).filter(Boolean):
      games.filter(game=>section.section_key==="featured"?game.is_featured:section.section_key==="trending"?game.is_trending:section.section_key==="popular"?game.is_popular:section.section_key==="recent"?game.is_new_release:false)
  }));
  publicCategories=categoryResult.data||[];
  publicPlatforms=platformResult.data||[];
  publicNews=newsResult.data||[];
  renderNotifications();
  const settingValue=key=>localizedValue(publicSettings[key]);
  document.title=t(settingValue("seo.title")||settingValue("site.name")||"GAMEEXORA");
  let descriptionMeta=document.querySelector('meta[name="description"]');
  if(!descriptionMeta){descriptionMeta=document.createElement("meta");descriptionMeta.name="description";document.head.append(descriptionMeta);}
  descriptionMeta.content=settingValue("seo.description")||settingValue("site.description");
  const brandName=settingValue("site.name");
  if(brandName)document.querySelectorAll(".brand-name").forEach(node=>node.textContent=brandName);
  const logo=externalUrl(settingValue("site.logo_url"));
  const mark=document.querySelector(".brand-mark");
  if(mark)mark.innerHTML=logo?`<img src="${logo}" alt="">`:"GX";
  const favicon=externalUrl(settingValue("site.favicon_url"));
  if(favicon){let icon=document.querySelector('link[rel="icon"]');if(!icon){icon=document.createElement("link");icon.rel="icon";document.head.append(icon);}icon.href=favicon;}
  isMaintenanceMode=Boolean(publicSettings["site.maintenance"]?.enabled);
  backendDataActive=true;
  publicDataLoaded=true;
}

async function loadAdvertisingSettings() {
  const client=getSupabaseClient();
  if(!client)return;
  const {data,error}=await client.from("website_settings").select("setting_value").eq("setting_key","advertising").maybeSingle();
  if(error)throw error;
  publicSettings.advertising=data?.setting_value||{};
}

async function trackPublicView(path,gameId) {
  if(!publicClient)return;
  const result=await publicClient.rpc("record_site_view",{viewed_path:path});
  if(result.error){console.error("Could not record site view:",result.error.message);return;}
  if(gameId) {
    const gameView=await publicClient.rpc("record_game_view",{game_uuid:gameId});
    if(gameView.error)console.error("Could not record game view:",gameView.error.message);
  }
}

function card(game, index) {
  const title=localizedContent(game,"title")||game.title;
  const cover=externalUrl(game.cover);
  const genre=game.genres?.[0]||game.genre;
  const rating=Number(game.rating||0);
  return `<article class="game-card">
    <button class="favorite-toggle${favoriteGameIds.has(game.id)?" is-favorite":""}" type="button" data-favorite-game="${escapeHTML(game.id)}" aria-pressed="${favoriteGameIds.has(game.id)}" aria-label="${escapeHTML(favoriteGameIds.has(game.id)?t("Remove from favorites"):t("Add to favorites"))}">♥</button>
    <a href="#/game/${escapeHTML(game.id)}" aria-label="${escapeHTML(title)}">
      <div class="card-media">
        ${cover?`<img src="${cover}" alt="${escapeHTML(title)} ${escapeHTML(t("kapak görseli"))}" width="320" height="400" loading="lazy" decoding="async" />`:`<span class="card-media-placeholder" aria-label="${escapeHTML(t("Game artwork unavailable"))}">GX</span>`}
        <span class="card-index">${String(index + 1).padStart(2,"0")}</span>
      </div>
    </a>
    <div class="card-info">
      <h3><a href="#/game/${escapeHTML(game.id)}">${escapeHTML(title)}</a></h3>
      <div class="card-meta"><span>${escapeHTML(game.platform||t("Platform"))}</span>${genre?`<span>${escapeHTML(genre)}</span>`:""}${rating?`<strong aria-label="${escapeHTML(`${rating.toFixed(1)} / 5`)}">★ ${rating.toFixed(1)}</strong>`:""}</div>
    </div>
  </article>`;
}

function refreshLocalizedGameData() {
  games=games.map(game=>{
    const genres=(game.game_categories||[]).map(item=>t(localizedContent(item.categories,"name"))).filter(Boolean);
    const platforms=(game.game_platforms||[]).map(item=>t(localizedContent(item.platforms,"name"))).filter(Boolean);
    return {
      ...game,
      title:localizedContent(game,"title"),
      short_description:localizedContent(game,"short_description"),
      description:localizedContent(game,"description")||localizedContent(game,"short_description"),
      genre:genres[0]||"",
      genres,
      platform:platforms.join(" · ")
    };
  });
}

function renderGameSection(title,games,link,options={}) {
  if(!games.length)return "";
  const id=options.id?` id="${escapeHTML(options.id)}"`:"";
  return `<section class="content-section reveal"${id}><div class="section-head"><div><span class="section-kicker">${escapeHTML(options.kicker||"GAMEEXORA")}</span><h2 class="section-title">${escapeHTML(t(title))}</h2></div><a class="section-link" href="${escapeHTML(link)}">${escapeHTML(t("View all"))} ↗</a></div><div class="game-grid">${games.slice(0,options.limit||4).map(card).join("")}</div></section>`;
}

function home() {
  if (backendDataActive) return databaseHome();
  app.innerHTML=`<section class="public-empty"><span class="eyebrow">GAMEEXORA / SETUP REQUIRED</span><h1>Connect the live catalogue.</h1><p>The public store is disabled until Supabase is configured. Add the project URL and public anon key to <code>.env.local</code>, apply <code>supabase/schema.sql</code>, then visit <code>/admin</code> to publish games. No demo records are shown as live content.</p></section>`;
}

function databaseHome() {
  if (!games.length) {
    app.innerHTML = `<section class="empty-state public-empty"><div><span class="eyebrow">GAMEEXORA</span><h1>Yeni dünyalar<br>yakında.</h1><p>Henüz yayınlanmış oyun bulunmuyor.</p></div></section>`;
    return;
  }
  if(isMaintenanceMode) {
    const maintenanceMessage=localizedValue(publicSettings["site.maintenance"]?.message)||t("We will be back shortly.");
    app.innerHTML=`<section class="public-empty"><span class="eyebrow">GAMEEXORA</span><h1>${escapeHTML(t("Temporarily offline."))}</h1><p>${escapeHTML(maintenanceMessage)}</p></section>`;
    return;
  }
  const hero=games.find(game=>game.is_featured)||games[0];
  const banner=activeBanners[0];
  const heroImage=banner?.image_url||"";
  const headline=localizedContent(banner,"title")||hero.title;
  const description=localizedContent(banner,"description")||hero.description;
  const heroTarget=banner?.destination_url?(banner.destination_url.startsWith("#/")?escapeHTML(banner.destination_url):externalUrl(banner.destination_url)||`#/game/${escapeHTML(hero.id)}`):`#/game/${escapeHTML(hero.id)}`;
  const customSections=publicSections.map(section=>({
    ...section,
    games:section.game_ids?.length?section.game_ids.map(id=>games.find(game=>game.id===id)).filter(Boolean):section.games||[]
  })).filter(section=>section.is_active!==false&&section.games.length);
  const customByKey=Object.fromEntries(customSections.map(section=>[section.section_key,section]));
  const featuredGames=customByKey.featured?.games||games.filter(game=>game.is_featured);
  const trendingGames=customByKey.trending?.games||games.filter(game=>game.is_trending).sort((a,b)=>b.view_count-a.view_count);
  const popularGames=customByKey.popular?.games||games.filter(game=>game.is_popular).sort((a,b)=>b.view_count-a.view_count);
  const latestGames=customByKey.recent?.games||[...games].sort((a,b)=>new Date(b.created_at)-new Date(a.created_at));
  const editorChoice=[...games].filter(game=>game.is_featured||game.rating>=4.5).sort((a,b)=>b.rating-a.rating);
  const upcomingGames=[...games].filter(game=>game.is_upcoming).sort((a,b)=>String(a.release_date||"9999").localeCompare(String(b.release_date||"9999")));
  const freeGames=games.filter(game=>Number(game.price||0)===0);
  const downloadedGames=[...games].sort((a,b)=>b.download_count-a.download_count);
  const platformSections=publicPlatforms.map(platform=>{
    const name=t(localizedContent(platform,"name"));
    return {name,games:games.filter(game=>String(game.platform||"").split(" · ").includes(name))};
  }).filter(section=>section.games.length).slice(0,6);
  const genreSections=publicCategories.map(category=>{
    const name=t(localizedContent(category,"name"));
    return {name,games:games.filter(game=>game.genres?.includes(name))};
  }).filter(section=>section.games.length).slice(0,6);
  const recentlyViewed=recentlyViewedIds.map(id=>games.find(game=>game.id===id)).filter(Boolean);
  const latestNews=publicNews.slice(0,3);
  const discoveryCategories=publicCategories.slice(0,6);
  const discoveryPlatforms=publicPlatforms.slice(0,6);
  const adConfig=publicSettings.advertising;
  const coreSections=[
    renderGameSection("Featured Games",featuredGames,"#/catalog?featured=1",{kicker:"CURATED",id:"featured-games"}),
    renderGameSection("Trending Games",trendingGames,"#/catalog?sort=popular",{kicker:"MOST ACTIVE",id:"trending-games"}),
    renderGameSection("Popular Games",popularGames,"#/catalog?sort=popular",{kicker:"COMMUNITY FAVORITES",id:"popular-games"}),
    renderGameSection("Latest Games",latestGames,"#/catalog?sort=recent",{kicker:"NEW RELEASES",id:"latest-games"}),
    renderGameSection("Editor's Choice",editorChoice,"#/catalog?editor=1",{kicker:"GAMEEXORA PICKS",id:"editor-choice"}),
    renderGameSection("Upcoming Games",upcomingGames,"#/catalog?upcoming=1",{kicker:"COMING SOON",id:"upcoming-games"}),
    renderGameSection("Free Games",freeGames,"#/catalog?price=free",{kicker:"FREE TO PLAY",id:"free-games"}),
    renderGameSection("Most Downloaded",downloadedGames.filter(game=>game.download_count>0),"#/catalog?sort=downloaded",{kicker:"TOP DOWNLOADS",id:"most-downloaded"}),
    renderGameSection("Recently Viewed",recentlyViewed,"#/catalog",{kicker:"YOUR HISTORY",id:"recently-viewed"})
  ].filter(Boolean).join("");
  const platformContent=platformSections.map(section=>renderGameSection(section.name,section.games,`#/catalog?platform=${encodeURIComponent(slugify(section.name))}`,{kicker:"BY PLATFORM"})).join("");
  const genreContent=genreSections.map(section=>renderGameSection(section.name,section.games,`#/catalog?category=${encodeURIComponent(slugify(section.name))}`,{kicker:"BY GENRE"})).join("");
  const newsContent=latestNews.length?`<section class="content-section reveal"><div class="section-head"><div><span class="section-kicker">GAMEEXORA JOURNAL</span><h2 class="section-title">${escapeHTML(t("Latest gaming news"))}</h2></div><a class="section-link" href="#/news">${escapeHTML(t("View all"))} ↗</a></div><div class="news-grid home-news-grid">${latestNews.map(article=>`<article class="news-card"><a href="#/news/${encodeURIComponent(article.slug)}"><div class="news-card-image" style="background-image:${imageUrl(article.cover_url)}"></div><div class="news-card-copy"><h2>${escapeHTML(localizedContent(article,"title"))}</h2><p>${escapeHTML(localizedContent(article,"summary"))}</p><small>${dateLabel(article.published_at||article.created_at)}</small></div></a></article>`).join("")}</div></section>`:"";
  const discoveryContent=(discoveryCategories.length||discoveryPlatforms.length)?`<section class="discovery-strip" aria-label="${escapeHTML(t("Browse games"))}">
    ${discoveryCategories.length?`<div><span>${escapeHTML(t("Browse by category"))}</span><div class="discovery-links">${discoveryCategories.map(category=>`<a href="#/catalog?category=${encodeURIComponent(slugify(localizedContent(category,"name"))) }">${escapeHTML(t(localizedContent(category,"name")))}</a>`).join("")}</div></div>`:""}
    ${discoveryPlatforms.length?`<div><span>${escapeHTML(t("Browse by platform"))}</span><div class="discovery-links">${discoveryPlatforms.map(platform=>`<a href="#/catalog?platform=${encodeURIComponent(slugify(localizedContent(platform,"name"))) }">${escapeHTML(t(localizedContent(platform,"name")))}</a>`).join("")}</div></div>`:""}
  </section>`:"";
  const heroShowcase=[...games].sort((a,b)=>Number(b.view_count||0)-Number(a.view_count||0)).slice(0,3);
  app.innerHTML=`<section class="hero">
    <div class="hero-media" aria-hidden="true">${heroImage?`<picture><source media="(max-width: 760px)" srcset="${externalUrl(banner?.mobile_image_url)||externalUrl(heroImage)}"><img class="hero-image" src="${externalUrl(heroImage)}" alt="" width="1920" height="1080" fetchpriority="high" decoding="async"></picture>`:""}</div>
    <div class="hero-content"><span class="eyebrow">${escapeHTML(t(banner?"Featured banner":"Featured game"))}</span>
      <h1>${escapeHTML(headline)}</h1><p class="detail-description">${escapeHTML(description||"")}</p>
      <div class="hero-actions"><a class="primary-button" href="${escapeHTML(heroTarget)}">${escapeHTML(localizedContent(banner,"button_text")||t("Explore now"))} <span>↗</span></a><a class="secondary-button" href="#/game/${escapeHTML(hero.id)}">${escapeHTML(t("View game"))}</a></div>
    </div>
    ${heroShowcase.length?`<aside class="hero-showcase" aria-label="${escapeHTML(t("Featured Games"))}">${heroShowcase.map((game,index)=>`<a href="#/game/${escapeHTML(game.id)}" class="hero-showcase-card"><img src="${externalUrl(game.cover)}" alt="" loading="${index===0?"eager":"lazy"}" decoding="async"><span><b>${escapeHTML(game.title)}</b><small>${game.rating?`★ ${Number(game.rating).toFixed(1)} · `:""}${escapeHTML(game.platform||t("Game"))}</small></span></a>`).join("")}</aside>`:""}
    <div class="hero-count"><strong>01</strong><div class="hero-progress"></div><span>${String(activeBanners.length||games.length).padStart(2,"0")}</span></div>
    ${activeBanners.length>1?`<div class="hero-banner-controls" aria-label="${escapeHTML(t("Homepage banners"))}">${activeBanners.map((_,index)=>`<button data-banner="${index}" aria-label="${escapeHTML(t("Show banner"))} ${index+1}" class="${index===0?"active":""}"></button>`).join("")}</div>`:""}
  </section>${renderAdSlot("home_after_hero",adConfig)}
  ${discoveryContent}
  ${coreSections}
  ${renderAdSlot("home_below_collections",adConfig)}
  ${platformContent}
  ${genreContent}
  ${newsContent}`;
  setupBannerRotation(hero);
}

function setupBannerRotation(defaultGame) {
  clearInterval(bannerRotationTimer);
  if(activeBanners.length<2||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const hero=document.querySelector(".hero");
  let index=0;
  const showBanner=next=>{
    index=(next+activeBanners.length)%activeBanners.length;
    const banner=activeBanners[index];
    const image=document.querySelector(".hero-image");
    const mobileSource=document.querySelector(".hero-media source");
    const title=document.querySelector(".hero h1");
    const description=document.querySelector(".hero-content .detail-description");
    const link=document.querySelector(".hero-actions .primary-button");
    if(image){const nextImage=externalUrl(banner.image_url);const nextMobile=externalUrl(banner.mobile_image_url)||nextImage;if(nextImage){image.src=nextImage;if(mobileSource)mobileSource.srcset=nextMobile;}else{image.removeAttribute("src");}}
    if(title)title.textContent=localizedContent(banner,"title")||defaultGame.title;
    if(description)description.textContent=localizedContent(banner,"description")||defaultGame.description||"";
    if(link){link.href=banner.destination_url?.startsWith("#/")?banner.destination_url:externalUrl(banner.destination_url)||`#/game/${defaultGame.id}`;link.textContent=`${localizedContent(banner,"button_text")||t("Explore now")} ↗`;}
    document.querySelectorAll("[data-banner]").forEach((button,buttonIndex)=>button.classList.toggle("active",buttonIndex===index));
    const count=document.querySelector(".hero-count strong");if(count)count.textContent=String(index+1).padStart(2,"0");
  };
  hero?.querySelectorAll("[data-banner]").forEach(button=>button.addEventListener("click",()=>showBanner(Number(button.dataset.banner))));
  hero?.addEventListener("mouseenter",()=>clearInterval(bannerRotationTimer));
  hero?.addEventListener("mouseleave",()=>{bannerRotationTimer=setInterval(()=>showBanner(index+1),6500);});
  bannerRotationTimer=setInterval(()=>showBanner(index+1),6500);
}

function renderNews(slug="") {
  const items=slug?publicNews.filter(article=>article.slug===slug):publicNews;
  if(slug) {
    const article=items[0];
    if(!article){app.innerHTML=`<section class="public-empty"><h1>${escapeHTML(t("Article not found."))}</h1><a href="#/news">${escapeHTML(t("Back to news"))}</a></section>`;return;}
    app.innerHTML=`<article class="news-article"><a class="section-link" href="#/news">${escapeHTML(t("← All news"))}</a><div class="news-cover" style="background-image:${imageUrl(article.cover_url)}"></div><p class="eyebrow">GAMEEXORA / NEWS</p><h1>${escapeHTML(localizedContent(article,"title"))}</h1><p class="news-summary">${escapeHTML(localizedContent(article,"summary"))}</p><small>${dateLabel(article.published_at||article.created_at)}</small><div class="news-content">${escapeHTML(localizedContent(article,"content"))}</div>${renderAdSlot("news_after_article",publicSettings.advertising)}</article>`;
    return;
  }

  const cards=items.map(article=>`<article class="news-card"><a href="#/news/${encodeURIComponent(article.slug)}"><div class="news-card-image" style="background-image:${imageUrl(article.cover_url)}"></div><div class="news-card-copy">${article.is_featured?`<span class="eyebrow">${escapeHTML(t("FEATURED"))}</span>`:""}<h2>${escapeHTML(localizedContent(article,"title"))}</h2><p>${escapeHTML(localizedContent(article,"summary"))}</p><small>${dateLabel(article.published_at||article.created_at)}</small></div></a></article>`);
  const newsCards=cards.length>6?[...cards.slice(0,6).map((card,index)=>`${card}${index===5?renderAdSlot("news_inline",publicSettings.advertising):""}`),...cards.slice(6)].join(""):cards.join("");
  app.innerHTML=`<section class="catalog-page"><header class="catalog-head"><span class="eyebrow">GAMEEXORA JOURNAL</span><h1>${escapeHTML(t("Gaming news"))}</h1></header><div class="news-grid">${newsCards||`<div class="empty-state">${escapeHTML(t("No published articles yet."))}</div>`}</div></section>`;
}

function renderNotFound() {
  app.innerHTML=`<section class="public-empty not-found"><span class="eyebrow">404 / GAMEEXORA</span><h1>${escapeHTML(t("Page not found"))}</h1><p>${escapeHTML(t("The page you requested does not exist or has moved."))}</p><a class="primary-button" href="#/">${escapeHTML(t("Back to homepage"))}</a></section>`;
}

const aboutContent = {
  tr: {
    title: "Hakkımızda – GAMEEXORA",
    heading: "Hakkımızda",
    tagline: "GAMEEXORA – Oyun dünyasını keşfetmenin yeni adresi!",
    intro: "GAMEEXORA, farklı platformlardaki oyunları bir araya getiren; oyun tutkunları için oluşturulmuş modern bir oyun keşif ve bilgi platformudur.",
    purpose: "Amacımız, kullanıcıların sevdikleri oyunları kolayca bulabilecekleri, oyunlar hakkında ayrıntılı bilgi edinebilecekleri ve mevcut ücretsiz oyun fırsatlarını tek bir platformdan keşfedebilecekleri rahat ve erişilebilir bir ortam sunmaktır.",
    gamesHeading: "Oyun dünyası tek bir adreste",
    gamesIntro: "GAMEEXORA’da farklı kategoriler ve cihazlar için geniş bir oyun kataloğu sunulur:",
    platforms: ["PC oyunları", "Android oyunları", "iOS oyunları", "PlayStation 1, 2, 3, 4 ve 5", "Xbox oyunları"],
    gamesDescription: "Kullanıcılar oyunları kategoriye, platforma ve diğer özelliklere göre arayabilir; oyun açıklamalarını, görsellerini, videolarını ve ek bilgilerini inceleyebilir.",
    freeHeading: "Ücretsiz oyun kaynakları",
    freeIntro: "GAMEEXORA, kullanıcıların ücretsiz ve yasal olarak sunulan oyunları ve oyun kaynaklarını keşfetmelerine yardımcı olur.",
    freeDetails: "İndirme bağlantıları yalnızca oyunla eşleşen ve resmî ya da dağıtım izni bulunduğu ayrıca doğrulanan kaynaklar için yayımlanır. Harici sitelerin içeriği ve şartları ilgili işletmecilerin sorumluluğundadır.",
    missionHeading: "Misyonumuz",
    missionIntro: "Misyonumuz, oyun tutkunlarının aradıkları oyunları daha kolay bulmalarını sağlamak, oyun dünyasındaki yenilikleri takip etmek ve farklı platformlardaki oyunları tek bir katalogda bir araya getirmektir.",
    missionDetails: "GAMEEXORA, sürekli gelişen ve oyun topluluğunun ihtiyaçlarına göre güncellenen bir platform olmayı hedefler.",
    slogan: "GAMEEXORA – Keşfet. Oyna. Keyfini çıkar."
  },
  en: {
    title: "About Us – GAMEEXORA",
    heading: "About Us",
    tagline: "GAMEEXORA – A new destination for discovering the world of games!",
    intro: "GAMEEXORA is a modern game discovery and information platform that brings together games from various platforms for gaming enthusiasts.",
    purpose: "Our goal is to provide a convenient and accessible place where users can easily find the games they love, learn more about them, and discover available free gaming options—all in one platform.",
    gamesHeading: "The world of games in one place",
    gamesIntro: "GAMEEXORA features a broad catalog of games across different categories and devices:",
    platforms: ["PC Games", "Android Games", "iOS Games", "PlayStation 1, 2, 3, 4, and 5", "Xbox Games"],
    gamesDescription: "Users can search for games by category, platform, and other features, and explore game descriptions, images, videos, and additional information.",
    freeHeading: "Free game sources",
    freeIntro: "GAMEEXORA helps users discover games and game sources that are available for free and legally.",
    freeDetails: "Download links are published only for sources confirmed to match the game and to be official or authorized for distribution. External website content and terms remain the responsibility of their operators.",
    missionHeading: "Our mission",
    missionIntro: "Our mission is to help gaming enthusiasts find the games they are looking for more easily, keep up with news from the gaming world, and bring games from different platforms together in one catalog.",
    missionDetails: "GAMEEXORA aims to be a continuously evolving platform that adapts to the needs of the gaming community.",
    slogan: "GAMEEXORA – Discover. Play. Enjoy."
  },
  ru: {
    title: "О нас – GAMEEXORA",
    heading: "О нас",
    tagline: "GAMEEXORA — новое место для знакомства с миром игр!",
    intro: "GAMEEXORA — это современная платформа для поиска игр и получения информации о них, объединяющая игры с разных платформ для любителей видеоигр.",
    purpose: "Наша цель — создать удобную и доступную площадку, где пользователи смогут легко находить любимые игры, узнавать о них больше и открывать для себя доступные бесплатные игры в одном месте.",
    gamesHeading: "Мир игр в одном месте",
    gamesIntro: "В каталоге GAMEEXORA представлены игры для разных категорий и устройств:",
    platforms: ["Игры для ПК", "Игры для Android", "Игры для iOS", "PlayStation 1, 2, 3, 4 и 5", "Игры для Xbox"],
    gamesDescription: "Пользователи могут искать игры по категориям, платформам и другим характеристикам, а также знакомиться с описаниями, изображениями, видео и дополнительной информацией.",
    freeHeading: "Источники бесплатных игр",
    freeIntro: "GAMEEXORA помогает пользователям находить игры и игровые источники, которые доступны бесплатно и на законных основаниях.",
    freeDetails: "Ссылки на загрузку публикуются только для источников, соответствие которых игре и официальное разрешение на распространение отдельно подтверждены. За содержание и условия внешних сайтов отвечают их операторы.",
    missionHeading: "Наша миссия",
    missionIntro: "Наша миссия — помогать любителям игр быстрее находить нужные игры, следить за новостями игрового мира и объединять игры с разных платформ в одном каталоге.",
    missionDetails: "GAMEEXORA стремится стать постоянно развивающейся платформой, которая учитывает потребности игрового сообщества.",
    slogan: "GAMEEXORA — Открывай. Играй. Наслаждайся."
  },
  az: {
    title: "Haqqımızda – GAMEEXORA",
    heading: "Haqqımızda",
    tagline: "GAMEEXORA – Oyun dünyasını kəşf etməyin yeni ünvanı!",
    intro: "GAMEEXORA müxtəlif platformalardakı oyunları bir araya gətirən, oyun həvəskarları üçün yaradılmış müasir oyun kəşf və məlumat platformasıdır.",
    purpose: "Məqsədimiz istifadəçilərə sevdikləri oyunları asanlıqla tapmaq, oyunlar haqqında ətraflı məlumat əldə etmək və mövcud pulsuz oyun imkanlarını bir platformadan kəşf etmək üçün rahat və əlçatan mühit yaratmaqdır.",
    gamesHeading: "Oyun dünyası bir ünvanda",
    gamesIntro: "GAMEEXORA platformasında müxtəlif oyun kateqoriyaları və cihazlar üzrə geniş oyun kataloqu təqdim olunur:",
    platforms: ["PC Games", "Android Games", "iOS Games", "PlayStation 1, 2, 3, 4 və 5", "Xbox Games"],
    gamesDescription: "İstifadəçilər oyunları kateqoriyalara, platformalara və digər xüsusiyyətlərə görə axtara, oyun təsvirləri, şəkilləri, videoları və əlavə məlumatları ilə tanış ola bilərlər.",
    freeHeading: "Pulsuz oyun mənbələri",
    freeIntro: "GAMEEXORA istifadəçilərə pulsuz və qanuni şəkildə təqdim olunan oyunları və oyun mənbələrini kəşf etməyə kömək edir.",
    freeDetails: "Yükləmə keçidləri yalnız oyunla uyğunluğu və rəsmi və ya yayım icazəsi olan mənbə olduğu ayrıca təsdiqlənmiş hallarda dərc edilir. Xarici saytların məzmunu və şərtləri həmin saytların operatorlarının məsuliyyətindədir.",
    missionHeading: "Missiyamız",
    missionIntro: "Missiyamız oyun həvəskarlarının axtardıqları oyunları daha rahat tapmasını təmin etmək, oyun dünyasındakı yenilikləri izləmək və fərqli platformalardakı oyunları vahid kataloqda toplamaqdır.",
    missionDetails: "GAMEEXORA daim inkişaf edən və oyun icmasının ehtiyaclarına uyğun yenilənən platforma olmağı hədəfləyir.",
    slogan: "GAMEEXORA – Discover. Play. Enjoy."
  }
};

function renderAbout() {
  const content = aboutContent[getLocale()];
  document.title = content.title;
  app.innerHTML = `<article class="about-page">
    <header class="about-page-head">
      <span class="eyebrow">GAMEEXORA / ${escapeHTML(content.heading)}</span>
      <h1>${escapeHTML(content.heading)}</h1>
      <p class="about-lead"><strong>${escapeHTML(content.tagline)}</strong></p>
      <p>${escapeHTML(content.intro)}</p>
      <p>${escapeHTML(content.purpose)}</p>
    </header>
    <section class="about-section">
      <h2>${escapeHTML(content.gamesHeading)}</h2>
      <div><p>${escapeHTML(content.gamesIntro)}</p><ul>${content.platforms.map(platform=>`<li>${escapeHTML(platform)}</li>`).join("")}</ul><p>${escapeHTML(content.gamesDescription)}</p></div>
    </section>
    <section class="about-section">
      <h2>${escapeHTML(content.freeHeading)}</h2>
      <div><p>${escapeHTML(content.freeIntro)}</p><p>${escapeHTML(content.freeDetails)}</p></div>
    </section>
    <section class="about-section">
      <h2>${escapeHTML(content.missionHeading)}</h2>
      <div><p>${escapeHTML(content.missionIntro)}</p><p>${escapeHTML(content.missionDetails)}</p></div>
    </section>
    <p class="about-slogan">${escapeHTML(content.slogan)}</p>
  </article>`;
}

function renderPrivacyPolicy() {
  const content = privacyPolicyContent[getLocale()];
  document.title = content.title;
  app.innerHTML = `<article class="legal-page">
    <header class="legal-page-head">
      <span class="eyebrow">GAMEEXORA / ${escapeHTML(content.heading)}</span>
      <h1>${escapeHTML(content.heading)}</h1>
      <p class="legal-updated">${escapeHTML(content.updated)}</p>
      <p class="legal-intro">${escapeHTML(content.intro)}</p>
    </header>
    ${content.sections.map(item=>`<section class="legal-section"><h2>${escapeHTML(item.heading)}</h2><div>${item.blocks.map(block=>block.type==="list"?`<ul>${block.items.map(entry=>`<li>${escapeHTML(entry)}</li>`).join("")}</ul>`:`<p>${escapeHTML(block.text)}</p>`).join("")}</div></section>`).join("")}
    <p class="legal-slogan">${escapeHTML(content.slogan)}</p>
  </article>`;
}

function renderLegalPage(path) {
  const key=path==="/terms"?"terms":path==="/cookies"?"cookies":"contact";
  const content=legalPages[key][getLocale()];
  const contactEmail=localizedValue(publicSettings["contact.email"]).trim();
  const validEmail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail);
  const contactBody=key==="contact"
    ?`<section class="legal-section"><h2>${escapeHTML(content.emailLabel)}</h2><div>${validEmail?`<a href="mailto:${encodeURIComponent(contactEmail)}">${escapeHTML(contactEmail)}</a>`:`<p>${escapeHTML(content.missing)}</p>`}</div></section>`
    :"";
  const consentControl=key==="cookies"&&publicSettings.advertising?.cmpScriptUrl
    ?`<button class="footer-consent-button" type="button" data-manage-ad-consent>${escapeHTML(t("Manage ad privacy"))}</button>`
    :"";
  document.title=content.title;
  app.innerHTML=`<article class="legal-page"><header class="legal-page-head"><span class="eyebrow">GAMEEXORA / ${escapeHTML(content.heading)}</span><h1>${escapeHTML(content.heading)}</h1>${content.updated?`<p class="legal-updated">${escapeHTML(content.updated)}</p>`:""}<p class="legal-intro">${escapeHTML(content.intro)}</p></header>
    ${content.sections?.map(([heading,text])=>`<section class="legal-section"><h2>${escapeHTML(heading)}</h2><div><p>${escapeHTML(text)}</p></div></section>`).join("")||""}
    ${contactBody}${consentControl?`<section class="legal-section"><h2>${escapeHTML(t("Manage ad privacy"))}</h2><div>${consentControl}</div></section>`:""}</article>`;
}

function catalog(query="") {
  const parameters=new URLSearchParams(query);
  const categorySlug=parameters.get("category");
  const platformSlug=parameters.get("platform");
  const requestedSort=parameters.get("sort");
  if(categorySlug)state.genre=t(localizedContent(publicCategories.find(category=>slugify(localizedContent(category,"name"))===categorySlug),"name"))||"all";
  if(platformSlug)state.platform=t(localizedContent(publicPlatforms.find(platform=>slugify(localizedContent(platform,"name"))===platformSlug),"name"))||"all";
  state.sortBy=["recent","release","popular","downloaded","title","price-low","price-high"].includes(requestedSort)?requestedSort:"recent";
  state.featured=parameters.has("featured");
  state.editor=parameters.has("editor");
  state.upcoming=parameters.has("upcoming");
  const categoryOptions=backendDataActive?publicCategories.map(category=>t(localizedContent(category,"name"))):[...new Set(games.map(game=>game.genre))];
  const platformOptions=backendDataActive?publicPlatforms.map(platform=>t(localizedContent(platform,"name"))):["PC","PS5","XBOX","SWITCH"];
  const releaseYears=[...new Set(games.map(game=>String(game.release_date||"").slice(0,4)).filter(year=>/^\d{4}$/.test(year)))].sort((a,b)=>b.localeCompare(a));
  app.innerHTML = `<section class="catalog-page">
    <header class="catalog-head"><span class="eyebrow">GAMEEXORA STORE</span><h1>${escapeHTML(t("All games"))}</h1><p class="catalog-result-count" id="catalogResultCount"></p></header>
    <div class="catalog-toolbar">
      <label class="catalog-search"><input id="catalogSearch" value="${escapeHTML(state.query)}" placeholder="${escapeHTML(t("Katalogda ara..."))}" /></label>
      <select class="filter-select" id="genreFilter"><option value="all">${escapeHTML(t("All categories"))}</option>${categoryOptions.map(x=>`<option value="${escapeHTML(x)}" ${state.genre===x?"selected":""}>${escapeHTML(x)}</option>`).join("")}</select>
      <select class="filter-select" id="platformFilter"><option value="all">${escapeHTML(t("All platforms"))}</option>${platformOptions.map(x=>`<option value="${escapeHTML(x)}" ${state.platform===x?"selected":""}>${escapeHTML(x)}</option>`).join("")}</select>
      <select class="filter-select" id="releaseYearFilter"><option value="all">${escapeHTML(t("All years"))}</option>${releaseYears.map(year=>`<option value="${year}" ${state.releaseYear===year?"selected":""}>${year}</option>`).join("")}</select>
      <select class="filter-select" id="priceTypeFilter"><option value="all">${escapeHTML(t("Any price"))}</option><option value="free" ${state.priceType==="free"?"selected":""}>${escapeHTML(t("Free"))}</option><option value="paid" ${state.priceType==="paid"?"selected":""}>${escapeHTML(t("Paid"))}</option></select>
      <select class="filter-select" id="sortFilter" aria-label="${escapeHTML(t("Sort games"))}">
        <option value="recent" ${state.sortBy==="recent"?"selected":""}>${escapeHTML(t("Recently added"))}</option>
        <option value="release" ${state.sortBy==="release"?"selected":""}>${escapeHTML(t("Release date"))}</option>
        <option value="popular" ${state.sortBy==="popular"?"selected":""}>${escapeHTML(t("Popularity"))}</option>
        <option value="downloaded" ${state.sortBy==="downloaded"?"selected":""}>${escapeHTML(t("Most downloaded"))}</option>
        <option value="title" ${state.sortBy==="title"?"selected":""}>${escapeHTML(t("Name"))}</option>
        <option value="price-low" ${state.sortBy==="price-low"?"selected":""}>${escapeHTML(t("Price: low to high"))}</option>
        <option value="price-high" ${state.sortBy==="price-high"?"selected":""}>${escapeHTML(t("Price: high to low"))}</option>
      </select>
      <button class="filter-reset" type="button" id="clearCatalogFilters">${escapeHTML(t("Clear filters"))}</button>
    </div>
    <div class="catalog-grid"><div class="game-grid" id="catalogResults"></div></div>
  </section>`;
  bindCatalog();
  renderCatalog();
}

function bindCatalog() {
  document.querySelector("#catalogSearch").addEventListener("input", e => { state.query=e.target.value; renderCatalog(); });
  document.querySelector("#genreFilter").addEventListener("change", e => { state.genre=e.target.value; renderCatalog(); });
  document.querySelector("#platformFilter").addEventListener("change", e => { state.platform=e.target.value; renderCatalog(); });
  document.querySelector("#releaseYearFilter").addEventListener("change", e => { state.releaseYear=e.target.value; renderCatalog(); });
  document.querySelector("#priceTypeFilter").addEventListener("change", e => { state.priceType=e.target.value; renderCatalog(); });
  document.querySelector("#sortFilter").addEventListener("change", e => { state.sortBy=e.target.value; renderCatalog(); });
  document.querySelector("#clearCatalogFilters").addEventListener("click",()=>{
    state.query="";state.genre="all";state.platform="all";state.releaseYear="all";state.priceType="all";state.sortBy="recent";state.featured=false;state.editor=false;state.upcoming=false;
    document.querySelector("#catalogSearch").value="";
    ["genreFilter","platformFilter","releaseYearFilter","priceTypeFilter","sortFilter"].forEach(id=>document.querySelector(`#${id}`).value=id==="sortFilter"?"recent":"all");
    renderCatalog();
  });
}

function renderCatalog() {
  let filtered = games.filter(g =>
    (!state.query || matchesGameSearch(g,state.query)) &&
    (state.genre==="all" || g.genre===state.genre || (g.genres||[]).includes(state.genre)) &&
    (state.platform==="all" || g.platform.includes(state.platform)) &&
    (state.releaseYear==="all" || String(g.release_date||"").startsWith(state.releaseYear)) &&
    (state.priceType==="all" || (state.priceType==="free"?Number(g.price||0)===0:Number(g.price||0)>0)) &&
    (!state.featured||g.is_featured) &&
    (!state.editor||g.is_featured||Number(g.rating||0)>=4.5) &&
    (!state.upcoming||g.is_upcoming)
  );
  const sorters={
    recent:(a,b)=>new Date(b.created_at||0)-new Date(a.created_at||0),
    release:(a,b)=>String(b.release_date||"").localeCompare(String(a.release_date||"")),
    popular:(a,b)=>Number(b.view_count||0)-Number(a.view_count||0),
    downloaded:(a,b)=>Number(b.download_count||0)-Number(a.download_count||0),
    title:(a,b)=>String(a.title||"").localeCompare(String(b.title||""),getLocale()),
    "price-low":(a,b)=>Number(a.price||0)-Number(b.price||0),
    "price-high":(a,b)=>Number(b.price||0)-Number(a.price||0)
  };
  filtered.sort(sorters[state.sortBy]||sorters.recent);
  const results=document.querySelector("#catalogResults");
  if(!results)return;
  document.querySelector("#catalogResultCount").textContent=t(filtered.length===1?"1 game found":"games found").replace("{count}",String(filtered.length));
  const interval=Math.min(24,Math.max(4,Number(publicSettings.advertising?.catalogInterval)||8));
  const existingAd=results._catalogAdSlot||results.querySelector('.ad-placement[data-ad-placement="catalog_inline"]');
  if(existingAd)results._catalogAdSlot=existingAd;
  const showAd=filtered.length>=interval||(Boolean(existingAd)&&filtered.length>0);
  results.innerHTML=filtered.length?filtered.map((game,index)=>card(game,index)).join(""):`<div class="empty-state"><h2>${escapeHTML(t("No games found"))}</h2><p>${escapeHTML(t("Try changing or clearing your filters."))}</p><button type="button" class="primary-button" id="emptyCatalogReset">${escapeHTML(t("Clear filters"))}</button></div>`;
  document.querySelector("#emptyCatalogReset")?.addEventListener("click",()=>document.querySelector("#clearCatalogFilters").click());
  if(showAd) {
    const cards=results.querySelectorAll(".game-card");
    const ad=existingAd||(()=> {
      const wrapper=document.createElement("div");
      wrapper.innerHTML=renderAdSlot("catalog_inline",publicSettings.advertising);
      return wrapper.firstElementChild;
    })();
    if(ad&&cards.length) {
      cards[Math.min(interval,cards.length)-1].insertAdjacentElement("afterend",ad);
      results._catalogAdSlot=ad;
      void activateAds(publicSettings.advertising);
    }
  }
}

function normalizeSearchText(value) {
  return String(value??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase(getLocale());
}

function matchesGameSearch(game,query) {
  const tokens=normalizeSearchText(query).trim().split(/\s+/).filter(Boolean);
  if(!tokens.length)return true;
  const searchable=normalizeSearchText([game.title,game.genre,...(game.genres||[]),game.platform,game.developer,game.publisher,game.release_date].filter(Boolean).join(" "));
  return tokens.every(token=>searchable.includes(token));
}

function renderSearchSuggestions(query) {
  const results=document.querySelector("#searchResults");
  const input=document.querySelector("#globalSearch");
  const term=query.trim();
  if(!term) {
    results.replaceChildren();
    input.setAttribute("aria-expanded","false");
    return;
  }
  const normalizedTerm=normalizeSearchText(term);
  const matches=games.filter(game=>matchesGameSearch(game,term)).sort((a,b)=>{
    const aStarts=normalizeSearchText(a.title).startsWith(normalizedTerm);
    const bStarts=normalizeSearchText(b.title).startsWith(normalizedTerm);
    return Number(bStarts)-Number(aStarts);
  }).slice(0,8);
  results.innerHTML=matches.length?matches.map(game=>{
    const cover=externalUrl(game.cover);
    const details=[...(game.genres||[]),game.platform].filter(Boolean).join(" · ");
    return `<a class="search-result" href="#/game/${escapeHTML(encodeURIComponent(game.id))}">${cover?`<img src="${cover}" alt="" loading="lazy">`:'<span class="search-result-placeholder">GX</span>'}<span class="search-result-copy"><strong>${escapeHTML(game.title)}</strong><small>${escapeHTML(details)}</small></span><span class="search-result-arrow" aria-hidden="true">↗</span></a>`;
  }).join(""):`<p class="search-empty">${escapeHTML(t("Axtarışa uyğun oyun tapılmadı."))}</p>`;
  input.setAttribute("aria-expanded","true");
}

async function detail(id, isCurrentRoute) {
  const game = games.find(g=>g.id===id);
  if(!game){app.innerHTML=`<section class="public-empty"><h1>${escapeHTML(t("Game not found."))}</h1><a href="#/catalog">${escapeHTML(t("Back to games"))}</a></section>`;return;}
  const requestId=++detailRequest;
  let images=[],videos=[],downloads=[],reviews=[];
  if(backendDataActive) {
    const [imageResult,videoResult,downloadResult,reviewResult]=await Promise.all([
      publicClient.from("game_images").select("*").eq("game_id",id).order("display_order"),
      publicClient.from("game_videos").select("*").eq("game_id",id).order("display_order"),
      publicClient.from("download_links").select("*,platforms(*)").eq("game_id",id).eq("status","active").eq("source_authorized",true).order("display_order"),
      publicClient.from("reviews").select("*").eq("game_id",id).eq("status","published").order("created_at",{ascending:false}).limit(12)
    ]);
    if(downloadResult.error&&isMissingColumnError(downloadResult.error,"source_authorized")) {
      console.warn("Authorized download sources remain hidden until the catalog authorization migration is applied.");
      downloads=[];
    } else if(downloadResult.error) {
      showToast(`${t("Unable to load game details:")} ${downloadResult.error.message}`);
      return;
    }
    const failure=[imageResult,videoResult,reviewResult].find(result=>result.error);
    if(failure){showToast(`${t("Unable to load game details:")} ${failure.error.message}`);return;}
    images=imageResult.data||[];videos=videoResult.data||[];downloads=downloadResult.data||[];reviews=reviewResult.data||[];
  }
  if(requestId!==detailRequest||!isCurrentRoute())return;
  rememberRecentlyViewed(game.id);
  const galleryItems=[...images];
  if(game.cover&&!galleryItems.some(image=>image.image_url===game.cover))galleryItems.unshift({image_url:game.cover,alt_text:`${game.title} cover`,is_cover:true});
  const gallery=galleryItems.filter((image,index)=>externalUrl(image.image_url)&&galleryItems.findIndex(item=>item.image_url===image.image_url)===index);
  const videoIds=videos.map(video=>({video,...parseYoutubeUrl(video.youtube_url)})).filter(item=>item.id);
  const relatedGames=games.filter(item=>item.id!==game.id).map(item=>({
    game:item,
    score:(item.genres||[]).filter(genre=>(game.genres||[]).includes(genre)).length
      +String(item.platform||"").split(" · ").filter(platform=>String(game.platform||"").split(" · ").includes(platform)).length
  })).sort((a,b)=>b.score-a.score).slice(0,4).map(item=>item.game);
  const requirements=game.system_requirements&&typeof game.system_requirements==="object"
    ?Object.entries(game.system_requirements).filter(([,value])=>value).map(([key,value])=>`<div><b>${escapeHTML(key.replace(/[_-]/g," "))}</b><span>${escapeHTML(typeof value==="string"?value:JSON.stringify(value))}</span></div>`).join("")
    :"";
  const metadataRows=[
    [t("Release date"),game.release_date?dateLabel(game.release_date):""],
    [t("Developer"),game.developer],[t("Publisher"),game.publisher],[t("Age rating"),game.age_rating],
    [t("Price category"),Number(game.price||0)===0?t("Free"):t("Paid")],
    [t("Game rating"),game.rating?`${Number(game.rating).toFixed(1)} / 5`:""]
  ].filter(([,value])=>value);
  const featureList=Array.isArray(game.features)?game.features.filter(feature=>typeof feature==="string"&&feature.trim()).slice(0,8):[];
  const showcaseItems=[
    ...videoIds.map(({video,id:videoId})=>({type:"video",videoId,url:video.youtube_url,title:localizedContent(video,"title")||`${game.title} ${t("Gameplay")}`})),
    ...gallery.map((image,index)=>({type:"image",url:image.image_url,alt:localizedContent(image,"alt_text")||`${game.title} ${t("Gallery image")} ${index+1}`,title:localizedContent(image,"alt_text")||game.title}))
  ];
  const renderShowcaseStage=(item,index)=>item.type==="video"
    ?`<button type="button" class="detail-video-preview" data-load-video="${encodeURIComponent(item.videoId)}" aria-label="${escapeHTML(t("Play video"))}: ${escapeHTML(item.title)}"><img src="https://img.youtube.com/vi/${encodeURIComponent(item.videoId)}/hqdefault.jpg" alt="" loading="lazy" decoding="async"><span aria-hidden="true">▶</span><b>${escapeHTML(t("Play video"))}</b></button>`
    :`<button type="button" class="detail-showcase-image" data-showcase-open-image="${index}" aria-label="${escapeHTML(t("View image"))}: ${escapeHTML(item.alt)}"><img src="${externalUrl(item.url)}" alt="${escapeHTML(item.alt)}" decoding="async"></button>`;
  app.innerHTML = `<section class="detail-page">
    <nav class="breadcrumbs" aria-label="${escapeHTML(t("Breadcrumb"))}"><a href="#/">${escapeHTML(t("Home"))}</a><span>›</span><a href="#/catalog">${escapeHTML(t("All games"))}</a><span>›</span><span aria-current="page">${escapeHTML(game.title)}</span></nav>
    <div class="detail-product-layout">
      <div class="detail-product-media">${showcaseItems.length?`<div class="detail-showcase" role="region" aria-label="${escapeHTML(t("Gallery"))}">
        <div class="detail-showcase-stage" data-showcase-stage>${renderShowcaseStage(showcaseItems[0],0)}${showcaseItems.length>1?`<button type="button" class="detail-showcase-arrow previous" data-showcase-prev aria-label="${escapeHTML(t("Önceki"))}">‹</button><button type="button" class="detail-showcase-arrow next" data-showcase-next aria-label="${escapeHTML(t("Sonraki"))}">›</button>`:""}</div>
        <div class="detail-showcase-caption"><p data-showcase-title>${escapeHTML(showcaseItems[0].title)}</p><a data-showcase-youtube href="${showcaseItems[0].type==="video"?externalUrl(showcaseItems[0].url):"#"}" target="_blank" rel="noopener noreferrer" ${showcaseItems[0].type==="video"?"":"hidden"}>${escapeHTML(t("Watch on YouTube"))} ↗</a></div>
        <div class="detail-showcase-strip"><button type="button" class="detail-showcase-strip-arrow" data-showcase-prev aria-label="${escapeHTML(t("Önceki"))}">‹</button><div class="detail-showcase-thumbnails" data-showcase-thumbnails>${showcaseItems.map((item,index)=>`<button type="button" class="detail-showcase-thumb${index===0?" active":""}" data-showcase-index="${index}" aria-pressed="${index===0}" aria-label="${escapeHTML(item.title)}"><img src="${item.type==="video"?`https://img.youtube.com/vi/${encodeURIComponent(item.videoId)}/hqdefault.jpg`:externalUrl(item.url)}" alt="" loading="lazy" decoding="async">${item.type==="video"?'<span class="detail-showcase-play" aria-hidden="true">▶</span>':""}</button>`).join("")}</div><button type="button" class="detail-showcase-strip-arrow" data-showcase-next aria-label="${escapeHTML(t("Sonraki"))}">›</button></div>
      </div>`:`<div class="detail-showcase-empty">${escapeHTML(game.title)}</div>`}</div>
      <aside class="detail-product-info"><span class="eyebrow">${escapeHTML((game.genres||[game.genre]).filter(Boolean).join(" · "))}${game.platform?` · ${escapeHTML(game.platform)}`:""}</span><h1>${escapeHTML(game.title)}</h1>${game.rating?`<div class="detail-rating" aria-label="${escapeHTML(`${Number(game.rating).toFixed(1)} / 5`)}"><span>★</span><strong>${Number(game.rating).toFixed(1)}</strong><small>/ 5</small></div>`:""}<p class="detail-description">${escapeHTML(game.description||"")}</p><div class="detail-product-tags">${(game.genres||[game.genre]).filter(Boolean).map(genre=>`<span>${escapeHTML(genre)}</span>`).join("")}${game.platform?`<span>${escapeHTML(game.platform)}</span>`:""}</div><div class="detail-actions"><button class="favorite-action${favoriteGameIds.has(game.id)?" is-favorite":""}" type="button" data-favorite-game="${escapeHTML(game.id)}" aria-pressed="${favoriteGameIds.has(game.id)}">${escapeHTML(favoriteGameIds.has(game.id)?t("Remove from favorites"):t("Add to favorites"))}</button><button class="share-action" type="button" data-share-game="${escapeHTML(game.id)}">${escapeHTML(t("Share"))}</button></div>${downloads.length?"":renderAdSlot("detail_sidebar",publicSettings.advertising)}</aside>
    </div>
    <div class="detail-extra">
      ${metadataRows.length||game.official_url?`<section class="detail-block"><h2>${escapeHTML(t("Game information"))}</h2><dl class="game-facts">${metadataRows.map(([label,value])=>`<div><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`).join("")}${game.official_url?`<div><dt>${escapeHTML(t("Official website"))}</dt><dd><a href="${externalUrl(game.official_url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(t("Visit official website"))} ↗</a></dd></div>`:""}</dl></section>`:""}
      ${requirements?`<section class="detail-block"><h2>${escapeHTML(t("System requirements"))}</h2><div class="game-requirements">${requirements}</div></section>`:""}
      ${featureList.length?`<section class="detail-block"><h2>${escapeHTML(t("Game features"))}</h2><ul class="game-feature-list">${featureList.map(feature=>`<li>${escapeHTML(feature)}</li>`).join("")}</ul></section>`:""}
      ${downloads.length?`<section class="detail-block"><h2>${escapeHTML(t("Download"))}</h2><div class="detail-downloads">${downloads.map(link=>`<a href="${externalUrl(link.destination_url)}" target="_blank" rel="noopener noreferrer"><span><b>${escapeHTML(localizedContent(link,"title"))}</b><small>${escapeHTML([localizedContent(link,"source_name"),localizedContent(link.platforms,"name"),link.file_size,link.version,link.language].filter(Boolean).join(" · "))} ${escapeHTML(t(" · External destination"))}</small></span><i>${escapeHTML(t("Download"))}</i></a>`).join("")}</div></section>`:""}
      ${relatedGames.length?`<section class="detail-block"><h2>${escapeHTML(t("Related games"))}</h2><div class="game-grid related-game-grid">${relatedGames.map(card).join("")}</div></section>`:""}
      <section class="detail-block"><h2>${escapeHTML(t("Player reviews"))}</h2>${reviews.length?`<div class="detail-reviews">${reviews.map(renderReview).join("")}</div>`:`<p class="detail-muted">${escapeHTML(t("No published reviews yet."))}</p>`}${reviewFormMarkup()}</section>
      ${downloads.length? "":renderAdSlot("detail_after_content",publicSettings.advertising)}
    </div>
    <dialog class="gallery-lightbox" id="galleryLightbox" aria-label="${escapeHTML(t("Gallery"))}"><button type="button" class="gallery-lightbox-close" aria-label="${escapeHTML(t("Close image"))}">×</button><img alt=""><p></p></dialog>
  </section>`;
  const lightbox=document.querySelector("#galleryLightbox");
  const showcaseStage=document.querySelector("[data-showcase-stage]");
  const showcaseThumbnails=document.querySelector("[data-showcase-thumbnails]");
  if(showcaseStage&&showcaseThumbnails) {
    let activeIndex=0;
    const updateShowcase=()=>{
      const item=showcaseItems[activeIndex];
      showcaseStage.querySelector("iframe,.detail-video-preview,.detail-showcase-image")?.remove();
      showcaseStage.insertAdjacentHTML("afterbegin",renderShowcaseStage(item,activeIndex));
      document.querySelector("[data-showcase-title]").textContent=item.title;
      const youtubeLink=document.querySelector("[data-showcase-youtube]");
      youtubeLink.hidden=item.type!=="video";
      youtubeLink.href=item.type==="video"?externalUrl(item.url):"#";
      showcaseThumbnails.querySelectorAll("[data-showcase-index]").forEach((button,index)=>{
        button.classList.toggle("active",index===activeIndex);
        button.setAttribute("aria-pressed",String(index===activeIndex));
      });
    };
    const moveShowcase=step=>{
      activeIndex=(activeIndex+step+showcaseItems.length)%showcaseItems.length;
      updateShowcase();
      showcaseThumbnails.querySelector(`[data-showcase-index="${activeIndex}"]`)?.scrollIntoView({block:"nearest",inline:"center",behavior:"smooth"});
    };
    showcaseThumbnails.addEventListener("click",event=>{
      const button=event.target.closest("[data-showcase-index]");
      if(!button)return;
      activeIndex=Number(button.dataset.showcaseIndex);
      updateShowcase();
    });
    document.querySelectorAll("[data-showcase-prev]").forEach(button=>button.addEventListener("click",()=>moveShowcase(-1)));
    document.querySelectorAll("[data-showcase-next]").forEach(button=>button.addEventListener("click",()=>moveShowcase(1)));
    showcaseStage.addEventListener("click",event=>{
      const videoButton=event.target.closest("[data-load-video]");
      if(videoButton) {
        const iframe=document.createElement("iframe");
        const iframeId=`gameexora-youtube-${Date.now()}`;
        const origin=encodeURIComponent(location.origin);
        iframe.src=`https://www.youtube.com/embed/${videoButton.dataset.loadVideo}?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1&origin=${origin}&html5=1&vq=medium`;
        iframe.id=iframeId;
        iframe.title=showcaseItems[activeIndex].title;
        iframe.loading="lazy";
        iframe.referrerPolicy="strict-origin-when-cross-origin";
        iframe.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        iframe.allowFullscreen=true;
        let playbackAttempts=0;
        let playerPlaying=false;
        let fallbackTimer;
        const sendPlayerCommand=(func,args=[])=>{
          iframe.contentWindow?.postMessage(JSON.stringify({event:"command",func,args,id:iframeId}),"https://www.youtube.com");
        };
        const showVideoFallback=()=>{
          window.removeEventListener("message",onPlayerMessage);
          window.clearInterval(playbackTimer);
          window.clearTimeout(fallbackTimer);
          if(!iframe.isConnected)return;
          const fallback=document.createElement("a");
          fallback.className="detail-video-fallback";
          fallback.href=externalUrl(showcaseItems[activeIndex].url);
          fallback.target="_blank";
          fallback.rel="noopener noreferrer";
          fallback.innerHTML=`<span aria-hidden="true">▶</span><b>${escapeHTML(t("Watch on YouTube"))}</b><small>${escapeHTML(t("The embedded player is unavailable in this browser."))}</small>`;
          iframe.replaceWith(fallback);
        };
        const onPlayerMessage=event=>{
          if(event.source!==iframe.contentWindow||event.origin!=="https://www.youtube.com")return;
          let payload;
          try{payload=typeof event.data==="string"?JSON.parse(event.data):event.data;}catch{return;}
          if(payload?.event==="onReady") {
            sendPlayerCommand("addEventListener",["onStateChange"]);
            sendPlayerCommand("addEventListener",["onError"]);
            sendPlayerCommand("mute");
            sendPlayerCommand("playVideo");
          }
          if(payload?.event==="onStateChange"&&Number(payload.info)===1) {
            playerPlaying=true;
            window.clearTimeout(fallbackTimer);
            window.removeEventListener("message",onPlayerMessage);
          }
          if(payload?.event==="onError") {
            showVideoFallback();
          }
        };
        let playbackTimer;
        window.addEventListener("message",onPlayerMessage);
        iframe.addEventListener("load",()=>{
          iframe.contentWindow?.postMessage(JSON.stringify({event:"listening",id:iframeId}),"https://www.youtube.com");
          playbackTimer=window.setInterval(()=>{
            playbackAttempts+=1;
            sendPlayerCommand("mute");
            sendPlayerCommand("playVideo");
            if(playbackAttempts>=6)window.clearInterval(playbackTimer);
          },500);
          fallbackTimer=window.setTimeout(()=>{
            if(!playerPlaying)showVideoFallback();
            else window.removeEventListener("message",onPlayerMessage);
          },8000);
        },{once:true});
        videoButton.replaceWith(iframe);
        return;
      }
      const button=event.target.closest("[data-showcase-open-image]");
      if(!button)return;
      const item=showcaseItems[Number(button.dataset.showcaseOpenImage)];
      const image=lightbox.querySelector("img");
      image.src=externalUrl(item.url);
      image.alt=item.alt;
      lightbox.querySelector("p").textContent=item.alt;
      lightbox.showModal();
    });
  }
  lightbox.querySelector(".gallery-lightbox-close").addEventListener("click",()=>lightbox.close());
  lightbox.addEventListener("click",event=>{if(event.target===lightbox)lightbox.close();});
  lightbox.addEventListener("close",()=>{lightbox.querySelector("img").removeAttribute("src");});
  document.querySelectorAll(".detail-downloads a").forEach(link=>{
    link.addEventListener("click",()=>{
      if(!publicClient)return;
      void publicClient.rpc("increment_game_download",{game_uuid:id}).then(({error})=>{
        if(error&&error.code!=="PGRST202")console.error("Could not record download:",error.message);
      });
    });
  });
  const reviewForm=document.querySelector("#reviewForm");
  reviewForm?.addEventListener("submit",async event=>{
    event.preventDefault();
    const form=event.currentTarget;
    const button=form.querySelector('[type="submit"]');
    button.disabled=true;
    try {
      if(!publicClient){showToast(t("Account services are not configured yet."));return;}
      const {data:{user},error:userError}=await publicClient.auth.getUser();
      if(userError){showToast(`${t("Unable to check your account:")} ${userError.message}`);return;}
      if(!user){openAccountModal();showToast(t("Sign in before writing a review."));return;}
      const reviewText=form.elements.review_text.value.trim();
      if(reviewText.length<3||reviewText.length>2000){showToast(t("Review must be between 3 and 2000 characters."));return;}
      const {error}=await publicClient.from("reviews").insert({
        game_id:id,user_id:user.id,rating:Number(form.elements.rating.value),
        review_text:reviewText,status:"pending"
      });
      if(error)throw error;
      form.reset();
      form.querySelector("[data-review-status]").textContent=t("Your review is posted after moderator approval.");
      showToast(t("Review sent for moderation."));
    } catch(error) {
      showToast(`${t("Review submission failed:")} ${error.message}`);
    } finally {
      button.disabled=false;
    }
  });
  document.querySelector("[data-review-sign-in]")?.addEventListener("click",openAccountModal);
}

async function shareCurrentGame(gameId) {
  const game=games.find(item=>item.id===gameId);
  if(!game)return;
  const url=new URL(location.href);
  url.hash=`#/game/${encodeURIComponent(game.slug||game.id)}`;
  const shareData={title:game.title,text:game.short_description||game.description,url:url.href};
  try {
    if(navigator.share)await navigator.share(shareData);
    else {
      await navigator.clipboard.writeText(url.href);
      showToast(t("Game link copied."));
    }
  } catch(error) {
    if(error?.name!=="AbortError")showToast(t("Unable to share this game."));
  }
}

function renderReview(review) {
  const author=review.reviewer_name&&review.reviewer_name!=="Oyuncu"?review.reviewer_name:t("Player");
  const authorAvatar=externalUrl(review.reviewer_avatar_url);
  const reply=localizedContent(review,"admin_reply");
  const replyAuthor=review.admin_reply_author_name&&review.admin_reply_author_name!=="Yönetici"?review.admin_reply_author_name:t("GAMEEXORA");
  const replyAvatar=externalUrl(review.admin_reply_author_avatar_url);
  return `<article>
    <div class="detail-review-heading"><div class="detail-review-author">${authorAvatar?`<img class="detail-review-avatar" src="${authorAvatar}" alt="" loading="lazy">`:`<span class="detail-review-avatar">${escapeHTML(Array.from(author)[0]?.toLocaleUpperCase(getLocale())||"G")}</span>`}<span><b>${escapeHTML(author)}</b><small>${dateLabel(review.created_at)}</small></span></div><b class="detail-review-rating" aria-label="${escapeHTML(`${review.rating} / 5`)}">${"★".repeat(review.rating)}${"☆".repeat(5-review.rating)}</b><button data-report="${escapeHTML(review.id)}">${escapeHTML(t("Report review"))}</button></div>
    <p>${escapeHTML(localizedContent(review,"review_text"))}</p>
    ${reply?`<blockquote><div class="detail-review-author">${replyAvatar?`<img class="detail-review-avatar" src="${replyAvatar}" alt="" loading="lazy">`:`<span class="detail-review-avatar">${escapeHTML(Array.from(replyAuthor)[0]?.toLocaleUpperCase(getLocale())||"G")}</span>`}<b>${escapeHTML(replyAuthor)}</b></div><p>${escapeHTML(reply)}</p></blockquote>`:""}
  </article>`;
}

function reviewFormMarkup() {
  return `<form class="review-form" id="reviewForm">
    <h3>${escapeHTML(t("Write a review"))}</h3>
    <p data-review-status>${escapeHTML(t("Your review is posted after moderator approval."))}</p>
    <fieldset class="review-rating"><legend>${escapeHTML(t("Rating"))}</legend><div>${[5,4,3,2,1].map(value=>`<label><input type="radio" name="rating" value="${value}" required><span aria-hidden="true">★</span><span class="visually-hidden">${escapeHTML(t("Rating"))} ${value} / 5</span></label>`).join("")}</div></fieldset>
    <label class="review-text-label">${escapeHTML(t("Review text"))}<textarea name="review_text" minlength="3" maxlength="2000" required></textarea></label>
    <div class="review-form-actions"><button type="submit" class="primary-button">${escapeHTML(t("Send review"))}</button><button type="button" class="review-sign-in" data-review-sign-in ${signedInUser?"hidden":""}>${escapeHTML(t("Sign in before reviewing"))}</button></div>
  </form>`;
}

async function admin() {
  app.innerHTML = `<section class="admin-loading"><span></span>${escapeHTML(t("Yönetim paneli yükleniyor..."))}</section>`;
  const { initAdmin } = await import("./admin.js");
  await initAdmin();
}

let routeRequest=0;
async function route(trackView = true) {
  const requestId=++routeRequest;
  const isCurrentRoute=()=>requestId===routeRequest;
  const requestedRoute=location.hash.slice(1)||location.pathname;
  const hash=requestedRoute.replace(/\/+$/,"")||"/";
  const [path, query] = hash.split("?");
  if(path.startsWith("/admin")) {
    publicDataLoaded=false;
    if(!/^\/admin\/?$/.test(location.pathname)) {
      location.replace("/");
      return;
    }
    document.body.classList.add("admin-mode");
    await admin();
    if(!isCurrentRoute())return;
    window.scrollTo({top:0,behavior:"instant"});
    return;
  }
  document.body.classList.remove("admin-mode");
  if(["/about","/privacy","/terms","/cookies","/contact"].includes(path)) {
    if(hasSupabaseConfig()) {
      try {
        await loadAdvertisingSettings();
      } catch(error) {
        console.error("GAMEEXORA advertising preferences could not be loaded:",error);
      }
      if(!isCurrentRoute())return;
    }
    document.querySelectorAll(".desktop-nav a").forEach(a=>a.classList.remove("active"));
    if(path==="/about") {
      renderAbout();
      document.querySelector('[data-nav="about"]')?.classList.add("active");
    } else if(path==="/privacy") {
      renderPrivacyPolicy();
    } else {
      renderLegalPage(path);
    }
    updatePageMetadata(path);
    appendPublicFooter();
    void activateAds(publicSettings.advertising);
    setupPremiumEffects();
    window.scrollTo({top:0,behavior:"instant"});
    return;
  }
  if(hasSupabaseConfig()) {
    renderLoadingState();
    try {
      await loadPublicData();
      if(!isCurrentRoute())return;
      let viewedGameId=null;
      if(path.startsWith("/game/")) {
        try {
          const identifier=decodeURIComponent(path.split("/")[2]||"");
          viewedGameId=games.find(game=>game.id===identifier||game.slug===identifier)?.id||null;
        } catch { viewedGameId=null; }
      }
      if(trackView)await trackPublicView(location.pathname+location.hash,path.startsWith("/game/")?viewedGameId:null);
      if(!isCurrentRoute())return;
    } catch(error) {
      if(!isCurrentRoute())return;
      console.error("GAMEEXORA content could not be loaded:",error);
      app.innerHTML=`<section class="public-empty"><span class="eyebrow">${escapeHTML(t("CONNECTION ISSUE"))}</span><h1>${escapeHTML(t("We could not load the store."))}</h1><p>${escapeHTML(error.message)}</p><button class="primary-button" id="retryStore">${escapeHTML(t("Try again"))}</button></section>`;
      document.querySelector("#retryStore")?.addEventListener("click",route);
      return;
    }
  } else {
    backendDataActive=false;
    app.innerHTML=`<section class="public-empty"><span class="eyebrow">${escapeHTML(t("GAMEEXORA / SETUP REQUIRED"))}</span><h1>${escapeHTML(t("Connect the live catalogue."))}</h1><p>${escapeHTML(t("The public store is disabled until Supabase is configured. Add the project URL and public anon key to"))} <code>.env.local</code>, ${escapeHTML(t("apply"))} <code>supabase/schema.sql</code>, ${escapeHTML(t("then visit /admin to publish games. No demo records are shown as live content."))}</p></section>`;
    setupPremiumEffects();
    return;
  }
  document.querySelectorAll(".desktop-nav a").forEach(a=>a.classList.remove("active"));
  if(path==="/profile"||path.startsWith("/player/")) {
    let profileSlug="";
    try{profileSlug=path.startsWith("/player/")?decodeURIComponent(path.split("/")[2]||""):"";}catch{profileSlug="";}
    await renderProfilePage(profileSlug);
    if(!isCurrentRoute())return;
    updatePageMetadata(path);
    appendPublicFooter();
    setupPremiumEffects();
    window.scrollTo({top:0,behavior:"instant"});
    return;
  }
  if (path === "/" || path === "") {
    home();
  } else if (path === "/catalog") {
    if (query?.includes("type=collection")) state.genre="all";
    if (query?.includes("price=free")) state.priceType="free";
    catalog(query);
    document.querySelector('[data-nav="catalog"]')?.classList.add("active");
  } else if(path==="/news"||path.startsWith("/news/")) {
    let slug="";
    try{slug=path==="/news"?"":decodeURIComponent(path.split("/")[2]||"");}catch{slug="";}
    renderNews(slug);
    document.querySelector('[data-nav="news"]')?.classList.add("active");
  } else if (path.startsWith("/game/")) {
    let identifier="";
    try{identifier=decodeURIComponent(path.split("/")[2]||"");}catch{identifier="";}
    const game=games.find(item=>item.id===identifier||item.slug===identifier);
    await detail(game?.id||identifier,isCurrentRoute);
    if(!isCurrentRoute())return;
  } else {
    renderNotFound();
  }
  updatePageMetadata(path);
  if(backendDataActive) {
    appendPublicFooter();
    void activateAds(publicSettings.advertising);
  }
  setupPremiumEffects();
  window.scrollTo({top:0, behavior:"instant"});
}

function appendPublicFooter() {
  const footer=document.createElement("footer");
  footer.className="public-footer";
  const social=Array.isArray(publicSettings["social.links"])?publicSettings["social.links"]:[];
  const socialSites=[
    {name:"Instagram",hosts:["instagram.com"],icon:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle class="footer-icon-fill" cx="18" cy="6" r="1"/></svg>'},
    {name:"TikTok",hosts:["tiktok.com"],icon:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3v11.2a4.3 4.3 0 1 1-3.5-4.2"/><path d="M14 3c.4 3.2 2.2 5.2 5.5 5.6"/></svg>'},
    {name:"YouTube",hosts:["youtube.com","youtu.be"],icon:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="4"/><path class="footer-icon-fill" d="m10 9 5 3-5 3z"/></svg>'},
    {name:"Facebook",hosts:["facebook.com","fb.com"],icon:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 21v-8h3l.5-4H14V7c0-1.2.4-2 2-2h1.7V1.4A22 22 0 0 0 15.2 1C12.7 1 11 2.5 11 5.4V9H8v4h3v8z"/></svg>'}
  ];
  const socialLinks=social.flatMap(link=>{
    if(!link||typeof link!=="object")return [];
    try {
      const url=new URL(link.url);
      if(!["https:","http:"].includes(url.protocol))return [];
      const host=url.hostname.toLowerCase().replace(/^www\./,"");
      const site=socialSites.find(item=>item.hosts.includes(host));
      return site?[`<a href="${escapeHTML(url.href)}" target="_blank" rel="noopener noreferrer" aria-label="${site.name}" title="${site.name}">${site.icon}</a>`]:[];
    } catch {return [];}
  }).join("");
  const footerGroup=(title,items,label)=>`<nav class="footer-group" aria-label="${label}"><h2>${title}</h2><ul>${items.join("")}</ul></nav>`;
  const footerLink=(label,href)=>`<li><a href="${href}">${label}</a></li>`;
  const shortcuts=[
    footerLink("Ana səhifə","#/"),
    footerLink("Bütün oyunlar","#/catalog"),
    footerLink("Yeni oyunlar","#/catalog?sort=recent"),
    footerLink("Populyar oyunlar","#/catalog?sort=popular"),
    footerLink("Pulsuz oyunlar","#/catalog?price=free"),
    footerLink("Kateqoriyalar","#/catalog")
  ];
  const platformAliases=[
    {label:"PC Games",names:["pc","pc games","windows"]},
    {label:"Android Games",names:["android","android games"]},
    {label:"iOS Games",names:["ios","ios games","iphone","ipad"]},
    {label:"PlayStation",names:["playstation","ps","ps4","ps5","ps 4","ps 5"]},
    {label:"Xbox",names:["xbox","xbox one","xbox series x"]}
  ];
  const platforms=platformAliases.flatMap(item=>{
    const candidates=publicPlatforms.filter(candidate=>{
      const name=normalizeSearchText(localizedContent(candidate,"name")).trim();
      return item.names.includes(name)||(item.label==="PlayStation"&&name.startsWith("playstation "));
    });
    const platform=candidates.find(candidate=>normalizeSearchText(localizedContent(candidate,"name")).includes("5"))||candidates[0];
    return platform?[footerLink(item.label,`#/catalog?platform=${encodeURIComponent(slugify(localizedContent(platform,"name")))}`)]:[];
  });
  const accountItems=signedInUser
    ?[
      footerLink("Mənim profilim","#/profile"),
      footerLink("Favoritlərim","#/profile"),
      '<li><button type="button" data-footer-account="settings">Hesab parametrləri</button></li>'
    ]
    :[
      '<li><button type="button" data-footer-auth="login">Mənim profilim</button></li>',
      '<li><button type="button" data-footer-auth="login">Favoritlərim</button></li>',
      '<li><button type="button" data-footer-auth="login">Hesab parametrləri</button></li>',
      '<li><button type="button" data-footer-auth="login">Daxil ol</button></li>',
      '<li><button type="button" data-footer-auth="register">Qeydiyyat</button></li>'
    ];
  const information=[
    footerLink("Haqqımızda","#/about"),
    footerLink("Əlaqə","#/contact"),
    footerLink("Məxfilik siyasəti","#/privacy"),
    footerLink("İstifadə şərtləri","#/terms")
  ];
  const consentLink=publicSettings.advertising?.cmpScriptUrl?'<li><button class="footer-consent-button" type="button" data-manage-ad-consent>Reklam məxfiliyi</button></li>':"";
  footer.innerHTML=`${renderAdSlot("footer",publicSettings.advertising)}<div class="footer-main">
    <section class="footer-about" aria-label="GAMEEXORA haqqında">
      <a class="footer-brand" href="#/" aria-label="GAMEEXORA ana səhifə"><span class="footer-brand-mark" aria-hidden="true">GX</span><span>GAMEEXORA</span></a>
      <p>GAMEXORA – Oyun dünyasını kəşf etmək üçün müasir platforma! Ən populyar oyunları kəşf et, yeni oyunlardan xəbərdar ol və sevdiyin oyunları bir arada tap.</p>
      ${socialLinks?`<nav class="footer-social" aria-label="Sosial şəbəkələr">${socialLinks}</nav>`:""}
    </section>
    ${footerGroup("Keçidlər",shortcuts,"Keçidlər")}
    ${platforms.length?footerGroup("Platformalar",platforms,"Platformalar"):""}
    ${footerGroup("İstifadəçi",accountItems,"İstifadəçi bölməsi")}
    ${footerGroup("Kömək və məlumat",[...information,consentLink].filter(Boolean),"Kömək və məlumat")}
  </div>
  <div class="footer-bottom"><small>© ${new Date().getFullYear()} GAMEEXORA. Bütün hüquqlar qorunur.</small><span>Gaming dünyasının bir parçası ol!</span></div>`;
  footer.addEventListener("click",event=>{
    const authButton=event.target.closest("[data-footer-auth]");
    if(authButton) {
      const shouldLogin=authButton.dataset.footerAuth==="login";
      openAccountModal();
      if(isLogin!==shouldLogin)document.querySelector("#authSwitch").click();
      return;
    }
    if(event.target.closest('[data-footer-account="settings"]'))openAccountModal();
  });
  app.append(footer);
}

async function reportReview(reviewId) {
  if(!publicClient){showToast(t("Review reports require a connected account."));return;}
  const {data:{user},error:userError}=await publicClient.auth.getUser();
  if(userError||!user){accountModal.classList.add("open");accountModal.setAttribute("aria-hidden","false");showToast(t("Sign in before reporting a review."));return;}
  const reason=window.prompt(t("Why are you reporting this review?"));
  if(!reason?.trim())return;
  const {error}=await publicClient.from("review_reports").insert({review_id:reviewId,reporter_id:user.id,reason:reason.trim()});
  if(error){showToast(`${t("Report was not submitted:")} ${error.message}`);return;}
  showToast(t("Thank you. The review was sent to moderation."));
}

function showToast(message) {
  const toast=document.querySelector("#toast");
  toast.textContent=message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer=setTimeout(()=>toast.classList.remove("show"),2200);
}

function isMissingColumnError(error,column) {
  const message=String(error?.message||"").toLowerCase();
  return (error?.code==="PGRST204"||error?.code==="42703")&&message.includes(column.toLowerCase());
}

function updatePageMetadata(path) {
  const normalized=path.replace(/\/+$/,"")||"/";
  const routeParts=normalized.split("/").filter(Boolean);
  let requested=routeParts.at(-1)||"";
  try{requested=decodeURIComponent(requested);}catch{requested="";}
  const game=normalized.startsWith("/game/")?games.find(item=>item.id===requested||item.slug===requested):null;
  const article=normalized.startsWith("/news/")?publicNews.find(item=>item.slug===requested):null;
  const heading=app.querySelector("h1")?.textContent.trim();
  const brand=localizedValue(publicSettings["site.name"])||"GAMEEXORA";
  const pageTitle=game?.meta_title||game?.title||localizedContent(article,"title")||heading||localizedValue(publicSettings["seo.title"])||brand;
  const description=game?.meta_description||game?.short_description||localizedContent(article,"summary")||localizedValue(publicSettings["seo.description"])||localizedValue(publicSettings["site.description"])||"";
  const image=game?.cover||article?.cover_url||externalUrl(localizedValue(publicSettings["site.logo_url"]));
  document.title=pageTitle===brand?pageTitle:`${pageTitle} | ${brand}`;
  const setMeta=(name,content,attribute="name")=>{
    let node=document.head.querySelector(`meta[${attribute}="${name}"]`);
    if(!node){node=document.createElement("meta");node.setAttribute(attribute,name);document.head.append(node);}
    node.content=String(content||"");
  };
  setMeta("description",description);
  setMeta("og:title",document.title,"property");
  setMeta("og:description",description,"property");
  setMeta("og:type",article?"article":"website","property");
  setMeta("og:image",image,"property");
  setMeta("twitter:card",image?"summary_large_image":"summary");
  setMeta("twitter:title",document.title);
  setMeta("twitter:description",description);
  if(image)setMeta("twitter:image",image);
  else document.head.querySelector('meta[name="twitter:image"]')?.remove();
  const verification=localizedValue(publicSettings["seo.google_site_verification"]).trim();
  if(verification)setMeta("google-site-verification",verification);
  else document.head.querySelector('meta[name="google-site-verification"]')?.remove();

  const configuredBase=String(import.meta.env.VITE_SITE_URL||localizedValue(publicSettings["seo.site_url"])||"").trim();
  let canonicalPath=normalized;
  if(game)canonicalPath=`/game/${encodeURIComponent(game.slug)}`;
  if(normalized.startsWith("/news/")&&article)canonicalPath=`/news/${encodeURIComponent(article.slug)}`;
  if(configuredBase) {
    try {
      const base=new URL(configuredBase);
      if(["http:","https:"].includes(base.protocol)) {
        let canonical=document.head.querySelector('link[rel="canonical"]');
        if(!canonical){canonical=document.createElement("link");canonical.rel="canonical";document.head.append(canonical);}
        canonical.href=new URL(canonicalPath.replace(/^\/+/,""),`${base.origin}/`).href;
        setMeta("og:url",canonical.href,"property");
      }
    } catch {
      console.error("SEO site URL must be a valid absolute HTTP or HTTPS URL.");
    }
  } else {
    document.head.querySelector('link[rel="canonical"]')?.remove();
    document.head.querySelector('meta[property="og:url"]')?.remove();
  }
  const structuredData=game?{
    "@context":"https://schema.org","@type":"VideoGame","name":game.title,"description":description,
    "image":image||undefined,"url":document.head.querySelector('link[rel="canonical"]')?.href||undefined,
    "genre":game.genres?.length?game.genres:undefined,"gamePlatform":game.platform?game.platform.split(" · "):undefined,
    "datePublished":game.release_date||undefined,"publisher":game.publisher||undefined,"author":game.developer||undefined
  }:article?{
    "@context":"https://schema.org","@type":"NewsArticle","headline":article.title,"description":description,
    "image":image||undefined,"datePublished":article.published_at||undefined,
    "dateModified":article.updated_at||undefined,"url":document.head.querySelector('link[rel="canonical"]')?.href||undefined,
    "publisher":{"@type":"Organization","name":brand}
  }:{"@context":"https://schema.org","@type":"WebSite","name":brand,"description":description||undefined};
  let script=document.head.querySelector("#pageStructuredData");
  if(!script){script=document.createElement("script");script.id="pageStructuredData";script.type="application/ld+json";document.head.append(script);}
  script.textContent=JSON.stringify(structuredData);
}

function syncReviewLoginAction() {
  const button=document.querySelector("[data-review-sign-in]");
  if(button)button.hidden=Boolean(signedInUser);
}

async function loadFavoriteIds() {
  if(!publicClient||!signedInUser) {
    favoriteGameIds=new Set();
    updateFavoriteButtons();
    return;
  }
  const {data,error}=await publicClient.from("user_favorites").select("game_id").eq("user_id",signedInUser.id);
  if(error)throw error;
  favoriteGameIds=new Set((data||[]).map(item=>item.game_id));
  updateFavoriteButtons();
}

function updateFavoriteButtons() {
  document.querySelectorAll("[data-favorite-game]").forEach(button=>{
    const active=favoriteGameIds.has(button.dataset.favoriteGame);
    button.classList.toggle("is-favorite",active);
    button.setAttribute("aria-pressed",String(active));
    if(button.classList.contains("favorite-toggle"))button.setAttribute("aria-label",t(active?"Remove from favorites":"Add to favorites"));
    else button.textContent=t(active?"Remove from favorites":"Add to favorites");
  });
}

async function toggleFavorite(gameId,button) {
  if(!publicClient){showToast(t("Account services are not configured yet."));return;}
  if(!signedInUser){openAccountModal();showToast(t("Sign in to save favorite games."));return;}
  const wasFavorite=favoriteGameIds.has(gameId);
  button.disabled=true;
  try {
    const result=wasFavorite
      ?await publicClient.from("user_favorites").delete().eq("user_id",signedInUser.id).eq("game_id",gameId)
      :await publicClient.from("user_favorites").insert({user_id:signedInUser.id,game_id:gameId});
    if(result.error)throw result.error;
    if(wasFavorite)favoriteGameIds.delete(gameId);else favoriteGameIds.add(gameId);
    updateFavoriteButtons();
    if(accountModal.classList.contains("open")&&signedInUser)await renderAccountPanel();
  } catch(error) {
    showToast(`${t("Favorite could not be updated:")} ${error.message}`);
  } finally {
    button.disabled=false;
  }
}

document.addEventListener("click", e => {
  const favorite=e.target.closest("[data-favorite-game]");
  if(favorite) {
    e.preventDefault();
    void toggleFavorite(favorite.dataset.favoriteGame,favorite);
  }
  const report=e.target.closest("[data-report]");
  if(report)reportReview(report.dataset.report);
  const share=e.target.closest("[data-share-game]");
  if(share)void shareCurrentGame(share.dataset.shareGame);
  if(e.target.closest("[data-manage-ad-consent]")) {
    if(!openConsentPreferences(publicSettings.advertising))showToast(t("Consent preferences are available through the configured CMP."));
  }
});

document.addEventListener("error",event=>{
  if(event.target instanceof HTMLImageElement&&event.target.closest(".detail-gallery-item")) {
    event.target.closest(".detail-gallery-item").hidden=true;
    return;
  }
  if(event.target instanceof HTMLImageElement&&event.target.closest(".card-media")) {
    event.target.removeAttribute("src");
    event.target.alt=t("Game artwork unavailable");
  }
},true);

const menu=document.querySelector("#mobileMenu");
document.querySelector("#menuButton").addEventListener("click",()=>{ menu.classList.add("open"); menu.setAttribute("aria-hidden","false"); });
document.querySelector("#closeMenu").addEventListener("click",()=>{ menu.classList.remove("open"); menu.setAttribute("aria-hidden","true"); });
menu.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>menu.classList.remove("open")));
document.querySelector("#mobileAccountButton").addEventListener("click",()=>{menu.classList.remove("open");menu.setAttribute("aria-hidden","true");if(signedInUser)location.hash="/profile";else openAccountModal();});

const searchOverlay=document.querySelector("#searchOverlay");
const globalSearch=document.querySelector("#globalSearch");
const searchResults=document.querySelector("#searchResults");
const closeSearch=()=>{
  searchOverlay.classList.remove("open");
  searchOverlay.setAttribute("aria-hidden","true");
  globalSearch.setAttribute("aria-expanded","false");
};
document.querySelector("#searchButton").addEventListener("click",()=>{
  searchOverlay.classList.add("open");
  searchOverlay.setAttribute("aria-hidden","false");
  setTimeout(()=>{globalSearch.focus();renderSearchSuggestions(globalSearch.value);},100);
});
document.querySelector("#closeSearch").addEventListener("click",closeSearch);
globalSearch.addEventListener("input",()=>renderSearchSuggestions(globalSearch.value));
globalSearch.addEventListener("keydown",event=>{if(event.key==="Escape")closeSearch();});
searchResults.addEventListener("click",event=>{
  if(event.target.closest(".search-result"))closeSearch();
});
document.querySelector("#searchForm").addEventListener("submit",e=>{ e.preventDefault(); state.query=globalSearch.value; location.hash="/catalog"; closeSearch(); });
document.querySelectorAll("[data-search]").forEach(b=>b.addEventListener("click",()=>{ state.query=b.dataset.search; location.hash="/catalog"; closeSearch(); }));

const accountModal=document.querySelector("#accountModal");
document.querySelector("#accountButton").addEventListener("click",()=>{
  if(signedInUser)location.hash="/profile";
  else openAccountModal();
});
document.querySelector("#themeToggle").addEventListener("click",toggleTheme);
document.querySelector("#notificationToggle").addEventListener("click",()=>{
  const panel=document.querySelector("#notificationPanel");
  const open=panel.hidden;
  panel.hidden=!open;
  document.querySelector("#notificationToggle").setAttribute("aria-expanded",String(open));
});
document.querySelector("#notificationClose").addEventListener("click",()=>{
  document.querySelector("#notificationPanel").hidden=true;
  document.querySelector("#notificationToggle").setAttribute("aria-expanded","false");
});
function openAccountModal() {
  const signedIn=Boolean(signedInUser);
  document.querySelector("#authForm").hidden=signedIn;
  document.querySelector("#authSwitch").hidden=signedIn;
  document.querySelector("#accountProfile").hidden=!signedIn;
  document.querySelector("#accountLogout").hidden=!signedIn;
  document.querySelector("#authTitle").textContent=signedIn?`${t("Welcome back,")} ${signedInUser.email||"player"}.`:t("Dünyanıza bağlanın.");
  accountModal.classList.add("open");accountModal.setAttribute("aria-hidden","false");
  if(signedIn)void renderAccountPanel();
}
async function renderAccountPanel() {
  if(!signedInUser||!publicClient)return;
  const form=document.querySelector("#accountProfileForm");
  const [profileResult,favoritesResult,reviewsResult]=await Promise.all([
    publicClient.from("profiles").select("display_name,avatar_url").eq("id",signedInUser.id).single(),
    publicClient.from("user_favorites").select("game_id,created_at").eq("user_id",signedInUser.id).order("created_at",{ascending:false}).limit(12),
    publicClient.from("reviews").select("id,rating,status,created_at,review_text,games(title,slug)").eq("user_id",signedInUser.id).order("created_at",{ascending:false}).limit(8)
  ]);
  const error=profileResult.error||favoritesResult.error||reviewsResult.error;
  if(error){showToast(`${t("Unable to load your profile:")} ${error.message}`);return;}
  form.elements.display_name.value=profileResult.data.display_name||"";
  form.elements.avatar_url.value=profileResult.data.avatar_url||"";
  form.elements.avatar_file.value="";
  const profileName=profileResult.data.display_name||signedInUser.email?.split("@")[0]||"Player";
  const avatar=document.querySelector("#accountAvatar");
  if(avatar) {
    avatar.textContent=Array.from(profileName)[0]?.toLocaleUpperCase(getLocale())||"G";
    avatar.style.backgroundImage=profileResult.data.avatar_url?`url("${externalUrl(profileResult.data.avatar_url)}")`:"";
  }
  const name=document.querySelector("#accountName");
  if(name)name.textContent=profileName;
  const email=document.querySelector("#accountEmail");
  if(email)email.textContent=signedInUser.email||"";
  const favoriteGames=(favoritesResult.data||[]).map(item=>games.find(game=>game.id===item.game_id)).filter(Boolean);
  document.querySelector("#accountFavorites").innerHTML=favoriteGames.length?favoriteGames.map(game=>`<div class="account-list-item"><a href="#/game/${escapeHTML(game.id)}">${escapeHTML(game.title)}</a><button type="button" data-favorite-game="${escapeHTML(game.id)}" aria-pressed="true">${escapeHTML(t("Remove from favorites"))}</button></div>`).join(""):`<p>${escapeHTML(t("No favorite games yet."))} <a href="#/catalog">${escapeHTML(t("Explore games"))}</a></p>`;
  const historyGames=recentlyViewedIds.map(id=>games.find(game=>game.id===id)).filter(Boolean).slice(0,6);
  document.querySelector("#accountHistory").innerHTML=historyGames.length?historyGames.map(game=>`<div class="account-list-item"><a href="#/game/${escapeHTML(game.id)}">${escapeHTML(game.title)}</a><small>${escapeHTML(game.platform||t("Game"))}</small></div>`).join(""):`<p>${escapeHTML(t("No recently viewed games yet."))}</p>`;
  document.querySelector("#accountActivity").innerHTML=reviewsResult.data?.length?reviewsResult.data.map(review=>`<div class="account-list-item"><span>${escapeHTML(review.games?.title||t("Game"))} · ${escapeHTML(`${review.rating}/5`)} · ${escapeHTML(t(review.status))}</span><small>${escapeHTML(dateLabel(review.created_at))}</small></div>`).join(""):`<p>${escapeHTML(t("No activity yet."))}</p>`;
}
document.querySelectorAll("[data-close-modal]").forEach(b=>b.addEventListener("click",()=>{ accountModal.classList.remove("open"); accountModal.setAttribute("aria-hidden","true"); }));
document.querySelector("#accountLogout").addEventListener("click",async()=>{
  if(!publicClient)return;
  const {error}=await publicClient.auth.signOut();
  if(error){showToast(`${t("Unable to sign out:")} ${error.message}`);return;}
  accountModal.classList.remove("open");accountModal.setAttribute("aria-hidden","true");  showToast(t("Signed out."));
});
let isLogin=true;
document.querySelector("#authSwitch").addEventListener("click",()=>{ isLogin=!isLogin; document.querySelector("#authTitle").textContent=isLogin?t("Dünyanıza bağlanın."):t("Hesabınızı oluşturun."); document.querySelector("#authForm button").textContent=isLogin?t("Giriş yap"):t("Üye ol"); document.querySelector("#authSwitch").textContent=isLogin?t("Hesabınız yok mu? Üye olun"):t("Zaten hesabınız var mı? Giriş yapın"); });
document.querySelector("#authForm").addEventListener("submit",async e=>{
  e.preventDefault();
  if(!publicClient){showToast(t("Account services are not configured yet."));return;}
  const form=e.currentTarget;
  const email=form.querySelector('input[type="email"]').value.trim();
  const password=form.querySelector('input[type="password"]').value;
  if(password.length<8){showToast(t("Use a password with at least 8 characters."));return;}
  const button=form.querySelector('[type="submit"]');
  button.disabled=true;
  try {
    const result=isLogin
      ?await publicClient.auth.signInWithPassword({email,password})
      :await publicClient.auth.signUp({email,password});
    if(result.error)throw result.error;
    if(!isLogin&&!result.data.session){showToast(t("Check your email to confirm your new account."));}
    else {document.querySelector("#accountButton").textContent="Profil";showToast(t(isLogin?"Signed in successfully.":"Account created."));}
    accountModal.classList.remove("open");accountModal.setAttribute("aria-hidden","true");
  } catch(error){showToast(error.message||t("Account request failed."));}
  finally{button.disabled=false;}
});
document.querySelector("#forgotPassword").addEventListener("click",async()=>{
  if(!publicClient)return;
  const email=document.querySelector('#authForm input[type="email"]').value.trim();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){showToast(t("Enter your email address first."));return;}
  const {error}=await publicClient.auth.resetPasswordForEmail(email,{redirectTo:`${location.origin}/?reset-password`});
  showToast(error?`${t("Password reset failed:")} ${error.message}`:t("Check your email for the password reset link."));
});
document.querySelector("#accountProfileForm").addEventListener("submit",async event=>{
  event.preventDefault();
  if(!publicClient||!signedInUser)return;
  const form=event.currentTarget,button=form.querySelector('[type="submit"]');
  const displayName=form.elements.display_name.value.trim();
  let avatarUrl=form.elements.avatar_url.value.trim();
  const file=form.elements.avatar_file.files?.[0];
  if(!displayName||displayName.length>60){showToast(t("Display name must be between 1 and 60 characters."));return;}
  if(avatarUrl) {
    try {const url=new URL(avatarUrl);if(!["http:","https:"].includes(url.protocol))throw new Error();}
    catch {showToast(t("Profile photo URL must use HTTP or HTTPS."));return;}
  }
  if(file&&(!["image/jpeg","image/png","image/webp","image/avif"].includes(file.type)||file.size>10*1024*1024)){
    showToast(t("Choose a supported image under 10 MB."));return;
  }
  button.disabled=true;
  try {
    if(file) {
      const optimizedFile=await optimizeImageFile(file);
      const extension=optimizedFile.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g,"")||"img";
      const path=`avatars/${signedInUser.id}/${crypto.randomUUID()}.${extension}`;
      const {error:uploadError}=await publicClient.storage.from("game-assets").upload(path,optimizedFile,{cacheControl:"31536000",upsert:false,contentType:optimizedFile.type});
      if(uploadError)throw uploadError;
      avatarUrl=publicClient.storage.from("game-assets").getPublicUrl(path).data.publicUrl;
    }
    const {error}=await publicClient.rpc("update_my_profile",{profile_display_name:displayName,profile_avatar_url:avatarUrl});
    if(error)throw error;
    showToast(t("Profile updated."));
    await renderAccountPanel();
  } catch(error) {
    showToast(`${t("Profile update failed:")} ${error.message}`);
  } finally {
    button.disabled=false;
  }
});

window.addEventListener("hashchange",route);
window.addEventListener("scroll",updateHeroParallax,{passive:true});
initializeI18n();
initializeTheme();
document.addEventListener("localechange",()=>{
  if(!document.body.classList.contains("admin-mode")) {
    refreshLocalizedGameData();
    state.genre="all";
    state.platform="all";
    route(false);
  }
});
route();
