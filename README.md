# Br🤖ken B🤖tnet

Security research, privacy, open-source infrastructure, and the Tor network.

[![Build](https://img.shields.io/github/actions/workflow/status/BrokenBotnet/brokenbotnet.github.io/validate.yml?branch=main&style=for-the-badge&logo=githubactions&logoColor=white&label=Build&labelColor=0a0a0a)](https://github.com/BrokenBotnet/brokenbotnet.github.io/actions/workflows/validate.yml)
[![Deploy](https://img.shields.io/github/actions/workflow/status/BrokenBotnet/brokenbotnet.github.io/deploy.yml?branch=main&style=for-the-badge&logo=githubactions&logoColor=white&label=Deploy&labelColor=0a0a0a)](https://github.com/BrokenBotnet/brokenbotnet.github.io/actions/workflows/deploy.yml)
[![Links](https://img.shields.io/github/actions/workflow/status/BrokenBotnet/brokenbotnet.github.io/links.yml?branch=main&style=for-the-badge&logo=githubactions&logoColor=white&label=Links&labelColor=0a0a0a)](https://github.com/BrokenBotnet/brokenbotnet.github.io/actions/workflows/links.yml)
[![Website](https://img.shields.io/website?url=https%3A%2F%2Fbrokenbotnet.com&style=for-the-badge&label=Website&labelColor=0a0a0a&up_color=4ade80&down_color=f85149&up_message=Online&down_message=Offline&logo=torbrowser&logoColor=white)](https://brokenbotnet.com/)
[![License](https://img.shields.io/badge/License-MIT-f1c40f?style=for-the-badge&logo=opensourceinitiative&logoColor=white&labelColor=0a0a0a)](LICENSE)
[![Donate](https://img.shields.io/badge/Donate-Support%20the%20Project-ea4aaa?style=for-the-badge&logo=githubsponsors&logoColor=white&labelColor=0a0a0a)](https://brokenbotnet.com/donate/)

Built with [Hugo Extended](https://gohugo.io/) and a customized [risotto](https://github.com/joeroe/risotto) theme. Published on GitHub Pages and mirrored over Tor with Web2Onion.

## Local preview

Install Hugo Extended, then run from the repository root:

```sh
git submodule update --init --recursive
hugo server --baseURL http://127.0.0.1:1313/ --environment production --disableFastRender --disableLiveReload
```

Open `http://127.0.0.1:1313/`, or visit `/nojs/` for the version without JavaScript. With JavaScript disabled, the standard page switches to its No-JS counterpart after five seconds. Use the link in the notice to switch immediately. Live reload is off, so refresh manually after edits.

## Reading and appearance

Open the palette in the header to choose **Light** (Daylight), **Dark** (BrokenBotnet) or **AMOLED**. **Auto** follows your system, using Daylight for light mode and the site's default theme for dark mode. Set `params.theme.palette` in `hugo.toml` to an ID from [the theme registry](data/themes.json) to change that default.

The four presets are **Gruvbox**, **Sakura**, **Nord** and **NFO**. Hover with a mouse for a temporary preview, then click or tap to select. NFO adds a pixel masthead, terminal frames, text artwork and optional CRT scanlines. Scanlines start off.

**Reading font** lets you keep the theme's default or choose Sans, Serif or Mono. Code keeps its fixed-width font. On No-JS pages, hovering previews the colors inside the picker. Pick a theme to apply it to the page.

Choose an accent for links and controls, or select the split circle to use the theme's own colors. **Reset colors** restores the site default without changing your reading preferences.

The homepage and archive share a Gallery/List switch. Press `/` to search titles, summaries and tags locally. On an article, Focus mode hides the sidebar and background. Press Escape to leave it. The palette also controls reading width, motion and the desktop relay background.

Preferences stay on the current domain when browser storage is available. On No-JS pages the theme and layout switches use CSS `:has()` and apply to the current page. Browse by tag works without scripts.

## Linking to the Shinobi Public Archive

Use ordinary Markdown links to `https://archive.brokenbot.net/` in all articles. End directory URLs with a slash and check that they resolve before publishing. Link directly to evidence files, ZIP downloads, `SHA256SUMS.txt` and detached signatures. Preserve each path and filename exactly, including capitalization. Leave signed evidence and verification files untouched.

Use the same HTTPS links in both versions of the article. Web2Onion selects the archive mirror at deployment. Keep onion addresses, redirects, scripts, shortcodes and mirror detection out of archive links.

## Validation

Run with Node.js and Hugo Extended installed:

```sh
node --test scripts/theme.test.mjs
hugo --gc --minify --panicOnWarning
node scripts/audit-client-security.mjs
node scripts/audit-theme-output.mjs
git diff --check
```

Before publishing, check a few pages on desktop and mobile, including an article, `/nojs/`, and `/404.html`. Try the theme selector with a keyboard. GitHub Actions also runs HTML, SEO, Lighthouse, and link checks.

The link workflow checks the Tor 0.4.9.14 changelog separately with curl because Tor GitLab rejects Lychee requests with HTTP 403. It verifies both the linked page and the raw changelog's version header; only that exact page is excluded from Lychee.

## Project statistics

GitHub Pages and Web2Onion use the same committed [`data/project_stats.json`](data/project_stats.json). The [statistics workflow](.github/workflows/stats.yml) handles refreshes; local previews use the existing data.

CI validates the snapshot without fetching or writing data. Leave `--refresh` to the dedicated workflow. Relay counts come from Shinobi Relays' structured inventory, including planned entries; they are configured counts, not live network status. Country, ASN and platform totals cover public relays, and the IPv6 count follows the dashboard's convention of including bridges.

## Projects

- [Tor Guard Relay](https://github.com/r3bo0tbx1/tor-guard-relay) - a hardened container and operational toolkit for Tor relays and bridges.
- [Shinobi Relays](https://relays.brokenbotnet.com/) - a public dashboard for the Tor infrastructure I operate.

## Credits and license

Gruvbox colors are adapted from [morhetz/gruvbox](https://github.com/morhetz/gruvbox). Icons include work from [Lucide](https://lucide.dev/), [Lucide Lab](https://github.com/lucide-icons/lucide-lab), and [Simple Icons](https://simpleicons.org/). Their [Lucide](static/icons/LICENSE-lucide.txt) and [Simple Icons](static/icons/LICENSE-simple-icons.md) license notices are included.

Original material is available under the MIT License. Third-party components retain their own licenses.
