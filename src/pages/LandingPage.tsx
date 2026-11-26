import type { ReactNode } from 'react';

type LandingPageProps = { leadForm: ReactNode };

const painPoints = [
  ['Refreshing five seller panels', "just to see today's orders"],
  ['Copy-pasting tracking numbers', 'and order statuses, one by one'],
  ['Picking a courier', 'for every single order'],
  ['Chasing pickups', 'that never showed up'],
  ['Fixing overselling', "after the order's already placed"],
  ['Running multi-warehouse logic', "from a spreadsheet, or someone's memory"],
  ['Spotting COD and RTO losses', "after the margin's already gone"],
  ['Finding out a listing went inactive', 'days after it happened'],
];

const previewCategories = [
  { icon: 'orders', title: 'Orders', items: ['Auto-fetch orders every 10–15 mins', 'Auto-detect RTD status on Amazon and Flipkart', 'Auto-update order status across marketplaces', 'Route each order to the right warehouse', 'Auto-assign courier by region or weight', 'Automatic AWB assignment'] },
  { icon: 'shipping', title: 'Shipping and couriers', items: ['Auto-print shipping labels with rules', 'Auto-schedule courier pickups', 'Apply fixed packaging weight automatically', 'Region-based pickup slot logic'] },
  { icon: 'inventory', title: 'Inventory and purchasing', items: ['Sync stock across Amazon, Flipkart and Shopify', 'Real-time updates on stock in and out', 'Auto-create POs when stock runs low', 'Reserve stock for pending orders', 'Delivery history linked to every product'] },
  { icon: 'listings', title: 'Listings and channels', items: ['Auto-pull listings from marketplaces', 'Map listings by SKU or barcode', 'Live price sync to marketplaces', 'Auto-flag deactivated listings', 'Scheduled offer file uploads for Myntra'] },
  { icon: 'warehouse', title: 'Warehouses and routing', items: ['Warehouse rules across shipping accounts', 'Location-based workflows, like Delhi vs Mumbai', 'Pool inventory across warehouses', 'Separate courier setup per pickup address'] },
  { icon: 'reporting', title: 'Returns, COD and reporting', items: ['Spot return hotspots and patterns', 'Flag shipping delays and RTOs automatically', 'One dashboard for orders, returns and stock', 'Auto-create support tickets from errors', 'Confirm COD orders before pick-pack'] },
];

const roles = [
  ['Founders', 'You know ops is slowing growth. This shows you exactly where.'],
  ['Ops managers', 'Your day goes to follow-ups and firefighting. Get it back.'],
  ['Marketplace teams', 'Catalog, order and dispatch issues stop bouncing between tools and people.'],
  ['Warehouse and fulfilment', "Dispatch speed shouldn't depend on memory and phone calls."],
  ['Inventory and procurement', 'See stock clearly, reorder on time, and stop dead stock piling up.'],
  ['Multi-channel brands', 'Amazon, Flipkart, Myntra, Shopify and couriers, finally working as one.'],
];

const faqs = [
  ['Is this only for large brands?', "No. It's most useful for growing teams, so you can catch repetitive work before it gets expensive or hard to fix."],
  ['Is it only for marketplace sellers?', 'No. It covers marketplaces, your own Shopify or website store, quick commerce, couriers and warehouses.'],
  ['Is it high level or practical?', 'Practical. Every point is a specific workflow, like auto-assigning couriers by region or weight, that you can act on.'],
  ['Do I need to use Base to benefit?', "No. Use it to audit your ops whatever tools you're on. If you'd like the automations set up for you, that's where Base comes in."],
  ['Can Base help implement these automations?', "Yes. Base's team can help you pick the highest-impact automations for your brand and set them up."],
  ['How long does it take to go through?', "One focused session with your ops lead is usually enough to mark what's still manual."],
  ['Can I just download the PDF?', 'Yes. Request the original 12-page checklist below and review it with your team. The interactive assessment is there if you would like a personal breakdown of your automation gaps.'],
];

function WorkflowIcon({ type }: { type: string }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    {type === 'orders' && <path d="M3 7h18M3 12h18M3 17h12" />}
    {type === 'shipping' && <><path d="M3 7h11v10H3zM14 10h4l3 3v4h-7" /><circle cx="7" cy="18" r="2" /><circle cx="17" cy="18" r="2" /></>}
    {type === 'inventory' && <><path d="M4 8l8-4 8 4v8l-8 4-8-4z" /><path d="m4 8 8 4 8-4M12 12v8" /></>}
    {type === 'listings' && <><path d="M4 4h16v16H4z" /><path d="M8 9h8M8 13h8M8 17h5" /></>}
    {type === 'warehouse' && <><path d="M3 21V9l9-5 9 5v12" /><path d="M8 21v-7h8v7" /></>}
    {type === 'reporting' && <><path d="M3 3v18h18" /><path d="m7 15 4-4 3 3 5-6" /></>}
  </svg>;
}

function ChecklistIllustration() {
  const rows = [
    ['Auto-fetch orders every 10–15 mins', true],
    ['Auto-assign courier by region or weight', true],
    ['Auto-sync inventory across channels', false],
    ['Auto-schedule courier pickups', true],
    ['Auto-generate POs on low stock', false],
    ['Auto-flag deactivated listings', false],
    ['Confirm COD orders before pick-pack', false],
  ] as const;
  return <div className="lp-stage" aria-hidden="true">
    <div className="lp-sheet">
      <div className="lp-sheet-top"><div><small>The D2C ops</small><h3>Automation Checklist</h3></div><div className="lp-big"><span>47</span></div></div>
      {rows.map(([title, complete]) => <div className={`lp-sheet-row${complete ? ' is-on' : ''}`} key={title}><div className="lp-check-box">{complete ? '✓' : ''}</div>{title}</div>)}
    </div>
    <div className="lp-chip lp-chip-one"><b />Orders pulled from 6 channels</div>
    <div className="lp-chip lp-chip-two"><b />AWB auto-assigned</div>
    <div className="lp-chip lp-chip-three"><b />Stock updated everywhere</div>
  </div>;
}

export default function LandingPage({ leadForm }: LandingPageProps) {
  return <div className="landing-page">
    <header className="lp-band lp-hero" id="top">
      <div className="lp-wrap lp-hero-grid">
        <div>
          <div className="lp-pill"><i aria-hidden="true">✓</i>Free checklist for Indian D2C brands</div>
          <h1>Find the manual work that's <span className="lp-highlight">quietly capping</span> your growth.</h1>
          <p className="lp-lede">A 47-point automation checklist for brands selling on Amazon, Flipkart, Myntra, Shopify and quick commerce. Tick what your team still does by hand, and see exactly what to automate first.</p>
          <div className="lp-actions">
            <a className="brand-button" href="/assessment" data-track="assessment_start" data-location="hero">Take the automation audit</a>
            <a className="brand-button brand-button-outline" href="#get" data-track="pdf_request" data-location="hero">Get the free PDF</a>
          </div>
          <div className="lp-micro"><span>47 automation opportunities</span><span>Free PDF</span><span>No sales call needed</span></div>
          <div className="lp-channels" aria-label="Sales channels and couriers covered">{['Amazon', 'Flipkart', 'Myntra', 'Shopify', 'Nykaa', 'Meesho', 'Blinkit', 'Zepto', 'Shiprocket', 'Blue Dart'].map(channel => <span key={channel}>{channel}</span>)}</div>
        </div>
        <ChecklistIllustration />
      </div>
    </header>

    <section className="lp-trust" aria-label="Brands using Base">
      <div className="lp-wrap lp-trust-grid">
        <div className="lp-stat"><strong>100+</strong><span>top Indian D2C brands run on Base, including BlueTea, Origami, Ramraj and Conceptkart</span></div>
        <div className="lp-stat"><strong>30,000+</strong><span>brands worldwide trust Base, 500+ of them in India</span></div>
      </div>
    </section>

    <section className="lp-band lp-pain" aria-labelledby="pain-title"><div className="lp-wrap">
      <div className="lp-heading"><h2 id="pain-title">If this sounds like your Monday, this checklist is for you.</h2><p>Every one of these has an automation fix. Most teams just never get the time to step back and find them.</p></div>
      <div className="lp-pain-grid">{painPoints.map(([title, detail]) => <div className="lp-pain-card" key={title}><div className="lp-x" aria-hidden="true">✕</div><p>{title}<small>{detail}</small></p></div>)}</div>
      <p className="lp-note"><b>These aren't mistakes.</b> They're what happens when manual ops meets real scale. The checklist shows you which ones to fix first.</p>
    </div></section>

    <section className="lp-band" id="inside" aria-labelledby="inside-title"><div className="lp-wrap">
      <div className="lp-heading"><h2 id="inside-title">47 automations, grouped by <span className="lp-blue">where ops breaks first.</span></h2><p>Practical, not theory. Every point is a specific workflow you can switch on, not a trend to read about.</p></div>
      <div className="lp-category-grid">{previewCategories.map((category, index) => <article className={`lp-category-card${index === previewCategories.length - 1 ? ' lp-featured' : ''}`} key={category.title}>
        <div className="lp-icon"><WorkflowIcon type={category.icon} /></div><h3>{category.title}</h3><ul>{category.items.map(item => <li key={item}>{item}</li>)}</ul>
      </article>)}</div>
      <div className="lp-centre"><a className="brand-button" href="#get" data-track="pdf_request" data-location="categories">Send me the full checklist</a></div>
    </div></section>

    <section className="lp-band lp-steps" aria-labelledby="steps-title"><div className="lp-wrap">
      <div className="lp-heading"><h2 id="steps-title">From chaos to a plan in three steps.</h2><p>You don't need to automate everything at once. You just need to know where to start.</p></div>
      <div className="lp-step-grid">
        <div className="lp-step"><div className="lp-step-number">1</div><h3>Choose your checklist</h3><p>Take the interactive audit or get the PDF to review with your team.</p></div>
        <div className="lp-step"><div className="lp-step-number">2</div><h3>Tick what's still manual</h3><p>Go section by section with your ops lead. Be honest, nobody's grading you.</p></div>
        <div className="lp-step"><div className="lp-step-number">3</div><h3>Fix the top five first</h3><p>Start with what costs the most time or margin. Want a second opinion? Base's team can help you prioritise.</p></div>
      </div>
    </div></section>

    <section className="lp-band" aria-labelledby="roles-title"><div className="lp-wrap">
      <div className="lp-heading"><h2 id="roles-title">Built for the people who carry ops on their back.</h2></div>
      <div className="lp-role-grid">{roles.map(([title, description]) => <article className="lp-role" key={title}><h3>{title}</h3><p>{description}</p></article>)}</div>
    </div></section>

    <section className="lp-band lp-form-band" id="get" aria-labelledby="get-title"><div className="lp-wrap lp-form-grid">
      <div><h2 id="get-title">Get your free checklist.</h2><p className="lp-lede lp-form-lede">Takes 30 seconds. Use it to audit your ops this week, whatever tools you're on today.</p>
        <ul className="lp-benefits"><li>47 automation opportunities in the original 12-page PDF</li><li>Built around Indian marketplaces, couriers and quick commerce</li><li>Works whether or not you use Base</li></ul>
        <p className="lp-form-alternative">Prefer to work through it online? <a href="/assessment" data-track="assessment_start" data-location="form">Take the interactive audit.</a></p>
      </div>
      <div className="lp-form-slot">{leadForm}</div>
    </div></section>

    <section className="lp-band lp-faq" aria-labelledby="faq-title"><div className="lp-wrap">
      <div className="lp-heading"><h2 id="faq-title">Questions, answered.</h2></div>
      {faqs.map(([question, answer], index) => <details key={question} open={index === 0}><summary>{question}</summary><p>{answer}</p></details>)}
    </div></section>

    <section className="lp-band lp-close" aria-labelledby="close-title"><div className="lp-wrap">
      <h2 id="close-title">The checklist is free.<br />The hours you get back <span>add up.</span></h2>
      <p>Even fixing a handful of these can take hours of manual work off your team's plate every week.</p>
      <div className="lp-actions lp-actions-centred"><a className="brand-button brand-button-yellow" href="/assessment" data-track="assessment_start" data-location="closing">Take the automation audit</a><a className="lp-light-link" href="#get" data-track="pdf_request" data-location="closing">Get the free PDF</a></div>
    </div></section>
    <div className="lp-mobile-sticky"><a className="brand-button" href="/assessment" data-track="assessment_start" data-location="mobile_sticky">Take the free automation audit</a></div>
  </div>;
}
