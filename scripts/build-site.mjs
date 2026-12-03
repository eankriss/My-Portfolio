/**
 * Builds the site into _site/ for GitHub Pages (run by .github/workflows/deploy.yml).
 *
 * Copies the site as-is, then gives every published post in content/blog.json
 * its own page at blog/<slug>.html (served as /blog/<slug>), made from the
 * blog/post.html template with that post's title, description and share
 * image filled in. _site/ is rebuilt from scratch each time, so a post that is
 * deleted or unpublished in the admin loses its page on the next deploy.
 *
 *   node scripts/build-site.mjs                       # local check
 *   SITE_URL=https://example.com/My-Portfolio node scripts/build-site.mjs
 *
 * Uses Node's standard library only, so there is nothing to install.
 */

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "_site");
const siteUrl = (process.env.SITE_URL || "").replace(/\/+$/, "");

// never published: tooling, docs and local-only config
const skip = new Set([".git", ".github", ".gitignore", ".DS_Store", "_site", "node_modules", "scripts", "serve.json", "README-ADMIN.md"]);

rmSync(out, { recursive: true, force: true });
mkdirSync(out);
// entry by entry: _site/ sits inside the folder being copied
for (const entry of readdirSync(root)) {
  if (skip.has(entry)) continue;
  cpSync(join(root, entry), join(out, entry), { recursive: true, filter: source => !skip.has(basename(source)) });
}
// GitHub Pages would otherwise run the files through Jekyll
writeFileSync(join(out, ".nojekyll"), "");

/* the same rules as publishedPosts() / postSlug() in assets/js/common.js */
const postSlug = post => String(post.slug || post.title || "")
  .trim()
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "");

const escapeHTML = value => String(value ?? "")
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;");

/** a plain-text summary for search results and link previews */
const describe = post => {
  const text = String(post.excerpt || post.body || "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~|-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > 160 ? `${text.slice(0, 157).replace(/\s+\S*$/, "")}…` : text;
};

const absolute = path => {
  if (!path) return "";
  if (/^https?:\/\//.test(path)) return path;
  return siteUrl ? `${siteUrl}/${String(path).replace(/^\.?\/+/, "")}` : "";
};

const blogFile = join(root, "content/blog.json");
const blog = existsSync(blogFile) ? JSON.parse(readFileSync(blogFile, "utf8")) : {};
const posts = (blog.posts || []).filter(post => post.published !== false && post.title);
const template = readFileSync(join(root, "blog/post.html"), "utf8");

mkdirSync(join(out, "blog"), { recursive: true });
const written = new Set();

for (const post of posts) {
  const slug = postSlug(post);
  if (!slug || written.has(slug)) {
    console.warn(`skipped "${post.title}": ${slug ? `the slug "${slug}" is already used` : "no usable slug"}`);
    continue;
  }
  written.add(slug);

  const title = `${post.title} — Kryz-Ian`;
  const description = describe(post);
  const url = absolute(`blog/${slug}`);
  const image = absolute(post.cover);

  const meta = [
    `<meta name="description" content="${escapeHTML(description)}">`,
    `<meta property="og:type" content="article">`,
    `<meta property="og:title" content="${escapeHTML(post.title)}">`,
    `<meta property="og:description" content="${escapeHTML(description)}">`,
    url && `<meta property="og:url" content="${escapeHTML(url)}">`,
    url && `<link rel="canonical" href="${escapeHTML(url)}">`,
    image && `<meta property="og:image" content="${escapeHTML(image)}">`,
    `<meta name="twitter:card" content="${image ? "summary_large_image" : "summary"}">`,
  ].filter(Boolean).map(tag => `  ${tag}`).join("\n");

  const page = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHTML(title)}</title>`)
    .replace("</head>", `${meta}\n</head>`);

  writeFileSync(join(out, "blog", `${slug}.html`), page);
}

console.log(`built _site/ with ${written.size} post page${written.size === 1 ? "" : "s"}${siteUrl ? ` for ${siteUrl}` : ""}`);
