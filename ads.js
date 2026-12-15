const adScriptId = "gameexora-adsense-script";
const cmpScriptId = "gameexora-consent-cmp-script";
const placementDefinitions = {
  home_after_hero: { label: "Homepage: below featured banner", page: "home" },
  home_between_sections: { label: "Homepage: between game collections", page: "home" },
  home_below_collections: { label: "Homepage: below game collections", page: "home" },
  catalog_inline: { label: "Catalog: between game cards", page: "catalog" },
  detail_sidebar: { label: "Game details: desktop information sidebar", page: "detail" },
  detail_after_content: { label: "Game details: below all information", page: "detail" },
  news_inline: { label: "News: between article cards", page: "news" },
  news_after_article: { label: "News article: below article content", page: "news" },
  footer: { label: "Responsive placement above the footer", page: "footer" }
};

let runtimeStatus = { cmp: "not-configured", ads: "not-configured", filled: false };
let cmpReadyPromise;
let adsScriptPromise;
let lazyAdObserver;
let activeAdsConfig;
const queuedAds = new WeakSet();
const statusListeners = new Set();

export function getAdPlacementDefinitions() {
  return placementDefinitions;
}

export function getAdsStatus() {
  return { ...runtimeStatus };
}

export function onAdsStatusChange(listener) {
  statusListeners.add(listener);
  return () => statusListeners.delete(listener);
}

function updateStatus(changes) {
  runtimeStatus = { ...runtimeStatus, ...changes };
  for (const listener of statusListeners) listener(getAdsStatus());
  window.dispatchEvent(new CustomEvent("gameexora:ads-status", { detail: getAdsStatus() }));
}

export function isValidPublisherId(value) {
  return /^ca-pub-\d{16}$/.test(String(value || "").trim());
}

export function isValidAdSlotId(value) {
  return /^\d{1,20}$/.test(String(value || "").trim());
}

export function isValidCmpScriptUrl(value) {
  try {
    const url = new URL(String(value || "").trim());
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function validateAdsTxtEntry(value) {
  const entry = String(value || "").trim();
  return /^google\.com\s*,\s*pub-\d{16}\s*,\s*(DIRECT|RESELLER)\s*,\s*f08c47fec0942fa0$/i.test(entry)
    ? entry.replace(/\s*,\s*/g, ", ")
    : "";
}

function configurationReady(config) {
  return config?.enabled === true &&
    config?.approvalConfirmed === true &&
    config?.cmpCertified === true &&
    config?.autoAdsDisabledConfirmed === true &&
    isValidPublisherId(config.publisherId) &&
    isValidCmpScriptUrl(config.cmpScriptUrl);
}

export function renderAdSlot(placementId, config, options = {}) {
  const placement = placementDefinitions[placementId];
  const placementConfig = config?.placements?.[placementId];
  if (!placement || !configurationReady(config) || !config.pageTypes?.[placement.page] ||
      !placementConfig?.enabled || !isValidAdSlotId(placementConfig.slotId)) return "";
  const id = String(placementId).replace(/[^a-z0-9_-]/gi, "");
  const title = options.label || placement.label;
  return `<aside class="ad-placement" data-ad-placement="${id}" data-show-desktop="${config.desktopEnabled!==false}" data-show-mobile="${config.mobileEnabled!==false}" aria-label="${escapeHTML(title)}">
    <span class="ad-placement-label">${escapeHTML(options.label || "Advertisement")}</span>
    <ins class="adsbygoogle" style="display:block" data-ad-client="${escapeHTML(config.publisherId.trim())}" data-ad-slot="${escapeHTML(placementConfig.slotId.trim())}" data-ad-format="auto" data-full-width-responsive="true"></ins>
  </aside>`;
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[char]));
}

function waitForTcfApi(timeout = 12000) {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const poll = () => {
      if (typeof window.__tcfapi !== "function") {
        if (Date.now() - started >= timeout) {
          reject(new Error("The configured CMP did not expose the IAB TCF API."));
          return;
        }
        window.setTimeout(poll, 100);
        return;
      }
      let completed = false;
      const finish = (error) => {
        if (completed) return;
        completed = true;
        window.clearTimeout(timeoutId);
        error ? reject(error) : resolve();
      };
      const timeoutId = window.setTimeout(() => finish(new Error("The CMP did not provide a consent state in time.")), timeout);
      try {
        window.__tcfapi("addEventListener", 2, (data, success) => {
          if (!success || !data) return;
          if (data.eventStatus === "tcloaded" || data.eventStatus === "useractioncomplete") finish();
        });
      } catch (error) {
        finish(error instanceof Error ? error : new Error("Could not register the CMP consent listener."));
      }
    };
    poll();
  });
}

function loadCmp(config) {
  if (cmpReadyPromise) return cmpReadyPromise;
  cmpReadyPromise = new Promise((resolve, reject) => {
    if (!isValidCmpScriptUrl(config.cmpScriptUrl)) {
      reject(new Error("A valid HTTPS CMP script URL is required."));
      return;
    }
    const existing = document.getElementById(cmpScriptId);
    const script = existing || document.createElement("script");
    const onLoad = async () => {
      try {
        await waitForTcfApi();
        updateStatus({ cmp: "ready" });
        resolve();
      } catch (error) {
        updateStatus({ cmp: "error" });
        cmpReadyPromise = undefined;
        script.remove();
        reject(error);
      }
    };
    if (existing) {
      void onLoad();
    } else {
      script.id = cmpScriptId;
      script.src = new URL(config.cmpScriptUrl.trim()).href;
      script.async = true;
      script.addEventListener("load", onLoad, { once: true });
      script.addEventListener("error", () => {
        updateStatus({ cmp: "error" });
        cmpReadyPromise = undefined;
        reject(new Error("The configured CMP script could not be loaded."));
      }, { once: true });
      document.head.append(script);
    }
  });
  return cmpReadyPromise;
}

function loadAdsScript(publisherId) {
  if (adsScriptPromise) return adsScriptPromise;
  adsScriptPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById(adScriptId);
    const script = existing || document.createElement("script");
    script.addEventListener("load", () => {
      updateStatus({ ads: "connected" });
      resolve();
    }, { once: true });
    script.addEventListener("error", () => {
      updateStatus({ ads: "error" });
      adsScriptPromise = undefined;
      reject(new Error("The Google AdSense script could not be loaded."));
    }, { once: true });
    if (!existing) {
      script.id = adScriptId;
      script.async = true;
      script.crossOrigin = "anonymous";
      script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(publisherId.trim())}`;
      document.head.append(script);
    }
  });
  return adsScriptPromise;
}

function observeAdStatus(ad) {
  if (!("MutationObserver" in window)) return;
  const observer = new MutationObserver(() => {
    const status = ad.getAttribute("data-ad-status");
    if (status === "filled") {
      updateStatus({ ads: "active", filled: true });
      observer.disconnect();
    } else if (status === "unfilled") {
      ad.closest(".ad-placement")?.remove();
      observer.disconnect();
    }
  });
  observer.observe(ad, { attributes: true, attributeFilter: ["data-ad-status"] });
}

async function requestAd(ad, config) {
  if (queuedAds.has(ad) || !ad.isConnected || !configurationReady(config) ||
      ad.dataset.adClient !== config.publisherId.trim()) return;
  queuedAds.add(ad);
  try {
    await loadAdsScript(config.publisherId);
    if (!ad.isConnected) return;
    observeAdStatus(ad);
    window.adsbygoogle = window.adsbygoogle || [];
    window.adsbygoogle.push({});
  } catch (error) {
    console.error("GAMEEXORA advertising could not be initialized:", error);
    updateStatus({ ads: "error" });
    ad.closest(".ad-placement")?.remove();
  }
}

export async function activateAds(config) {
  activeAdsConfig = config;
  if (!configurationReady(config)) {
    updateStatus({ cmp: "not-configured", ads: "not-configured", filled: false });
    return;
  }
  const placements = [...document.querySelectorAll(".ad-placement ins.adsbygoogle")];
  updateStatus({ cmp: "loading", ads: placements.length ? "waiting" : runtimeStatus.ads });
  try {
    await loadCmp(config);
  } catch (error) {
    console.error("GAMEEXORA advertising consent is unavailable:", error);
    return;
  }
  if (!placements.length) return;
  if ("IntersectionObserver" in window) {
    lazyAdObserver ||= new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          lazyAdObserver.unobserve(entry.target);
          if (activeAdsConfig) requestAd(entry.target, activeAdsConfig);
        }
      }
    }, { rootMargin: "300px 0px" });
    for (const ad of placements) lazyAdObserver.observe(ad);
  } else {
    for (const ad of placements) requestAd(ad, config);
  }
}

export function openConsentPreferences(config) {
  if (typeof window.googlefc?.showRevocationMessage === "function") {
    window.googlefc.showRevocationMessage();
    return true;
  }
  if (isValidCmpScriptUrl(config?.cmpPreferencesUrl)) {
    const preferencesUrl = new URL(config.cmpPreferencesUrl.trim());
    window.open(preferencesUrl.href, "_blank", "noopener,noreferrer");
    return true;
  }
  return false;
}
