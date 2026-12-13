/** The UI and submission handler must agree: only seven explicit true values qualify. */
export function acceptsAllCommandments(value: unknown): value is boolean[] {
  return Array.isArray(value) && value.length === 7 && value.every(item => item === true);
}
export const COMMUNITY_DECLARATION_VERSION = 'seven-commandments-v1';
