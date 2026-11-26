import { useEffect, useState } from 'react';
import LandingPage from './pages/LandingPage';
import AssessmentPage from './pages/AssessmentPage';
import ResultsPage from './pages/ResultsPage';
import ThankYouPage from './pages/ThankYouPage';
import LeadForm from './components/LeadForm';
import { hubSpotConfig, siteConfig } from './config';
import { hasSubmission, loadProgress, rememberSubmission } from './lib/assessmentStorage';
import { scoreAssessment } from './lib/scoring';
import type { Answers } from './lib/scoring';
import { getAnalyticsConsent, initializeTracking, setAnalyticsConsent, trackEvent } from './lib/tracking';

const routePath = () => window.location.pathname.replace(/\/+$/, '') || '/';
const routes = new Set(['/', '/assessment', '/results', '/thank-you', '/thankyoupage2']);
const pageTitles: Record<string, string> = {
  '/': 'D2C Automation Checklist | Base.com',
  '/assessment': 'Your D2C Automation Assessment | Base.com',
  '/results': 'Your Automation Results | Base.com',
  '/thank-you': 'Your Automation Checklist | Base.com',
  '/thankyoupage2': 'Your Automation Checklist | Base.com',
};

export default function App() {
  const [path, setPath] = useState(routePath);
  const [answers, setAnswers] = useState<Answers>(loadProgress);
  const [receipt, setReceipt] = useState<'pdf' | 'assessment' | null>(() => hasSubmission('assessment') ? 'assessment' : hasSubmission() ? 'pdf' : null);
  const [consentOpen, setConsentOpen] = useState(() => Boolean(siteConfig.gtmContainerId) && getAnalyticsConsent() === null);
  const report = scoreAssessment(answers);

  function navigate(destination: string) {
    window.history.pushState({}, '', destination);
    setPath(routePath());
    if (!destination.includes('#')) window.scrollTo({ top: 0, behavior: 'instant' });
    else requestAnimationFrame(() => document.getElementById(destination.split('#')[1])?.scrollIntoView());
  }

  useEffect(() => {
    initializeTracking(siteConfig.gtmContainerId);
    const handlePopState = () => setPath(routePath());
    const handleClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a') : null;
      if (!target) return;
      const tracking = target.dataset.track;
      const placement = target.dataset.location || 'page';
      if (tracking) {
        const eventName = tracking === 'demo_click' ? 'demo_cta_click' : ['pdf_request', 'assessment_start'].includes(tracking) ? 'cta_click' : tracking;
        const intent = target.dataset.intent || (tracking === 'pdf_request' ? 'pdf' : tracking === 'assessment_start' ? 'assessment' : routePath() === '/results' ? 'assessment' : 'pdf');
        trackEvent(eventName, { placement, intent });
      }
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || target.hasAttribute('download') || (target.target && target.target !== '_self')) return;
      const url = new URL(target.href);
      const nextPath = url.pathname.replace(/\/+$/, '') || '/';
      if (url.origin !== location.origin || !routes.has(nextPath)) return;
      if (url.pathname === location.pathname && url.hash) return;
      event.preventDefault();
      navigate(`${url.pathname}${url.search}${url.hash}`);
    };
    window.addEventListener('popstate', handlePopState);
    document.addEventListener('click', handleClick);
    return () => { window.removeEventListener('popstate', handlePopState); document.removeEventListener('click', handleClick); };
  }, []);

  useEffect(() => {
    document.title = pageTitles[path] || 'Page not found | Base.com';
    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) { robots = document.createElement('meta'); robots.name = 'robots'; document.head.appendChild(robots); }
    robots.content = path === '/' ? 'index,follow' : 'noindex,follow';
    document.querySelector<HTMLMetaElement>('meta[property="og:title"]')?.setAttribute('content', document.title);
    if (siteConfig.publicSiteUrl) {
      let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
      canonical.href = new URL(path, siteConfig.publicSiteUrl).href;
    }
    if (window.location.hash) requestAnimationFrame(() => document.getElementById(window.location.hash.slice(1))?.scrollIntoView());
  }, [path]);

  function success(intent: 'pdf' | 'assessment') {
    setReceipt(rememberSubmission(intent));
    navigate(intent === 'assessment' ? '/results' : '/thank-you');
  }

  const form = (intent: 'pdf' | 'assessment') => <LeadForm
    config={hubSpotConfig}
    intent={intent}
    onSuccess={() => success(intent)}
    privacyUrl={siteConfig.privacyUrl}
    assessmentSummary={intent === 'assessment' ? {
      assessment_score: report.score ?? '',
      answered_count: report.answered,
      applicable_count: report.applicable,
      weakest_category: [...report.categories].filter(group => group.score !== null).sort((a, b) => (a.score || 0) - (b.score || 0))[0]?.title || '',
      top_recommendation: report.topRecommendations[0]?.title || '',
    } : undefined}
  />;

  return <>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <header className="site-header"><nav className="site-navigation" aria-label="Main navigation"><a className="base-logo" href="/" aria-label="Base.com automation checklist home">base<span>.</span></a><div><a className="nav-text" href="/assessment" data-track="assessment_start" data-location="navigation">Take the assessment</a><a className="button button-small" href="/#get" data-track="pdf_request" data-location="navigation">Get the free checklist</a></div></nav></header>
    <main id="main-content">
      {path === '/' ? <LandingPage leadForm={form('pdf')} />
        : path === '/assessment' ? <AssessmentPage answers={answers} onChange={setAnswers} onFinish={() => { navigate('/results'); trackEvent('results_view', { score: report.score ?? undefined, answered_count: report.answered, applicable_count: report.applicable }); }} />
        : path === '/results' ? <ResultsPage answers={answers} unlocked={receipt === 'assessment'} leadForm={form('assessment')} pdfUrl={siteConfig.pdfUrl} demoUrl={siteConfig.demoUrl} />
        : path === '/thank-you' || path === '/thankyoupage2' ? <ThankYouPage downloadUrl={siteConfig.pdfUrl} demoUrl={siteConfig.demoUrl} confirmed={Boolean(receipt)} deliveryEmailEnabled={siteConfig.deliveryEmailEnabled} />
        : <div className="page-wrap empty-state"><span className="eyebrow">Page not found</span><h1>Let’s get you back on track.</h1><p>The checklist and assessment are right here.</p><a className="button" href="/">Back to the checklist</a></div>}
    </main>
    <footer className="site-footer"><div className="footer-inner"><a className="base-logo" href="/" aria-label="Base.com automation checklist">base<span>.</span></a><p>© {new Date().getFullYear()} Base.com</p><div><a href={siteConfig.privacyUrl}>Privacy policy</a>{siteConfig.gtmContainerId && <button className="footer-button" onClick={() => setConsentOpen(true)}>Analytics preferences</button>}</div></div></footer>
    {consentOpen && <aside className="consent-banner" aria-label="Analytics preferences"><div><h2>Help us improve this checklist.</h2><p>Allow optional analytics to understand how the checklist is used. You can use every feature without it.</p><a href={siteConfig.privacyUrl}>Privacy policy</a></div><div className="button-row"><button className="button button-outline button-small" onClick={() => { setAnalyticsConsent(false); setConsentOpen(false); }}>Continue without analytics</button><button className="button button-small" onClick={() => { setAnalyticsConsent(true); setConsentOpen(false); }}>Allow analytics</button></div></aside>}
  </>;
}
