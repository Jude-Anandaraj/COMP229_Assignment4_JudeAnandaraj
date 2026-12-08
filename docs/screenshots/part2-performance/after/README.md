# Part II – Performance AFTER the improvements

Measured with **Lighthouse 13.7** (Google Chrome) on the live site https://jude-portfolio-a4.netlify.app
on December 8, 2026, after the performance changes were merged (PR #5 and PR #6) and deployed by Netlify.
Same method as the [before](../before/README.md) test: every page was tested **3 times** in mobile and
desktop mode, and the middle (median) run was kept. Pages were tested as a visitor (not signed in).

- `lighthouse-<mobile|desktop>-<page>.png` – the scores and metrics of each report
- `lighthouse-<mobile|desktop>-<page>.html` – the full Lighthouse report (open it in a browser)

## Mobile

| Page | Performance | Accessibility | Best Practices | SEO | First Contentful Paint | Largest Contentful Paint | Total Blocking Time | Cumulative Layout Shift | Speed Index | Page weight |
|---|---|---|---|---|---|---|---|---|---|---|
| Home | 100 | 100 | 100 | 100 | 1.2 s | 1.2 s | 10 ms | 0.003 | 1.7 s | 194 KB |
| About | 95 | 100 | 100 | 100 | 1.4 s | 2.8 s | 0 ms | 0 | 2.4 s | 221 KB |
| Services | 94 | 100 | 100 | 100 | 1.4 s | 3.0 s | 10 ms | 0.003 | 1.9 s | 484 KB |
| Projects | 100 | 100 | 100 | 100 | 1.4 s | 1.4 s | 0 ms | 0.001 | 2.0 s | 194 KB |

## Desktop

| Page | Performance | Accessibility | Best Practices | SEO | First Contentful Paint | Largest Contentful Paint | Total Blocking Time | Cumulative Layout Shift | Speed Index | Page weight |
|---|---|---|---|---|---|---|---|---|---|---|
| Home | 100 | 100 | 100 | 100 | 0.5 s | 0.5 s | 0 ms | 0.001 | 0.7 s | 193 KB |
| About | 98 | 100 | 100 | 100 | 0.6 s | 1.1 s | 0 ms | 0.001 | 0.7 s | 221 KB |
| Services | 96 | 100 | 100 | 100 | 0.8 s | 1.3 s | 0 ms | 0.001 | 1.1 s | 485 KB |
| Projects | 100 | 100 | 100 | 100 | 0.5 s | 0.5 s | 0 ms | 0.002 | 0.7 s | 193 KB |

## Before vs after

| Page | Mobile performance | Desktop performance | Mobile LCP | SEO | Page weight |
|---|---|---|---|---|---|
| Home | 95 → **100** | 97 → **100** | 2.3 s → **1.2 s** | 91 → **100** | 194 KB → 194 KB |
| About | 71 → **95** | 79 → **98** | 16.8 s → **2.8 s** | 92 → **100** | 3,004 KB → **221 KB** |
| Services | 70 → **94** | 78 → **96** | 15.2 s → **3.0 s** | 92 → **100** | 8,045 KB → **484 KB** |
| Projects | 97 → **100** | 97 → **100** | 2.1 s → **1.4 s** | 91 → **100** | 194 KB → 194 KB |

## What I changed

1. **Images** – the About photo and the Services and Projects images were resized (720 px / 1000 px wide)
   and converted from PNG/JPG to **WebP**. For example `jude.png` (2.9 MB) is now `jude.webp` (27 KB).
   The project records in MongoDB were updated to the new `.webp` paths with `npm run seed`.
2. **Image loading** – the main image at the top of About and Services has `fetchPriority="high"`, so the
   browser loads it first. Images lower on the page use `loading="lazy"`, so they load only when the
   user scrolls to them (`About.jsx`, `Services.jsx`, `Projects.jsx`).
3. **Code splitting** – the Sign in, Sign up and Messages pages are loaded with React `lazy` and `Suspense`,
   so visitors who never sign in do not download their code (`App.jsx`, `Layout.jsx`).
4. **Browser caching** – `netlify.toml` now sends `Cache-Control: public, max-age=31536000, immutable` for
   the built JS/CSS in `/assets` (their names change when the code changes) and 30 days for `/images`.
5. **Fonts** – the Google Fonts stylesheet is loaded with `rel="preload"` and switched to a stylesheet when
   it is ready, so it does not block the page (`index.html`).
6. **robots.txt** – added `client/public/robots.txt`, which fixed the SEO error "robots.txt is not valid".

## What I learned from the first test

My first version lazy-loaded **every** page. The first "after" test (PR #5) showed it made some things
worse: the browser had to download a second JavaScript file before it could show the page, and while it
waited the footer was right under the header and then jumped down (layout shift).

| First test (PR #5), mobile | About | Services | Projects |
|---|---|---|---|
| Performance | 93 | 88 | 90 (was 97) |
| Cumulative Layout Shift | 0.074 | 0.137 (0.217 on desktop) | 0.001 |
| Largest Contentful Paint | 2.8 s | 3.0 s | 3.6 s (was 2.1 s) |

So in PR #6 the pages that visitors see went back into the main JavaScript file, only the sign in /
sign up / messages pages stay lazy, and the "Loading page..." message now fills the screen so the footer
cannot jump. After that the layout shift went back to about 0 and Projects went back to 100.

## What Lighthouse still shows (and why I left it)

- **Reduce unused JavaScript (~42 KB)** – this is mostly React and React Router themselves. Every page
  needs them, so they cannot be removed.
- **Use efficient cache lifetimes** – only for a small script that Netlify adds to the site (11 KB,
  cached for 1 minute), and in some runs the Google Fonts file (1 day). I do not control those files.
  My own files are cached for 30 days (images) and 1 year (JS/CSS) now.
- **Improve image delivery** – on a small phone the Services images (1000 px) are still bigger than the
  card. Smaller copies with `srcset` could save about 150 KB more, but the page already scores 94.
- **LCP request discovery** – React builds the page in the browser, so the image is only found after
  the JavaScript runs. This is normal for a React single page app.
