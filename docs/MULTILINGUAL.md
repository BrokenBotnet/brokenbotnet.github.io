# Multilingual editions

The existing English site is the source of truth and stays at its current root URLs. Native Hugo language editions are English (en-GB), Dutch (nl-NL), German (de-DE), Japanese (ja-JP), Simplified Chinese (zh-Hans-CN), Arabic (ar-PS), Ukrainian (uk-UA), Russian (ru-RU), and Turkish (tr-TR). Arabic uses RTL document direction while commands, cryptographic fingerprints, and network identifiers retain LTR isolation.

## Content and translation workflow

All published prose articles, the home and writing pages, profile and donation page are included in the multilingual scope. Keep the original article date, last modification time, technical names and identifiers, exact external URLs, fenced commands and output, media assets, evidence and factual qualifications. Translate every paragraph naturally, including captions, alt text, metadata and shortcode labels. Preserve the author's first-person voice and humor without adding claims. Article headings may retain explicit stable IDs where other articles reference them.

Add an edition alongside its English source, for example `content/posts/example.ja.md`, `example.nl.md`, `example.de.md`, `example.zh-hans.md`, `example.ar.md`, `example.uk.md`, `example.ru.md` or `example.tr.md`. Omit the localized slug and alias declarations; Hugo uses the English content basename for consistent dated URLs. The unlisted `cd-whoami` redirect remains a compatibility route, not an article. The English security policy remains authoritative; any future translated policy must faithfully reflect its scope and limitations.

Shared UI labels live in `i18n/*.toml`. General tag names are localized in rendering and search while their original keys and routes stay stable. Article links prefer the current locale where the target and any referenced section actually exist, otherwise retain the valid original target; never invent a translation or point a link to a missing article.

## Navigation and presentation

The language picker is a native disclosure control with a Lucide Languages icon, nine local circular 1:1 flags arranged in a compact 3×3 grid (UK, Netherlands, Germany; Ukraine, Russia, Türkiye; Japan, China, Palestine), native accessible language names, active ring, generous hit areas and keyboard support. It is usable without JavaScript; switching languages retains article and view mode when available.

The theme and language controls share a reserved logical-end header cell. At desktop viewport widths the terminal command stays beside the prompt, with responsive type against the brand column. Narrower layouts use explicit rows at 78rem and 38rem. The current-language home link, footer links, dock, search and dated routes preserve locale and No-JS mode.

Footer tooltips use logical inline alignment and appropriately constrained width; narrow screens with support use CSS anchors while touch and legacy narrow browsers retain visible labels and accessible names. The Arabic PGP fingerprint is isolated LTR and appears on a separate line. The actual fingerprint, public key and signed bytes are unchanged.

The Snowflake frame remains the official Tor Project third-party embed, with its own LTR layout. Its internal wording is subject to upstream localization. It is never embedded on onion or No-JS pages. No external translation services, client-side language redirects, new cookies, CDN flags or CSP expansion are needed.

Flag SVGs originate from flag-icons v7.10.0 (MIT), with local PNG copies; see `static/icons/flags/SOURCE.txt`. The Lucide icon is from the pinned revision recorded in the existing license file.

## Local preview and validation

From the multilingual worktree:

```sh
hugo server --bind 127.0.0.1 --port 1314 --disableFastRender --disableLiveReload
```

Examples: `/ja/`, `/zh-hans/`, `/nl/`, `/de/`, `/ar/`, `/uk/`, `/ru/`, `/tr/`, `/ja/2026/12/29/spoofed-abuse-reports/`, and `/ja/nojs/2026/12/29/spoofed-abuse-reports/`.

```sh
hugo --minify --panicOnWarning --printI18nWarnings
node scripts/audit-client-security.mjs
node scripts/audit-theme-output.mjs
node --test scripts/theme.test.mjs scripts/html-tokenizer.test.mjs
node scripts/audit-i18n-output.mjs --require-complete
node scripts/audit-translation-sources.mjs --require-complete
git diff --check
```

The strict audits are the release gate: every canonical English article (14 at this revision) must have eight complete localized editions, both HTML and No-JS, valid language metadata, matching language picker routes, working local links and cross-article fragments, and all local assets. Source-fidelity checks compare paragraph structure, original code fences, technical URLs, images, shortcodes, dates, presentation metadata and link targets. During translation, run either audit without `--require-complete` for a coverage report. These tests are structural; editorial linguistic review is still essential.

The root `redir.json` remains the English shortlink map, preserving existing Web2Onion compatibility. Translated articles live at language-prefixed dated routes. Signed mirror statements, canaries, keys and evidence must remain byte-identical. Rehearse Web2Onion via a separate local onion build and the existing shortlink generator before deployment; never deploy during local review.
