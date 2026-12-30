# Jamie Wilson — Portfolio

[![Quality](https://github.com/dottereldesign/portfolio/actions/workflows/quality.yml/badge.svg)](https://github.com/dottereldesign/portfolio/actions/workflows/quality.yml)

[View the portfolio](https://dottereldesign.github.io/portfolio/)

I’m a Christchurch-based web developer. My portfolio features First Draft, six web projects and an animated SVG workstation built around my initials.

## Where to make changes

| Area | Files |
| --- | --- |
| Homepage content and metadata | [index.html](index.html) |
| Browser behaviour | [src/js/](src/js/) with [main.js](src/js/main.js) as the entry point. The frame and JW animations load separately. |
| Homepage styles | [src/styles/](src/styles/) imported in order by [src/portfolio.css](src/portfolio.css) |
| Illustrations, project images, fonts and CVs | [assets/](assets/) |
| Standalone pages | [action-plan/](action-plan/) and [logo-options/](logo-options/). Each page owns its stylesheet. |
| Local preview, Command Centre and profiling | [\_local/](./_local/) and the [performance guide](./_local/PERFORMANCE.md) |
| Artwork and document generators | [\_local/generators/](./_local/generators/) |
| Quality checks | [tests/](tests/) and the [GitHub Actions workflow](.github/workflows/quality.yml) |

GitHub Pages serves the root of `main` under `/portfolio/`. Keep links relative so the same pages work locally. The page folders, `favicon.ico`, `robots.txt` and `sitemap.xml` stay at the root to preserve their public URLs.

## Development

Use Node.js 22 to match CI. Install dependencies and start the preview server.

```sh
npm ci
npm run preview
```

Open [the preview](http://127.0.0.1:4174/) and use the **Command Centre** link in the footer. Jamie’s desktop shortcut uses [Vite on port 5197](http://127.0.0.1:5197/) with CSS hot reload and local history. Press **Alt + Shift + M** to flag a slowdown. Run `npm run diagnostics` for the latest visit and marker.

After editing the homepage styles, rebuild and commit `assets/portfolio.min.css` alongside the source changes.

```sh
npm run build:css
```

The homepage uses native ES modules and SVG. Run `npm run build:laptop-runtime` only when updating the archived Three.js bundle or its dependencies.

## Testing

Install Chromium once with `npx playwright install chromium`.

```sh
npm run check               # Syntax checks and Node unit tests
npm run profile             # Three repeatable desktop performance samples
npm run test:unit           # Theme, motion, content and architecture tests
npm run test:e2e            # Chromium interaction and route tests
npm run test:accessibility  # Axe WCAG regression checks
npm test                    # Unit, browser and accessibility suite
```

Playwright checks the JW assembly, text, activity loading and caching, theme, responsive layout, navigation and Command Centre. Axe checks the portfolio pages and diagnostics view.

GitHub Actions runs the full quality suite on every push to `main` and on pull requests. It also checks that both committed bundles match their sources.

## Search and sharing

The repository includes canonical URLs, Open Graph and social-card metadata, `ProfilePage` and `Person` structured data, a sitemap, a robots file and a dedicated portfolio preview image.

## Contact

For full-time web development opportunities in Christchurch or remote roles across New Zealand, use the contact links on the [live portfolio](https://dottereldesign.github.io/portfolio/).
