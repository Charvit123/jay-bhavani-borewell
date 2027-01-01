# Jay Bhavani Borewell

React 19, TypeScript, Vite and React Router. No backend.

## Run it

Needs Node 22.12 or newer. The quick way is `bash start.sh`, which installs packages when needed and opens the site.

Or by hand:

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production files in dist/
npm run preview  # serve the production build
npm run lint
npm test
```

## What to fill in

| File | What is there |
| --- | --- |
| `src/config/site.ts` | Company name, phones, WhatsApp number, email, address, GSTIN, review mode. Also `record` (years, crew, rigs, projects) and `photos` for the About us page. Empty ones are hidden when review mode is off |
| `src/data/machines.ts` | Sample rental machines. Replace, then set `machineListConfirmed` to `true` |
| `src/data/company.ts` | Vendor papers, projects, industries, process, questions |
| `src/data/services.ts` | Services. Check the scope and typical depths |
| `src/data/additional.ts` | The smaller additional services. Background is in `docs/additional-services.md` |
| `src/data/places.ts` | Dots on the Projects map. Put place names in `workedIn` |
| `src/data/enquiryOptions.ts` | Dropdown choices in the enquiry form |
| `public/photos/` | Your real photos. List them in `photos` in `site.ts` |
| `public/video/` | The 3D scenes (`.mp4`) and their still images (`.jpg`). `hero-tall` is the phone version of `hero`. Real site footage with the same file names also works. If you replace them all, remove the 3D note in `Layout.tsx` |
| `public/images/` | The cut through the ground on the home page, for wide screens and phones |

To change the name, edit `companyName` in `site.ts` and the titles in `index.html`. The logo files are `logo.svg` (top bar), `logo-full.svg` (white backgrounds), `logo-full-light.svg` (footer) and `favicon.svg`, all in `public/`.

## Still to do

1. Put the real places in `workedIn`.
2. Replace the sample machines. Fill in `record` and `photos` with real numbers and photos only.

Yellow marks, sample dots and sample machine figures show only on your computer. The published site hides them.

## Publish

The live site is https://charvit123.github.io/jay-bhavani-borewell/. Commit and push your change to `main`, then run:

```bash
bash deploy.sh
```

It builds the site and pushes it to the `gh-pages` branch, which GitHub Pages serves. For your own domain, set `BASE_PATH=/` and change the image address in `index.html`.
