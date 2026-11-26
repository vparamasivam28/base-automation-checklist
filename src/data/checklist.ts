/**
 * Transcribed from the user's 12-page PDF, verified against rendered pages 4–11.
 * Titles retain the numbered source workflows; descriptions are concise summaries.
 * Recommendations are practical starting points, not promised outcomes or savings.
 * See docs/checklist-source.md for provenance and duplicate handling.
 */
export interface ChecklistItem {
  id: number;
  title: string;
  description: string;
  sourcePage: number;
  capability: string;
  recommendation: string;
}

export interface ChecklistCategory {
  id: string;
  title: string;
  description: string;
  items: ChecklistItem[];
}

export const categories: ChecklistCategory[] = [
  {
    id: 'orders',
    title: 'Order management',
    description: 'From incoming orders to dispatch updates, see what still needs your team’s attention.',
    items: [
      { id: 1, title: 'Auto-fetch orders every 10–15 mins', description: 'Bring orders into one queue without manually checking each selling platform.', sourcePage: 4, capability: 'order-import', recommendation: 'Connect one selling channel to your central order queue and check that new orders arrive on schedule.' },
      { id: 2, title: 'Auto-detect RTD status for Flipkart/Amazon', description: 'Track when marketplace orders are ready to dispatch without repeated manual checks.', sourcePage: 4, capability: 'rtd-detection', recommendation: 'Map the ready-to-dispatch statuses from your active marketplaces and test that they update your dispatch queue.' },
      { id: 3, title: 'Auto-update order status on marketplaces', description: 'Keep marketplace order statuses aligned with your fulfilment workflow.', sourcePage: 4, capability: 'order-status-sync', recommendation: 'Choose one dispatch status transition and verify that it updates the relevant marketplace automatically.' },
      { id: 4, title: 'Smart order routing to the correct warehouse', description: 'Allocate orders using location and warehouse rules rather than manual decisions.', sourcePage: 4, capability: 'order-routing', recommendation: 'Document your warehouse assignment rules, then test automated routing for a few representative delivery locations.' },
      { id: 5, title: 'Bulk status update for orders', description: 'Move a batch of orders through the same workflow step together.', sourcePage: 4, capability: 'bulk-status', recommendation: 'Identify a repeated status update and define which orders can safely move through it as a batch.' },
      { id: 6, title: 'Auto-assign orders to courier based on region or weight', description: 'Use delivery region and shipment weight to select a courier automatically.', sourcePage: 4, capability: 'courier-assignment', recommendation: 'Start with courier rules for your most common regions and weight bands, including a fallback for unmatched orders.' },
      { id: 7, title: 'Automatic AWB assignment from couriers', description: 'Generate and attach airway bill numbers without copying them between systems.', sourcePage: 4, capability: 'awb-assignment', recommendation: 'Test automatic AWB creation with one courier and check that the tracking number is attached to the correct order.' },
      { id: 8, title: 'Auto-generate manifest post RTD marking', description: 'Create the courier handover manifest after orders are marked ready to dispatch.', sourcePage: 4, capability: 'manifest-generation', recommendation: 'Define the ready-to-dispatch trigger and compare an automatically generated manifest with the actual handover batch.' },
      { id: 9, title: 'Auto-trigger customer alerts (email/WhatsApp/SMS)', description: 'Send relevant order and delivery updates through your approved communication channels.', sourcePage: 4, capability: 'customer-alerts', recommendation: 'Choose one useful order update, confirm the approved message and channel, then test the trigger with an internal order.' },
    ],
  },
  {
    id: 'shipping',
    title: 'Shipping and couriers',
    description: 'Review labels, pickup scheduling and packaging details before parcels leave the warehouse.',
    items: [
      { id: 10, title: 'Auto-print shipping labels with rules', description: 'Generate the right shipping labels as orders reach the appropriate dispatch step.', sourcePage: 5, capability: 'label-printing', recommendation: 'Set a label-printing rule for one dispatch workflow and verify the printer, format and duplicate-print behaviour.' },
      { id: 11, title: 'Auto-schedule courier pickups', description: 'Schedule pickups as part of the dispatch workflow instead of arranging each one manually.', sourcePage: 5, capability: 'pickup-scheduling', recommendation: 'Connect your ready-for-pickup orders to a courier pickup request and add a clear exception process for failed requests.' },
      { id: 12, title: 'Fixed cardboard weight auto-applied', description: 'Include a standard packaging weight in shipment calculations automatically.', sourcePage: 5, capability: 'packaging-weight', recommendation: 'Measure the packaging you use most often and configure its weight against the matching shipment or package type.' },
      { id: 13, title: 'Region-based pickup slot rules', description: 'Use location-specific pickup slots and cut-offs for different warehouse regions.', sourcePage: 5, capability: 'pickup-slots', recommendation: 'Record the pickup slots and cut-offs for each location, then test a location-based scheduling rule.' },
    ],
  },
  {
    id: 'inventory',
    title: 'Inventory and purchasing',
    description: 'Check how stock, replenishment and supplier information move through your operation.',
    items: [
      { id: 14, title: 'Auto-sync inventory across Amazon, Flipkart, Shopify', description: 'Keep stock availability aligned across your connected selling channels.', sourcePage: 5, capability: 'inventory-channel-sync', recommendation: 'Choose a single stock source of truth and test a stock change across every connected channel before expanding the rule.' },
      { id: 15, title: 'Real-time inventory update on stock in/out', description: 'Update recorded stock as items are received or leave the warehouse.', sourcePage: 5, capability: 'stock-movement', recommendation: 'Map the receipt and dispatch events that change stock, then check that each event updates inventory once.' },
      { id: 16, title: 'Auto-detect stock mismatch during delivery', description: 'Flag discrepancies when delivered quantities do not match the expected stock.', sourcePage: 5, capability: 'stock-mismatch', recommendation: 'Define the expected-versus-received quantity check and make sure a mismatch reaches an owner for review.' },
      { id: 17, title: 'Scheduled stock-take reminders for warehouses', description: 'Prompt regular warehouse stock counts instead of relying on memory.', sourcePage: 5, capability: 'stocktake-reminders', recommendation: 'Schedule a stock count for a small, high-priority SKU group and assign an owner to reconcile the differences.' },
      { id: 18, title: 'Auto-generate purchase orders when inventory falls', description: 'Trigger a replenishment purchase order when stock reaches a defined level.', sourcePage: 6, capability: 'low-stock-purchase-orders', recommendation: 'Set a reorder threshold for a small SKU group and review the draft purchase orders before enabling broader automation.' },
      { id: 19, title: 'Stock reservation logic for pending orders', description: 'Reserve available stock against orders that are waiting to be fulfilled.', sourcePage: 6, capability: 'stock-reservation', recommendation: 'Define when an order reserves stock and when cancellation, expiry or dispatch releases that reservation.' },
      { id: 20, title: 'Delivery history auto-linked per product', description: 'Keep product-level delivery history available to support purchasing decisions.', sourcePage: 6, capability: 'product-delivery-history', recommendation: 'Link receipts to their product and supplier records so the purchasing team can review past deliveries in one place.' },
      { id: 21, title: 'Auto-dispatch items on PO confirmation', description: 'Connect purchase-order confirmation to the next item-handling step in your workflow.', sourcePage: 6, capability: 'po-confirmation-dispatch', recommendation: 'Map what PO confirmation means in your process and validate the intended dispatch action before enabling it.' },
      { id: 22, title: 'Duplicate PO templates for fast reordering', description: 'Reuse purchase-order templates for recurring purchases.', sourcePage: 6, capability: 'purchase-order-templates', recommendation: 'Create a template for a recurring supplier order and check that prices, quantities and dates remain editable.' },
    ],
  },
  {
    id: 'listings',
    title: 'Listing and channel sync',
    description: 'Keep listings, SKU mapping, prices and scheduled marketplace offers connected.',
    items: [
      { id: 23, title: 'Auto-pull listings from marketplaces', description: 'Import marketplace listings into a central catalogue instead of recreating them manually.', sourcePage: 6, capability: 'listing-import', recommendation: 'Import a small catalogue sample from one marketplace and check its identifiers and product information.' },
      { id: 24, title: 'Map listings by SKU/barcode automatically', description: 'Match listings to the correct product using SKU or barcode identifiers.', sourcePage: 6, capability: 'listing-mapping', recommendation: 'Clean up missing or duplicate product identifiers, then verify automatic mapping on a sample of listings.' },
      { id: 25, title: 'Live price sync to marketplaces', description: 'Synchronise approved product prices with the relevant marketplaces.', sourcePage: 6, capability: 'price-sync', recommendation: 'Set a clear price source and test marketplace price updates with channel-specific fees and minimum-price rules in mind.' },
      { id: 26, title: 'Auto-flag deactivated listings', description: 'Surface inactive marketplace listings so your team can investigate them.', sourcePage: 7, capability: 'inactive-listing-alerts', recommendation: 'Route an inactive-listing alert to a named owner with the marketplace, SKU and reason when available.' },
      { id: 27, title: 'Scheduled offer file upload for Myntra', description: 'Schedule offer-file uploads around planned Myntra campaigns.', sourcePage: 7, capability: 'myntra-offer-uploads', recommendation: 'Validate the offer-file format and schedule a small approved campaign, checking both the upload and live offer state.' },
    ],
  },
  {
    id: 'warehouses',
    title: 'Warehouses and routing',
    description: 'Review how locations, inventory pools and shipping accounts work together.',
    items: [
      { id: 28, title: 'Add multiple shipping accounts with warehouse rules', description: 'Use warehouse rules to choose among the relevant shipping accounts.', sourcePage: 7, capability: 'warehouse-shipping-accounts', recommendation: 'Map each warehouse to its permitted shipping accounts and test the rule with orders from more than one location.' },
      { id: 29, title: 'Workflow rules per warehouse (e.g., Delhi vs Mumbai)', description: 'Apply handling steps and timing rules specific to each warehouse.', sourcePage: 7, capability: 'warehouse-workflows', recommendation: 'Document the operational differences between locations and configure the most frequently repeated location-specific rule.' },
      { id: 30, title: 'Smart inventory pooling across warehouses', description: 'Use a shared view of stock across warehouses to support fulfilment decisions.', sourcePage: 7, capability: 'inventory-pooling', recommendation: 'Confirm which warehouses can share availability and test stock pooling without making unavailable stock sellable.' },
      { id: 31, title: 'Warehouse mapping to courier or order channel', description: 'Associate warehouse locations with the correct couriers and selling channels.', sourcePage: 7, capability: 'warehouse-channel-mapping', recommendation: 'Review the warehouse-to-channel and warehouse-to-courier mappings, including what happens when no mapping matches.' },
      { id: 32, title: 'Separate courier integration per pickup address', description: 'Keep courier configuration aligned with each pickup location.', sourcePage: 7, capability: 'pickup-address-couriers', recommendation: 'Check the courier account, pickup address and contact details for each location using a test shipment.' },
    ],
  },
  {
    id: 'reporting',
    title: 'Reporting and operational visibility',
    description: 'See issues sooner, from return patterns to shipping delays and SKU performance.',
    items: [
      { id: 33, title: 'Auto-identify return hotspots and patterns', description: 'Highlight recurring return or RTO patterns for operational review.', sourcePage: 8, capability: 'return-patterns', recommendation: 'Compare returns by SKU, courier and region, then assign one recurring pattern for investigation.' },
      { id: 34, title: 'Alert on unsynced listings or orders', description: 'Notify your team when listings or orders stop synchronising.', sourcePage: 8, capability: 'sync-error-alerts', recommendation: 'Set a sync-error alert with an owner, a retry process and enough context to identify the affected record.' },
      { id: 35, title: 'Profit per SKU tracking in reports', description: 'Review product-level profitability in your operational reports.', sourcePage: 8, capability: 'sku-profit-reporting', recommendation: 'Check that the report includes the costs relevant to your margin calculation before using it to prioritise SKUs.' },
      { id: 36, title: 'Monitor shipping delays or RTOs automatically', description: 'Flag shipments that are delayed or returning to origin.', sourcePage: 8, capability: 'shipment-exceptions', recommendation: 'Define a delay threshold and a review queue for delayed or returning shipments, with a named follow-up owner.' },
      { id: 37, title: 'Dashboard for order, return, and inventory overview', description: 'Bring order, return and stock visibility into a shared operational view.', sourcePage: 8, capability: 'operations-dashboard', recommendation: 'Choose the daily decisions the team needs to make and assemble a shared view of the supporting order, return and stock data.' },
      { id: 38, title: 'Find Fast & Slow Moving Inventory + Automate Reordering', description: 'Track SKU movement, replenish fast movers and identify stock that needs attention.', sourcePage: 8, capability: 'inventory-velocity-reordering', recommendation: 'Define fast- and slow-moving SKU rules, then review replenishment and slow-stock actions before turning them on automatically.' },
    ],
  },
  {
    id: 'advanced',
    title: 'Advanced automation and integrations',
    description: 'Review exception handling, COD controls and the connections between your tools.',
    items: [
      { id: 39, title: 'Auto-create support ticket from error logs', description: 'Turn operational errors into actionable support tickets.', sourcePage: 8, capability: 'error-support-tickets', recommendation: 'Choose an actionable error type and include the order or integration context when creating its support ticket.' },
      { id: 40, title: 'Bulk dispatch tools with error logs highlighted', description: 'Process dispatch batches while keeping failed or blocked items visible.', sourcePage: 8, capability: 'bulk-dispatch-errors', recommendation: 'Trial a small dispatch batch and confirm that failed records are clearly separated from successfully processed orders.' },
      { id: 41, title: 'Region-based COD toggling options', description: 'Control COD availability using approved delivery-region rules.', sourcePage: 9, capability: 'cod-region-rules', recommendation: 'Review your region-level COD outcomes and test any availability rules with clear customer-facing payment options.' },
      { id: 42, title: 'One-click migration from previous integrator', description: 'Review whether your current setup supports a controlled migration from an existing integrator.', sourcePage: 9, capability: 'integrator-migration', recommendation: 'List the records and integrations that need to move, then validate the migration scope and rollback plan before switching.' },
      { id: 43, title: 'Customizable automation with API/webhook support', description: 'Connect workflows across systems such as ERP, WMS and OMS using APIs or webhooks.', sourcePage: 9, capability: 'api-webhook-automation', recommendation: 'Pick one repeated cross-system handoff and define its trigger, required fields, authentication and retry behaviour.' },
    ],
  },
  {
    id: 'bonus',
    title: 'Bonus automations',
    description: 'Go deeper on claims, COD confirmation, stock movement and fulfilment performance.',
    items: [
      { id: 44, title: 'Track Returns & RTOs + Automate Claims', description: 'Connect return analysis with courier claims and reimbursement-status tracking.', sourcePage: 9, capability: 'returns-claims', recommendation: 'Create a claims queue that links each affected shipment to its evidence, claim deadline and reimbursement status.' },
      { id: 45, title: 'Confirm COD Orders Before Pick-Pack', description: 'Request COD confirmation before packing, using your approved IVR or WhatsApp process.', sourcePage: 10, capability: 'cod-confirmation', recommendation: 'Define when COD confirmation is required and send uncertain cases for review before cancelling or dispatching orders.' },
      { id: 46, title: 'Identify Fast/Slow Moving Inventory + Automate Reordering', description: 'Use SKU movement to guide purchase orders and actions for slow-moving stock. This expands item 38 and shares its score weight.', sourcePage: 10, capability: 'inventory-velocity-reordering', recommendation: 'Define fast- and slow-moving SKU rules, then review replenishment and slow-stock actions before turning them on automatically.' },
      { id: 47, title: 'Track Fulfilment Metrics & Drill Down KPIs', description: 'Investigate fulfilment performance by SKU, warehouse, courier or reason.', sourcePage: 11, capability: 'fulfilment-kpis', recommendation: 'Agree on a fulfilment metric and inspect missed targets by SKU, warehouse and courier to choose one corrective action.' },
    ],
  },
];

export const allItems: ChecklistItem[] = categories.flatMap((category) => category.items);
export const TOTAL_QUESTIONS = allItems.length;
export const TOTAL_CAPABILITIES = new Set(allItems.map((item) => item.capability)).size;
