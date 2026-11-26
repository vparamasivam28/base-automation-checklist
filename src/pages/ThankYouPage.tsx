type ThankYouPageProps = {
  downloadUrl: string;
  demoUrl: string;
  confirmed: boolean;
  deliveryEmailEnabled: boolean;
};

export default function ThankYouPage({ downloadUrl, demoUrl, confirmed, deliveryEmailEnabled }: ThankYouPageProps) {
  return <div className="thank-you-page">
    <section className="ty-hero" aria-labelledby="thank-you-title">
      <div className="ty-wrap">
        <div className="ty-status-icon" aria-hidden="true">
          {confirmed ? <svg viewBox="0 0 32 32"><path d="m7 16 6 6L25 10" /></svg> : <svg viewBox="0 0 32 32"><path d="M10 7H6v22h20V7h-4M11 3h10v8H11zM11 17h10M11 23h7" /></svg>}
        </div>
        <p className="ty-eyebrow">{confirmed ? 'CHECKLIST REQUEST RECEIVED' : 'YOUR D2C AUTOMATION CHECKLIST'}</p>
        <h1 id="thank-you-title">{confirmed ? <>You're one step closer to <span className="lp-highlight">smarter operations.</span></> : <>Your checklist is ready <span className="lp-highlight">when you are.</span></>}</h1>
        <p className="ty-intro">{confirmed ? 'Thank you for requesting the D2C Automation Checklist. Download your copy below and find the manual work to tackle first.' : 'Request your free checklist to download all 47 automation opportunities, or work through the interactive audit online.'}</p>
        {confirmed && deliveryEmailEnabled && <p className="ty-email-note">You can also check your inbox for the checklist email.</p>}

        <div className="ty-resource-card">
          <div className="ty-resource-header"><div className="ty-document-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h7" /></svg></div><div><h2>The D2C Automation Checklist</h2><p>47 automations · 12 pages · Free PDF</p></div></div>
          {confirmed && downloadUrl ? <a className="brand-button ty-download" href={downloadUrl} download="Base-D2C-Automation-Checklist.pdf" data-track="pdf_download" data-location="thank_you">Download your checklist</a> : <a className="brand-button ty-download" href="/#get" data-track="pdf_request" data-location="thank_you">Get the free checklist</a>}
          <div className="ty-next"><h3>Make it useful this week.</h3><ol>
            <li><strong>Review it with your ops team.</strong><span>Work through the workflows that matter to your business.</span></li>
            <li><strong>Mark what is still manual.</strong><span>Include the small tasks that quietly add up every day.</span></li>
            <li><strong>Pick your first five fixes.</strong><span>Start with the work that takes the most time or affects your margin.</span></li>
          </ol></div>
          <a className="ty-assessment-link" href="/assessment" data-track="assessment_start" data-location="thank_you">Or get a personal breakdown with the interactive audit</a>
        </div>
      </div>
    </section>
    <section className="ty-close" aria-labelledby="thank-you-next-title"><div className="ty-wrap">
      <h2 id="thank-you-next-title">Ready to turn those ticks into automation?</h2>
      <p>See how Base can help your team automate everyday e-commerce operations.</p>
      {demoUrl ? <a className="brand-button brand-button-yellow" href={demoUrl} data-track="demo_click" data-location="thank_you">Book a free demo</a> : <a className="brand-button brand-button-yellow" href="/assessment" data-track="assessment_start" data-location="thank_you_closing">Find your automation priorities</a>}
    </div></section>
  </div>;
}
