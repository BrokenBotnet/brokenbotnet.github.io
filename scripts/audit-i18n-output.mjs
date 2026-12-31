
import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { attributeValue, tokenizeHtml } from "./html-tokenizer.mjs";

const root = path.resolve(process.argv.slice(2).find(arg => !arg.startsWith("--")) || "public");
const languages = new Map([
  ["", "en-GB"], ["ja", "ja-JP"], ["zh-hans", "zh-Hans-CN"], ["nl", "nl-NL"], ["ar", "ar-PS"], ["de", "de-DE"], ["uk", "uk-UA"], ["ru", "ru-RU"], ["tr", "tr-TR"],
]);
const coreRoutes = ["", "whoami/", "donate/", "posts/"];
const redirectMap = JSON.parse(await readFile(path.join(root, "redir.json"), "utf8"));
const articleRoutes = [...new Set(Object.values(redirectMap).map(url => new URL(url).pathname.slice(1)).filter(route => /^\d{4}\/\d{2}\/\d{2}\//.test(route)))].sort();
const routes = [...coreRoutes, "tags/", ...articleRoutes];
assert(articleRoutes.length > 0, "No published articles discovered");
const requireComplete = process.argv.includes("--require-complete");
const missing = new Map([...languages.keys()].map(lang => [lang, []]));
const prefix = (lang, nojs = false) => "/" + (lang ? lang + "/" : "") + (nojs ? "nojs/" : "");
const available = async (lang, route) => (await stat(path.join(root, prefix(lang).slice(1), route, "index.html")).catch(() => null))?.isFile() === true;
const hasClass = (tag, name) => (attributeValue(tag, "class") || "").split(/\s+/).includes(name);
let pages = 0;
const idCache = new Map();
const pageIds = async file => {
  if (!idCache.has(file)) {
    const parsed = tokenizeHtml(await readFile(file, "utf8"));
    idCache.set(file, new Set(parsed.tags.map(t => attributeValue(t, "id")).filter(Boolean)));
  }
  return idCache.get(file);
};

for (const [language, locale] of languages) {
  for (const nojs of [false, true]) {
    for (const route of routes) {
      if (!(await available(language, route))) {
        assert(language && articleRoutes.includes(route), "Missing required page: " + language + route);
        if (!nojs) missing.get(language).push(route);
        continue;
      }
      const url = prefix(language, nojs) + route;
      const file = path.join(root, url.slice(1), "index.html");
      const html = await readFile(file, "utf8");
      const { tags, scripts, errors } = tokenizeHtml(html);
      assert.deepEqual(errors, [], url);
      assert.equal(attributeValue(tags.find(t => t.name === "html" && !t.closing), "lang"), locale, url);
      assert.equal(attributeValue(tags.find(t => t.name === "html" && !t.closing), "dir"), language === "ar" ? "rtl" : "ltr", url);
      const canonical = tags.find(t => t.name === "link" && attributeValue(t, "rel") === "canonical");
      assert.equal(new URL(attributeValue(canonical, "href")).pathname, prefix(language) + route, url);
      if (route === "tags/") {
        assert(tags.some(t => hasClass(t, "tag-directory")), url + ": missing tag directory");
        assert(!tags.some(t => hasClass(t, "post-list__meta")), url + ": tags should not show article metadata");
      }
      if (language) {
        for (const tag of tags) {
          for (const name of ["alt", "aria-label", "title"]) {
            const label = attributeValue(tag, name) || "";
            assert(!/^(?:Open an enlarged preview:|Whoami output:|NFO · Text mode in amber and cyan)| donation QR code$|^Copy .+ address$/.test(label), url + ": untranslated label " + label);
          }
        }
      }
      const mirrors = tags.filter(t => t.name === "a" && hasClass(t, "footer-link--onion"));
      assert.equal(mirrors.length, 2, url + ": missing mirror links");
      for (const mirror of mirrors) {
        assert.equal(new URL(attributeValue(mirror, "href")).pathname, url, url + ": mirror lost page, language or mode");
      }
      const heading = tags.find(t => t.name === "h1" && !t.closing);
      assert(heading, url + ": missing page heading");
      const skip = tags.find(t => t.name === "a" && hasClass(t, "skip-link"));
      const main = tags.filter(t => t.name === "main" && !t.closing && attributeValue(t, "id") === "main-content");
      assert(skip && attributeValue(skip, "href") === "#main-content", url + ": missing skip-to-content link");
      assert.equal(main.length, 1, url + ": missing or duplicate main landmark");
      assert.equal(attributeValue(main[0], "tabindex"), "-1", url + ": skip link must be able to focus the landmark");
      const alternatives = tags.filter(t => t.name === "link" && attributeValue(t, "rel") === "alternate" && attributeValue(t, "hreflang"));
      for (const [other, otherLocale] of languages) {
        const alt = alternatives.find(t => attributeValue(t, "hreflang") === otherLocale);
        if (!(await available(other, route))) { assert(!alt, url + ": unexpected hreflang for untranslated page"); continue; }
        assert(alt, `${url}: missing hreflang for ${otherLocale}`);
        assert.equal(new URL(attributeValue(alt, "href")).pathname, prefix(other) + route, url);
      }
      const fallback = alternatives.find(t => attributeValue(t, "hreflang") === "x-default");
      assert(fallback && new URL(attributeValue(fallback, "href")).pathname === "/" + route, url);
      if (nojs && route === "") {
        const profileHref = prefix(language, true) + "whoami/";
        assert(tags.some(t => t.name === "a" && attributeValue(t, "href") === profileHref && !attributeValue(t, "data-nav")), url + ": homepage profile link lost No-JS mode");
      }
      if (!nojs && articleRoutes.includes(route)) {
        const terminal = tags.find(t => !t.closing && hasClass(t, "terminal-prompt--sequence"));
        const finalCommand = attributeValue(terminal, "data-terminal-final-command") || "";
        const reservedLine = attributeValue(terminal, "data-terminal-measure") || "";
        assert(finalCommand.startsWith("less ") && finalCommand.endsWith(".md"), url + ": missing article command");
        assert(reservedLine.includes("~/writing$ ]") && reservedLine.endsWith(finalCommand + "_"), url + ": terminal must reserve the complete final command before typing");
      }
      const homeLink = tags.find(t => t.name === "a" && hasClass(t, "prompt__home-link"));
      assert(homeLink && attributeValue(homeLink, "href") === prefix(language, nojs), url + ": terminal home link missing or incorrect");
      if (!nojs) {
        for (const [icon, expected] of [["house", route === "" ? "#top" : prefix(language)], ["book-open", route === "" ? "#writing" : prefix(language) + "posts/"]]) {
          assert(html.includes("href=" + expected) || html.includes('href="' + expected + '"'), url + ": missing local dock target " + icon);
        }
      }
      const start = tags.findIndex(t => t.name === "nav" && !t.closing && hasClass(t, "language-switcher"));
      const end = tags.findIndex((t, i) => i > start && t.name === "nav" && t.closing);
      assert(start >= 0 && end > start, `${url}: missing language navigation`);
      const pickerTags = tags.slice(start, end);
      if (language) {
        const pgp = tags.filter(t => t.name === "a" && attributeValue(t, "href") === "/0xB3BD6196E1CFBFB4.asc" && attributeValue(t, "aria-label"));
        assert(pgp.every(t => !/Download my OpenPGP key|^OpenPGP public key$/.test(attributeValue(t, "aria-label"))), url + ": untranslated PGP tooltip");
      }
      const flags = pickerTags.filter(t => t.name === "img" && hasClass(t, "language-switcher__flag"));
      assert.equal(flags.length, languages.size, url);
      assert(flags.every(t => attributeValue(t, "width") === "24" && attributeValue(t, "height") === "24"), url + ": flags must use square dimensions");
      const flagControls = pickerTags.filter(t => !t.closing && (t.name === "a" || (t.name === "span" && attributeValue(t, "aria-current") === "true")));
      assert.equal(flagControls.length, languages.size, url + ": missing flag controls");
      assert(flagControls.every(t => attributeValue(t, "aria-label")), url + ": inaccessible flag control");
      const activeFlag = flagControls.find(t => attributeValue(t, "aria-current") === "true");
      assert(activeFlag && attributeValue(activeFlag, "tabindex") === "0", url + ": active flag needs keyboard focus");
      assert.equal(pickerTags.filter(t => !t.closing && hasClass(t, "language-switcher__name")).length, languages.size, url + ": missing native-language hover labels");
      assert.deepEqual(flags.map(t => attributeValue(t, "src")), ["gb", "nl", "de", "ua", "ru", "tr", "jp", "cn", "ps"].map(flag => "/icons/flags/" + flag + ".png"), url + ": unexpected flag order");
      for (const flag of ["gb", "jp", "cn", "nl", "ps", "de", "ua", "ru", "tr"]) {
        assert(flags.some(t => attributeValue(t, "src") === "/icons/flags/" + flag + ".png"), url);
      }
      assert(tags.some(t => t.name === "details" && hasClass(t, "language-picker")), url);
      assert(tags.some(t => t.name === "img" && hasClass(t, "language-picker__icon--raster")), url);
      const links = pickerTags.filter(t => t.name === "a" && !t.closing);
      assert.equal(links.length, languages.size - 1, url);
      for (const [other, otherLocale] of languages) {
        if (other === language) continue;
        const link = links.find(t => attributeValue(t, "hreflang") === otherLocale);
        assert(link && attributeValue(link, "href") === prefix(other, nojs) + ((await available(other, route)) ? route : ""), url);
      }
      if (nojs) {
        assert.equal(scripts.length, 0, url);
        assert(!tags.some(t => t.name === "iframe" && !t.closing), url);
      }
      for (const tag of tags) {
        if (tag.closing) continue;
        for (const name of ["href", "src"]) {
          const value = attributeValue(tag, name);
          if (!value?.startsWith("/") || value.startsWith("//")) continue;
          const linkURL = new URL(value, "https://example.invalid");
          const pathname = decodeURIComponent(linkURL.pathname);
          const target = path.join(root, pathname.slice(1), pathname.endsWith("/") ? "index.html" : "");
          assert((await stat(target).catch(() => null))?.isFile(), `${url}: missing local target ${value}`);
          if (name === "href" && tag.name === "a" && linkURL.hash && /\/\d{4}\/\d{2}\/\d{2}\/[^/]+\/$/.test(pathname)) {
            assert((await pageIds(target)).has(decodeURIComponent(linkURL.hash.slice(1))), `${url}: missing cross-article anchor ${value}`);
          }
        }
      }
      pages++;
    }
  }
}
for (const filename of ["onion-mirror.txt", "canary.txt", "0xB3BD6196E1CFBFB4.asc"]) {
  assert.deepEqual(await readFile(path.join(root, filename)), await readFile(path.join("static", filename)), filename);
}
assert.equal(new URL(redirectMap["spoofed-abuse-reports"]).pathname, "/2026/12/29/spoofed-abuse-reports/");
assert(!Object.values(redirectMap).some(url => /^\/(?:ja|zh-hans|nl|ar|de|uk|ru|tr)\//.test(new URL(url).pathname)));
const configuredZone = (await readFile("hugo.toml", "utf8")).match(/^\s*timeZone\s*=\s*"([^"]+)"/m)?.[1];
assert(configuredZone, "Missing site time zone");
const offsetFormatter = new Intl.DateTimeFormat("en", { timeZone: configuredZone, timeZoneName: "longOffset" });
const hasConfiguredOffset = value => {
  if (!Number.isFinite(Date.parse(value))) return false;
  const expected = offsetFormatter.formatToParts(new Date(value)).find(part => part.type === "timeZoneName")?.value;
  const actual = value.match(/(?:Z|[+-]\d{2}:\d{2})$/)?.[0];
  return actual === "Z" ? expected === "GMT" : actual && expected === (actual === "+00:00" ? "GMT" : "GMT" + actual);
};
const sitemapIndex = (await readFile(path.join(root, "sitemap.xml"), "utf8")).replaceAll("&#43;", "+");
const sitemapEntries = [...sitemapIndex.matchAll(/<sitemap>([\s\S]*?)<\/sitemap>/g)];
assert.equal(sitemapEntries.length, languages.size, "Missing or duplicate language sitemaps");
const sitemapPaths = sitemapEntries.map(([, entry]) => {
  const match = entry.match(/<loc>([^<]+)<\/loc>/);
  assert(match, "Sitemap index entry missing location");
  const dates = [...entry.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)];
  assert.equal(dates.length, 1, match[1] + ": missing sitemap modification date");
  assert(dates.every(([, date]) => hasConfiguredOffset(date)), match[1] + ": sitemap index date has inconsistent offset");
  return new URL(match[1]).pathname;
});
assert.deepEqual(sitemapPaths.sort(), [...languages.keys()].map(lang => "/" + (lang || "en") + "/sitemap.xml").sort(), "Incorrect language sitemap index targets");
for (const sitemapPath of sitemapPaths) {
  const languageSitemap = (await readFile(path.join(root, sitemapPath.slice(1)), "utf8")).replaceAll("&#43;", "+");
  assert.match(languageSitemap, /<urlset\b/, sitemapPath);
  for (const [, date] of languageSitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) {
    assert(hasConfiguredOffset(date), sitemapPath + ": page modification date has inconsistent offset");
  }
  for (const [, loc] of languageSitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    assert(!/(?:^|\/)(?:tags|nojs)(?:\/|$)/.test(new URL(loc).pathname), sitemapPath + ": unexpected duplicate or unlisted route " + loc);
  }
}
const translationSections = text => new Map([...text.matchAll(/^\[([^\]]+)\]\s*\n([\s\S]*?)(?=^\[|$(?![\s\S]))/gm)].map(match => [match[1], [...match[2].matchAll(/\{[a-z][\w-]*\}/g)].map(token => token[0]).sort()]));
const englishSections = translationSections(await readFile("i18n/en.toml", "utf8"));
assert(englishSections.size > 0, "English catalog is empty");
for (const lang of languages.keys()) {
  if (!lang) continue;
  const sections = translationSections(await readFile(`i18n/${lang}.toml`, "utf8"));
  assert.deepEqual([...sections.keys()].sort(), [...englishSections.keys()].sort(), `${lang}: translation key parity`);
  for (const [key, slots] of englishSections) {
    assert.deepEqual(sections.get(key), slots, `${lang}: placeholder parity for ${key}`);
  }
}
for (const flag of ["gb", "nl", "de", "ua", "ru", "tr", "jp", "cn", "ps"]) {
  const png = await readFile(path.join(root, "icons", "flags", flag + ".png"));
  assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", flag + ": invalid PNG");
  assert.equal(png.readUInt32BE(16), 96, flag + ": PNG width");
  assert.equal(png.readUInt32BE(20), 96, flag + ": PNG height");
}
for (const [lang, absent] of missing) {
  console.log(`${lang || "en"}: ${articleRoutes.length - absent.length}/${articleRoutes.length} articles translated`);
  if (absent.length) console.log("  Missing: " + absent.join(", "));
}
if (requireComplete) assert([...missing.values()].every(routes => routes.length === 0), "Incomplete article translations");
console.log(`Multilingual audit passed: ${pages} page variants, language-preserving No-JS links, canonical and hreflang metadata, local targets and signed files.`);
