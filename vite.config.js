import { defineConfig, loadEnv } from "vite";

const adsTxtPattern = /^google\.com\s*,\s*pub-\d{16}\s*,\s*(DIRECT|RESELLER)\s*,\s*f08c47fec0942fa0$/i;

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}

function escapeXml(value) {
  return escapeHtml(value);
}

function siteUrl(value) {
  if(!value)return "";
  const parsed=new URL(value);
  if(!["https:","http:"].includes(parsed.protocol))throw new Error("VITE_SITE_URL must use HTTP or HTTPS.");
  return parsed.origin;
}

function seoPlugin(env) {
  const baseUrl=siteUrl(env.VITE_SITE_URL?.trim());
  const supabaseUrl=env.VITE_SUPABASE_URL?.trim().replace(/\/+$/,"");
  const anonKey=env.VITE_SUPABASE_ANON_KEY?.trim();
  const staticPages=[
    {path:"/",title:"GAMEEXORA — Oyunları kəşf et",description:"Oyunları, platformaları və oyun xəbərlərini GAMEEXORA-da kəşf edin.",type:"WebSite"},
    {path:"/catalog/",title:"Oyun kataloqu – GAMEEXORA",description:"GAMEEXORA oyun kataloqunda janr, platforma, buraxılış ili və qiymətə görə axtarın.",type:"CollectionPage"},
    {path:"/news/",title:"Oyun xəbərləri – GAMEEXORA",description:"GAMEEXORA-da oyun dünyasından yayımlanmış xəbərləri oxuyun.",type:"CollectionPage"},
    {path:"/about/",title:"Haqqımızda – GAMEEXORA",description:"GAMEEXORA oyun kəşf platforması haqqında.",type:"AboutPage"},
    {path:"/privacy/",title:"Məxfilik siyasəti – GAMEEXORA",description:"GAMEEXORA məxfilik siyasəti və şəxsi məlumatların istifadəsi.",type:"WebPage"},
    {path:"/terms/",title:"İstifadə şərtləri – GAMEEXORA",description:"GAMEEXORA saytından istifadə şərtləri.",type:"WebPage"},
    {path:"/cookies/",title:"Kukilər və seçimlər – GAMEEXORA",description:"GAMEEXORA kuki və reklam razılığı seçimləri.",type:"WebPage"},
    {path:"/contact/",title:"Əlaqə – GAMEEXORA",description:"GAMEEXORA ilə əlaqə məlumatları.",type:"ContactPage"}
  ];

  async function fetchPublishedRows(table,select,order) {
    if(!supabaseUrl||!anonKey)return [];
    const records=[];
    for(let offset=0;offset<100000;offset+=1000) {
      const endpoint=new URL(`${supabaseUrl}/rest/v1/${table}`);
      endpoint.search=new URLSearchParams({select,status:"eq.published",order}).toString();
      const response=await fetch(endpoint,{headers:{
        apikey:anonKey,Authorization:`Bearer ${anonKey}`,"Range-Unit":"items",Range:`${offset}-${offset+999}`
      }});
      if(!response.ok)throw new Error(`SEO generation could not read published ${table} from Supabase (HTTP ${response.status}).`);
      const page=await response.json();
      if(!Array.isArray(page))throw new Error(`Supabase returned an invalid ${table} response during SEO generation.`);
      records.push(...page);
      if(page.length<1000)return records;
    }
    throw new Error(`SEO generation exceeded the 100,000 ${table} record safety limit.`);
  }

  function pageHtml(source,record,canonical,brand="GAMEEXORA") {
    const title=record.title||brand;
    const description=record.description||"GAMEEXORA oyunları və oyun xəbərlərini kəşf etmək üçün beynəlxalq platformadır.";
    const image=record.image||"";
    const jsonld={"@context":"https://schema.org","@type":record.type||"WebPage","name":title,"description":description,"url":canonical};
    if(record.type==="VideoGame") {
      jsonld.genre=record.genre||undefined;
      jsonld.gamePlatform=record.platforms?.length?record.platforms:undefined;
      jsonld.datePublished=record.release_date||undefined;
      jsonld.image=image||undefined;
      jsonld.author=record.developer?{"@type":"Organization","name":record.developer}:undefined;
      jsonld.publisher=record.publisher?{"@type":"Organization","name":record.publisher}:undefined;
      jsonld.featureList=record.features?.length?record.features:undefined;
      if(record.rating>0)jsonld.aggregateRating={"@type":"AggregateRating","ratingValue":record.rating,"bestRating":5,"worstRating":1};
    } else if(record.type==="NewsArticle") {
      jsonld.headline=title;
      jsonld.image=image||undefined;
      jsonld.datePublished=record.published_at||undefined;
      jsonld.dateModified=record.updated_at||undefined;
      jsonld.publisher={"@type":"Organization","name":brand};
    }
    const tags=[
      `<link rel="canonical" href="${escapeHtml(canonical)}">`,
      `<meta property="og:title" content="${escapeHtml(title)}">`,
      `<meta property="og:description" content="${escapeHtml(description)}">`,
      `<meta property="og:type" content="${record.type==="NewsArticle"?"article":"website"}">`,
      `<meta property="og:url" content="${escapeHtml(canonical)}">`,
      ...(env.VITE_GOOGLE_SITE_VERIFICATION?[`<meta name="google-site-verification" content="${escapeHtml(env.VITE_GOOGLE_SITE_VERIFICATION.trim())}">`]:[]),
      ...(image?[`<meta property="og:image" content="${escapeHtml(image)}">`,`<meta name="twitter:image" content="${escapeHtml(image)}">`]:[]),
      `<meta name="twitter:card" content="${image?"summary_large_image":"summary"}">`,
      `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g,"\\u003c")}</script>`
    ].join("");
    let html=source.replace(/<title>[\s\S]*?<\/title>/i,`<title>${escapeHtml(title)}</title>`);
    const descriptionTag=`<meta name="description" content="${escapeHtml(description)}">`;
    if(/<meta\s+name=["']description["']/i.test(html))html=html.replace(/<meta\s+name=["']description["'][^>]*>/i,descriptionTag);
    else html=html.replace(/<\/head>/i,`${descriptionTag}</head>`);
    return html.replace(/<\/head>/i,`${tags}</head>`);
  }

  function absolutePath(path) {
    return new URL(path.replace(/^\/+/,""),`${baseUrl}/`).href;
  }

  async function seoAssets(source,emit) {
    const robots=`User-agent: *\nAllow: /\nDisallow: /admin\n${baseUrl?`Sitemap: ${baseUrl}/sitemap.xml\n`:""}`;
    emit("robots.txt",robots);
    if(!baseUrl)return;
    let games;
    try {
      games=await fetchPublishedRows("games","slug,title,short_description,cover_url,release_date,developer,publisher,updated_at,rating,features,meta_title,meta_description","updated_at.desc");
    } catch(error) {
      if(!String(error?.message||"").includes("HTTP 400")&&!String(error?.message||"").includes("rating")&&!String(error?.message||"").includes("meta_title"))throw error;
      games=await fetchPublishedRows("games","slug,title,short_description,cover_url,release_date,developer,publisher,updated_at","updated_at.desc");
    }
    const news=await fetchPublishedRows("news","slug,title,summary,cover_url,published_at,created_at","published_at.desc");
    const routes=[...staticPages];
    for(const game of games) {
      if(!game.slug)continue;
      const slug=encodeURIComponent(String(game.slug));
      routes.push({
        path:`/game/${slug}/`,title:game.meta_title||`${game.title} – GAMEEXORA`,
        description:game.meta_description||game.short_description||`${game.title} oyun məlumatları və GAMEEXORA səhifəsi.`,
        image:game.cover_url||"",type:"VideoGame",release_date:game.release_date,
        developer:game.developer,publisher:game.publisher,
        rating:Number(game.rating)||0,features:Array.isArray(game.features)?game.features:[],
        lastmod:game.updated_at
      });
    }
    for(const article of news) {
      if(!article.slug)continue;
      const slug=encodeURIComponent(String(article.slug));
      routes.push({
        path:`/news/${slug}/`,title:`${article.title} – GAMEEXORA`,
        description:article.summary||"",image:article.cover_url||"",type:"NewsArticle",
        published_at:article.published_at,lastmod:article.published_at||article.created_at
      });
    }
    const urls=routes.map(page=>{
      const loc=absolutePath(page.path);
      const lastmod=page.lastmod&&Number.isFinite(Date.parse(page.lastmod))?`<lastmod>${new Date(page.lastmod).toISOString().slice(0,10)}</lastmod>`:"";
      const html=pageHtml(source,page,loc);
      if(page.path!=="/")emit(`${page.path.replace(/^\/|\/$/g,"")}/index.html`,html);
      return `<url><loc>${escapeXml(loc)}</loc>${lastmod}</url>`;
    });
    emit("sitemap.xml",`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>\n`);
  }

  return {
    name:"gameexora-seo-routes",
    enforce:"post",
    configureServer(server) {
      server.middlewares.use((request,response,next)=>{
        const path=new URL(request.url||"/","http://localhost").pathname;
        if(path==="/robots.txt") {
          response.setHeader("Content-Type","text/plain; charset=utf-8");
          response.end(`User-agent: *\nAllow: /\nDisallow: /admin\n${baseUrl?`Sitemap: ${baseUrl}/sitemap.xml\n`:""}`);
          return;
        }
          if(path==="/sitemap.xml") {
            if(!baseUrl) {
              response.statusCode=404;
              response.end("Set VITE_SITE_URL to generate a sitemap for the production domain.");
              return;
            }
            response.setHeader("Content-Type","application/xml; charset=utf-8");
            void seoAssets("",(fileName,content)=>{
              if(fileName==="sitemap.xml")response.end(content);
            }).catch(error=>next(error));
          return;
        }
        next();
      });
    },
    async generateBundle(_options,bundle) {
      const index=bundle["index.html"];
      if(!index||index.type!=="asset"||typeof index.source!=="string")throw new Error("The GAMEEXORA index.html asset is required to generate the admin route.");
      this.emitFile({type:"asset",fileName:"admin/index.html",source:index.source});
      if(!baseUrl) {
        this.emitFile({type:"asset",fileName:"robots.txt",source:"User-agent: *\nAllow: /\nDisallow: /admin\n"});
        this.warn("VITE_SITE_URL is not set; robots.txt was emitted but sitemap and static SEO routes were skipped.");
        return;
      }
      const source=index.source;
      if(baseUrl) {
        const homeRoute=staticPages[0];
        index.source=pageHtml(source,homeRoute,absolutePath("/"));
      }
      await seoAssets(source,(fileName,content)=>this.emitFile({type:"asset",fileName,source:content}));
    }
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const adsTxt = env.VITE_ADSENSE_ADS_TXT?.trim() || "";
  if (adsTxt && !adsTxtPattern.test(adsTxt)) {
    throw new Error("VITE_ADSENSE_ADS_TXT must be the verified Google AdSense ads.txt entry copied from the account.");
  }

  return {
    plugins: [seoPlugin(env),{
      name: "gameexora-ads-txt",
      configureServer(server) {
        server.middlewares.use((request, response, next) => {
          if (new URL(request.url || "/", "http://localhost").pathname !== "/ads.txt") {
            next();
            return;
          }
          if (!adsTxt) {
            response.statusCode = 404;
            response.end();
            return;
          }
          response.setHeader("Content-Type", "text/plain; charset=utf-8");
          response.end(`${adsTxt}\n`);
        });
      },
      generateBundle() {
        if (adsTxt) this.emitFile({ type: "asset", fileName: "ads.txt", source: `${adsTxt}\n` });
      }
    }]
  };
});
