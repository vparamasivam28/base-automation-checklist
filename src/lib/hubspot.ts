/**
 * Public browser Forms API. Never put a HubSpot private-app token in this app.
 * API reference (checked 26 November 2026):
 * https://developers.hubspot.com/docs/api-reference/legacy/marketing/forms/v3-legacy/submit-data-unauthenticated
 */
export type HubSpotConfig = {
  portalId: string;
  formId: string;
  /** Reserved for embed compatibility; the public submission API uses api.hsforms.com. */
  region?: string;
  enabled: boolean;
  /** Local input key -> verified HubSpot form property name. Empty mappings are omitted. */
  fields: Record<string, string>;
  /** Optional verified internal option values for dropdown / multiple-checkbox properties. */
  valueMaps?: Record<string, Record<string, string>>;
  consent?: {
    subscriptionTypeId?: number;
    communicationsText?: string;
    processingText?: string;
  };
  /** If supplied, mapped properties must also appear in this verified form-field list. */
  allowedFields?: string[];
};

export type LeadContext = { pageUri?: string; pageName?: string; hutk?: string };
export type SubmissionPayload = {
  submittedAt: string;
  fields: Array<{ objectTypeId: '0-1'; name: string; value: string }>;
  context: LeadContext;
  legalConsentOptions?: {
    consent: {
      consentToProcess: boolean;
      text: string;
      communications?: Array<{ value: boolean; subscriptionTypeId: number; text: string }>;
    };
  };
};

export type HubSpotErrorCode = 'configuration' | 'validation' | 'rejected' | 'network' | 'timeout' | 'cancelled';

export class HubSpotError extends Error {
  constructor(public readonly code: HubSpotErrorCode, message: string, public readonly status?: number) {
    super(message);
    this.name = 'HubSpotError';
  }
}

const PROPERTY_NAME = /^[a-zA-Z][a-zA-Z0-9_]*$/;
const FORM_GUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function getHubSpotConfigIssues(config: HubSpotConfig): string[] {
  const issues: string[] = [];
  if (!config.enabled) issues.push('Submission is not enabled.');
  if (!/^\d+$/.test(config.portalId.trim())) issues.push('A verified portal ID is required.');
  if (!FORM_GUID.test(config.formId.trim())) issues.push('A verified form ID is required.');
  if (!config.fields.email?.trim()) issues.push('The email field must be mapped.');
  if (!config.fields.name?.trim() && !config.fields.firstname?.trim()) issues.push('The name field must be mapped.');
  const mapped = Object.values(config.fields).map(value => value.trim()).filter(Boolean);
  if (mapped.some(value => !PROPERTY_NAME.test(value))) issues.push('A mapped property name is invalid.');
  if (new Set(mapped).size !== mapped.length) issues.push('A property is mapped more than once.');
  if (config.allowedFields && mapped.some(value => !config.allowedFields!.includes(value))) {
    issues.push('A mapped property is absent from the verified form fields.');
  }
  if (config.consent) {
    if (!config.consent.processingText?.trim()) issues.push('Configured consent requires the actual processing text.');
    const hasSubscription = config.consent.subscriptionTypeId !== undefined;
    const hasCommunications = Boolean(config.consent.communicationsText?.trim());
    if (hasSubscription !== hasCommunications) issues.push('Marketing consent needs both a subscription type and its actual text.');
    if (hasSubscription && (!Number.isSafeInteger(config.consent.subscriptionTypeId) || Number(config.consent.subscriptionTypeId) <= 0)) {
      issues.push('The subscription type ID must be verified.');
    }
  }
  return issues;
}

export function isHubSpotConfigured(config: HubSpotConfig): boolean {
  return getHubSpotConfigIssues(config).length === 0;
}

function cleanScalar(value: unknown): string {
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '';
  if (typeof value === 'boolean') return String(value);
  return typeof value === 'string' ? value.trim().replace(/[\u0000-\u001f\u007f]/g, '').slice(0, 2000) : '';
}

function cleanContext(context: LeadContext): LeadContext {
  const result: LeadContext = {};
  if (context.pageUri) {
    try {
      const url = new URL(context.pageUri);
      if (url.protocol === 'https:' || url.protocol === 'http:') {
        // Queries, hashes and embedded credentials never enter HubSpot's page context.
        result.pageUri = `${url.origin}${url.pathname}`;
      }
    } catch { /* Invalid optional context is omitted. */ }
  }
  if (context.pageName) result.pageName = cleanScalar(context.pageName).slice(0, 160);
  // The caller may supply this only after analytics consent; never read cookies here.
  if (context.hutk && /^[a-f0-9]{16,64}$/i.test(context.hutk)) result.hutk = context.hutk;
  return result;
}

/** Build only explicitly mapped fields, never every value from a form or query string. */
export function buildSubmissionPayload(
  config: HubSpotConfig,
  values: Record<string, unknown>,
  context: LeadContext = {},
): SubmissionPayload {
  if (!isHubSpotConfigured(config)) {
    throw new HubSpotError('configuration', 'Checklist delivery is being connected. Please check back shortly.');
  }
  const name = cleanScalar(values.name ?? values.fullName);
  const email = cleanScalar(values.email);
  if (!name || !EMAIL.test(email) || email.length > 254) {
    throw new HubSpotError('validation', 'Please enter your name and a valid email address.');
  }
  const [firstName, ...remainingName] = name.split(/\s+/);
  const localValues: Record<string, unknown> = {
    ...values,
    name,
    fullName: name,
    email,
    firstname: firstName,
    lastname: remainingName.join(' '),
  };

  const fields: SubmissionPayload['fields'] = [];
  for (const [localKey, target] of Object.entries(config.fields)) {
    const property = target.trim();
    if (!property || !Object.hasOwn(localValues, localKey)) continue;
    const optionMap = config.valueMaps?.[localKey];
    const rawValues = Array.isArray(localValues[localKey]) ? localValues[localKey] as unknown[] : [localValues[localKey]];
    const cleaned = rawValues.map(cleanScalar).filter(Boolean).map(value => {
      if (!optionMap) return value;
      if (!Object.hasOwn(optionMap, value)) {
        throw new HubSpotError('configuration', 'One of the form options is not connected yet. Please try again later.');
      }
      return optionMap[value];
    });
    const value = cleaned.join(';');
    if (value) fields.push({ objectTypeId: '0-1', name: property, value });
  }

  const payload: SubmissionPayload = { submittedAt: String(Date.now()), fields, context: cleanContext(context) };
  if (config.consent?.processingText) {
    if (values.processingConsent !== true) {
      throw new HubSpotError('validation', 'Please confirm the data processing consent to submit your request.');
    }
    payload.legalConsentOptions = {
      consent: {
        consentToProcess: true,
        text: config.consent.processingText,
        ...(config.consent.subscriptionTypeId && config.consent.communicationsText ? {
          communications: [{
            value: values.marketingOptIn === true,
            subscriptionTypeId: config.consent.subscriptionTypeId,
            text: config.consent.communicationsText,
          }],
        } : {}),
      },
    };
  }
  return payload;
}

function rejectionMessage(status: number, body: unknown): string {
  if (status === 429) return 'Too many requests were received. Please wait a minute and try again.';
  const errors = body && typeof body === 'object' && 'errors' in body ? (body as { errors?: unknown }).errors : undefined;
  const types = Array.isArray(errors) ? errors.flatMap(error => {
    if (!error || typeof error !== 'object' || !('errorType' in error)) return [];
    return typeof error.errorType === 'string' ? [error.errorType] : [];
  }) : [];
  if (types.some(type => ['BLOCKED_EMAIL', 'INVALID_EMAIL'].includes(type))) {
    return 'Please use a valid work email address and try again.';
  }
  return 'Your request was not accepted. Please check your details and try again. If this continues, try again later.';
}

/** Success means HubSpot accepted the request. It does not confirm email delivery. */
export async function submitLead({ config, values, context = {}, signal }: {
  config: HubSpotConfig;
  values: Record<string, unknown>;
  context?: LeadContext;
  signal?: AbortSignal;
}): Promise<{ accepted: true }> {
  const payload = buildSubmissionPayload(config, values, context);
  const controller = new AbortController();
  let timedOut = false;
  const abortFromCaller = () => controller.abort();
  if (signal?.aborted) throw new HubSpotError('cancelled', 'Submission was cancelled.');
  signal?.addEventListener('abort', abortFromCaller, { once: true });
  const timeout = setTimeout(() => { timedOut = true; controller.abort(); }, 20_000);

  try {
    const response = await fetch(
      `https://api.hsforms.com/submissions/v3/integration/submit/${config.portalId.trim()}/${config.formId.trim()}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'omit',
        redirect: 'error',
        body: JSON.stringify(payload),
        signal: controller.signal,
      },
    );
    if (!response.ok) {
      const body: unknown = await response.json().catch(() => null);
      throw new HubSpotError('rejected', rejectionMessage(response.status, body), response.status);
    }
    // Never execute response HTML or follow a remote redirectUri.
    return { accepted: true };
  } catch (error) {
    if (error instanceof HubSpotError) throw error;
    if (timedOut) throw new HubSpotError('timeout', 'We could not confirm your request in time. Please wait a moment before trying again.');
    if (signal?.aborted) throw new HubSpotError('cancelled', 'Submission was cancelled.');
    throw new HubSpotError('network', 'We could not confirm your request. Check your connection and try again.');
  } finally {
    clearTimeout(timeout);
    signal?.removeEventListener('abort', abortFromCaller);
  }
}
