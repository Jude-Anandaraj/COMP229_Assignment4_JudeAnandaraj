# Part IV – CI/CD demo

Live site: https://jude-portfolio-a4.netlify.app

Netlify is connected to the GitHub repo. Every pull request gets a **Deploy Preview** (a test copy of
the site), and every merge into `main` is built and **published automatically** to the live site.
To show this, I added new content to the Home page on a new branch (`cicd-demo`), merged it into
`main`, and refreshed the live site.

**The update:** a new "Latest update" card on the Home page (`client/src/pages/Home.jsx` and
`client/src/styles.css`), between the welcome section and the Mission card:

> **Deployed with CI/CD** – This portfolio is now live on Netlify. The React site and the Express API
> are deployed together, the data is stored in MongoDB Atlas, and every change merged into the main
> branch on GitHub is deployed automatically. (CI/CD Demo)

## Screenshots

| File | What it shows |
|---|---|
| `01-before-home-desktop.png` | Live Home page **before** the update (desktop). No "Latest update" card. |
| `02-before-home-mobile.png` | Live Home page **before** the update (phone size) |
| `03-after-home-desktop.png` | Live Home page **after** the update (desktop). The new card is under the welcome section. |
| `04-after-home-mobile.png` | Live Home page **after** the update (phone size) |
| `05-github-open-pull-request.png` | Opening a pull request from `cicd-demo` into `main` ("Able to merge") |
| `06-github-pr-netlify-checks-passed.png` | Netlify builds a Deploy Preview for the pull request and all checks pass |
| `07-github-confirm-merge.png` | Merging the pull request into `main` |
| `08-github-pr-merged.png` | Pull request #9 merged into `main` (commit `e6993a8`), Deploy Preview link from Netlify |
| `09-netlify-production-deploy-uploaded.png` | Netlify starts the production deploy of `main@e6993a8` by itself, right after the merge |
| `10-netlify-production-deploy-published.png` | The production deploy of `main@e6993a8` is **Published** ("Auto publishing is on. Deploys from main are published automatically.") |

The before screenshots were taken from the live site on December 7, 2026 at about 9:01 PM (Toronto time),
before the branch was merged, and the after screenshots at about 9:27 PM, after Netlify published the update.
The final update (PR #9) was published by Netlify automatically: merging the pull request was enough.

## Timeline (from the Netlify Deploys page)

1. **PR #8** (`cicd-demo@61cd530`, "Added Latest Update Section to Home Page") – Deploy Preview built at 9:10 PM.
   After the merge, the first production deploy of `main@7bdfac0` was **skipped** by Netlify with the
   message "account credit usage exceeded" (a Netlify account limit, not an error in the code). It was
   deployed again and published at 9:16 PM.
2. **PR #9** (`cicd-demo@b528e8c`, "Updated Home.jsx", added "(CI/CD Demo)" to the paragraph) – Deploy
   Preview built at 9:21 PM, merged as `main@e6993a8`, and published automatically at 9:21 PM.
   This is the version in the after screenshots.
