# Portfolio Admin Dashboard

The site's content now lives in **`content/content.json`** instead of being hardcoded in
`index.html`. `assets/js/render.js` reads that file at page load and builds the markup, so
the CSS and the look of the site are unchanged.

You edit that content through a dashboard at **`/admin/`**, powered by
[Sveltia CMS](https://github.com/sveltia/sveltia-cms) — a Decap/Netlify-CMS-compatible editor
that signs in to GitHub through its own hosted auth service, so there is no server to run.

## One-time setup

1. In the repo on GitHub, open **Settings → Pages** and set **Source** to
   **GitHub Actions**. The workflow in `.github/workflows/deploy.yml` then publishes the site
   on every push to `main` (see [How the site is published](#how-the-site-is-published)).
2. Push these files to `main` and wait for the **Deploy site** run under the **Actions** tab
   to finish.
3. Authorize the Sveltia auth app once: visit
   `https://eankriss.github.io/My-Portfolio/admin/`, click **Sign in with GitHub**, and
   approve access to the `My-Portfolio` repository.

That's it. No OAuth app, no backend, no extra hosting.

## Daily use

- Go to `https://eankriss.github.io/My-Portfolio/admin/`.
- Open **Site Content → Portfolio Content** for the page itself, **Blog → Blog Posts**
  for articles, or **Testimonials** for testimonials.
- Edit any section: hero photo and details, social links, projects, skills, work experience,
  certifications, contact info, footer.
- Add a project or certificate with **Add item**, and upload its image right in the form —
  it is committed to `assets/images/uploads/`.
- Click **Save**. Sveltia commits to `main`, the **Deploy site** workflow runs, and the change
  is live in about a minute.

## Writing a blog post

- Go to **Blog → Blog Posts → Posts → Add Post**.
- Fill in the title, a **URL slug** (lowercase with dashes — the post's address becomes
  `/blog/your-slug`, so don't change it after sharing the link; left empty, it's made from
  the title), the date, an optional cover image, a short excerpt for the cards and link
  previews, tags, and the body in markdown.
- Leave **Published** on to put it live; turn it off to park a draft — unpublished posts are
  invisible to the site.
- The home page shows the three newest published posts and a **See more posts** button
  (the button appears once there is a fourth post). With no published posts at all, the whole
  blog section and its nav link are removed from the home page.
- `/blogs` lists every published post; each post has its own page at `/blog/your-slug`.
- Deleting a post, or turning **Published** off, removes its page on the next deploy.

## How the site is published

Pages have clean addresses: `/` for home, `/projects`, `/skills`, `/blogs`, `/contact` and so
on (GitHub Pages serves `projects.html` for `/projects`). Old `.html` links still work.

On each push to `main`, `.github/workflows/deploy.yml` runs `scripts/build-site.mjs`, which
copies the site into `_site/` and writes one page per published post to
`_site/blog/<slug>.html`, made from the `blog/post.html` template with the post's title,
description and cover image filled in (so link previews on Facebook, LinkedIn etc. show the
post). `_site/` is rebuilt from scratch every time and is never committed.

## Adding a testimonial

- Go to **Testimonials → Testimonials → Add Testimonial**.
- Fill in the person's name and their words. Everything else is optional: their role and
  company, a photo (their initials are shown without one), a 1–5 star rating, and a link
  (e.g. their LinkedIn profile or where the review was posted).
- Turn **Published** off to hide one without deleting it.
- The section appears on every page (above the contact form on the home page, above the
  "Get In Touch" banner elsewhere, below the form on the Contact page) once at least one
  testimonial is published. With none published, it isn't added to any page.

Because every save is a git commit, you have full history and can revert anything from GitHub.

## Editing locally

`fetch()` cannot read files over `file://`, so opening `index.html` by double-clicking will
show an empty page. Run a local server from the project folder instead:

```sh
npx serve
# then open http://localhost:3000/
```

`serve` understands the clean addresses (`/projects`), and `serve.json` points
`/blog/your-slug` at the post template, so everything works like the live site. (A plain
server such as `python3 -m http.server` doesn't, so links between pages would 404.)

To check the production build, run `node scripts/build-site.mjs` and then `npx serve _site`.

To run the dashboard against your local files (no commits, edits written straight to disk),
`local_backend: true` is already set in `admin/config.yml` — just open
`http://localhost:3000/admin/` and choose **Work with Local Repository**.

## What is where

| File | Purpose |
| --- | --- |
| `content/content.json` | All editable content |
| `content/blog.json` | Blog posts |
| `assets/js/common.js` | Helpers shared by every page |
| `assets/js/render.js` | Renders the home page from that JSON |
| `assets/js/blog.js` | Renders `blogs.html` and the post pages |
| `blogs.html` | Blog archive (`/blogs`) |
| `blog/post.html` | Single post template (`/blog/your-slug`) |
| `scripts/build-site.mjs` | Builds the published site, one page per post |
| `.github/workflows/deploy.yml` | Runs the build and publishes to GitHub Pages |
| `serve.json` | Clean addresses for `npx serve` when working locally |
| `admin/index.html` | Loads the dashboard |
| `admin/config.yml` | Defines the dashboard's fields |
| `assets/images/uploads/` | Images uploaded through the dashboard |

## Not editable from the dashboard

The nav bar links, the page layout, and the CSS are still in `index.html` /
`assets/css/style.css` — they change rarely and are tied to the design.
