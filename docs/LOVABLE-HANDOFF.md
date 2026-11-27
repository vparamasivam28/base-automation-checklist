# Lovable hosting handoff

## The agreed setup

- **Development now:** [vparamasivam28/base-automation-checklist](https://github.com/vparamasivam28/base-automation-checklist).
- **Hosting later:** Lovable.
- **Project:** React, TypeScript and Vite, with the original checklist PDF packaged losslessly in the source archive.
- **Current deployment:** none. There is no live Lovable website URL yet.

The first import attempted during setup stopped at Lovable's credit screen. That does not prevent changes to the GitHub codebase. Do not purchase credits or attempt repeated AI generations just to make routine code edits.

## Why there is a separate import step

According to [Lovable's GitHub documentation](https://docs.lovable.dev/integrations/github), Git sync does not connect a Lovable project directly to an existing GitHub repository. The documented route for existing code is to download it as a ZIP and import it as a project. Connecting Git sync afterwards creates a new repository for that Lovable project.

[Lovable's code-import guide](https://docs.lovable.dev/features/projects/import-project) documents **Import project to Lovable → Upload code → ZIP**. Import may adapt the code to Lovable's project format, so validate the resulting pages and integrations before publishing. Do not assume that importing source guarantees an identical production build.

Preserve `base-automation-checklist` as the current source repository. **Do not create another repository manually now.** If Lovable later creates a linked repository, record that returned URL and choose it as the editing destination only after its imported code has been checked. Keep this repository and its history; do not delete or overwrite it to force a connection.

## Step 1 — Finish and verify the GitHub version

For the person preparing the code:

```bash
npm install
npm run check
npm run dev
```

`npm install` automatically runs `scripts/prepare-pdf.mjs` to restore the original PDF. The same restoration runs at the start of `npm run dev` and `npm run build`. It expands `assets/base-d2c-automation-checklist.pdf.br` into `public/resources/base-d2c-automation-checklist.pdf`, preserving the original document and SHA-256. The archive is 12,503,845 bytes and the restored PDF is 13,528,171 bytes. Node handles this during preparation; no extra package or browser-side decompression is needed.

Review the landing page, assessment, results, thank-you page and mobile layout. The check command verifies tests and a production build; it does not confirm live CRM behaviour or email delivery.

The user-selected HubSpot form is **IN | LP Ads**, a published `HUBSPOT` form in portal `143484071`, region `eu1`, with ID `0661c1c0-ea48-4cfa-a874-f7b63c09a129`. [Open its editor](https://app-eu1.hubspot.com/forms/143484071/new-editor/0661c1c0-ea48-4cfa-a874-f7b63c09a129?panel=logicWidget&tab=logicWidget).

The form IDs are recorded in `src/config.ts`; verify the selected form's exact fields, stored option values, required fields, conditional logic and consent requirements before completing its mappings. Keep `enabled: false` while those details are unresolved. Published status does not verify the original Landingi embed or checklist delivery. Keep `deliveryEmailEnabled: false` until a real submission triggers the intended checklist email and the email is received.

Also supply the approved demo-booking URL. GTM is optional for the initial preview; leave its ID blank until the correct container is known. Never add private API tokens to client configuration.

## Step 2 — Prepare the source ZIP when Lovable is ready

On the GitHub repository page, use **Code → Download ZIP**. Keep the source files, `package.json`, dependency lockfile, **`assets/base-d2c-automation-checklist.pdf.br`** and **`scripts/prepare-pdf.mjs`**. The source ZIP stores the PDF as a lossless archive to fit the connector's upload limit; the uncompressed PDF is generated during installation or the build.

Do not include local `.env` files, private credentials, `node_modules/` or `dist/` build output. Preserve the PDF archive, restoration script and their package-script hooks during import so the original PDF is included in the deployed build.

This is a preparatory step. It does not create or publish a website.

## Step 3 — Import in Lovable

When the account can create/import a project:

1. Open the Lovable dashboard.
2. Choose **+ → Import project to Lovable → Upload code**.
3. Select the source ZIP.
4. Start the import and inspect the generated project.

If Lovable still shows a credit requirement, stop at that screen. Continue development in GitHub; importing and publishing remain pending. A zero-credit import is not promised by this guide.

Preserve the existing design and the Be Vietnam Pro / Mulish font pairing. Preserve the assessment data and scoring behaviour. Preserve the PDF archive and preparation script, and ensure the imported build still restores the original PDF into its public assets. Do not let the import replace working integration logic with simulated submissions, a new database or placeholder links.

## Step 4 — Check the imported project before linking or publishing

Verify these routes in the Lovable preview:

| Path | Expected behaviour |
| --- | --- |
| `/` | Original landing-page aesthetics, audit CTA and PDF request form |
| `/assessment` | Questions, progress, saved answers and N/A handling |
| `/results` | Results consistent with the submitted answers |
| `/thank-you` | Matching design; success only after accepted form submission |
| `/thankyoupage2` | Legacy alias without relying on an old visitor's submission GUID |
| `/resources/base-d2c-automation-checklist.pdf` | Original 12-page PDF opens/downloads |

Confirm that direct page loads and refreshes work, not just navigation from the homepage. Confirm the imported production output contains `resources/base-d2c-automation-checklist.pdf` and that the download is the restored 13,528,171-byte original, not the `.br` archive. Keep the thank-you and results pages out of search indexing as configured by the app. Check the actual browser title, fonts, mobile sticky CTA, keyboard controls, loading states and errors.

The original example thank-you link contained a personal `submissionGuid`. Do not hardcode that value, copy it to everyone, or treat a query parameter as proof of a successful submission.

## Step 5 — Establish the future GitHub sync destination

From the imported Lovable project's Git settings, connect the intended GitHub account. Lovable currently creates a new repository for this connection. Capture the **actual repository URL returned by Lovable**; do not invent its name or assume the existing repository is linked.

Before further development, compare the imported files and configuration with this repository, then document the linked repository URL and active branch. Once verified, subsequent code changes should go to the repository and branch Lovable actually syncs. Keep this repository available as the original source and history.

Git sync transfers code. It does not itself prove that the public website has been published or updated. Use Lovable's publishing controls and verify the final public page.

## Step 6 — Publish and replace the temporary URLs

After functional checks pass, publish with Lovable and record the returned public URL. Set `siteConfig.publicSiteUrl` in `src/config.ts` to that verified URL, then apply the configuration update through the linked source and publishing flow.

Internal links such as `/assessment`, `/thank-you` and the PDF path already use the current origin. They do not need a guessed `lovable.app` address. Add or migrate a custom domain only after the actual deployment is verified and the domain change is requested.

Before campaign traffic starts, verify the final form submission in HubSpot, the PDF download, the email workflow if enabled, the demo link and the configured conversion events. Analytics events must not contain names, emails or phone numbers.

## PDF access

The PDF request form is a marketing journey rather than an access-control system. The PDF's lossless source archive is in a public repository, and the restored PDF will be a public static resource. Opening its direct URL must not be described as a protected or authenticated download.

## Official references

- [Lovable GitHub sync, including existing-repository limitations](https://docs.lovable.dev/integrations/github)
- [Import a project from existing source code](https://docs.lovable.dev/features/projects/import-project)

These are the product constraints checked during this implementation. Re-check the relevant screen if Lovable changes its import or Git sync flow before the eventual handoff.
