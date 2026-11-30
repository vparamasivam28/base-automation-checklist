import { useEffect, useRef, useState } from 'react';
import { getAttribution, trackEvent } from '../lib/tracking';

type LeadFormProps = {
  intent: 'pdf' | 'assessment';
  onSuccess: () => void;
};

export default function LeadForm({ intent, onSuccess }: LeadFormProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [height, setHeight] = useState(350);
  const [attempt, setAttempt] = useState(0);
  const accepted = useRef(false);
  const success = useRef(onSuccess);
  success.current = onSuccess;

  useEffect(() => {
    const iframe = frame.current;
    if (!iframe) return;
    const timer = window.setTimeout(() => setStatus('error'), 25000);
    function receive(event: MessageEvent) {
      if (event.origin !== location.origin || event.source !== iframe?.contentWindow ||
          event.data?.channel !== 'checklist-form') return;
      const { type, height } = event.data;
      if (type === 'resize' && Number.isFinite(height) && height > 0) setHeight(height);
      if (type === 'ready' || type === 'error') {
        clearTimeout(timer);
        setStatus(type);
      }
      if (type === 'accepted' && !accepted.current) {
        accepted.current = true;
        trackEvent('form_submit_success', { intent });
        success.current();
      }
    }
    window.addEventListener('message', receive);
    const url = new URL('/checklist-form.html', location.origin);
    for (const [key, value] of Object.entries(getAttribution())) url.searchParams.set(key, value);
    iframe.src = url.href;
    return () => {
      clearTimeout(timer);
      window.removeEventListener('message', receive);
    };
  }, [attempt, intent]);

  return <div className="lead-form">
    {status === 'loading' && <p role="status">Loading your form…</p>}
    {status === 'error' && <p role="status">The form is taking longer to load. <button type="button" onClick={() => {
      setStatus('loading');
      setAttempt(previous => previous + 1);
    }}>Reload form</button></p>}
    <iframe key={attempt} ref={frame} referrerPolicy="no-referrer" title={intent === 'assessment' ? 'Get your full assessment results' : 'Get the automation checklist'}
      style={{ width: '100%', height, border: 0, display: 'block' }} />
  </div>;
}
