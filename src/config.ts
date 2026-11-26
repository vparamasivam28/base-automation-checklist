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

/** Five checklist forms exist in the portal. Select the active one before enabling. */
export const hubSpotConfig: HubSpotConfig = {
  enabled: false,
  portalId: '',
  formId: '',
  fields: {
    firstname: 'firstname',
    lastname: 'lastname',
    email: 'email',
    phone: 'phone',
    brand: 'company',
    // Add the selected form's exact property names and option values before launch.
  },
};
