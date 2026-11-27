import type { HubSpotConfig } from './lib/hubspot';

/** Public configuration only. Never put a HubSpot private-app token in this file. */
export const siteConfig = {
  brandName: 'Base.com',
  homeUrl: 'https://base.com/en-IN/',
  privacyUrl: 'https://base.com/en-IN/policy/',
  pdfUrl: '/resources/base-d2c-automation-checklist.pdf',
  // Add the approved India demo-booking link; its button stays hidden until configured.
  demoUrl: '',
  gtmContainerId: '',
  // Change only after the selected HubSpot workflow has passed an end-to-end test.
  deliveryEmailEnabled: false,
  // Set after Lovable publishing. Blank avoids an incorrect canonical URL in previews.
  publicSiteUrl: '',
};

/** User-selected form: IN | LP Ads (published HubSpot form, EU account).
 * Verify this form's fields, required options, conditional logic and consent before enabling.
 */
export const hubSpotConfig: HubSpotConfig = {
  enabled: false,
  portalId: '143484071',
  formId: '0661c1c0-ea48-4cfa-a874-f7b63c09a129',
  region: 'eu1',
  fields: {
    // Provisional standard property names; not yet verified against IN | LP Ads.
    firstname: 'firstname',
    lastname: 'lastname',
    email: 'email',
    phone: 'phone',
    brand: 'company',
    // Replace/complete mappings with the selected form's exact properties and option values.
  },
};
