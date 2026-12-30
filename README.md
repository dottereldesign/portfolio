# Jamie Wilson

I’m a designer and developer based in Christchurch, New Zealand. I design the pages visitors see and build the templates clients use to keep them up to date.

**[View my portfolio](https://dottereldesign.github.io/portfolio/)** · [Selected work](https://dottereldesign.github.io/portfolio/#work) · [CV (PDF)](https://dottereldesign.github.io/portfolio/assets/Jamie-Wilson-CV.pdf) · [LinkedIn](https://www.linkedin.com/in/jamie-wilson-b1b8351b0) · [Email me](mailto:howemanning@gmail.com)

[![Jamie Wilson’s portfolio. The letters JW form a desk with a curved monitor, a chair and a tiny crocheted toy.](assets/og/jamie-wilson-portfolio.jpg)](https://dottereldesign.github.io/portfolio/)

## Behind the illustrations

I turned my initials into a desk based on my own setup, right down to the little crocheted Moogle on the left. On the [live site](https://dottereldesign.github.io/portfolio/), click the tower to boot up the PC or tap the Moogle to switch between light and dark mode.

The [road roller](https://dottereldesign.github.io/portfolio/#about-flashcards) is a nod to my first career. I was building roads on Lewis Pass when I started studying IT. I’d make flashcards at the motel each night and quiz myself on site the next day.

## Selected work

- **[First Draft](https://github.com/dottereldesign/first-draft)** is a recording app I built for musicians, poets and spoken word artists. Record a verse offline on Android. When you reconnect to your Windows PC, the take lands in time with the beat.
- **[Schooled’s Election Pilot](https://www.electionpilot.nz/)** helps families find their school board election and compare candidates.
- **[Waikato Diocesan School for Girls](https://www.waikatodiocesan.school.nz/)** puts enrolment, the school calendar and the parent portal one click from the homepage.

<details>
<summary><strong>How I built the portfolio</strong></summary>

The site uses HTML, CSS and JavaScript modules. The [JW animation](src/js/jw-motion.js) starts with the flat logo and assembles the desk from SVG parts. Visitors who prefer reduced motion see the finished scene straight away.

With Node.js 22 installed, run these commands from the repository root.

```sh
npm ci
npm run preview
```

Open the [local preview](http://127.0.0.1:4174/). Its footer links to the [Command Centre](_local/PERFORMANCE.md), where you can inspect page loads and animation timings.

After editing [the styles](src/styles/), run `npm run build:css` to update the stylesheet served by GitHub Pages.

Stop the preview with `Ctrl+C` before running the tests. Playwright starts its own server on the same port.

```sh
npm run check
npx playwright install chromium
npm run test:e2e
```

</details>
