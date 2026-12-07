# Customize BuildUp Dark Cinematic

Open the extracted project folder in VS Code. Start with `src/config/` and `public/assets/`. Rebuild and run `npm run check` after editing configuration.

## Identity and typography

Edit `brand` in `src/config/site.config.js` for the business name, short name, tagline, colours and font names. Use six-digit hex colours. The generator translates palette entries into shared CSS properties. Adjust photographic overlays in `src/styles/home.css` and `src/styles/pages.css` when new images need a different treatment.

Place replacement SVGs in `public/assets/branding/`. Update all keys in `brand.logos`, including horizontal, stacked, monogram, light and dark variants. The horizontal logo is used in navigation and the footer, the stacked logo in the introduction, and the monogram as the favicon. Light is a replaceable alternate for dark backgrounds, with a dark variant for light backgrounds. Use local font files with suitable commercial and redistribution permissions. Update the `@font-face` declarations at the start of `src/styles/base.css` and save the licence alongside each font.

## Photographs and hero media

1. Put new assets under `public/assets/`. Store optimized photographs as WebP or a similarly compact format. For a simple client upload, give the corresponding entry in `media.config.js` a `src` such as `/assets/images/client-session.webp`, plus its actual `width`, `height` and `alt`.
2. For the built-in responsive convention, leave `src` empty and use the media key as the file basename. Supply the full WebP, a fallback JPEG, and the 480px and 960px WebP variants whenever the full width exceeds those widths.
3. In `home.config.js`, set `hero`, `heroMobile`, `heroVideo`, `showreel`, `expansion`, `final` and the introduction frame keys. Put a short compressed hero clip in `public/assets/videos/`. Use a matching image entry with `video` and an optional measured `duration`. The desktop ambient clip starts muted once the hero is visible. Mobile, data-saving and reduced-motion visitors get the poster.
4. Update `ASSET-LICENSES.md` and any on-site media credits when replacing or adding assets. Use creator-approved work and verify any necessary usage permissions for identifiable subjects.

## Collections, films and services

| To change | Edit |
|---|---|
| Add or remove collections | `portfolio.config.js`. Set a unique kebab-case slug, title, category, description, cover and image keys. Set `demonstration` to false for an actual, approved client project. |
| Add individual films | `films.config.js`. Give each film a unique slug, poster and video key. A video key can point to a matching MP4 basename or a `video` path in `media.config.js`. Add WebVTT captions via `captions` for spoken content. |
| Disable films | Set `features.films` to false. The build removes the screening room, film details, hero video, film-only services and film coverage options. Review editorial articles for client-specific references to filmmaking and disable those articles if appropriate. |
| Enable or disable services | Set `enabled` in `services.config.js`. Enabled services appear in the service index, booking and generated pages. Each can define its image, description, approach, inclusions and coverage choices. |
| Display verified package prices | Enable `features.packagePricing` and provide `price` or a service-specific `packages` array with `title` and optional `price`. Keep amounts and units as display strings. |

## Contact, booking and editorial content

Set the email, phone, service areas, map destination and approved social URLs in `site.config.js`. Enable WhatsApp through `features.whatsapp` and enter the full international number. Only configured contact methods appear. Enable a location link with `features.map`, `contact.address` and `contact.mapUrl`.

Edit `booking` in `motion.config.js` for menu choices, chapter names and budget options. Edit the field layout in `src/templates/pages.js` and the field labels, validation and payload in `src/scripts/booking.js` when adding or removing fields. A service page can preselect its service using `/booking/?service=service-slug`.

A configured form endpoint should accept HTTPS JSON POST requests from the deployed domain and return a successful HTTP status only after accepting the inquiry. Configure CORS for this origin, rate limiting, validation and any privacy requirements on the endpoint. Keep secrets on your endpoint. The template's default handoff works without an endpoint.

Add genuine approved testimonials to `home.config.js` and set `features.testimonials` to true. The same file holds studio copy, team information, client stages and FAQs. Enable the team through `features.team`. Edit article titles, previews and sections in `journal.config.js`. Use `enabled: false` to remove an article and its generated page.

## Motion and optional features

Set intro timing, card rotation, mobile and desktop spacing, transition timing, scroll intensity, pointer strength and film-strip speed in `motion.config.js`. Set `features.introduction` to false to disable the intro. Set `features.pointerEffects` and `features.customCursor` to false to disable pointer enhancements. The native pointer remains available.

`features.optionalSound` enables a visitor-controlled Web Audio tone, initially off. Set gain under `motion.sound`. Films with sound interrupt the tone. Artwork and film motion are already complete with sound disabled.

## Prepare a separate client project

Duplicate the extracted folder. Edit branding, business contact details, content, rights-cleared media, and the privacy and terms copy in `src/templates/pages.js`. Update the SEO description and canonical origin in `site.config.js`. Replace demo media and their credits, mark actual collections appropriately and switch off `features.demoMode` only when ready to be indexed.

Run `npm install` and `npm run dev` to inspect the project. Use `npm run build`, `npm run check` and `npm run preview` before uploading it to a new GitHub repository. Import the new repository into Vercel or deploy `dist/` to a compatible static host. The source ZIP omits the owner-only preview identity. Generate a client archive with `npm run archive -- release source`.


## Customize the photo deck, Frame Guide and Events Board

- Edit the frame order and images in `portfolio.config.js`. The front print opens the photo viewer. Selecting a side print brings it forward. Set `motion.galleryIntervalMs` in `motion.config.js` to 3000 or 5000, or turn off automatic playback with `motion.galleryAutoplay`.
- Set the dock name, subtitle, greeting, suggested questions, response delays and typing speed in `studio.config.js`. The Frame Guide answers from studio configuration and known gallery records. It runs in the browser using JavaScript and requires no account or API key. It recognizes photo links and photographs selected from this site’s catalog. Selecting Ask about this photo adds a removable thumbnail to the composer. The visitor can type a question or send the attachment on its own.
- Set the board title, description and save limit in `studio.config.js`. Leave its storage key stable to retain a visitor's saves during upgrades. Set a distinct key for each studio that shares the same origin. Renaming a photo key or collection slug changes its identifier. Existing saves for the renamed record will disappear from that browser's board.
- Edit the package titles, images, inclusions and display prices in `studio.config.js`. Leave price strings empty for custom quotes. Each package names an enabled service slug so the email draft can preselect the right coverage.
- Add approved reviews to `testimonials` in `home.config.js` with `quote`, `name`, optional `event` and optional `image`. The initial reviews section provides an email feedback link. Update the studio address in `site.config.js`. The inquiry page can include one selected photograph or as many recent board links as `eventsBoard.maxEmailReferences` allows. The summary uses the whole board. Copy inspiration includes the summary and all saved links.
- Set the feature flags `studioAssistant`, `eventsBoard`, `studioPricing` or `testimonials` to false to remove those features from the generated site.


## Reorder or switch off sections

- `home.config.js` controls the homepage section switches and copy. Change `home.featuredCollections` and `home.contactSheet` to reorder the photography sections. Portfolio and film record order comes from their own config files.
- `site.config.js` controls cross-site features. `serviceRail: false` restores the standard home service index. `boardOrbit: false` keeps the Events Board in a grid. `glossary: false` hides the glossary and removes glossary links from guide replies.
- `content.config.js` holds the studio promotion and the optional client galleries listing. Change the promotion image, headline, body and button destination, or switch off `home.sections.promotion`. Enable `features.clientGalleries` when you have approved delivery links. Use your gallery provider to manage access.
- On the About page, set `about.biography` to the photographer’s introduction. Add people as `{ name, role, bio, image }` and enable `features.team`. `role` and `image` are optional. The config file includes commented examples of a team member and a testimonial.
- For page wording beyond the configuration, edit the corresponding section in `src/templates/pages.js`, `studio.js` or `editorial.js`. The source rebuilds locally with Vite.

## Tune motion and image framing

- Set `motion.sceneVisibility` to the fraction that should enter the viewport before a scene begins. The default is `0.9`. Scenes taller than the screen use the viewable height. The C-shaped service rail maps the scroll distance into card positions and scales. Adjust `railScrollVh` for travel and `railScrub` for responsiveness.
- Set `motion.galleryIntervalMs` and `motion.boardIntervalMs` to `3000` or `5000` to choose a shuffle or rotation interval. `galleryAutoplay` and `boardAutoplay` control their starting modes. Desktop hover and keyboard focus pause cycling while the visitor is working with a card. Reduced-motion settings leave autoplay off and show a standard service grid.
- Use `home.heroVideo` for the background video and `home.showreel` for the linked film. The provided hero film is a 1600 × 900 silent local MP4. Preserve the original intro using the existing `home.introductionFrames` and introduction settings.
- In `media.config.js`, use `alt` for the photograph’s accessible description, optional `style` for visual notes Frame Guide can quote, and optional `focus: [x, y]` with percentages from 0 to 100 to guide crops. Full-size photo view keeps the original proportions.
- Move replacement photos and videos into `public/assets/` and update the relevant media keys. Keep existing keys and collection slugs stable if you want earlier Events Board saves to keep working.
- `glossary.config.js` has the term, aliases, explanation and an example for each word. Edit an entry or add one through the format in that file. The guide links the first matching occurrence of each term in a reply.
