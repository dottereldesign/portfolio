# Portfolio performance

## Investigate a slowdown

1. Open **Portfolio - Local** and reproduce the issue. Press **Alt + Shift + M** in the portfolio when you notice a delay.
2. Open **Command Centre** in the footer. Select **Near my markers** in the event log.
3. Compare the surrounding two seconds with the animation timings, network requests and long tasks. A frame gap and a long task can describe the same pause.
4. Run `npm run diagnostics` for the latest session and marker. For an older visit, open the recording and choose **Download JSON**.

The desktop preview stores up to 12 visits in `%LOCALAPPDATA%\JamiePortfolioPreview\performance.json`. The separate `npm run preview` server stores visits in memory until it stops. The public site includes neither recorder nor dashboard. Review console messages before sharing a report.

## Compare builds

Install Chromium once with `npx playwright install chromium`. Rebuild the CSS before profiling so the test uses the same bundle as GitHub Pages.

```sh
npm run build:css
npm run profile
npm run profile -- . 3 --mobile-hero
```

The desktop run measures the JW assembly, scrolling, project images, activity calendars and theme changes. The mobile run uses a 390 × 844 viewport and 4× CPU throttling for the opening animation and first scroll. Both use local files and report the median of three samples.

To compare a different checkout, replace `.` with its path. Keep the browser version and machine load consistent. The profiler excludes the development server and Command Centre, so its numbers can differ from a local recording.
