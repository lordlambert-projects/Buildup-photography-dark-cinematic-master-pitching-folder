# BuildUp Photography — Dark Cinematic

Version 1.2.1 · Beyond the Frame

BuildUp Dark Cinematic is a reusable static photography and cinematography website. It includes a portfolio, screening room, service index, journal, saved-photo Events Board and email inquiry builder. Each page renders as HTML. Vanilla JavaScript and GSAP enhance navigation, gallery interactions and scroll sequences. The Events Board arranges saved photos around a rotating preview and can use them to prepare an inquiry. Frame Guide can attach a saved or viewed photograph, explain its catalog details and link photography terms to the local glossary.

## Run in VS Code

Install Node.js 22.12 or newer. Extract the Source ZIP into a fresh directory. Open the extracted `buildup-photography-dark-cinematic-v1.2.1` folder in VS Code and run these commands in the terminal. The folder can be renamed for a client project.

```powershell
npm install
npm run dev
```

The extracted folder includes `src/templates/editorial.js` and both editorial configuration files. If a project has existing client edits, keep it as a reference and transfer the changed files deliberately.

Open the URL Vite prints. Stop the server with Ctrl+C. Restart it after changes to configuration or HTML templates so Vite can regenerate the routes.

```powershell
npm run build
npm run check
npm run preview
```

The production output is in `dist/`. The preview command serves this output. The custom 404 appears when a supported static host serves `404.html` for missing pages. Preserve generated directory indexes and use the root of a domain for deployment.

## Project layout

| Location | Contents |
|---|---|
| `src/config/` | Brand, content, media, contact, features, inquiry and motion settings |
| `src/templates/` | Editable HTML shell, semantic page templates and shared components |
| `src/styles/` | Typography, layout, pages, animation states and breakpoints |
| `src/animations/` | Intro, Film Deck, title and scroll sequences |
| `src/scripts/` | Routing, dialogs, media controls, services, filters and inquiry builder |
| `public/assets/` | Local images, films, logos and fonts |
| `scripts/` | Static page generation, production checks and ZIP packaging |

The included [customization guide](CUSTOMIZATION.md) describes client setup. Start with `src/config/site.config.js` for feature switches, `home.config.js` for homepage sections, and `motion.config.js` for timing. [Media licences](ASSET-LICENSES.md) name the photographers and filmmakers. [QA report](QA-REPORT.md) records verification.

## Deploy from GitHub

Create a new repository for each client and commit the extracted project files. Import that repository into the target Vercel account. The included configuration runs `npm run build` and publishes `dist/`. Select a hosting plan appropriate for the client's use. Alternatively, upload the contents of `dist/` to a static host that serves directory indexes and `404.html`.

The demonstration defaults to noindex. Set `seo.canonicalOrigin` to the deployment origin, update the business information, permissioned media and policies, then turn off `demoMode` in `src/config/site.config.js`. Generate a fresh build. `BUILDUP_CANONICAL_ORIGIN` can set a deployment-specific origin during a build.

## Inquiry handoff

Email and optional WhatsApp handoff assemble a message for the visitor to review and send. The default address belongs to BuildUp. Private inquiry fields stay in the current page until the visitor chooses a handoff. An optional HTTPS endpoint can receive the review fields as JSON after the visitor explicitly selects Submit inquiry.

## Package a release

```powershell
npm run build
npm run check
npm run archive -- release
```

The Source ZIP contains editable files and licensed demo assets. The Production ZIP contains the contents of `dist/`. Run `npm run archive -- release source` to create just the Source ZIP.
