# E-Services Frontend Visual Upgrade

## Included changes
- Home hero now rotates through five photographic slides automatically (about every 5.5 seconds), with manual previous/next controls and slide dots.
- Category tiles now use large photographic backgrounds instead of decorative text symbols.
- Featured and browse-service cards now show category-relevant photos instead of single-letter placeholders.
- Dashboard has an automatically rotating photographic banner, slide indicators, refreshed welcome area, stat cards and booking table styling.
- Existing React routes, API calls, authentication, database schema and backend behavior are preserved.

## Images
The visual images are loaded from Unsplash image URLs, so an internet connection is required for photos to appear. Replace the image URLs in `frontend/src/pages/Home.jsx` and `frontend/src/pages/Dashboard.jsx` with locally hosted images later if desired.

## Run
From `frontend`:

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
```

Note: The build command could not be completed in the packaging environment because npm dependencies could not be installed before the environment timeout. Run `npm install` on the user's machine before starting the project.
