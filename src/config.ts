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
