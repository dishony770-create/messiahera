export const PUBLIC_HOSTS = new Set(['messiahera.com', 'www.messiahera.com', 'messiahera.lovable.app']);
export function excludedPath(path: string) {
  return /^\/(admin(?:\/|$)|auth(?:\/|$)|reset-password(?:\/|$))/.test(path);
}
export function isPreviewHost(host: string) {
  return /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+\.(?:lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(host)
    || /^project--.+-dev\.(?:lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(host)
    || /^live--[0-9a-f-]{36}(?:-thr[_-][a-z0-9]+)?\.[^.]+\.(?:lovable\.app|gpt-eng\.com|gptengineer\.run)$/.test(host)
    || /\.(?:lovableproject\.com|lovableproject-dev\.com)$/.test(host)
    || ['localhost','127.0.0.1'].includes(host);
}
export function blockedReason(host: string, ua: string, webdriver: boolean, js: boolean) {
  if (isPreviewHost(host) || !PUBLIC_HOSTS.has(host)) return 'preview';
  if (!js || webdriver || !ua || /bot|crawler|spider|slurp|headless|facebookexternalhit|bingpreview|lighthouse|uptime|monitor|curl|wget|python|playwright|puppeteer/i.test(ua)) return 'bot';
  return null;
}
export function eligibleTime(issued: number, now: number, visibleSeconds: number) {
  return now - issued >= 5000 && now - issued <= 30 * 60 * 1000 && visibleSeconds >= 5 && visibleSeconds <= Math.floor((now-issued)/1000) + 1;
}
