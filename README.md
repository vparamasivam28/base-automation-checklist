# Base India — D2C Automation Checklist

A Base.com India landing page with two ways to use the original checklist: complete an interactive automation assessment or request the downloadable PDF. The design follows the supplied HTML mockup, using **Be Vietnam Pro** for headings and **Mulish** for body text.

**Code is maintained in this GitHub repository. Lovable is the intended hosting platform.** This repository is not a published website, and no live Lovable URL has been assigned. The initial Lovable import was blocked by the workspace's credit balance; development can continue here without Lovable AI credits.

## What is in the project

| Route | Purpose |
| --- | --- |
| `/` | Landing page, assessment entry and PDF request form |
| `/assessment` | Interactive checklist with progress and saved answers |
| `/results` | Assessment results and automation priorities |
| `/thank-you` | Matching confirmation page and PDF download after an accepted form submission |
| `/thankyoupage2` | Legacy thank-you path alias |

Internal page and PDF links use paths rather than a temporary hosting domain. The legacy path does not hardcode or trust a visitor's `submissionGuid`; opening a thank-you URL alone must not claim that a lead was submitted or an email sent.

The original PDF is stored in GitHub as the lossless archive [assets/base-d2c-automation-checklist.pdf.br](assets/base-d2c-automation-checklist.pdf.br). This packaging keeps the upload within the connector's file-size limit; it does not change the document or reduce its quality.

[scripts/prepare-pdf.mjs](scripts/prepare-pdf.mjs) restores the exact original PDF to `public/resources/base-d2c-automation-checklist.pdf` during `npm install` and at the start of development and production builds. The archive is **12,503,845 bytes**; the restored original is **13,528,171 bytes**, with its original SHA-256 unchanged. The script uses Node's built-in support, so there is no extra dependency and no decompression in a visitor's browser.

The deployed download path remains `/resources/base-d2c-automation-checklist.pdf`.

## Current integration status

| Integration | Status and remaining work |
| --- | --- |
| HubSpot lead capture | User-selected form: **IN \| LP Ads**. Disabled until its field mappings, conditional logic and consent requirements are verified |
| Checklist email | `deliveryEmailEnabled` is `false` until the selected HubSpot workflow passes an end-to-end check |
| Demo booking | Link is blank until the approved India booking URL is supplied |
| Google Tag Manager | Container ID is blank; add the approved container when tracking is ready |
| Public website URL | Blank until the site is published on Lovable |

There are no simulated successful submissions. A disabled or failed form must not redirect to a success state. A successful HubSpot submission confirms receipt of the lead; it is not, by itself, proof that an email was delivered.

## Where to make changes

| File | Edit here for |
| --- | --- |
| [src/config.ts](src/config.ts) | PDF path, booking link, HubSpot form configuration, GTM and the eventual website URL |
| [src/pages/LandingPage.tsx](src/pages/LandingPage.tsx) | Landing-page content and section structure |
| [src/pages/ThankYouPage.tsx](src/pages/ThankYouPage.tsx) | Confirmation and download-page content |
| [src/styles/brand.css](src/styles/brand.css) | Landing and thank-you page styling |
| [src/data/checklist.ts](src/data/checklist.ts) | Assessment questions and source references |
| [src/lib/scoring.ts](src/lib/scoring.ts) | Assessment scoring and recommendations |
| [scripts/prepare-pdf.mjs](scripts/prepare-pdf.mjs) | Automatic restoration and verification of the original downloadable PDF |

Keep all configuration in `src/config.ts` suitable for public browsers. **Never add a HubSpot private-app token, API secret or other credential to client code or this repository.** Public portal and form IDs can be configured after verification.

## Run the project locally

For a technical contributor, use Node.js **22.12 or newer** and npm.

1. Install the dependencies. The post-install step also restores the original PDF:

   ```bash
   npm install
   ```

2. Start the local preview, then open the address shown in the terminal:

   ```bash
   npm run dev
   ```

3. Run the project's tests and production build before committing:

   ```bash
   npm run check
   ```

`npm run check` runs the test suite followed by the TypeScript check and Vite build. The build restores the PDF before producing the site. It does not verify a live HubSpot account or email workflow. Build output is written to `dist/`; source files, the PDF archive and the restoration script remain the material used for the eventual Lovable import.

To preview a successful production build locally:

```bash
npm run preview
```

## Finish the lead flow

The user selected the published HubSpot form **IN | LP Ads**: [open the selected form editor](https://app-eu1.hubspot.com/forms/143484071/new-editor/0661c1c0-ea48-4cfa-a874-f7b63c09a129?panel=logicWidget&tab=logicWidget). Verified metadata identifies portal `143484071`, form ID `0661c1c0-ea48-4cfa-a874-f7b63c09a129`, type `HUBSPOT`, and region `eu1`.

The form selection is now recorded; the next step is to verify this form's mappings and behaviour before enabling submission:

- Exact property names for name, email, phone, brand, order-volume band and selected sales channels.
- Exact stored option values for dropdown and multiple-choice fields; display labels alone are not sufficient.
- Required fields, conditional form logic and the approved consent/subscription configuration.
- The workflow that should send the checklist, if email delivery is intended.

Complete the mappings in `src/config.ts` only after those details are known, and keep `enabled: false` until they are verified. The published status does not establish that this was the original Landingi embed or that a checklist email workflow is connected. Verify a real accepted submission in HubSpot and the matching confirmation/download flow before enabling the email claim. Add the approved demo link and, when needed, the GTM container separately.

The form provides a lead-capture journey, **not secure access control for the PDF**. This repository and its losslessly packaged PDF are public, and the deployed static PDF URL can be opened directly.

## Publish on Lovable later

Follow [docs/LOVABLE-HANDOFF.md](docs/LOVABLE-HANDOFF.md). Lovable's current Git sync cannot directly attach a project to an existing repository: the documented route is to import a source ZIP, then connect the resulting Lovable project to Git sync. Connecting Git sync creates a new repository. The handoff guide explains how to preserve this repository and establish the correct future editing destination without creating extra repositories in advance.

No hosting migration, domain change or Lovable credit purchase is performed by this codebase.
