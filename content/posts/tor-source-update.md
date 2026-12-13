---
title: "How I keep Tor Guard Relay up to date"
seo_title: "Tor Source Update · Checking Tor releases for Tor Guard Relay"
date: 2026-12-13T11:00:00+09:00
slug: "tor-source-update"
description: "How Tor Source Update spotted Tor 0.4.9.18, authenticated the source archive and checked eight published images before opening a pull request."
summary: "Tor 0.4.9.18 turned up on the distribution server before I saw it on the download page. My bot had a two-line change ready for review."
image: "images/posts/tor-source-update/cover.jpg"
image_alt: "A wind-up robot examines an onion seal through a magnifying glass"
thumbnail: "images/posts/tor-source-update/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "Docker", "GitHub Actions", "automation", "self-hosting"]
toc: true
draft: false
---

When I went looking for Tor 0.4.9.18, the download page still showed the previous release. The [source archive](https://dist.torproject.org/tor-0.4.9.18.tar.gz), its [checksum](https://dist.torproject.org/tor-0.4.9.18.tar.gz.sha256sum) and the [signature on that checksum](https://dist.torproject.org/tor-0.4.9.18.tar.gz.sha256sum.asc) were already on the distribution server.

That's where my bot looks. The result was [pull request #218](https://github.com/r3bo0tbx1/tor-guard-relay/pull/218). The [whole change](https://github.com/r3bo0tbx1/tor-guard-relay/commit/4c341f22c8e642acbcc18adb71d2274347919652) was two lines in `build/tor/source.json`. The version went from 0.4.9.17 to 0.4.9.18 and the SHA-256 changed. The signing fingerprint stayed the same.

{{< post-figure src="images/posts/tor-source-update/cover.jpg" alt="A little wind-up robot checking a wax seal shaped like an onion" class="post-figure--wide" >}}
Two lines I used to update by hand.
{{< /post-figure >}}

## Why I started checking upstream

Until [Tor Guard Relay v2.2.1]({{< relref "posts/v2.2.1.md" >}}), I had to wait for the Tor package I needed to turn up in Alpine. Now I build Tor from upstream source for each Alpine base. That left me with a new job. Every time Tor shipped, I had to notice the release, check who signed it and update the file all the builds read.

[**Tor Source Update**](https://github.com/apps/tor-source-update) is the GitHub App you'll see on the pull request. The actual checks live in the repository. You can read them without installing the app.

{{< post-figure src="images/posts/tor-source-update/github-app.png" alt="Tor Source Update on GitHub, listing signed release checks, downgrade protection and a single draft pull request" class="post-figure--terminal" >}}
The app opens and updates the draft. The approval still comes from me.
{{< /post-figure >}}

## Which file did Tor sign?

The [scheduled workflow](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/.github/workflows/security.yml) runs every six hours, at 23 minutes past the hour. I can also trigger it manually. The regular check looks for the highest stable four-part version on [dist.torproject.org](https://dist.torproject.org/). It skips prereleases and usually has nothing to do.

The bit worth looking at is the end of the filename. For this release the signature ends in `.tar.gz.sha256sum.asc`. It covers the checksum file. The archive itself still needs checking.

1. The [verifier](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/build/tor/source.py) imports the public release keys I keep in the repo into a temporary GnuPG keyring. Automatic key retrieval is off.
2. It verifies the signature and checks the full signing fingerprint against the approved signers. If a new key turns up, I have to review it against [Tor's verification instructions](https://support.torproject.org/little-t-tor/getting-started/verifying/).
3. It finds the entry for the exact archive name in the authenticated checksum file. Then it hashes the downloaded archive and compares the two values.

The builder does the verification again against the reviewed pin before extracting the source. A successful check on Tuesday doesn't tell me what a fresh builder downloaded on Friday.

## Why check eight images for one update?

Suppose the repository says 0.4.9.17 and the bot finds 0.4.9.18. If one of the images people are already pulling contains 0.4.9.19, merging that change could take them backwards.

The [update script](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/scripts/release/update-tor-source.py) checks Docker Hub and GitHub Container Registry. Each has stable and edge images for AMD64 and ARM64. That's eight checks.

It resolves each image to a digest and checks the Tor version inside. If it can't account for all eight or finds a newer Tor in one of them, the proposal stops there. Both channels use the same Tor source pin. The word *edge* refers to the Alpine base.

## What my thumbs-up does

The bot keeps one draft open on `build/tor-source-update`. I read the upstream changelog and any guidance for relay operators. If I'm happy with the change, I react with 👍 on the bot's approval comment for that revision.

A thumbs-up on the PR description won't do it. Neither will someone else's reaction. If the bot refreshes the draft with a newer release, I have to review that revision again.

On the next scheduled or manual run, the [merge code](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/scripts/release/propose-tor-update.py) checks the approval, the required checks and the exact commit it's about to merge. Once those agree, it marks the draft ready and squash-merges it.

## What changes on a running relay?

Nothing happens to a running container when I merge the PR. The [release workflow](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/.github/workflows/release.yml) builds and tests the images before publishing them. I can ship a Tor refresh without moving the project's Git release tag.

I still have to pull the updated image and recreate the container with its existing data volume. For a container named `onion-relay`, these are the two things I check afterwards.

```sh
docker exec onion-relay tor --version
docker exec onion-relay cat /usr/share/tor/source.json
```

The first prints the installed Tor version. The second shows the source version, checksum and signer the build used.

The bot found 0.4.9.18 for me. I still spent the weekend building it on BSD. I haven't taught it how to look after [the rest of my relays]({{< relref "posts/haiku-hurd-serenity.md" >}}) yet.
