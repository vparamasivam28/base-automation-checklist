import type { ReactNode } from 'react';

type LandingPageProps = {
  leadForm: ReactNode;
};

const workflowComparisons = [
  { before: 'Refreshing five seller panels for today’s orders', after: 'Orders from connected channels in one dashboard' },
  { before: 'Copy-pasting AWBs one by one', after: 'Generate and assign AWBs with automation' },
  { before: 'Picking a courier for every order', after: 'Apply courier selection rules by region or weight' },
  { before: 'Chasing courier pickups', after: 'Schedule pickups and track shipment status' },
  { before: 'Fixing oversells after orders are placed', after: 'Sync stock across connected sales channels' },
  { before: 'Finding RTO issues after margins take a hit', after: 'Monitor returns and RTO patterns in reports' },
];

const categories = [
  {
    title: 'Orders',
    items: [
      'Auto-fetch orders every 10–15 minutes',
      'Detect RTD status on Amazon and Flipkart',
      'Update order status across marketplaces',
      'Route orders to the right warehouse',
      'Assign couriers by region or weight',
      'Assign AWBs automatically',
    ],
  },
  {
    title: 'Shipping and couriers',
    items: [
      'Print shipping labels using rules',
      'Schedule courier pickups',
      'Apply fixed packaging weights',
      'Set pickup slots by region',
    ],
  },
  {
    title: 'Inventory and purchasing',
    items: [
      'Sync stock across Amazon, Flipkart and Shopify',
      'Update inventory as stock comes in or goes out',
      'Create purchase orders when stock runs low',
      'Reserve stock for pending orders',
      'Link delivery history to each product',
    ],
  },
  {
    title: 'Listings and channels',
    items: [
      'Pull listings from marketplaces',
      'Map listings by SKU or barcode',
      'Sync prices across marketplaces',
      'Flag deactivated listings',
      'Schedule offer file uploads for Myntra',
    ],
  },
  {
    title: 'Warehouses and routing',
    items: [
      'Set warehouse rules across shipping accounts',
      'Use different workflows for Delhi and Mumbai',
      'Pool inventory across warehouses',
      'Set couriers by pickup address',
    ],
  },
  {
    title: 'Returns, COD and reporting',
    items: [
      'Spot patterns in returns',
      'Flag shipping delays and RTOs',
      'Review orders, returns and stock together',
      'Create support tickets from errors',
      'Confirm COD orders before pick-pack',
    ],
  },
];

const roles = [
  ['Founders', 'See which recurring tasks are taking time away from growth.'],
  ['Ops managers', 'Find the follow-ups and exceptions your team handles every day.'],
  ['Marketplace teams', 'Review catalogue, order and dispatch work across channels.'],
  ['Warehouse and fulfilment', 'Find the steps that slow down picking, packing and dispatch.'],
  ['Inventory and procurement', 'Review stock visibility, reservations and reorder rules.'],
  ['Multi-channel brands', 'Look for duplicate work across stores, marketplaces and couriers.'],
];

const faqs = [
  [
    'What do I get?',
    'A free 12-page PDF with 47 e-commerce workflows to review with your team. Enter your work email and download it from the next page.',
  ],
  [
    'Is this only for large brands?',
    'Growing teams can use it to spot repetitive work before order volumes make it harder to fix.',
  ],
  [
    'Is it only for marketplace sellers?',
    'It covers marketplaces, your own Shopify or website store, quick commerce, couriers and warehouses.',
  ],
  [
    'Do I need to use Base?',
    'You can use the checklist with the tools you already have.',
  ],
  [
    'How should I use it?',
    'Review one section with your ops lead. Mark what your team still does manually, then pick the first five workflows you want to improve.',
  ],
];

function ChecklistButton({
  placement,
  className = 'brand-button',
}: {
  placement: string;
  className?: string;
}) {
  return (
    <a
      className={className}
      href="#get"
      data-track="pdf_request"
      data-location={placement}
    >
      Get the free checklist
    </a>
  );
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

  return (
    <div className="lp-stage" aria-hidden="true">
      <div className="lp-sheet">
        <div className="lp-sheet-top">
          <div>
            <small>The D2C ops</small>
            <h3>Automation Checklist</h3>
          </div>
          <div className="lp-big"><span>47</span></div>
        </div>
        {rows.map(([title, complete]) => (
          <div
            className={`lp-sheet-row${complete ? ' is-on' : ''}`}
            key={title}
          >
            <div className="lp-check-box">{complete ? '✓' : ''}</div>
            {title}
          </div>
        ))}
      </div>
      <div className="lp-chip lp-chip-one"><b />Orders pulled from 6 channels</div>
      <div className="lp-chip lp-chip-two"><b />AWB auto-assigned</div>
      <div className="lp-chip lp-chip-three"><b />Stock updated everywhere</div>
    </div>
  );
}

export default function LandingPage({ leadForm }: LandingPageProps) {
  return (
    <div className="landing-page">
      <header className="lp-band lp-hero" id="top">
        <div className="lp-wrap lp-hero-grid">
          <div>
            <div className="lp-pill">
              <i aria-hidden="true">✓</i>Free checklist for Indian D2C brands
            </div>
            <h1>
              Find the manual work that's{' '}
              <span className="lp-highlight">quietly capping</span> your growth.
            </h1>
            <p className="lp-lede">
              A 47-point automation checklist for brands selling on Amazon,
              Flipkart, Myntra, Shopify and quick commerce. Tick what your team
              still does by hand and decide what to automate first.
            </p>
            <div className="lp-actions"><ChecklistButton placement="hero" /></div>
            <div className="lp-micro">
              <span>47 automation opportunities</span>
              <span>12-page PDF</span>
              <span>No sales call needed</span>
            </div>
            <div className="lp-channels" aria-label="Sales channels and couriers covered">
              {['Amazon', 'Flipkart', 'Myntra', 'Shopify', 'Nykaa', 'Meesho',
                'Blinkit', 'Zepto', 'Shiprocket', 'Blue Dart'].map(channel => (
                <span key={channel}>{channel}</span>
              ))}
            </div>
          </div>
          <ChecklistIllustration />
        </div>
      </header>

      <section className="lp-trust" aria-label="Brands using Base">
        <div className="lp-wrap lp-trust-grid">
          <div className="lp-stat">
            <strong>100+</strong>
            <span>top Indian D2C brands run on Base, including BlueTea, Origami, Ramraj and Conceptkart</span>
          </div>
          <div className="lp-stat">
            <strong>30,000+</strong>
            <span>brands worldwide trust Base, 500+ of them in India</span>
          </div>
        </div>
      </section>

      <section className="lp-band lp-pain" aria-labelledby="pain-title">
        <div className="lp-wrap">
          <div className="lp-heading">
            <h2 id="pain-title">Your team wasn’t hired to copy, paste and chase orders.</h2>
            <p>See the manual work you could replace with connected workflows.</p>
          </div>
          <div className="lp-comparison" aria-label="Manual work compared with automation opportunities">
            <div className="lp-comparison-headings" aria-hidden="true">
              <span>Without Base</span>
              <span>With Base</span>
            </div>
            {workflowComparisons.map(({ before, after }) => (
              <div className="lp-comparison-pair" key={before}>
                <div className="lp-comparison-cell lp-comparison-before">
                  <span className="lp-comparison-mobile-label">Without Base</span>
                  <span className="lp-comparison-icon" aria-hidden="true">×</span>
                  <p>{before}</p>
                </div>
                <div className="lp-comparison-cell lp-comparison-after">
                  <span className="lp-comparison-mobile-label">With Base</span>
                  <span className="lp-comparison-icon" aria-hidden="true">✓</span>
                  <p>{after}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="lp-comparison-note">
            Automation options depend on your connected channels, carriers and configured workflows.
          </p>
        </div>
      </section>

      <section className="lp-band" id="inside" aria-labelledby="inside-title">
        <div className="lp-wrap">
          <div className="lp-heading">
            <h2 id="inside-title">
              47 automations, grouped by{' '}
              <span className="lp-blue">where ops breaks first.</span>
            </h2>
            <p>Here’s a sample of the workflows inside the PDF.</p>
          </div>
          <div className="lp-category-grid">
            {categories.map(category => (
              <article className="lp-category-card" key={category.title}>
                <h3>{category.title}</h3>
                <ul>{category.items.map(item => <li key={item}>{item}</li>)}</ul>
              </article>
            ))}
          </div>
          <div className="lp-centre"><ChecklistButton placement="categories" /></div>
        </div>
      </section>

      <section className="lp-band lp-steps" aria-labelledby="steps-title">
        <div className="lp-wrap">
          <div className="lp-heading">
            <h2 id="steps-title">How to use the checklist</h2>
          </div>
          <div className="lp-step-grid">
            <div className="lp-step">
              <div className="lp-step-number">1</div>
              <h3>Download your copy</h3>
              <p>Enter your work email below to get the 12-page PDF.</p>
            </div>
            <div className="lp-step">
              <div className="lp-step-number">2</div>
              <h3>Tick what’s still manual</h3>
              <p>Go through the workflows with the person who runs your operations.</p>
            </div>
            <div className="lp-step">
              <div className="lp-step-number">3</div>
              <h3>Pick your first five fixes</h3>
              <p>Start with the tasks that cost your team the most time or margin.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="lp-band" aria-labelledby="roles-title">
        <div className="lp-wrap">
          <div className="lp-heading">
            <h2 id="roles-title">Built for the people who run D2C operations.</h2>
          </div>
          <div className="lp-role-grid">
            {roles.map(([title, description]) => (
              <article className="lp-role" key={title}>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="lp-band lp-form-band" id="get" aria-labelledby="get-title">
        <div className="lp-wrap lp-form-grid">
          <div>
            <h2 id="get-title">Get your free checklist.</h2>
            <p className="lp-lede lp-form-lede">
              Enter your work email to download your copy on the next page.
            </p>
            <ul className="lp-benefits">
              <li>47 automation opportunities in a 12-page PDF</li>
              <li>Built around Indian marketplaces, couriers and quick commerce</li>
              <li>Ready to review with your ops team</li>
            </ul>
          </div>
          <div className="lp-form-slot">{leadForm}</div>
        </div>
      </section>

      <section className="lp-band lp-faq" aria-labelledby="faq-title">
        <div className="lp-wrap">
          <div className="lp-heading"><h2 id="faq-title">Questions, answered.</h2></div>
          {faqs.map(([question, answer]) => (
            <details key={question}>
              <summary>{question}</summary>
              <p>{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="lp-band lp-close" aria-labelledby="close-title">
        <div className="lp-wrap">
          <h2 id="close-title">The checklist is free.<br />The hours you get back <span>add up.</span></h2>
          <div className="lp-actions lp-actions-centred">
            <ChecklistButton placement="closing" className="brand-button brand-button-yellow" />
          </div>
        </div>
      </section>

      <div className="lp-mobile-sticky">
        <ChecklistButton placement="mobile_sticky" />
      </div>
    </div>
  );
}
