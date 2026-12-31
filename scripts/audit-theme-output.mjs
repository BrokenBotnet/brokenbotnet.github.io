import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { attributeValue, tokenizeHtml } from "./html-tokenizer.mjs";

const root = path.resolve(process.argv[2] || "public");
const walk = async (directory) => (await Promise.all(await readdir(directory, { withFileTypes: true })
  .then((entries) => entries.map((entry) => entry.isDirectory()
    ? walk(path.join(directory, entry.name)) : [path.join(directory, entry.name)])))).flat();
let pages = 0;
let scriptFreePages = 0;
for (const file of (await walk(root)).filter((file) => file.endsWith(".html"))) {
  const { tags, scripts } = tokenizeHtml(await readFile(file, "utf8"));
  const hasClass = (tag, name) => (attributeValue(tag, "class") || "").split(/\s+/).includes(name);
  if (!tags.some((tag) => !tag.closing && hasClass(tag, "theme-switcher"))) continue;
  pages++;
  const switchers = tags.filter((tag) => !tag.closing && hasClass(tag, "theme-switcher"));
  assert.equal(switchers.length, 1, `${file}: duplicate appearance controls`);
  const languagePickers = tags.filter((tag) => !tag.closing && hasClass(tag, "language-picker"));
  assert.equal(languagePickers.length, 1, file + ": missing or duplicate language picker");
  const namedDetails = tags.filter((tag) => !tag.closing && tag.name === "details" && attributeValue(tag, "name") != null);
  assert.equal(namedDetails.length, 2, file + ": unexpected named disclosure group");
  for (const picker of [switchers[0], languagePickers[0]]) {
    assert.equal(picker.name, "details", file);
    assert.equal(attributeValue(picker, "name"), "header-preferences", file + ": missing native picker exclusivity");
  }
  const headerStart = tags.findIndex((tag) => !tag.closing && hasClass(tag, "page__header"));
  const headerEnd = tags.findIndex((tag, index) => index > headerStart && tag.closing && tag.name === "header");
  const switcherIndex = tags.indexOf(switchers[0]);
  assert(headerStart < switcherIndex && switcherIndex < headerEnd, `${file}: appearance control is not in the header`);
  assert(tags.some((tag) => tag.name === "img" && hasClass(tag, "theme-switcher__icon--raster") &&
    attributeValue(tag, "src") === "/icons/palette.png"), `${file}: missing local PNG image fallback`);
  const relative = path.relative(root, file).split(path.sep).join("/");
  const languagePrefix = relative.match(/^(?:ja|zh-hans|nl|ar|de|uk|ru|tr)\//)?.[0] || "";
  const inner = relative.slice(languagePrefix.length);
  const scriptFree = inner.startsWith("nojs/") || inner === "404.html";
  const redirects = tags.filter(tag => tag.name === "meta" && attributeValue(tag, "http-equiv") === "refresh");
  assert.equal(redirects.length, scriptFree ? 0 : 1, `${file}: unexpected redirect count`);
  if (relative === "404.html") {
    const links = tags.filter(tag => tag.name === "a" && !tag.closing);
    for (const prefix of ["/", "/nojs/"]) {
      for (const target of [prefix, prefix + "posts/"]) {
        const matches = links.filter(tag => attributeValue(tag, "href") === target);
        assert(matches.some(tag => hasClass(tag, "nav-main-item")), `Missing 404 navigation to ${target}`);
        assert(matches.some(tag => hasClass(tag, "button-link")), `Missing 404 recovery link to ${target}`);
      }
    }
  }
  if (!scriptFree) {
    const target = "/" + languagePrefix + "nojs/" + inner.replace(/index\.html$/, "");
    const link = tags.find(tag => tag.name === "a" && hasClass(tag, "nojs-notice__link"));
    assert(link && attributeValue(link, "href") === target, `${file}: incorrect manual No-JS link`);
    const parent = tags[tags.indexOf(redirects[0]) - 1];
    assert(parent?.name === "noscript" && !parent.closing, `${file}: refresh outside noscript`);
    assert.equal(attributeValue(redirects[0], "content"), `5; url=${target}`, file);
  }
  const backgroundInputs = tags.filter((tag) => tag.name === "input" && attributeValue(tag, "name") === "background-relays");
  if (scriptFree) {
    scriptFreePages++;
    assert.equal(scripts.length, 0, `${file}: script-free page contains scripts`);
    assert.equal(backgroundInputs.length, 0, `${file}: irrelevant background toggle`);
    assert(!tags.some((tag) => tag.name === "svg" && hasClass(tag, "theme-switcher__icon")), `${file}: selector depends on SVG`);
    assert(!tags.some((tag) => hasClass(tag, "relay-network-static")), `${file}: script-free relay backdrop`);
  } else {
    assert.equal(backgroundInputs.length, 1, `${file}: desktop background preference missing`);
  }
}
assert(pages > 0 && scriptFreePages > 0, "No themed or script-free pages were inspected");
const png = await readFile(path.join(root, "icons", "palette.png"));
assert.equal(png.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", "Invalid Palette PNG");
assert.equal(png.readUInt32BE(16), 96, "Palette PNG width");
assert.equal(png.readUInt32BE(20), 96, "Palette PNG height");
assert.equal(png[25], 6, "Palette PNG must retain RGBA transparency");
console.log(`Theme output audit passed: ${pages} themed pages, ${scriptFreePages} script-free pages, local PNG image fallback.`);
