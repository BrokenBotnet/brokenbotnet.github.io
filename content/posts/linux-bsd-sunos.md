---
title: "Operating Tor Relays on Linux, BSD, and SunOS"
seo_title: "Operating Tor Relays Across Linux, BSD, and SunOS"
date: 2026-04-07
lastmod: 2026-12-18T22:13:00+09:00
slug: "linux-bsd-sunos"
aliases:
  - "/2026/07/08/tor-relays-linux-bsd-sunos/"
  - "/2026/07/13/tor-relays-linux-bsd-sunos/"
description: "How I build, restart and recover Tor on Debian, Alpine, FreeBSD, OpenBSD, NetBSD, DragonFlyBSD, MidnightBSD and OmniOS."
summary: "A NetBSD chroot, two routing tables on MidnightBSD and a FreeBSD permissions check that failed because I was root."
image: "images/posts/linux-bsd-sunos/linux-bsd-sunos.jpg"
image_alt: "A black cat sleeps above three monitors showing a penguin, the BSD daemon and a rising sun"
thumbnail: "images/posts/linux-bsd-sunos/linux-bsd-sunos.jpg"
thumbnail_anchor: "Center"
thumbnail_fit: "cover-art"
tags: ["tor", "linux", "BSD", "MidnightBSD", "SunOS", "operations", "self-hosting"]
toc: true
draft: false
---

On FreeBSD I ran a configuration check as root and Tor complained that it couldn't access its data directory. The directory belonged to `_tor`, exactly as I'd intended. I'd left the service account out of the check.

On NetBSD, three startup settings gave me two different answers. The last setting pointed to 0.4.9.17. The process that had been happily running all along was two patch releases behind.

Those are the sorts of things I write down now. When a new Tor release turns up, I need to know which binary is running, which one will start after a reboot and where that particular relay keeps its keys.

{{< post-figure src="images/posts/linux-bsd-sunos/linux-bsd-sunos.jpg" alt="Three CRTs showing a penguin, the BSD daemon and a rising sun under a sleeping black cat" class="post-figure--wide" >}}
MidnightBSD gets the cat.
{{< /post-figure >}}

## Where I look first

These are the layouts I use on [Shinobi Relays](https://relays.brokenbotnet.com/). A source build, a package or a local startup script can put the same files in different places. Before a rebuild I check the running service and its effective data directory.

| Platform | Service | Tor user | torrc | Data / keys |
| --- | --- | --- | --- | --- |
| Debian | `systemd` | `debian-tor` | `/etc/tor/torrc` | `/var/lib/tor` (`keys/`) |
| Alpine | Docker | `tor` (UID 100) | `/etc/tor/torrc` | `/var/lib/tor` (`keys/`) |
| FreeBSD | `service` / rc.d | `_tor` | `/usr/local/etc/tor/torrc` | `/var/db/tor` |
| OpenBSD | `rcctl` | `_tor` | `/etc/tor/torrc` | `/var/tor` |
| NetBSD | rc.d | `tor` | `/usr/pkg/etc/tor/torrc` | `/var/db/tor`, `/var/chroot/tor/keys` |
| DragonFlyBSD | rc.d | `_tor` | `/usr/local/etc/tor/torrc` | `/var/db/tor` |
| MidnightBSD | rc.d | `tor` | `/usr/local/etc/tor/torrc` | `/var/lib/tor` |
| OmniOS / SunOS | SMF | `tor` | `/usr/local/etc/tor/torrc` | `/var/lib/tor` |
{class="platform-paths-table"}

## Linux · Who owns the process?

My Debian relays run under `systemd` as `debian-tor`. On Alpine I run [Tor Guard Relay]({{< relref "posts/tor-relays-project.md" >}}) in Docker as `tor`. The paths look identical in the table. On Alpine those paths are inside the container.

When I replace a container I check which volume is mounted at `/var/lib/tor`. A perfectly healthy new container with an empty data directory can happily create a new identity. That's a terrible way to discover you mounted the wrong volume.

On Debian I check the unit's startup command and the executable behind the running PID. I build the replacement while the existing relay is still serving traffic. The restart can wait until the new binary passes its configuration check.

## FreeBSD · Check as the right user

On [ShinobiKaimon](https://metrics.1aeo.com/relay/0EEE0B1EED5E35E1E3F2575CD0AFF160925FA63F/) the package manager reported that Tor was locked at 0.4.9.11. I was in the middle of building 0.4.9.18 from source. Both statements made sense once I looked at the executable in the rc.d service.

That permissions error at the top of this post came next. Changing ownership would have broken a working setup. The useful comparison was between the arguments I supplied by hand and the ones the service uses to select `_tor`.

## OpenBSD · Where the account changes

My OpenBSD build lives under `/usr/local/bin` and reads `/etc/tor/torrc`. Here the configuration itself includes `User _tor`. I run the check through `doas` and let Tor make the same user and group changes it makes at startup. Starting the check as an already unprivileged user can fail during that transition.

I use `rcctl` to manage the service. The PID file on this machine lives under `/var/tor`.

## NetBSD · What would actually come back?

[ShinobiHishoken](https://metrics.1aeo.com/relay/5F926760730D0229C2F2D16D0DE0E8A3C2682ED1/)'s rc.d script set one command near the top, read the local configuration and set another command further down. Even the service status check disagreed with the running process. I stopped the upgrade there to compare the live command with the startup script.

The more important detail for recovery was `/var/chroot/tor/keys`. A backup of `/var/db/tor` alone would have missed the keys I needed to keep Hishoken's fingerprint.

## DragonFlyBSD · Getting IPv6 back after a reboot

I use Ravenports for build dependencies and compile Tor from source. Much of the directory layout looks familiar from FreeBSD. The differences showed up when I tried to bring an IPv6 tunnel back at boot.

On this host the route command uses `-inet6`. I keep the tunnel setup in its own startup script and check the route again after reboot. An interface I brought up by hand tells me very little about what happens the next time the VPS starts.

## MidnightBSD · Two routing tables for Kuma

[ShinobiKuma](https://metrics.1aeo.com/relay/576E77EE584906041FF504592E5C51EE471707A2/) used to run Debian. On MidnightBSD I wanted Tor to use the Hurricane Electric tunnel while the host kept its provider routes. I put them in separate routing tables, called FIBs on this system.

| Routing table | What I use it for |
| --- | --- |
| FIB 0 | The host's normal IPv4 and IPv6 defaults |
| FIB 1 | The routing table selected for Tor, including the IPv6 tunnel |

After an upgrade I check the FIB of the **running Tor process**. Pinging something from my login shell would test the host's default route.

For 0.4.9.18, `mport` had no package updates for me. My source build still needed an explicit OpenSSL prefix because I'd asked for static OpenSSL. Once the build passed, the first few status checks after restart couldn't confirm the new process. Then it appeared under `tor` with a listener on each address. I kept the previous service file until I'd checked the new process and its routes.

## OmniOS · Follow the SMF service

On [ShinobiShishi](https://metrics.1aeo.com/relay/A24D263E817AA29F4E1F210AC519EF590DB443CD/) I start with two commands.

```sh
svcs -p svc:/network/tor:default
svcprop -p start/exec svc:/network/tor:default
```

The first gives me the service state and PID. The second tells me what the Service Management Facility is configured to launch. Running `tor --version` against that path tells me what's on disk. If I've just replaced the file, I still need to check when the process started and what it logged at startup.

I also keep notes on `gtar`, `gmake` and the library search paths for this build. It saves me having to rediscover them every time I sit down at an illumos shell.

## What I check outside Tor

I keep administration separate from the account that runs Tor. On the Alpine boxes the host handles SSH and the firewall. The container only needs write access to its own runtime files, logs and data. A change to the Docker port mappings is a reason to check the host from outside again.

For packet filtering I use PF on FreeBSD, DragonFlyBSD and OpenBSD, NPF on NetBSD and IPFilter on OmniOS. I check the IPv6 side separately. A working IPv4 rule tells me nothing about which services are reachable over IPv6.

## What I keep with the backups

I record the old fingerprint, the service definition, where the identity and family keys live and how to put the previous executable back. The backups are encrypted and kept off the relay. I verify the signed source checksum and build before the maintenance window whenever I can. I stop the old process before moving an identity to another installation.

Afterwards I check bootstrap, make a Tor connection over each advertised address and compare the fingerprint. I look for the new descriptor in the directories and check again after a reboot. The [source update bot]({{< relref "posts/tor-source-update.md" >}}) handles the container project's source pin. I still do the native upgrades separately.

## How the fleet has changed

I kept these two screenshots from July 2026 because six operating systems felt like a lot at the time. With every rebuild I appreciate the Tor Project's advice to choose a system I know my way around.[^tor-platform-diversity]

<div class="post-figure-pair">
{{< post-figure src="images/posts/linux-bsd-sunos/aroi-champion-rankings.png" alt="AROI Champion Rankings listing eight placements for relays.brokenbotnet.com, including first place for Diversity All-Rounder and OS Polyglot" >}}
Eight AROI Champion placements for relays.brokenbotnet.com, including first place for overall diversity and operating-system breadth.
{{< /post-figure >}}
{{< post-figure src="images/posts/linux-bsd-sunos/aroi-os-polyglot-ranking.png" alt="AROI OS Polyglots table ranking relays.brokenbotnet.com first with six distinct operating systems" >}}
The OS Polyglots ranking places relays.brokenbotnet.com first for platform breadth in this snapshot.
{{< /post-figure >}}
</div>

By 13 December the [1AEO operator page](https://web.archive.org/web/20261213062956/https://metrics.1aeo.com/relays.brokenbotnet.com/) counted ten operating systems. I wrote up [how I got Tor running on Haiku, GNU/Hurd and SerenityOS]({{< relref "posts/haiku-hurd-serenity.md" >}}), including the time Tor finished a test while I was locked out of the guest.

On 18 December 2026, [1AEO’s tables](https://metrics.1aeo.com/misc/aroi-leaderboards#platform_breadth) counted 15 Tor platform names. The difference is in [the five names on the relay cards]({{< relref "posts/shinobi-platforms.md" >}}#the-other-four-icons). For upgrades I still keep notes for ten operating systems.

{{< post-figure src="images/posts/linux-bsd-sunos/os-polyglots-2026-12-18.png" alt="OS Polyglots on 18 December 2026. Shinobi Relays ranks first with 15 platform names and 236.8 Mbit/s of bandwidth capacity." class="post-figure--terminal" >}}
OS Polyglots, 18 December 2026. Three of the 17 public relays reported Linux. Each of the other 14 reported a different platform name.
{{< /post-figure >}}

{{< post-figure src="images/posts/linux-bsd-sunos/non-linux-powerhouses-2026-12-18.png" alt="Non-Linux Powerhouses on 18 December 2026. Shinobi Relays places third with 14 entries classified as non-Linux." class="post-figure--terminal" >}}
The third and fourth rows both show 14. This table counts relays, whereas the one above counts distinct names.
{{< /post-figure >}}

{{< post-figure src="images/posts/linux-bsd-sunos/diversity-2026-12-18.png" alt="Diversity All-Rounders on 18 December 2026. First place with 88 points, 16 countries, 15 platform names, 12 autonomous systems and 17 relays." class="post-figure--terminal" >}}
The [diversity score]({{< relref "posts/diversity-first.md" >}}) stayed at 88 out of 100. The relays were still spread across the same 16 countries and 12 autonomous systems.
{{< /post-figure >}}

## References

[^tor-platform-diversity]: Tor Project, [“Technical Considerations: Choosing an Operating System”](https://web.archive.org/web/20260520034931/https://community.torproject.org/relay/technical-considerations/).

- Tor Project, [“How to Verify Tor Source Code”](https://web.archive.org/web/20260611184227/https://support.torproject.org/little-t-tor/getting-started/verifying/#bsd-linux)
- Tor Project, [“Expectations for Relay Operators”](https://web.archive.org/web/20260529215252/https://community.torproject.org/policies/relays/expectations-for-relay-operators/)
