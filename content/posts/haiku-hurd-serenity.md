---
title: "Running Tor relays on Haiku, GNU/Hurd and SerenityOS"
seo_title: "Running Tor relays on Haiku, GNU/Hurd and SerenityOS"
date: 2026-12-13T15:15:00+09:00
lastmod: 2026-12-18T22:13:00+09:00
slug: "haiku-hurd-serenity"
legacy_slugs: ["shinobi-kondoru"]
aliases:
  - "/2026/11/25/shinobi-kondoru/"
description: "Three Tor relays in Santiago, Mexico City and São Paulo. How I traced a stuck worker pipe, recovered a Hurd test and moved Midori to SerenityOS."
summary: "On Haiku, Tor reached 100% and stopped answering. On Hurd, SSH stopped answering and Tor carried on. Then I tried SerenityOS."
image: "images/posts/haiku-hurd-serenity/cover.jpg"
image_alt: "A condor flies past an onion moon over three terminals showing a Haiku leaf, a gnu and the SerenityOS Ladyball"
thumbnail: "images/posts/haiku-hurd-serenity/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "Haiku", "GNU/Hurd", "SerenityOS", "operations"]
toc: true
draft: false
---

I had two terminals open. On the Haiku box, Tor had just printed `Bootstrapped 100% (done): Done`. On a Debian box, I could connect to the relay over both IPv4 and IPv6. Then I'd sit there waiting for the TLS handshake until it timed out.

A few days later I had the opposite problem on GNU/Hurd. I couldn't even get back in over SSH to see whether Tor was still running. It had finished the entire test and left the results on disk.

{{< post-figure src="images/posts/haiku-hurd-serenity/cover.jpg" alt="A condor above three hillside terminals with a Haiku leaf, a gnu and the SerenityOS Ladyball" class="post-figure--wide" >}}
[Kondoru](https://metrics.1aeo.com/relay/CFF616271A0DD35972178EAADA4EEB7BAD46FB57/) in Santiago, [Saboten](https://metrics.1aeo.com/relay/BE4BC9C6B08AA3124D1ABFA2B1DBE08755D8719B/) in Mexico City and [Midori](https://metrics.1aeo.com/relay/01DBD999270E5F730AF584BAA89E8328E0F3947F/) in São Paulo. On the right is Katalin Kult's [Ladyball](https://man.serenityos.org/man1/Applications/About.html), the SerenityOS take on yin and yang.
{{< /post-figure >}}

I already had [Tor running on Linux, the BSDs and SunOS]({{< relref "posts/linux-bsd-sunos.md" >}}). I wanted to see what would break if I changed the network stack underneath it.

## Haiku · ShinobiKondoru

[Kondoru][kondoru] is named after the Andean condor. For a while I knew it better by the numbers **14, 45 and 100**.

At 14% Tor was negotiating a handshake with a relay. I set non-blocking mode explicitly with `fcntl`. At 45% I had a cached consensus and exactly zero of the 9,551 microdescriptors Tor wanted. Disabling Libevent's `poll` backend got a fresh client all the way through bootstrap. I kept that workaround in the build, so I can't say whether it was still necessary after the other fixes.

Then came the 100% problem. The remote TLS client had sent its ClientHello. Why wasn't Tor reading it?

### An empty pipe and a positive error

In `strace` I kept seeing the same request to read 32 bytes from a pipe. Every attempt came back with “Operation would block”. This was the pipe Tor's workers use to wake up the main thread.

The detail I'd missed was the sign. On this build of Haiku, `EAGAIN` was already negative. Returning `-errno` turned it into a positive number. To the loop draining the pipe, a positive result meant it had read some bytes. So it tried to drain the empty pipe again.

I fixed the error handling in that path. On the next run Tor reached 100% in ten seconds. Three seconds later both ORPort self-tests had passed. The Debian box completed TLS 1.3 over both address families.

I built Tor from source on Kondoru. If you use HaikuPorts, [Ali](https://claire.shoryuken.me/) from ClaireNET submitted the [POSIX errno fix](https://github.com/haikuports/haikuports/pull/15111). Thanks to OscarL and Begasus for the review and merge.

Haiku's privilege separation is limited. I use a default-deny firewall at the provider, restrict administrative access to a trusted host and run Tor under a separate account. I also check file integrity and keep encrypted backups off the machine. I still treat this relay as experimental.

## GNU/Hurd · ShinobiSaboten

[Saboten][saboten] was already a FreeBSD relay. I wanted to keep the VPS, both addresses and the fingerprint. I started with a disposable identity in a 512 MB QEMU guest on the same machine. The guest had one emulated CPU. Even keeping its clock in step under load took some work.

A quiet test port worked. Opening the relay's usual port meant dealing with all the peers that already knew where to find Saboten. During a later trial I stopped FreeBSD's Tor, loaded the original identity in the guest and kept descriptor publication off. Both public reachability checks passed. Then the SSH checks started timing out.

### Reading the result after the guest stopped

I'd made the guest write each health check to disk. After recovery brought FreeBSD back, I read the stopped guest's disk without booting it again.

| Saved observation | Result |
| --- | ---: |
| Health checks completed | 21 |
| Elapsed time on the guest | 916 seconds |
| Increase in Tor's read counter | 20,165,364 bytes |
| Increase in Tor's write counter | 16,448,801 bytes |

Both counters were still moving at the last sample. Tor had passed its 15-minute test. SSH had apparently taken the afternoon off. I still needed a reliable way to manage the guest and shut it down cleanly.

[ClaireIS](https://metrics.1aeo.com/relay/1DFB48002708ED6C539D383B17FBCE5927C2BFC0/) was already reporting `GNU` in Onionoo, so I [asked Ali on tor-relays](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/K37RGBC57CPLGGXRJDIZSXUGITTEFP4Y/) about the setup. I also mentioned I needed another reason to spend my evenings reading socket code. Ali obliged with [four patches](https://github.com/ClaireNET-relays/Hurd/).

Two of them caught my eye. One raised pfinet's 4,096-entry IPv4 route cache limit. The other changed the error returned when a peer reset a connection before `accept()`. With `ENOTCONN`, Tor could close the listener over one abandoned connection.

The VirtIO work meant I could try Debian GNU/Hurd directly on the VPS. I nearly missed an IPv6 bug in the process. A static neighbour entry in the lab had let traffic through without exercising multicast neighbour discovery. I fixed multicast registration in the network driver and repeated the test with an empty neighbour cache.

On 11 December, Saboten booted GNU/Hurd from disk. I checked the original keys, tested the relay from outside over both addresses and enabled publication. Four directory authorities served the new descriptor with `Tor 0.4.9.18 on GNU`. I rebooted it again to check that it came back on its own.

## SerenityOS · ShinobiMidori

[Midori][midori] was running DragonFlyBSD in São Paulo. I started with [Ali's relay-scale work](https://github.com/ali-raheem/serenity/tree/91a4a542b30a3f753c7243583c393cfd2388316c) and rehearsed the move locally. I wanted to know if I could get away with the same single CPU and 1 GB of RAM.

The first thing I couldn't reach was the gateway.

### Thirty ARP requests

I reproduced the failure in a local VM. Frames could arrive before the network receive callback was installed. They went into the queue without the corresponding increase in the pending packet count. I counted 30 ARP requests and no IPv4 traffic.

I changed how the driver handled those early frames and cleaned up the outstanding requests. In the next local run I saw IPv4 traffic six milliseconds after the ARP exchange. That was enough to try another RAM boot on the VPS without touching DragonFly's disk.

### Both ports answered while the transfers stalled

I set up a copy of Midori on a private Tor network. One client used it as an IPv4 middle relay. Another reached it over IPv6 as its first hop. Both kept downloading the same 512 KiB file and checking its SHA-256.

The IPv6 side stalled after 328 transfers. Both listeners still answered probes.

I shortened the delayed ACK timer from 500 ms to 20 ms and adjusted how the stack counted segments. In the rerun the two clients finished 563 and 545 transfers respectively. That's 554 MiB of verified data in roughly five minutes on the private network. I wouldn't use those figures as a public bandwidth estimate.

### From the live image to disk

I took the live image off the VPS and checked that DragonFly still returned the original fingerprint. The disk build then exposed a boot crash I'd never seen in the RAM tests. Caching the boot mode earlier in kernel startup fixed it. I rehearsed two disk boots with a throwaway identity.

For the real move I had a snapshot and an encrypted backup. I kept the relay keys out of the ISO. With the old service stopped, I checked the identity against the backup before installing. Midori now boots SerenityOS from disk with the ISO detached. SystemServer starts Tor under its own account.

{{< post-figure src="images/posts/haiku-hurd-serenity/midori-bootstrap.jpg" alt="Midori's SerenityOS console showing both ORPort reachability checks and Tor reaching 100 percent bootstrap" class="post-figure--terminal" >}}
13 December 2026, UTC. Both ORPort self-tests passed at 04:15:53. Tor finished bootstrapping at 04:16:10.
{{< /post-figure >}}

I connected from outside and checked the identity certificate Tor sent back over each address. Both matched the fingerprint I'd recorded on DragonFly. Two directory authorities, tor26 and gabelmoo, served the same signed [server descriptor](https://spec.torproject.org/dir-spec/server-descriptor-format.html). Its platform line read `Tor 0.4.9.18 on SerenityOS`.

### What happened after bootstrap

The 04:00 UTC consensus still pointed to Midori's DragonFlyBSD descriptor. I checked again with tor26 and gabelmoo. Neither copy of the 06:00 consensus included Midori's fingerprint.

The [1AEO operator page](https://web.archive.org/web/20261213062956/https://metrics.1aeo.com/relays.brokenbotnet.com/) showed Midori as **UP** on **SerenityOS** in its 06:15 UTC update. At 06:43 I tried both addresses again. TCP connected in about 400 ms on each. I gave TLS 30 seconds and got no handshake on either one.

Midori showed up in the consensus again later. The timeout looked familiar after Kondoru, though I don't know whether the two had the same cause.

## Ten operating systems

Saboten and Midori kept their fingerprints through both moves. [Kaimon](https://metrics.1aeo.com/relay/0EEE0B1EED5E35E1E3F2575CD0AFF160925FA63F/) still runs FreeBSD and [Okami](https://metrics.1aeo.com/relay/38FF19F5014E110F196D4AEB81189B375EDA4530/) still runs DragonFlyBSD, so the fleet grew from eight operating systems to ten on the same machines.

{{< post-figure src="images/posts/haiku-hurd-serenity/os-polyglots-top-three-2026-12-13.png" alt="First in 1AEO's OS Polyglots with ten operating systems and nine non-Linux relays" class="post-figure--terminal" >}}
[1AEO](https://web.archive.org/web/20261213062826/https://metrics.1aeo.com/misc/aroi-leaderboards#platform_breadth) called me a *Polyglot Legend* on 13 December 2026. I still check my notes before restarting Tor.
{{< /post-figure >}}

{{< post-figure src="images/posts/haiku-hurd-serenity/diversity-top-three-2026-12-13.png" alt="First in Diversity All-Rounders with a score of 88 out of 100 and the Diversity Legend title" class="post-figure--terminal" >}}
On [13 December 2026](https://web.archive.org/web/20261213062956/https://metrics.1aeo.com/relays.brokenbotnet.com/) 1AEO counted 17 public relays across 16 countries and 12 autonomous systems. I kept the [18 December tables alongside July’s rankings]({{< relref "posts/linux-bsd-sunos.md" >}}#how-the-fleet-has-changed).
{{< /post-figure >}}

{{< post-figure src="images/posts/haiku-hurd-serenity/non-linux-top-three-2026-12-18.png" alt="1AEO Non-Linux Powerhouses on 18 December 2026, with Shinobi Relays third and 14 relays classified as non-Linux." class="post-figure--terminal" >}}
Five days later, 1AEO put us third in Non-Linux Powerhouses. I wrote about [why the count went from nine to fourteen]({{< relref "posts/shinobi-platforms.md" >}}#where-the-cicada-turned-up-next) when Kaede got its cicada.
{{< /post-figure >}}

I'm keeping that 512 KiB file around for the next relay I move. If I'd stopped at the port checks, I'd have missed the IPv6 stall entirely.

If these notes helped you get a relay running, I'd love to hear what you tried. [Donations]({{< relref "donate.md" >}}) are always appreciated and go towards the servers and bandwidth that keep these relays online.

[kondoru]: https://metrics.1aeo.com/relay/CFF616271A0DD35972178EAADA4EEB7BAD46FB57/
[saboten]: https://metrics.1aeo.com/relay/BE4BC9C6B08AA3124D1ABFA2B1DBE08755D8719B/
[midori]: https://metrics.1aeo.com/relay/01DBD999270E5F730AF584BAA89E8328E0F3947F/
