import { supabase } from "@/integrations/supabase/client";

const SESSION_KEY = "_sa_sid";
const LAST_PATH_KEY = "_sa_lp";

function genId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID().replace(/-/g, "").slice(0, 32);
  }
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function sessionId(): string {
  try {
    let id = sessionStorage.getItem(SESSION_KEY);
    if (!id) {
      id = genId();
      sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return genId();
  }
}

function detectDevice(): "mobile" | "tablet" | "desktop" {
  const ua = navigator.userAgent || "";
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua)) return "tablet";
  if (/Mobi|Android|iPhone|iPod|Phone/i.test(ua)) return "mobile";
  return "desktop";
}

function referrerHost(): string | null {
  try {
    if (!document.referrer) return null;
    const u = new URL(document.referrer);
    if (u.hostname === location.hostname) return null;
    return u.hostname.replace(/^www\./, "").slice(0, 200);
  } catch {
    return null;
  }
}

let lastTrackedPath: string | null = null;

export async function trackPageView(path: string) {
  // Skip admin and auth routes — internal traffic
  if (path.startsWith("/admin") || path === "/auth" || path === "/reset-password") return;
  // De-dup rapid re-renders for same path
  if (path === lastTrackedPath) return;
  lastTrackedPath = path;
  try {
    sessionStorage.setItem(LAST_PATH_KEY, path);
  } catch {
    /* ignore */
  }

  let tz: string | undefined;
  try {
    tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    /* ignore */
  }

  try {
    await supabase.from("page_views").insert({
      path: path.slice(0, 500),
      referrer_host: referrerHost(),
      session_id: sessionId(),
      device: detectDevice(),
      timezone: tz?.slice(0, 80) ?? null,
      language: (navigator.language || "").slice(0, 20) || null,
    });
  } catch {
    // Never block app on analytics
  }
}
