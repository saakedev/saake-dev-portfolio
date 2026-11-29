# saake.dev

This is the August 2026 version of saake.dev. The live site has since been rebuilt and is not in this repo.

The current site uses zero-dependency static HTML and Node.js. This repository
contains the earlier Next.js portfolio.

## What it does

- Serves a home page, an about page, a work index, and individual case studies
  at `/work/[slug]`. The case-study routes are generated from `content/index.ts`.
- Loads a Three.js scene on the home page and includes interactive demos on
  individual project pages.
- Offers an email link and a copy-address button on the contact page.
- Redirects the old `/projects` URLs to `/work` and generates a sitemap and
  Open Graph images for sharing.

## Why it was rebuilt

The August rewrite removed invented statistics and placeholder contact details
from the preceding portfolio. The build verifier checks the generated HTML for
specific claims that appeared in that version, including a fake phone number
and invented activity counts.

## Stack

Next.js 16 App Router, React 19, TypeScript, and Tailwind CSS. The home-page
scene uses Three.js through React Three Fiber. Fonts are served locally.

## Run it locally

Use Node.js 20.9 or later and npm. The portfolio needs no environment variables.

```sh
npm install
npm run dev
```

Open `http://localhost:3000`. Use `npm install` because the committed lockfile
is missing Three.js and React Three Fiber, both required by the home page.

Run `npm run contrast` to check colors in both themes. Run `npm run check` to
build the site and inspect the generated pages for canonical URLs, headings,
accessibility markup, and first-load JavaScript size.

## Status

Last worked on in August 2026. The routes, demos, and verification scripts
describe that snapshot. A fresh install and production
build have not been verified. [Current site](https://saake.dev).

The original license notice designates the code as MIT and excludes the
written content and case studies.
