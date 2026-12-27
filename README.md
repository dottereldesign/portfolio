# Jamie Wilson — Portfolio

[![Quality](https://github.com/dottereldesign/portfolio/actions/workflows/quality.yml/badge.svg)](https://github.com/dottereldesign/portfolio/actions/workflows/quality.yml)

The source for [Jamie Wilson’s portfolio](https://dottereldesign.github.io/portfolio/), a static, responsive website aimed at technology recruiters and employers in Christchurch and remote-first teams across New Zealand.

I’m a Christchurch-based web developer with commercial experience delivering WordPress and CMS websites across New Zealand and Australia. My work spans UI, front-end implementation, integrations, QA and launch support.

## Featured work

The homepage features First Draft, a Windows songwriting and recording app with an Android companion, followed by six web projects.

- Waikato Diocesan School for Girls
- Schooled’s Election Pilot
- Wairarapa Cobham Intermediate
- Darfield High School
- Southern Health School
- Christchurch Girls’ High School — Past, Present, Future

The [BeWriteBack case study](https://dottereldesign.github.io/portfolio/projects/bewriteback/) documents a separate React and TypeScript PWA.

## Architecture

The site is served directly by GitHub Pages without an application build step. The homepage uses native ES modules.

```text
script.js                       Module entry point
src/js/
├── theme.js                    Theme state and persistence
├── navigation.js               Header and quick-link navigation
├── title-motion.js             Hero title animations
├── jw-motion.js                SVG desk assembly
├── section-reveals.js          Section motion, on-demand calendars and project previews
├── github-activity.js          GitHub contributions and cache
├── codex-activity.js           Codex calendar
└── lib/                        Shared helpers and calendar animation

styles/
├── base.css                    Foundations, header and hero
├── sections.css                Activity, work and footer
├── themes.css                  Light-theme overrides
└── responsive.css              Keyframes, breakpoints and reduced motion
```

The hero animates a local SVG and retains the static illustration as a fallback. The homepage loads no Three.js runtime. Font files and their licences live in `assets/fonts/`.

## Development

Install dependencies and run the preview server.

```sh
npm install
npm run preview
```

Open [the preview](http://127.0.0.1:4174/) and use the **Command Centre** link in the footer. The desktop shortcut uses [Vite on port 5197](http://127.0.0.1:5197/) with CSS hot reload and local history. Press **Alt + Shift + M** on the portfolio to flag a slowdown. Run `npm run diagnostics` for the latest visit and marker. See the [performance audit and recording guide](PERFORMANCE.md).

Rebuild the archived Three.js bundle when its version or exports change.

```sh
npm run build:laptop-runtime
```

After editing modular stylesheets, rebuild the committed homepage bundle.

```sh
npm run build:css
```

## Testing

```sh
npm run check               # Syntax checks and Node unit tests
npm run profile             # Three repeatable desktop performance samples
npm run test:unit           # Theme, motion, content and architecture tests
npm run test:e2e            # Chromium interaction and route tests
npm run test:accessibility  # Axe WCAG regression checks
npm test                    # Unit, browser and accessibility suite
```

Playwright checks the JW assembly, text, activity loading and caching, theme, responsive layout, navigation and Command Centre. Axe checks the portfolio pages and diagnostics view.

GitHub Actions runs the full quality suite on every push to `main` and on pull requests. It also rebuilds the shared Three.js runtime and fails if the committed bundle is out of date.

## Search and sharing

The repository includes canonical URLs, Open Graph and social-card metadata, `ProfilePage` and `Person` structured data, a sitemap, a robots file and a dedicated portfolio preview image.

## Contact

For full-time web development opportunities in Christchurch or remote roles across New Zealand, use the contact links on the [live portfolio](https://dottereldesign.github.io/portfolio/).
