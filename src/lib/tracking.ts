/**
 * Basic consent mode: no GTM loading or custom analytics events before opt-in.
 * Only attribution fields are stored after consent. Contact data never goes here.
 * https://developers.google.com/tag-platform/security/guides/consent
 */
export const ATTRIBUTION_KEYS = [
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
  'gclid', 'gbraid', 'wbraid', 'fbclid',
] as const;
export type AttributionKey = typeof ATTRIBUTION_KEYS[number];
export type Attribution = Partial<Record<AttributionKey, string>>;

const CONSENT_KEY = 'base_automation_analytics_consent_v1';
const ATTRIBUTION_KEY = 'base_automation_attribution_v1';
const SAFE_ROUTES = new Set(['/', '/assessment', '/results', '/thank-you']);
const EVENT_NAMES = new Set([
  'cta_click', 'assessment_start', 'assessment_resume', 'assessment_reset',
  'assessment_step_complete', 'assessment_complete', 'form_submit_success',
  'demo_cta_click', 'pdf_download', 'results_view', 'result_print',
]);
const STRING_PROPERTIES = new Set(['intent', 'placement', 'category_id', 'format']);
const NUMBER_PROPERTIES = new Set(['answered_count', 'applicable_count', 'score', 'item_count']);

type TrackingWindow = Window & { dataLayer?: unknown[] };
let consentMemory: boolean | null | undefined;
let configuredGtmId = '';
let defaultsAdded = false;

function browser(): TrackingWindow | undefined {
  return typeof window === 'undefined' ? undefined : window as TrackingWindow;
}

/** Allowlist and size limit every campaign value. Nothing from arbitrary query keys is kept. */
export function readAttribution(search: string): Attribution {
  const parameters = new URLSearchParams(search);
  const result: Attribution = {};
  for (const key of ATTRIBUTION_KEYS) {
    const value = parameters.get(key)?.trim();
    if (!value || value.length > 512 || /[@<>\u0000-\u001f\u007f]/.test(value)) continue;
    result[key] = value;
  }
  return result;
}

function readSavedAttribution(): Attribution {
  const current = browser();
  if (!current) return {};
  try {
    const raw: unknown = JSON.parse(current.sessionStorage.getItem(ATTRIBUTION_KEY) ?? '{}');
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
    const parameters = new URLSearchParams();
    for (const key of ATTRIBUTION_KEYS) {
      const value = (raw as Record<string, unknown>)[key];
      if (typeof value === 'string') parameters.set(key, value);
    }
    return readAttribution(parameters.toString());
  } catch { return {}; }
}

export function getAnalyticsConsent(): boolean | null {
  if (consentMemory !== undefined) return consentMemory;
  const current = browser();
  if (!current) return null;
  try {
    const stored = current.localStorage.getItem(CONSENT_KEY);
    consentMemory = stored === 'granted' ? true : stored === 'denied' ? false : null;
  } catch { consentMemory = null; }
  return consentMemory;
}

/** With no consent, even attribution in the current URL is not saved or sent to HubSpot. */
export function captureAttribution(): Attribution {
  const current = browser();
  if (!current || getAnalyticsConsent() !== true) return {};
  const latest = readAttribution(current.location.search);
  const hasNewCampaign = Object.keys(latest).some(key => key.startsWith('utm_'));
  const attribution = hasNewCampaign ? latest : { ...readSavedAttribution(), ...latest };
  try { current.sessionStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(attribution)); } catch { /* Private mode still permits the journey. */ }
  return attribution;
}

export function getAttribution(): Attribution {
  return captureAttribution();
}

export function sanitizePageUrl(raw: string): string {
  try {
    const url = new URL(raw);
    if (!['http:', 'https:'].includes(url.protocol)) return '';
    const inputPath = url.pathname.replace(/\/+$/, '') || '/';
    const path = inputPath === '/thankyoupage2' ? '/thank-you' : inputPath;
    return `${url.origin}${SAFE_ROUTES.has(path) ? path : '/'}`;
  } catch { return ''; }
}

export function getSafePageUrl(): string {
  return sanitizePageUrl(browser()?.location.href ?? '');
}

function addConsentDefaults(): void {
  const current = browser();
  if (!current || defaultsAdded) return;
  current.dataLayer = current.dataLayer ?? [];
  function gtag(..._values: unknown[]) { current!.dataLayer!.push(arguments); }
  gtag('consent', 'default', {
    analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
  });
  gtag('set', 'ads_data_redaction', true);
  gtag('set', 'url_passthrough', false);
  gtag('set', { page_location: getSafePageUrl(), page_referrer: '' });
  defaultsAdded = true;
}

function updateConsent(granted: boolean): void {
  const current = browser();
  if (!current) return;
  addConsentDefaults();
  function gtag(..._values: unknown[]) { current!.dataLayer!.push(arguments); }
  // The UI requests analytics consent only, so advertising permissions stay denied.
  gtag('consent', 'update', {
    analytics_storage: granted ? 'granted' : 'denied',
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied',
  });
}

function loadConfiguredGtm(): void {
  const current = browser();
  if (!current || getAnalyticsConsent() !== true || !/^GTM-[A-Z0-9]{4,20}$/.test(configuredGtmId)) return;
  if (document.getElementById('base-gtm')) return;
  current.dataLayer = current.dataLayer ?? [];
  // Use this data-layer value as GA4 page_location in GTM; never use the raw Page URL variable.
  current.dataLayer.push({ page_location: getSafePageUrl(), page_referrer: '', 'gtm.start': Date.now(), event: 'gtm.js' });
  const script = document.createElement('script');
  script.id = 'base-gtm';
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${configuredGtmId}`;
  document.head.appendChild(script);
}

export function initializeTracking(gtmId: string): void {
  configuredGtmId = gtmId.trim();
  addConsentDefaults();
  if (getAnalyticsConsent() === true) {
    updateConsent(true);
    captureAttribution();
    loadConfiguredGtm();
  }
}

export function setAnalyticsConsent(granted: boolean): void {
  consentMemory = granted;
  const current = browser();
  if (!current) return;
  try { current.localStorage.setItem(CONSENT_KEY, granted ? 'granted' : 'denied'); } catch { /* Keep choice in memory when storage is unavailable. */ }
  updateConsent(granted);
  if (granted) {
    captureAttribution();
    loadConfiguredGtm();
  } else {
    try { current.sessionStorage.removeItem(ATTRIBUTION_KEY); } catch { /* Storage can be blocked. */ }
  }
  current.dispatchEvent(new CustomEvent('base:analytics-consent', { detail: granted }));
}

/** Only static journey metadata and bounded numbers are allowed into analytics. */
export function sanitizeEventProperties(properties: Record<string, unknown> = {}): Record<string, string | number> {
  const result: Record<string, string | number> = {};
  for (const [key, value] of Object.entries(properties)) {
    if (STRING_PROPERTIES.has(key) && typeof value === 'string' && /^[a-z0-9_-]{1,64}$/.test(value)) result[key] = value;
    if (NUMBER_PROPERTIES.has(key) && typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1000) result[key] = value;
  }
  return result;
}

export function trackEvent(name: string, properties: Record<string, unknown> = {}): void {
  const current = browser();
  if (!current || getAnalyticsConsent() !== true || !EVENT_NAMES.has(name)) return;
  current.dataLayer = current.dataLayer ?? [];
  current.dataLayer.push({
    event: name,
    ...sanitizeEventProperties(properties),
    country_version: 'IN',
    page_location: getSafePageUrl(),
  });
}
