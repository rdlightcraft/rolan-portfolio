# rolan-portfolio

> **Variant A, "Editorial"** (branch `variant/a-editorial`): warm-paper background, Fraunces serif headlines, magazine grid with numbered sections. The hero network canvas is dropped for a quieter page; split-text, scroll-scrubbed workflow, card wipes and the page curtain stay.

Rolan Daniel's portfolio site. Plain HTML, CSS and JavaScript, hosted on Netlify. No framework and no build step.

## Structure

- `index.html` is the home page: hero, Watch one run, Selected builds, Services, Websites, How I work, About, Contact.
- `work/*.html` are the case study pages. They're generated from the list in `tools/cases.py`. Edit a case there, run `python3 tools/cases.py`, and commit the HTML.
- `css/tokens.css` holds the Signal palette (on warm paper in this variant), fonts and type scale. Every colour comes from there.
- `js/` has one small module per effect (the floating hover preview was removed after review), loaded from `js/main.js` (home) and `js/case.js` (case pages):
  - `run.js` scroll-scrubbed invoice workflow (GSAP, desktop only, from `js/vendor/`)
  - `split.js` split-text headings
  - `reveal.js` image wipe on project cards
  - `curtain.js` page-transition curtain for case studies
  - `recompose.js` the self-recomposing website mock
- Every effect has a calm fallback for visitors who turn motion off.
- `assets/img/` has AVIF images with WebP fallbacks. `og.jpg` is the share image.

## Local preview

Run `npx serve .` and open the address it prints.

## Netlify

- Every pull request gets a deploy preview, and merging to `main` publishes the live site.
- Contact form: Netlify Forms. In the Netlify UI, turn on **Forms > Enable form detection**, then add **Form notifications > Email notification** to the address that should receive messages. The address is not stored in this repo.
- When the site name or domain changes, update the canonical, `og:url`, `og:image` and JSON-LD URLs in `index.html`.
