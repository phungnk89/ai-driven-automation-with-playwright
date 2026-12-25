/**
 * Single source of truth for the target origin.
 *
 * Prefer relative paths (e.g. `page.goto('/login')`) in specs — they resolve
 * against `baseURL` from playwright.config.ts. Use these constants only when
 * a manual `browser.newContext()` is required (it does not inherit the
 * config's baseURL) or when a full URL is needed for an assertion.
 */
export const BASE_URL = process.env.BASE_URL ?? 'https://the-internet.herokuapp.com';

export const PATHS = {
  home: '/',
  login: '/login',
  secure: '/secure',
  logout: '/logout',
  checkboxes: '/checkboxes',
  autocomplete: '/autocomplete',
  permissions: '/permissions',
  basicAuth: '/basic_auth',
  digestAuth: '/digest_auth',
  downloadSecure: '/download_secure',
  locale: '/locale',
  challengingDom: '/challenging_dom',
  contextMenu: '/context_menu',
  canvas: '/canvas',
  cookieConsent: '/cookie_consent',
  redirector: '/redirector',
  redirect: '/redirect',
  statusCodes: '/status_codes',
  infiniteScroll: '/infinite_scroll',
  dropdown: '/dropdown',
  javascriptAlerts: '/javascript_alerts',
  javascriptError: '/javascript_error',
  windows: '/windows',
  inputs: '/inputs',
  notificationMessageRendered: '/notification_message_rendered',
} as const;

/** Full URL for a path, e.g. `fullUrl('/login')` → `https://…/login`. */
export function fullUrl(path: string): string {
  return `${BASE_URL}${path}`;
}

/** WebSocket URL for a path on the same host, e.g. `webSocketUrl('/websocket/echo')`. */
export function webSocketUrl(path: string): string {
  return `${BASE_URL.replace(/^http/, 'ws')}${path}`;
}
