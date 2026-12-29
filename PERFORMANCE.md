# Portfolio performance audit

The main startup costs were six offscreen project images, work to build the contribution grids, and repeated text measurement and SVG updates. The biggest delays while scrolling and switching themes came from hundreds of simultaneous calendar animations and an inherited colour transition running underneath the full-page fade.

## What changed

- **Calendars** wait for scrolling and for each grid to reach the viewport. Even the activity JavaScript, month labels, cached data and GitHub request wait. On a phone, GitHub can run while Codex is still unloaded. A restored scroll position or a page short enough to fit without scrolling also works. The empty grid reserves its size. If GitHub is slow, the first visit can show a loading grid. A saved calendar can be reused on later visits.
- **Activity motion** starts the original stagger in small batches, newest day first. A same-day refresh patches changed cells. A date rollover cannot trigger a second entrance. Reduced motion bypasses the scatter.
- **Hero** shows the heading, introduction and flat JW in the initial HTML. During the 3.2 second Cascade assembly the browser interpolates the letter transforms and slides each side behind a fixed SVG cutout. This saves rebuilding six paths every frame. The Command Centre records the JW turn separately within the assembly. The monitor wallpaper loads on tower hover, focus or power-on. A static desk is available if scripting or the interactive artwork fails.
- **Contact links** sit above education. Thread starts drawing 60% through the JW assembly, about a second before the chair settles, even below the fold. Direct section links and keyboard focus bypass the wait. Education still loads its animation on scroll, with a line between the first and last pins. Reduced motion shows both rows without downloading animation modules.
- **Header and navigation** use transforms for availability text, the docking rail and moving clouds. The rail tracks the header without moving its bottom edge. The theme switch uses a single full-page crossfade in browsers with view transitions. The section fades remain as a fallback. The desktop and mobile toggle positions were compared in both directions.
- **Work and activity** follow the contact and study rows. The work divider, heading and projects appear together without animation after scrolling 40% of the viewport height, capped at 400 px. Direct links and keyboard focus reveal the section immediately. Project previews then load within 120 px below or 450 px above the viewport, with a no-script fallback. GitHub and Codex sit just above the footer.
- **Fonts** are served locally with per-page preloads, including support for Māori macrons. The homepage requests the hero modules early. The other portfolio pages were checked for responsive layout, motion and resource loading. The logo studies still contain about 3 MB of PNGs, with the lower two lazy-loaded. Those files belong to the separate logo page.

## Theme switch follow-up

The desktop transition fades the previous snapshot over the opaque new page. It keeps the original 560 ms easing and leaves the sun, moon, clouds and lamp alone. This removes the two full-screen translucent layers and their additive blend. Mobile and reduced-motion behaviour are unchanged.

In a local Chromium comparison with the same page layout, each version switched three times in each direction. These are total frame intervals of 34 ms or longer across the six switches, sampled for about one second per switch.

| View | Original crossfade | Single fade |
| --- | ---: | ---: |
| Hero at 1716 × 1270 | 58 | 12 |
| Activity at 1366 × 768 | 6 | 3 |

The remaining gaps on the activity view were at the start of the switch. Timing varies with system load. Screenshots sampled at 0, 80, 170, 280 and 500 ms in both directions differed by at most two levels per 8-bit colour channel with the pulse synchronised.

## Original startup audit at `e0515a4`

Three fresh Chromium 151 contexts per version at 1366 × 768. These are the medians from consecutive runs of commit `4a9aaab` and the updated static site with the same seeded animation and GitHub fixture. The benchmark serves local files from disk, blocks external requests, and excludes Vite and the Command Centre. It counts uncompressed local resource bodies. The old remote font request was blocked, so the original uses fallback fonts in this test. These are lab comparisons, not visitor analytics.

| Measurement | Original | Updated |
| --- | ---: | ---: |
| Startup resource bytes | 702,973 | 265,523 |
| Startup requests | 20 | 18 |
| Load event | 277 ms | 177 ms |
| First contentful paint | 180 ms | 204 ms |
| Latest large paint during the intro | 2,500 ms | 2,352 ms |
| Initial layout shift sum | 0.00094 | 0.00107 |
| Hero layout passes | 196 | 130 |
| Hero script time | 64 ms | 18 ms |
| Hero worst frame interval | 133 ms | 50 ms |
| Activity peak animations, including pending | 466 | 111 |
| Activity worst frame interval | 100 ms | 33 ms |
| Activity long tasks | 2 | 0 |
| Work and project hover frame gaps ≥ 34 ms | 0 | 0 |
| Theme style recalculation | 708 ms | 42 ms |
| Theme frame gaps ≥ 34 ms | 10 | 4 |
| Local bytes after all sections | 702,973 | 797,272 |

**Tradeoffs.** Deferral moved some work to first scroll. Activity script time rose from 39 to 49 ms and layout time from 198 to 204 ms. The largest bursts fell. First paint varied across runs and was 24 ms later in this comparison. Complete local bytes increased because the new measurement includes the self-hosted fonts. The largest paint often records the final hero image when the assembly finishes. The theme transition still had occasional long frames. If a pause remains, mark it and check the actual device recording first.

**Profile the current site** with `npm run build:css` followed by `npm run profile`. For the opening sequence and first scroll, use `npm run profile -- . 3 --mobile-hero`. This runs three Chromium samples at 390 × 844 with 4× CPU throttling. Check `load.deskRequests` for a single SVG request and `load.revealModules` for just the contact animation. Expect `load.chairToContactsMs` near −1,000 ms because Thread starts before the chair settles. The desktop profile also visits work and activity and tests both directions of the theme switch. To compare another checkout, run `node scripts/profile.mjs <checkout-path> 3`. Peak animation counts sample the browser’s animation list at 150 ms intervals. Hardware and background load affect the timing results.

## Finding a slowdown locally

1. Open **Portfolio - Local** and reproduce the slowdown. With the portfolio focused, press **Alt + Shift + M**. The confirmation means the local server received the marker.
2. Click **Command Centre** in the footer. The link opens the recording for that tab. Choose **Most recent** to follow new reloads instead. The dashboard refreshes every 2.5 seconds while visible.
3. Set **Event log** to **Near my markers**. Check the two seconds either side, the overlapping motion intervals, the resource list and any reported script name or forced layout time. One pause might show up as a task, a long animation frame and a frame gap. Count it once.
4. For help in this workspace, mention the marker and what felt slow. `npm run diagnostics` prints the latest session and latest marker with nearby events, including after the browser closes on this PC. For older reports use **Copy report** or **Download JSON**. Review logs before sharing.

The desktop preview keeps up to 12 page loads in `%LOCALAPPDATA%\JamiePortfolioPreview\performance.json`. **Clear history** removes them and blocks older tabs from writing them back. Reload the portfolio to start recording again. The separate `npm run preview` server on port 4174 keeps history in memory. The desktop shortcut loads `previewPlugin(file)` from `_local/server.mjs` alongside Vite’s source CSS plugin. That plugin injects the link and recorder at runtime. Static HTML on GitHub Pages has neither.

The recorder collects paint and navigation timings, layout shifts, the slowest observed interactions of 40 ms or longer, long tasks, resource timings, errors, console warnings, section changes and motion intervals. It samples frame spacing on load and during motion or scrolling, pausing in hidden tabs. It stores up to 32 motion intervals, 62 log entries and 55 resource rows per visit. Request names omit query strings. Console messages are shortened and filtered, so avoid logging secrets. Nothing is sent to a reporting service.

Measurements include local development overhead. A gap reflects time between animation callbacks, which can also reflect scheduling or other apps. [Long animation frames](https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/Long_animation_frame_timing) can provide script attribution, including [time spent forcing layout](https://developer.mozilla.org/en-US/docs/Web/API/PerformanceScriptTiming/forcedStyleAndLayoutDuration), where available. Some browsers or cross-origin resources withhold detail. A marker identifies when to look and can't prove a particular animation caused a stall.
