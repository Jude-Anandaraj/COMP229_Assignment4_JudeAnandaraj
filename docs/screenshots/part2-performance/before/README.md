# Part II – Performance BEFORE the improvements

Measured with **Lighthouse 13.7** (Google Chrome) on the live site https://jude-portfolio-a4.netlify.app
on December 8, 2026, before any performance changes. Every page was tested **3 times** in mobile and
desktop mode, and the middle (median) run was kept. Pages were tested as a visitor (not signed in).

- `lighthouse-<mobile|desktop>-<page>.png` – the scores and metrics of each report
- `lighthouse-<mobile|desktop>-<page>.html` – the full Lighthouse report (open it in a browser)

## Mobile

| Page | Performance | Accessibility | Best Practices | SEO | First Contentful Paint | Largest Contentful Paint | Total Blocking Time | Speed Index | Page weight |
|---|---|---|---|---|---|---|---|---|---|
| Home | 95 | 100 | 100 | 91 | 2.3 s | 2.3 s | 0 ms | 2.7 s | 194 KB |
| About | **71** | 100 | 100 | 92 | 2.2 s | **16.8 s** | 0 ms | 4.1 s | **3,004 KB** |
| Services | **70** | 100 | 100 | 92 | 2.4 s | **15.2 s** | 10 ms | 3.9 s | **8,045 KB** |
| Projects | 97 | 100 | 100 | 91 | 2.1 s | 2.1 s | 0 ms | 2.1 s | 194 KB |

## Desktop

| Page | Performance | Accessibility | Best Practices | SEO | First Contentful Paint | Largest Contentful Paint | Total Blocking Time | Speed Index | Page weight |
|---|---|---|---|---|---|---|---|---|---|
| Home | 97 | 100 | 100 | 91 | 1.0 s | 1.0 s | 0 ms | 1.0 s | 194 KB |
| About | **79** | 100 | 100 | 92 | 1.0 s | 3.3 s | 0 ms | 1.4 s | **3,004 KB** |
| Services | **78** | 100 | 100 | 92 | 1.2 s | 2.6 s | 0 ms | 2.4 s | **8,045 KB** |
| Projects | 97 | 100 | 100 | 91 | 1.0 s | 1.0 s | 0 ms | 1.0 s | 194 KB |

## Problems found

1. **Very large images** ("Improve image delivery"). The About photo (`jude.png`) is 2.9 MB and the four
   Services images are 1.6–2.4 MB each. They are PNG files of about 1500 px, shown much smaller.
   This is why About and Services take 15–17 seconds for the largest image on mobile.
2. **Unused JavaScript** (~45 KB). All pages are in one JavaScript file, so every page downloads
   the code of every other page.
3. **Short cache lifetimes**. Netlify serves the JavaScript and CSS files with `max-age=0`, so the
   browser checks them again on every visit, even though their file names change when they change.
4. **Render-blocking request**. The Google Fonts stylesheet has to load before the page is shown.
5. **SEO: "robots.txt is not valid"**. The site has no `robots.txt`, so Netlify returns the React
   page (HTML) for `/robots.txt`.

## Planned improvements

- Resize the images and convert them to WebP, and lazy-load images that are below the fold.
- Split the JavaScript by page (React `lazy` + `Suspense`), so each page loads only its own code.
- Cache the built files for a year in `netlify.toml` (`/assets/*` with `immutable`).
- Load the fonts without blocking the page.
- Add a `robots.txt`.
