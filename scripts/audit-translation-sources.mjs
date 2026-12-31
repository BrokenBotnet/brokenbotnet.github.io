import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

const root = "content/posts";
const languages = ["nl", "de", "uk", "ru", "tr", "ja", "zh-hans", "ar"];
const localized = /\.(?:nl|de|uk|ru|tr|ja|zh-hans|ar)\.md$/;
const strict = process.argv.includes("--require-complete");
const inventory = (await readdir(root)).filter(name => name.endsWith(".md") && !name.startsWith("_") && !localized.test(name));
const frontmatter = text => text.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1] ?? "";
const field = (text, key) => frontmatter(text).match(new RegExp("^" + key + ":\\s*(.*?)\\s*$", "m"))?.[1]?.replace(/^["']|["']$/g, "");
const urls = text => [...text.matchAll(/https?:\/\/[^\s<>)\]"\x60]+/g)].map(m => m[0]).sort();
const assets = text => [...text.matchAll(/(?:src|image|thumbnail)(?:\s*=\s*|:\s*)["']?(images\/[^\s"'\)]+)/g)].map(m => m[1]).sort();
const fences = text => [...text.matchAll(/^(`{3,}|~{3,})[^\n]*\n([\s\S]*?)^\1[ \t]*$/gm)].map(m => m[2]);
const bodyBlocks = text => text.replace(/^---\n[\s\S]*?\n---\n?/, "").trim().split(/\n\s*\n/).length;
const headings = text => [...text.matchAll(/^#{1,6} /gm)].length;
const refs = text => [...text.matchAll(/\{\{<\s*relref\s+(?:path=)?["']([^"']+)["'][^>]*>\}\}([^\s)"]*)/g)].map(m=>m[1]+m[2]).sort();
const shortcodes = text => [...text.matchAll(/\{\{[<%]\s*(\/?[a-z][\w-]*)\b/g)].map(m=>m[1]).sort();
let count = 0;
let total = 0;
const missing = [];
for (const name of inventory) {
  const source = (await readFile(path.join(root,name),"utf8")).replace(/\r\n/g,"\n");
  if (field(source,"draft") === "true" || field(source,"unlisted") === "true" || field(source,"layout") === "redirect") continue;
  total++;
  for (const lang of languages) {
    const file = name.slice(0,-3) + "." +lang+".md";
    const translated = await readFile(path.join(root,file),"utf8").catch(e => e.code==="ENOENT" ? null : Promise.reject(e));
    if (translated === null) { missing.push(file); continue; }
    const target=translated.replace(/\r\n/g,"\n");
    assert(field(target,"title") && field(target,"title")!==field(source,"title"), file+": missing or unchanged title");
    for (const key of ["date","lastmod","image","thumbnail","tags","pinned","toc","draft","thumbnail_fit","thumbnail_badge","thumbnail_anchor","social_anchor","image_width","image_height"]) {
      if (field(source,key)!==undefined) assert.equal(field(target,key),field(source,key),file+": "+key+" changed");
    }
    for (const key of ["description","summary","seo_title","image_alt"]) {
      if (field(source,key)) assert(field(target,key), file+": missing translated metadata "+key);
    }
    assert.equal(bodyBlocks(target), bodyBlocks(source), file+": paragraph/block structure changed");
    assert.equal(headings(target), headings(source), file+": heading count changed");
    assert.deepEqual(fences(target), fences(source), file+": fenced technical evidence changed");
    assert.deepEqual(urls(target), urls(source), file+": external source URL inventory changed");
    assert.deepEqual(assets(target),assets(source),file+": image path inventory changed");
    assert.deepEqual(refs(target),refs(source),file+": cross-reference paths or fragments changed");
    assert.deepEqual(shortcodes(target),shortcodes(source),file+": shortcode inventory changed");
    count++;
  }
}
console.log(`Translation source-fidelity audit: ${count}/${total*languages.length} non-English article editions verified.`);
if (missing.length) console.log("Remaining editions: "+missing.join(", "));
if (strict) assert.equal(missing.length,0,"Incomplete article translation coverage");
