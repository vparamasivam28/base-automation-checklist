import { useEffect, useState } from 'react';
import LandingPage from './pages/LandingPage';
import ThankYouPage from './pages/ThankYouPage';
import LeadForm from './components/LeadForm';
import { siteConfig } from './config';
import { hasSubmission, rememberSubmission } from './lib/assessmentStorage';
import {
  getAnalyticsConsent,
  initializeTracking,
  setAnalyticsConsent,
  trackEvent,
} from './lib/tracking';

function currentPath() {
  return window.location.pathname.replace(/\/+$/, '') || '/';
}

function isRetiredPath(path: string) {
  return path === '/assessment' || path === '/results';
}

export default function App() {
  const [path, setPath] = useState(currentPath);
  const [confirmed, setConfirmed] = useState(() => hasSubmission());
  const [consentOpen, setConsentOpen] = useState(
    () => Boolean(siteConfig.gtmContainerId) && getAnalyticsConsent() === null,
  );

  const isLanding = path === '/' || isRetiredPath(path);
  const isThankYou = path === '/thank-you' || path === '/thankyoupage2';

  useEffect(() => {
    function syncLocation() {
      const next = currentPath();

      if (isRetiredPath(next)) {
        window.history.replaceState(null, '', `/${window.location.search}`);
        setPath('/');
        return;
      }

      setPath(next);
    }

    function trackClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLAnchorElement>('a[data-track]');
      if (!link) return;

      const action = link.dataset.track;
      const properties = {
        placement: link.dataset.location || 'page',
        intent: 'pdf',
      };

      if (action === 'pdf_request') trackEvent('cta_click', properties);
      if (action === 'pdf_download') trackEvent('pdf_download', properties);
      if (action === 'demo_click') trackEvent('demo_cta_click', properties);
    }

    syncLocation();
    initializeTracking(siteConfig.gtmContainerId);
    window.addEventListener('popstate', syncLocation);
    document.addEventListener('click', trackClick);

    return () => {
      window.removeEventListener('popstate', syncLocation);
      document.removeEventListener('click', trackClick);
    };
  }, []);

  useEffect(() => {
    const title = isLanding
      ? 'D2C Automation Checklist | Base.com'
      : isThankYou
        ? 'Your Automation Checklist | Base.com'
        : 'Page not found | Base.com';

    document.title = title;
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);

    let robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    robots.content = isLanding ? 'index,follow' : 'noindex,follow';

    if (siteConfig.publicSiteUrl) {
      let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      const canonicalPath = isLanding ? '/' : isThankYou ? '/thank-you' : path;
      canonical.href = new URL(canonicalPath, siteConfig.publicSiteUrl).href;
    }

    if (isLanding && window.location.hash === '#get') {
      const frame = requestAnimationFrame(() => {
        document.getElementById('get')?.scrollIntoView();
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [path, isLanding, isThankYou]);

  function onFormSuccess() {
    rememberSubmission('pdf');
    setConfirmed(true);
    window.history.pushState(null, '', '/thank-you');
    setPath('/thank-you');
    window.scrollTo(0, 0);
  }

  function chooseAnalytics(allow: boolean) {
    setAnalyticsConsent(allow);
    setConsentOpen(false);
  }

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>

      <header className="site-header">
        <nav className="site-navigation" aria-label="Main navigation">
          <a className="base-logo" href="/" aria-label="Base.com automation checklist home">
            base<span>.</span>
          </a>
          {isLanding && (
            <a
              className="button button-small"
              href="#get"
              data-track="pdf_request"
              data-location="navigation"
            >
              Get the free checklist
            </a>
          )}
        </nav>
      </header>

      <main id="main-content">
        {isLanding ? (
          <LandingPage leadForm={<LeadForm intent="pdf" onSuccess={onFormSuccess} />} />
        ) : isThankYou ? (
          <ThankYouPage
            downloadUrl={siteConfig.pdfUrl}
            demoUrl={siteConfig.demoUrl}
            confirmed={confirmed}
            deliveryEmailEnabled={siteConfig.deliveryEmailEnabled}
          />
        ) : (
          <div className="page-wrap empty-state">
            <h1>Page not found</h1>
            <a className="button" href="/">Back to the checklist</a>
          </div>
        )}
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <a className="base-logo" href="/" aria-label="Base.com automation checklist">
            base<span>.</span>
          </a>
          <p>© {new Date().getFullYear()} Base.com</p>
          <div>
            <a href={siteConfig.privacyUrl}>Privacy policy</a>
            {siteConfig.gtmContainerId && (
              <button className="footer-button" onClick={() => setConsentOpen(true)}>
                Analytics preferences
              </button>
            )}
          </div>
        </div>
      </footer>

      {consentOpen && (
        <aside className="consent-banner" aria-label="Analytics preferences">
          <div>
            <h2>Help us improve this checklist.</h2>
            <p>Allow optional analytics to help us understand how visitors use the page.</p>
            <a href={siteConfig.privacyUrl}>Privacy policy</a>
          </div>
          <div className="button-row">
            <button
              className="button button-outline button-small"
              onClick={() => chooseAnalytics(false)}
            >
              Continue without analytics
            </button>
            <button
              className="button button-small"
              onClick={() => chooseAnalytics(true)}
            >
              Allow analytics
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
