---
title: "ShinobiUtsusemi and the cicada on the maple tree"
seo_title: "ShinobiUtsusemi, a cicada shell and a Tor relay"
date: 2026-12-18T17:35:00+09:00
lastmod: 2026-12-19T09:49:23+09:00
slug: "shinobi-utsusemi"
legacy_slugs: ["shinobi-platforms"]
aliases:
  - "/2026/12/18/shinobi-platforms/"
description: "The story behind ShinobiUtsusemi, from a summer robe in The Tale of Genji to a small golden cicada on ShinobiKaede’s relay card."
summary: "A thousand years ago, Utsusemi left a summer robe behind. On Friday morning her name turned up in a Tor descriptor."
image: "images/posts/shinobi-platforms/cover.png"
image_alt: "A golden cicada beside its empty shell on a CRT displaying a glowing onion, framed by red maple leaves"
thumbnail: "images/posts/shinobi-platforms/cover.png"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "Shinobi", "operations"]
toc: true
draft: false
---

The smallest thing on [ShinobiKaede’s relay card](https://relays.brokenbotnet.com/#B05A4E4A) probably deserves the longest explanation. It’s the little gold cicada next to **ShinobiUtsusemi**.

Kaede (楓) means maple. Look closely at the trunk of a tree in summer and you might find a dry brown shell still gripping the bark, split down the back. The cicada that climbed out of it could be making an incredible racket three trees over.

One Japanese word for that empty shell is [*utsusemi* (空蝉)](https://kotobank.jp/word/%E7%A9%BA%E8%9D%89-440813).

{{< post-figure src="images/posts/shinobi-platforms/cover.png" alt="A golden cicada and its empty shell on a vintage monitor surrounded by maple leaves" class="post-figure--wide" >}}
A maple for Kaede. A shell for Utsusemi.
{{< /post-figure >}}

## The summer robe

In the early eleventh century, Murasaki Shikibu was writing [*The Tale of Genji*](https://afe.easia.columbia.edu/special/japan_600ce_genji.htm) at Japan’s imperial court. The third chapter is called *Utsusemi*.

There’s a scene where Genji enters a woman’s room at night. She slips away, leaving a thin summer robe behind. Later, Genji writes a poem comparing the robe to the shell a cicada sheds.

I like that we still know her today by the one thing she left behind.

If you’ve got a minute, have a look at [Ebina Masao’s woodblock print of the chapter](https://allenartcollection.oberlin.edu/objects/37750/the-shell-of-the-locust-utsusemi-from-the-tale-of-genji). He picked an earlier moment, when Utsusemi is busy playing Go and Genji is spying on the game.

## A little BSD of my own

**ShinobiUtsusemi is my own take on a lightweight, security-focused BSD distribution for Tor relays.** I designed it around the smallest VPSes I rent. I wanted private builds, my own closed-source management tools and the freedom to keep compiling Tor straight from upstream.

*If someone gets into the account that runs Tor, what can they change before I notice?*

That question shaped the defaults. In my design, Tor can write to its data directory. It can read its configuration and run the Tor binary, but it has no business editing either of them. The account gets no login shell and no say in what boots next.

<figure class="post-figure">
  <div class="boot-sketch">
    <div class="boot-sketch__title">ShinobiUtsusemi <span>Boot design</span></div>
    <div class="boot-sketch__slots">
      <div><b>A</b><strong>Last good image</strong>Read-only BSD + Tor</div>
      <div><b>B</b><strong>Signed update</strong>Read-only BSD + Tor</div>
    </div>
    <div class="boot-sketch__check">
      <strong>Before starting Tor</strong>
      Verify the image signature, then check the data volume and relay identity.
      <span>Stop on failure</span>
    </div>
    <div class="boot-sketch__account">
      <strong>Tor · dedicated account</strong>
      <div><b>Read only</b>Binary and configuration</div>
      <div><b>Read and write</b>Relay keys and state</div>
    </div>
  </div>
  <figcaption>Either image can boot the relay. The keys live on a separate volume and stay put when I switch images.</figcaption>
</figure>

I’d build and sign the image off the relay, so the compiler and the signing key can stay off the VPS. While A runs, a separate updater writes B. The bootloader tries B once. Unless the new system confirms a successful boot, the next boot goes back to A.

The awkward bit is what happens if the machine boots perfectly and the data volume is missing. That’s the case I’d test first. I want to be able to log in and fix the mount while Tor stays stopped. The last thing I want at 3 a.m. is a lovely green “Running” next to the wrong fingerprint.

There’s a limit to what that layout buys me. Tor still needs access to its working keys. Booting A again won’t make a copied key private.

## Friday morning on Kaede

On Friday the Utsusemi name appeared in Kaede’s Tor descriptor. The maple gave the cicada somewhere to sit.

On 18 December, [ShinobiKaede](https://metrics.1aeo.com/relay/B05A4E4AEB2E5AD92CF882D57162F9EDAAA51815/) passed both its IPv4 and IPv6 reachability checks. A second later Tor finished bootstrapping. At 05:15 UTC the [server descriptor](https://spec.torproject.org/dir-spec/server-descriptor-format.html) had the line I’d been waiting for.

`platform Tor 0.4.9.18 on ShinobiUtsusemi`

I looked up the same fingerprint in [Onionoo](https://metrics.torproject.org/onionoo.html). Here’s the short version of that lookup.

```bash
fp=B05A4E4AEB2E5AD92CF882D57162F9EDAAA51815
curl -fsS "https://onionoo.torproject.org/details?lookup=$fp" |
  jq '{relays_published, platform: .relays[0].platform}'
```

```json
{
  "relays_published": "2026-12-18 04:00:00",
  "platform": "Tor 0.4.9.18 on Linux"
}
```

No cicada. Then I noticed the time. The 04:00 UTC snapshot was already over an hour old when Kaede published its descriptor. Here’s what the 06:00 UTC snapshot showed.

```json
{
  "relays_published": "2026-12-18 06:00:00",
  "platform": "Tor 0.4.9.18 on ShinobiUtsusemi"
}
```

Next time I’m checking the four digits on the clock before the forty in the fingerprint xD

## The other four icons

Kaede kept its nickname and fingerprint. The first eight characters of that fingerprint now take you straight to its card. Four other symbols went up alongside the cicada.

[Busouge](https://metrics.1aeo.com/relay/CA7E23C44E6D6F1D8A52A4E1F6CAA11F18108A02/) and [Houou](https://metrics.1aeo.com/relay/7E87EC2F20A371E32E6672A6D04B55471BC5D369/) make an interesting pair. [QNX](https://qnx.software/en) and [Redox](https://www.redox-os.org/) both use a microkernel. One comes from the world of real-time systems. The other is a Unix-like OS written in Rust.

The diamond on [Hasu](https://metrics.1aeo.com/relay/586AD06CB8BCE3625D6CC88772CDE4FE56477EE2/) is for [Apache NuttX](https://nuttx.apache.org/), a real-time OS for embedded devices. And the cat on [Washi](https://metrics.1aeo.com/relay/9F085BE2414BEAD86BF590800528A55A857F21C8/) is for [Sortix](https://sortix.org/). My favourite detail about Sortix is that the project’s website runs on Sortix itself.

## Starting Kaede without root

On [FreeBSD]({{< relref "posts/linux-bsd-sunos.md" >}}#freebsd--check-as-the-right-user) I once ran Tor’s configuration check as root and got a complaint about the data directory. It belonged to `_tor`, exactly as it should have. I’d used the wrong account for the check.

On Kaede the same unprivileged account runs `tor --verify-config` and the relay itself. I also checked that [no new privileges](https://www.kernel.org/doc/html/latest/userspace-api/no_new_privs.html) was enabled. If Tor launches another program, a setuid bit or file capability can’t give it extra privileges.

I compared the checksums of the Tor binary, configuration and fingerprint file before and after Friday’s restart. All three matched. Both ORPorts passed their self-tests at 05:15:34 UTC.

## Where the cicada turned up next

On 18 December, [1AEO](https://metrics.1aeo.com/relays.brokenbotnet.com/) picked up all five names. The same 17 public relays now accounted for 15 distinct Tor platform names. The fleet still had ten host operating systems.

{{< post-figure src="images/posts/shinobi-platforms/os-polyglots-top-three-2026-12-18.png" alt="1AEO OS Polyglots, 18 December 2026. Shinobi Relays ranks first with 15 reported platform names." class="post-figure--terminal" >}}
1AEO’s *Polyglot Legend* table on 18 December 2026. The [full rankings]({{< relref "posts/linux-bsd-sunos.md" >}}#how-the-fleet-has-changed) include the bandwidth figures.
{{< /post-figure >}}

{{< post-figure src="images/posts/shinobi-platforms/champion-rankings-2026-12-18.png" alt="Eight 1AEO rankings on 18 December 2026, including first for Diversity All-Rounder and OS Polyglot and third for Non-Linux Powerhouse." class="post-figure--terminal" >}}
The [operator page](https://metrics.1aeo.com/relays.brokenbotnet.com/) still had us second for Jurisdiction Globetrotter and Frontier Builder. Non-Linux Powerhouse moved from seventh on 13 December to third five days later.
{{< /post-figure >}}
