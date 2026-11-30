type Props = {
  downloadUrl: string;
  demoUrl: string;
  confirmed: boolean;
  deliveryEmailEnabled: boolean;
};

export default function ThankYouPage({
  downloadUrl, demoUrl, confirmed, deliveryEmailEnabled,
}: Props) {
  return (
    <section className="thank-you-page ty-hero">
      <div className="ty-wrap">
        <h1>
          {confirmed
            ? 'Your checklist is ready.'
            : 'Get the D2C Automation Checklist.'}
        </h1>

        <div className="ty-resource-card">
          <h2>The D2C Automation Checklist</h2>
          <p>47 automations · 12 pages · Free PDF</p>

          {confirmed ? (
            <a
              className="brand-button ty-download"
              href={downloadUrl}
              download="Base-D2C-Automation-Checklist.pdf"
              data-track="pdf_download"
              data-location="thank_you"
            >
              Download the checklist
            </a>
          ) : (
            <a
              className="brand-button ty-download"
              href="/#get"
              data-track="pdf_request"
              data-location="thank_you"
            >
              Get the free checklist
            </a>
          )}

          {confirmed && deliveryEmailEnabled && (
            <p>Check your inbox for a copy.</p>
          )}
        </div>

        {demoUrl && (
          <a
            className="brand-button"
            href={demoUrl}
            data-track="demo_click"
            data-location="thank_you"
          >
            Book a free demo
          </a>
        )}
      </div>
    </section>
  );
}
