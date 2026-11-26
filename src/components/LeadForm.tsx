import { useEffect, useId, useRef, useState, type FormEvent } from 'react';
import { HubSpotError, isHubSpotConfigured, submitLead, type HubSpotConfig } from '../lib/hubspot';
import { getAttribution, getSafePageUrl, trackEvent } from '../lib/tracking';

export type LeadFormProps = {
  intent: 'pdf' | 'assessment';
  onSuccess: () => void;
  assessmentSummary?: Record<string, string | number>;
  config: HubSpotConfig;
  privacyUrl?: string;
};

const CHANNELS = ['Amazon', 'Flipkart', 'Myntra', 'Shopify / own site', 'Quick commerce', 'Other'];
const ORDER_BANDS = ['Under 1,000', '1,000–10,000', '10,000–50,000', '50,000+'];
const EMPTY_FIELDS = { name: '', email: '', phone: '', brand: '', orders: '' };
type FieldKey = keyof typeof EMPTY_FIELDS;
type Errors = Partial<Record<FieldKey | 'processingConsent', string>>;

export function LeadForm({ intent, onSuccess, assessmentSummary, config, privacyUrl }: LeadFormProps) {
  const uniqueId = useId();
  const [values, setValues] = useState(EMPTY_FIELDS);
  const [channels, setChannels] = useState<string[]>([]);
  const [processingConsent, setProcessingConsent] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'pending' | 'accepted' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const formRef = useRef<HTMLFormElement>(null);
  const inFlight = useRef(false);
  const accepted = useRef(false);
  const requestController = useRef<AbortController | null>(null);
  const mounted = useRef(true);
  const configured = isHubSpotConfigured(config);
  const hasMarketingConsent = Boolean(config.consent?.communicationsText && config.consent?.subscriptionTypeId);
  const privacyLink = privacyUrl && /^https:\/\//.test(privacyUrl) ? privacyUrl : '';

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; requestController.current?.abort(); };
  }, []);

  function updateField(key: FieldKey, value: string) {
    setValues(previous => ({ ...previous, [key]: value }));
    if (errors[key]) setErrors(previous => ({ ...previous, [key]: undefined }));
  }

  function validate(): Errors {
    const next: Errors = {};
    if (!values.name.trim()) next.name = 'Please enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = 'Please enter a valid email address.';
    if (values.phone.trim() && !/^\+?[\d ()-]{7,24}$/.test(values.phone.trim())) next.phone = 'Please enter a phone number, including the country code.';
    if (config.consent?.processingText && !processingConsent) next.processingConsent = 'Please confirm the data processing consent.';
    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || accepted.current || !configured) return;
    const nextErrors = validate();
    setErrors(nextErrors);
    const firstError = Object.keys(nextErrors)[0];
    if (firstError) {
      setMessage('Please check the highlighted fields.');
      setStatus('error');
      formRef.current?.querySelector<HTMLElement>(`[name="${firstError}"]`)?.focus();
      return;
    }

    inFlight.current = true;
    setStatus('pending');
    setMessage('Submitting your request…');
    const controller = new AbortController();
    requestController.current = controller;
    try {
      await submitLead({
        config,
        values: {
          ...getAttribution(),
          ...assessmentSummary,
          ...values,
          channels,
          intent,
          processingConsent,
          marketingOptIn,
        },
        context: {
          pageUri: getSafePageUrl(),
          pageName: intent === 'pdf' ? 'D2C Automation Checklist | Base.com' : 'Automation Assessment Results | Base.com',
        },
        signal: controller.signal,
      });
      accepted.current = true;
    } catch (error) {
      if (mounted.current) {
        setStatus('error');
        setMessage(error instanceof HubSpotError ? error.message : 'We could not confirm your request. Please try again.');
      }
      return;
    } finally {
      inFlight.current = false;
      requestController.current = null;
      if (mounted.current && !accepted.current) setStatus('error');
    }
    if (!mounted.current) return;
    setStatus('accepted');
    setMessage('Your request has been received.');
    setValues(EMPTY_FIELDS);
    setChannels([]);
    trackEvent('form_submit_success', { intent });
    onSuccess();
  }

  function input(key: FieldKey, label: string, type: string, placeholder: string, autoComplete: string, required = false) {
    const inputId = `${uniqueId}-${key}`;
    const errorId = `${inputId}-error`;
    return (
      <label className="lead-field" htmlFor={inputId}>
        <span>{label}{required ? <span className="lead-required" aria-hidden="true"> *</span> : <span className="lead-optional"> (optional)</span>}</span>
        <input
          id={inputId}
          name={key}
          type={type}
          value={values[key]}
          autoComplete={autoComplete}
          placeholder={placeholder}
          required={required}
          maxLength={key === 'email' ? 254 : key === 'phone' ? 24 : 160}
          aria-invalid={Boolean(errors[key])}
          aria-describedby={errors[key] ? errorId : undefined}
          onChange={event => updateField(key, event.target.value)}
        />
        {errors[key] && <span className="lead-error" id={errorId}>{errors[key]}</span>}
      </label>
    );
  }

  return (
    <form ref={formRef} className="lead-form" onSubmit={handleSubmit} noValidate aria-label={intent === 'pdf' ? 'Get the automation checklist' : 'Get your full assessment results'}>
      {!configured && (
        <p className="lead-notice" role="status">Checklist delivery is being connected. Please check back shortly.</p>
      )}
      <fieldset className="lead-fields" disabled={!configured || status === 'pending' || status === 'accepted'}>
        <legend className="sr-only">Your contact details</legend>
        <div className="lead-grid">
          {input('name', 'Full name', 'text', 'Aditi Sharma', 'name', true)}
          {input('email', 'Work email', 'email', 'aditi@yourbrand.in', 'email', true)}
          {input('phone', 'Phone', 'tel', '+91 98xxx xxxxx', 'tel')}
          {input('brand', 'Brand name', 'text', 'Your brand', 'organization')}
          <label className="lead-field lead-full" htmlFor={`${uniqueId}-orders`}>
            <span>Orders per month <span className="lead-optional">(optional)</span></span>
            <select id={`${uniqueId}-orders`} name="orders" value={values.orders} onChange={event => updateField('orders', event.target.value)}>
              <option value="">Select your monthly order volume</option>
              {ORDER_BANDS.map(band => <option value={band} key={band}>{band}</option>)}
            </select>
          </label>
          <fieldset className="lead-channel-fieldset lead-full">
            <legend>Where do you sell? <span className="lead-optional">(optional)</span></legend>
            <div className="lead-options">
              {CHANNELS.map(channel => (
                <label className="lead-option" key={channel}>
                  <input
                    type="checkbox"
                    name="channels"
                    value={channel}
                    checked={channels.includes(channel)}
                    onChange={event => setChannels(previous => event.target.checked ? [...previous, channel] : previous.filter(value => value !== channel))}
                  />
                  <span>{channel}</span>
                </label>
              ))}
            </div>
          </fieldset>
          {config.consent?.processingText && (
            <div className="lead-full">
              <label className="lead-consent">
                <input type="checkbox" name="processingConsent" checked={processingConsent} onChange={event => { setProcessingConsent(event.target.checked); setErrors(previous => ({ ...previous, processingConsent: undefined })); }} required aria-invalid={Boolean(errors.processingConsent)} aria-describedby={errors.processingConsent ? `${uniqueId}-processing-error` : undefined} />
                <span>{config.consent.processingText}</span>
              </label>
              {errors.processingConsent && <p className="lead-error" id={`${uniqueId}-processing-error`}>{errors.processingConsent}</p>}
            </div>
          )}
          {hasMarketingConsent && (
            <label className="lead-consent lead-full">
              <input type="checkbox" name="marketingOptIn" checked={marketingOptIn} onChange={event => setMarketingOptIn(event.target.checked)} />
              <span>{config.consent!.communicationsText} <span className="lead-optional">(optional)</span></span>
            </label>
          )}
          <button className="btn lead-submit lead-full" type="submit" disabled={!configured || status === 'pending' || status === 'accepted'}>
            {status === 'pending' ? 'Submitting…' : status === 'accepted' ? 'Request received' : intent === 'assessment' ? 'Get my full results' : 'Get the free checklist'}
          </button>
        </div>
      </fieldset>
      <p className="lead-fine">Your details are used to respond to this request.{hasMarketingConsent ? ' Marketing emails are optional.' : ''}{privacyLink ? <> <a href={privacyLink} target="_blank" rel="noopener noreferrer">Privacy policy</a>.</> : null}</p>
      <p className={`lead-status${status === 'error' ? ' lead-error' : ''}`} role="status" aria-live="polite" aria-atomic="true">{message}</p>
    </form>
  );
}

export default LeadForm;
