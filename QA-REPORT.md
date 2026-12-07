# BuildUp Photography — Dark Cinematic QA

Version 1.2.1 · 7 December 2026


## Technical repair

- Removing `src/templates/editorial.js` from a scratch copy reproduced `ERR_MODULE_NOT_FOUND` in `npm run dev`. The available v1.2 master and archived source both contain the full module. The affected local folders were unavailable for checking how the file was lost.
- The source packager verifies required files inside the ZIP before writing it. A test copy with `editorial.js` removed was rejected. The versioned extraction folder keeps releases separate.
- A real Vite development server originally returned HTTP 200 with the custom error page for a missing route. Development and preview now serve the existing page with HTTP 404 and support HEAD requests.
- The existing editorial module exports both requested page renderers along with the service rail and promotion. The default build serves the Photography Glossary and leaves Client Galleries disabled. A separate test build disabled the glossary and enabled Client Galleries. It rendered the empty state and an approved-format external provider link. Access control belongs to the gallery provider.
- The source audit checked 34 JavaScript modules and 65 relative imports. It also verified all 76 media records. A byte comparison with the v1.2 production ZIP matched all 326 compiled files.
- No application source, styling, configuration data, assets, or Vercel configuration files were changed. The repair modified `vite.config.js`, `scripts/create-zip.mjs`, release metadata and documentation. The delivery message records the tests on the newly extracted ZIP.
- Verification ran on Linux with Node.js and Chromium. Native Windows/PowerShell and a Vercel account were unavailable for end-to-end tests.

## Original v1.2 verification

## Build and compatibility

- Vite produces 45 standalone HTML pages. The production audit checked generated page structure, metadata, internal routes and 270 local asset URLs.
- The homepage intro markup matched the v1.1 production archive exactly. The intro and Film Deck animation modules are unmodified. The v1.2 catalog retains all v1.1 collection and photo identifiers, including previously featured covers.
- The customization test built 36 pages with films, the assistant and glossary disabled. It also tested the standard service index, grid-mode Events Board, hidden homepage promotion and reviews, and sample biography, team and client gallery entries in a separate checkout.

## Browser checks

Chromium rendered built files through a local request fixture. Desktop and phone screenshots were inspected. The default build was opened across 45 direct routes, and the missing-route fixture returned HTTP 404. The run observed no uncaught browser exceptions or missing local resources.

- Tested widths of 320, 360, 390, 430, 768, 1024, 1280, 1440 and 1920 CSS pixels. Home, portfolio, Events Board, pricing, inquiry and glossary fit the viewport. A phone-sized board was also resized to landscape.
- Tested intro playback and Skip intro, the existing Film Deck transition, the locally bundled 1600 × 900 muted video, play and pause, and pause when the video leaves view.
- Scrolled the C-shaped service rail in both directions, verified positions changed over small scroll increments, and used its next control and service link. Reduced-motion builds used the standard service grid.
- Checked five-second portfolio shuffle, manual selection, deep links and the full-size viewer. With seven saved photographs, verified ring rotation, manual centering, full-size preview, naming, notes, removal and reload persistence. The phone tests checked the reduced-motion ring and attached-photo composer.
- Opened an attached photograph in Frame Guide, removed and reattached it, sent a question, observed Thinking and Typing, and checked that the visible answer grew over time. Its photo link, source credit and glossary link worked.
- Verified Copy inspiration, the editable inquiry summary, photo links in the prepared email, the consultation route and email handoff. No message was sent.

## Media and packaging

The release includes 69 camera-captured photographs and seven film excerpts, all bundled under `public/assets/`. The source directly links image and film credits. The homepage background clip is a silent 1600 × 900 adaptation of Journey Studio’s licensed pre-wedding film. Existing lower-resolution documentary excerpts remain individually accessible in the film portfolio. The desktop fixture loaded about 753 KiB of initial uncompressed resource payload before the deferred video.

The source ZIP contains editable configuration, media, animation and script modules, build tooling, the package lock and the customization guide. The compiled ZIP contains the deployable static layout. The release message records the independent extraction test and hosting status. Frame Guide uses catalog metadata and runs in the browser. The Events Board is stored in the visitor’s browser.
