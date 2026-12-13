const DAY = 24 * 60 * 60 * 1000;
export const POPUP_STATE_KEY = 'ml_newsletter_popup_state';
export const POPUP_SESSION_KEY = 'ml_newsletter_popup_session';
export interface PopupHistory { dismissals?: number; pauseUntil?: number; subscribedAt?: number }
export function popupAllowed(path: string): boolean {
  return path === '/' || path === '/qa' || /^\/(qa|articles)\/[^/]+\/?$/.test(path);
}
export function popupDue(visibleMs: number, depth: number, exit = false): boolean {
  return visibleMs >= 15000 && (depth >= .6 || (visibleMs >= 45000 && depth >= .25) || (exit && depth >= .25));
}
export function popupSuppressed(history: PopupHistory, sessionShown: boolean, now = Date.now()): boolean {
  return sessionShown || (history.pauseUntil ?? 0) > now || (history.subscribedAt != null && now - history.subscribedAt < 365 * DAY);
}
export function dismissPopup(history: PopupHistory, now = Date.now()): PopupHistory {
  const dismissals = (history.dismissals ?? 0) + 1;
  return {...history, dismissals, pauseUntil: now + (dismissals >= 3 ? 90 : 14) * DAY};
}
export function loadPopupHistory(): PopupHistory {
  try { return JSON.parse(localStorage.getItem(POPUP_STATE_KEY) || '{}') || {}; } catch { return {}; }
}
export function savePopupHistory(value: PopupHistory): void {
  try { localStorage.setItem(POPUP_STATE_KEY, JSON.stringify(value)); } catch { /* blocked storage: session guard still applies */ }
}
export function popupSubscribed(): void {
  savePopupHistory({...loadPopupHistory(), subscribedAt: Date.now()});
  try { localStorage.setItem('ml_newsletter_subscribed', '1'); } catch { /* blocked */ }
}
