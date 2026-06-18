# Thrive As One

Phone-first game station instructions and camp schedule for the Visayas Youth Ministry Retreat.

## Local development

```bash
npm install
npm run dev
```

Use `npm run build` to create the GitHub Pages output in `dist/`.

## Replacing content

Replace an image at its existing path to update it without changing code:

- Hero: `public/assets/hero/thrive-as-one.jpg`
- Instructions: `public/assets/instructions/{station-id}/page-{number}.png`
- Schedule: `public/assets/schedule/page-{number}.jpg`

Keep replacement images at the dimensions recorded in the catalog. If the dimensions or filename change, update the corresponding entry in:

- `src/content/stations.ts`
- `src/content/schedule.ts`

These catalog files also control titles, ordering, element themes, labels, and multi-page documents. UI components do not need to change when content changes.

## GitHub Pages

The app uses hash routes and the `/amazing-race-tracking-app/` Vite base path. Pushing `main` runs `.github/workflows/deploy.yml`. Enable **GitHub Actions** as the Pages source in the repository settings before the first deployment.
