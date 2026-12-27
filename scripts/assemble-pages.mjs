import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { docsSeo, getPageSeo } from "../src/demo/seo.ts";

const rootDir = path.resolve(import.meta.dirname, "..");
const demoDir = path.join(rootDir, "build-demo");
const storybookDir = path.join(rootDir, "storybook-static");
const pagesDir = path.join(rootDir, "build-pages");
const pagesStorybookDir = path.join(pagesDir, "storybook");

const docSlugs = Object.keys(docsSeo);
const languages = ["en", "ko"];

function escapeHtml(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
}

function localizeHtml(html, lang, seo) {
  return html
    .replace('<html lang="en">', `<html lang="${lang}">`)
    .replace(
      /<title data-page-seo="title">[^<]*<\/title>/,
      () => `<title data-page-seo="title">${escapeHtml(seo.title)}</title>`
    )
    .replace(
      /(data-page-seo="(\w+)"\s+(?:content|href)=")[^"]*"/g,
      (_match, prefix, key) => `${prefix}${escapeHtml(seo[key])}"`
    );
}

await rm(pagesDir, { recursive: true, force: true });
await mkdir(pagesDir, { recursive: true });
await cp(demoDir, pagesDir, { recursive: true });
await cp(storybookDir, pagesStorybookDir, { recursive: true });

const indexHtml = await readFile(path.join(demoDir, "index.html"), "utf8");
await writeFile(path.join(pagesDir, "404.html"), indexHtml, "utf8");

for (const lang of languages) {
  const localeDir = lang === "ko" ? path.join(pagesDir, "ko") : pagesDir;
  for (const slug of [undefined, ...docSlugs]) {
    const dir = slug ? path.join(localeDir, "docs", slug) : localeDir;
    await mkdir(dir, { recursive: true });
    await writeFile(
      path.join(dir, "index.html"),
      localizeHtml(indexHtml, lang, getPageSeo(lang, slug)),
      "utf8"
    );
  }
}

await writeFile(path.join(pagesDir, ".nojekyll"), "", "utf8");

console.log(
  `Assembled GitHub Pages output at ${pagesDir} (${languages.length * (docSlugs.length + 1)} localized routes, 404 fallback, and /storybook/).`
);
