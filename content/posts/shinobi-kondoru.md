---
title: "Getting Tor Running on Haiku"
seo_title: "Getting Tor Running on Haiku: ShinobiKondoru in Chile"
date: 2026-11-25
lastmod: 2026-11-25
slug: "shinobi-kondoru"
description: "A short account of getting Tor running natively on Haiku for ShinobiKondoru, my relay deployment in Santiago, Chile."
summary: "I already run Tor on Linux, BSD, and SunOS. With ShinobiKondoru in Chile, I wanted to get it running on Haiku too."
image: "images/posts/non-eu-relays/non-eu-relays.jpg"
image_alt: "Illustrated Tor relay network distributed across regions, platforms, and independent infrastructure"
thumbnail: "images/posts/non-eu-relays/non-eu-relays.jpg"
thumbnail_anchor: "Center"
tags: ["tor", "relay", "Haiku", "Chile", "privacy"]
toc: false
draft: false
---

I have been working on getting Tor running natively on Haiku. That machine is now **ShinobiKondoru**, based in **Santiago, Chile**, and part of [Shinobi Relays](https://relays.brokenbotnet.com/).

I already operate relays on Linux, BSD, and SunOS. Each has its own way of doing things, and Haiku brought another set of differences to work through. The configuration was familiar; getting the software around it working properly took more effort.

After the first successful build, Tor would start but stop making progress. At one point it finished connecting to the network and still became unresponsive afterwards. Those failures took some tracking down before I had a service that responded normally.

Tor is now running on Haiku, with IPv4 and IPv6 connectivity checked and clean reloads and restarts working. I am still treating the deployment as experimental while I continue checking how it behaves over time.

The name follows the rest of the Shinobi family. **コンドル (Kondoru)** means condor, fitting for a relay based near the Andes. Its description is **the silent guardian of the Andes**, and I chose 🪶 as its symbol.

Adding Chile and Haiku gives me another location and operating system to maintain. The work continues after getting Tor to start: keeping it working, understanding failures, and looking after its identity are part of operating the relay too.

Kondoru is listed alongside the other relays on the dashboard. I have written more about the differences between my other platforms in [Operating Tor Relays on Linux, BSD, and SunOS]({{< ref "posts/linux-bsd-sunos.md" >}}).
