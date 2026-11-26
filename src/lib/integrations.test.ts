import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSubmissionPayload, HubSpotError, isHubSpotConfigured, submitLead, type HubSpotConfig } from './hubspot';
import { captureAttribution, getAnalyticsConsent, initializeTracking, readAttribution, sanitizeEventProperties, sanitizePageUrl, setAnalyticsConsent, trackEvent } from './tracking';

// These are intentionally synthetic identifiers; fetch is mocked in every submission test.
const configured: HubSpotConfig = {
  enabled: true,
  portalId: '123456',
  formId: '11111111-2222-4333-8444-555555555555',
  fields: { firstname: 'firstname', lastname: 'lastname', email: 'email', channels: 'sales_channels', utm_source: 'utm_source' },
  allowedFields: ['firstname', 'lastname', 'email', 'sales_channels', 'utm_source'],
};
const lead = { name: 'Test Example Person', email: 'test@example.com', channels: ['Amazon', 'Shopify'], utm_source: 'newsletter', arbitrary_secret: 'must-not-leak' };

test('unconfigured forms fail before any network request', async () => {
  let called = false;
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => { called = true; throw new Error('Unexpected request'); };
  try {
    assert.equal(isHubSpotConfigured({ ...configured, formId: '' }), false);
    await assert.rejects(submitLead({ config: { ...configured, enabled: false }, values: lead }), (error: unknown) => error instanceof HubSpotError && error.code === 'configuration');
    assert.equal(called, false);
  } finally { globalThis.fetch = originalFetch; }
});

test('payload includes only mapped form fields and strips URL query/hash', () => {
  const payload = buildSubmissionPayload(configured, lead, { pageUri: 'https://example.com/results?email=private@example.com#secret', pageName: 'Assessment' });
  assert.deepEqual(payload.fields.map(field => [field.name, field.value]), [
    ['firstname', 'Test'], ['lastname', 'Example Person'], ['email', 'test@example.com'],
    ['sales_channels', 'Amazon;Shopify'], ['utm_source', 'newsletter'],
  ]);
  assert.equal(payload.context.pageUri, 'https://example.com/results');
  assert.equal(JSON.stringify(payload).includes('must-not-leak'), false);
  assert.equal(payload.legalConsentOptions, undefined);
});

test('configured option mapping uses verified values and rejects missing options', () => {
  const mapped = { ...configured, valueMaps: { channels: { Amazon: 'amazon_internal', Shopify: 'shopify_internal' } } };
  const payload = buildSubmissionPayload(mapped, lead);
  assert.equal(payload.fields.find(field => field.name === 'sales_channels')?.value, 'amazon_internal;shopify_internal');
  assert.throws(() => buildSubmissionPayload(mapped, { ...lead, channels: ['Unconfigured'] }), HubSpotError);
});

test('resource request never silently opts the visitor into marketing', () => {
  const consentConfig = { ...configured, consent: { processingText: 'Approved processing text', communicationsText: 'Approved marketing text', subscriptionTypeId: 123 } };
  assert.throws(() => buildSubmissionPayload(consentConfig, lead), HubSpotError);
  const payload = buildSubmissionPayload(consentConfig, { ...lead, processingConsent: true, marketingOptIn: false });
  assert.equal(payload.legalConsentOptions?.consent.communications?.[0].value, false);
});

test('failed HubSpot response cannot become a successful conversion', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ errors: [{ errorType: 'BLOCKED_EMAIL', message: '<script>private</script>' }] }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  try {
    await assert.rejects(submitLead({ config: configured, values: lead }), (error: unknown) => error instanceof HubSpotError && error.code === 'rejected' && !error.message.includes('script'));
  } finally { globalThis.fetch = originalFetch; }
});

test('only successful HTTP submission resolves, with no response HTML or redirects', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ inlineMessage: '<script>unsafe</script>', redirectUri: 'https://unexpected.example' }), { status: 200 });
  try { assert.deepEqual(await submitLead({ config: configured, values: lead }), { accepted: true }); }
  finally { globalThis.fetch = originalFetch; }
});

test('attribution and event payloads drop contacts and unapproved query parameters', () => {
  assert.deepEqual(readAttribution('?utm_source=google&utm_campaign=automation&email=private@example.com&token=secret&fbclid=abc123'), { utm_source: 'google', utm_campaign: 'automation', fbclid: 'abc123' });
  assert.deepEqual(readAttribution('?utm_source=private%40example.com'), {});
  assert.deepEqual(sanitizeEventProperties({ intent: 'pdf', placement: 'hero', score: 50, email: 'private@example.com', name: 'Aditi', brand: 'Private Brand', url: 'https://example.com/?secret=1', category_id: '<script>' }), { intent: 'pdf', placement: 'hero', score: 50 });
  assert.equal(sanitizePageUrl('https://example.com/results?email=private@example.com#contact'), 'https://example.com/results');
  assert.equal(sanitizePageUrl('https://example.com/private@example.com'), 'https://example.com/');
  assert.equal(sanitizePageUrl('javascript:alert(1)'), '');
});

test('consent blocks attribution persistence and events until the visitor opts in, and revocation stops them', () => {
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window');
  const persistent = new Map<string, string>();
  const session = new Map<string, string>();
  const makeStorage = (store: Map<string, string>) => ({ getItem: (key: string) => store.get(key) ?? null, setItem: (key: string, value: string) => store.set(key, value), removeItem: (key: string) => store.delete(key) });
  const fakeWindow = {
    localStorage: makeStorage(persistent), sessionStorage: makeStorage(session),
    location: { href: 'https://example.com/?utm_source=google&email=private@example.com', search: '?utm_source=google&email=private@example.com' },
    dataLayer: [] as unknown[], dispatchEvent: () => true,
  };
  Object.defineProperty(globalThis, 'window', { value: fakeWindow, configurable: true });
  try {
    initializeTracking('');
    assert.equal(getAnalyticsConsent(), null);
    assert.deepEqual(captureAttribution(), {});
    assert.equal(session.size, 0);
    const before = fakeWindow.dataLayer.length;
    trackEvent('cta_click', { intent: 'pdf' });
    assert.equal(fakeWindow.dataLayer.length, before);
    setAnalyticsConsent(true);
    assert.deepEqual(captureAttribution(), { utm_source: 'google' });
    assert.equal(session.size, 1);
    trackEvent('cta_click', { intent: 'pdf', email: 'private@example.com' });
    assert.equal((fakeWindow.dataLayer.at(-1) as Record<string, unknown>).event, 'cta_click');
    assert.equal(JSON.stringify(fakeWindow.dataLayer).includes('private@example.com'), false);
    setAnalyticsConsent(false);
    assert.equal(session.size, 0);
    const revoked = fakeWindow.dataLayer.length;
    trackEvent('form_submit_success', { intent: 'pdf' });
    assert.equal(fakeWindow.dataLayer.length, revoked);
  } finally {
    if (originalWindow) Object.defineProperty(globalThis, 'window', originalWindow);
    else Reflect.deleteProperty(globalThis, 'window');
  }
});
