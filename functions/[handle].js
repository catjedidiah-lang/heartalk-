const RESERVED = new Set(["login", "register", "dashboard", "editor", "auth", "reset-password", "assets", "favicon.ico", "robots.txt"]);
const DEFAULT_URL = "https://edlrnivnriiyypuumjfy.supabase.co";
const DEFAULT_KEY = "sb_publishable_cxC3CmE5o2ODTLwuDaoHMA_tsAtA9S6";

export async function onRequestGet(context) {
  const handle = (context.params.handle || "").toLowerCase();
  if (!handle || handle.includes(".") || RESERVED.has(handle)) {
    return context.next();
  }

  const supabaseUrl = (context.env.VITE_SUPABASE_URL || context.env.SUPABASE_URL || DEFAULT_URL).replace(/\/rest\/v1\/?$/, "").replace(/\/$/, "");
  const supabaseKey = context.env.VITE_SUPABASE_ANON_KEY || context.env.SUPABASE_ANON_KEY || DEFAULT_KEY;

  const assetRes = await context.env.ASSETS.fetch(new URL("/index.html", context.request.url));
  if (!supabaseUrl || !supabaseKey) return assetRes;

  try {
    const apiUrl = `${supabaseUrl}/rest/v1/profiles?handle=ilike.${encodeURIComponent(handle)}&select=handle,display_name,bio,share_image_url,avatar_url&limit=1`;
    const headers = { apikey: supabaseKey };
    if (supabaseKey.startsWith("eyJ")) {
      headers.Authorization = `Bearer ${supabaseKey}`;
    }
    const res = await fetch(apiUrl, { headers });
    const rows = await res.json();
    const p = Array.isArray(rows) ? rows[0] : null;
    if (!p) return assetRes;

    const title = p.display_name && p.display_name.trim() ? `${p.display_name.trim()} (@${p.handle})` : `@${p.handle}`;
    const desc = (p.bio && p.bio.trim()) || `Kirim pesan anonim ke @${p.handle}`;
    const image = p.share_image_url || p.avatar_url || "";
    const pageUrl = `https://heartalk.web.id/${p.handle}`;

    return new HTMLRewriter()
      .on("title", {
        element(el) {
          el.setInnerContent(`${title} — heartalk`);
        },
      })
      .on("meta", {
        element(el) {
          const prop = el.getAttribute("property") || el.getAttribute("name") || "";
          if (prop === "description" || prop === "og:description" || prop === "twitter:description") {
            el.setAttribute("content", desc);
          } else if (prop === "og:title" || prop === "twitter:title") {
            el.setAttribute("content", title);
          } else if (prop === "og:url") {
            el.setAttribute("content", pageUrl);
          } else if (prop === "og:image" || prop === "twitter:image") {
            if (image) el.setAttribute("content", image);
          }
        },
      })
      .transform(assetRes);
  } catch {
    return assetRes;
  }
}
