---
title: "Tor-relays beheren op Linux, BSD en SunOS"
seo_title: "Tor-relays beheren op Linux, BSD en SunOS"
date: 2026-04-07
lastmod: 2026-12-18T22:13:00+09:00
description: "Hoe ik Tor bouw, herstart en herstel op Debian, Alpine, FreeBSD, OpenBSD, NetBSD, DragonFlyBSD, MidnightBSD en OmniOS."
summary: "Een NetBSD-chroot, twee routeringstabellen op MidnightBSD en een verkeerd afgelopen rechtencontrole op FreeBSD omdat ik root was."
image: "images/posts/linux-bsd-sunos/cover.jpg"
image_alt: "Een zwarte kat slaapt op drie monitors met een pinguïn, de BSD-daemon en een opkomende zon"
thumbnail: "images/posts/linux-bsd-sunos/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "linux", "BSD", "MidnightBSD", "SunOS", "operations", "self-hosting"]
toc: true
draft: false
---

Op FreeBSD voerde ik een configuratiecontrole uit als root. Tor klaagde dat het geen toegang kreeg tot de gegevensmap. De map was eigendom van `_tor`, precies zoals ik bedoeld had. Ik had alleen het serviceaccount niet meegenomen in de controle.

Op NetBSD leverden drie opstartinstellingen me twee verschillende antwoorden op. De laatste instelling wees naar 0.4.9.17. Het proces dat al die tijd vrolijk had gedraaid, liep twee patchreleases achter.

Dat zijn precies de dingen die ik tegenwoordig opschrijf. Wanneer er een nieuwe Tor-release verschijnt, moet ik weten welk binair bestand draait, welk bestand na een herstart wordt gestart en waar die specifieke relay zijn sleutels bewaart.

{{< post-figure src="images/posts/linux-bsd-sunos/cover.jpg" alt="Een zwarte kat slaapt op drie monitors met een pinguïn, de BSD-daemon en een opkomende zon" class="post-figure--wide" >}}
MidnightBSD is voor de kat.
{{< /post-figure >}}

## Waar ik eerst kijk

Dit zijn de indelingen die ik op [Shinobi Relays](https://relays.brokenbotnet.com/) gebruik. Een build uit broncode, een pakket of een lokaal opstartscript kan dezelfde bestanden op verschillende plaatsen neerzetten. Voor een nieuwe build controleer ik de draaiende service en de effectieve gegevensmap.

| Platform | Service | Tor-gebruiker | torrc | Gegevens / sleutels |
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

## Linux · Wie is eigenaar van het proces? {#linux--who-owns-the-process}

Mijn Debian-relays draaien onder `systemd` als `debian-tor`. Op Alpine draait [Tor Guard Relay]({{< relref path="posts/tor-relays-project.md" lang="en" >}}) in Docker als `tor`. In de tabel lijken de paden identiek. Bij Alpine bevinden die paden zich echter in de container.

Als ik een container vervang, controleer ik welk volume op `/var/lib/tor` is aangekoppeld. Een perfect gezonde nieuwe container met een lege gegevensmap kan zonder problemen een nieuwe identiteit genereren. Dat is een bijzonder vervelende manier om te ontdekken dat je het verkeerde volume hebt aangekoppeld.

Op Debian controleer ik het startcommando van de unit en het uitvoerbare bestand achter de draaiende PID. Ik bouw de vervanging terwijl de bestaande relay nog verkeer verwerkt. De herstart kan wachten totdat het nieuwe binaire bestand door zijn configuratiecontrole heen is.

## FreeBSD · Controleren met de juiste gebruiker {#freebsd--check-as-the-right-user}

Op [ShinobiKaimon](https://metrics.1aeo.com/relay/0EEE0B1EED5E35E1E3F2575CD0AFF160925FA63F/) meldde de pakketbeheerder dat Tor op 0.4.9.11 was vastgezet. Ik was op dat moment 0.4.9.18 vanuit broncode aan het bouwen. Beide uitspraken klopten zodra ik naar het uitvoerbare bestand in de rc.d-service keek.

Daarna kreeg ik de rechtenfout uit het begin van dit artikel. De eigenaar van de bestanden veranderen zou een werkende configuratie hebben stukgemaakt. Het was nuttiger de argumenten die ik met de hand had opgegeven te vergelijken met die waarmee de service `_tor` kiest.

## OpenBSD · Waar het account verandert {#openbsd--where-the-account-changes}

Mijn OpenBSD-build staat in `/usr/local/bin` en leest `/etc/tor/torrc`. Hier staat `User _tor` in de configuratie zelf. Ik voer de controle uit via `doas` en laat Tor dezelfde gebruikers- en groepswissels maken die het bij het opstarten ook doet. De controle als een al ongeprivilegieerde gebruiker starten, kan op die overgang stuklopen.

Ik gebruik `rcctl` voor het beheer van de service. Het PID-bestand van deze machine staat in `/var/tor`.

## NetBSD · Wat komt er werkelijk terug? {#netbsd--what-would-actually-come-back}

In het rc.d-script van [ShinobiHishoken](https://metrics.1aeo.com/relay/5F926760730D0229C2F2D16D0DE0E8A3C2682ED1/) werd bovenaan een commando ingesteld, vervolgens de lokale configuratie ingelezen en verderop een ander commando ingesteld. Zelfs de servicestatuscontrole sprak het draaiende proces tegen. Ik stopte de upgrade daar om het live commando met het opstartscript te vergelijken.

Voor het herstel zat het belangrijkste detail in `/var/chroot/tor/keys`. Een back-up van alleen `/var/db/tor` zou de sleutels die ik nodig had om Hishokens fingerprint te behouden, hebben gemist.

## DragonFlyBSD · IPv6 terugkrijgen na een herstart {#dragonflybsd--getting-ipv6-back-after-a-reboot}

Voor de buildafhankelijkheden gebruik ik Ravenports en ik compileer Tor vanuit broncode. Een groot deel van de mapindeling is herkenbaar vanuit FreeBSD. De verschillen werden zichtbaar toen ik wilde zorgen dat een IPv6-tunnel bij het opstarten weer in de lucht kwam.

Op deze host gebruikt het routecommando `-inet6`. Ik houd de tunnelinstellingen in een apart opstartscript en controleer de route opnieuw na een herstart. Een interface die ik met de hand heb geactiveerd, zegt me weinig over wat er bij de volgende start van de VPS gebeurt.

## MidnightBSD · Twee routeringstabellen voor Kuma {#midnightbsd--two-routing-tables-for-kuma}

[ShinobiKuma](https://metrics.1aeo.com/relay/576E77EE584906041FF504592E5C51EE471707A2/) draaide vroeger op Debian. Op MidnightBSD wilde ik dat Tor de Hurricane Electric-tunnel gebruikte terwijl de host zijn providerroutes behield. Ik bracht ze onder in aparte routeringstabellen, op dit systeem FIB's genoemd.

| Routeringstabel | Waarvoor ik hem gebruik |
| --- | --- |
| FIB 0 | De normale IPv4- en IPv6-standaardroutes van de host |
| FIB 1 | De voor Tor geselecteerde routeringstabel, inclusief de IPv6-tunnel |

Na een upgrade controleer ik de FIB van het **draaiende Tor-proces**. Iets pingen vanuit mijn login-shell zou de standaardroute van de host testen.

Voor 0.4.9.18 had `mport` geen pakketupdates voor me. Mijn build uit broncode had nog een expliciete OpenSSL-prefix nodig, omdat ik om statische OpenSSL had gevraagd. Nadat de build was geslaagd, konden de eerste paar statuscontroles na de herstart het nieuwe proces niet bevestigen. Daarna verscheen het onder `tor`, met een listener op elk adres. Ik behield het vorige servicebestand totdat ik het nieuwe proces en zijn routes had gecontroleerd.

## OmniOS · Volg de SMF-service {#omnios--follow-the-smf-service}

Op [ShinobiShishi](https://metrics.1aeo.com/relay/A24D263E817AA29F4E1F210AC519EF590DB443CD/) begin ik met twee commando's.

```sh
svcs -p svc:/network/tor:default
svcprop -p start/exec svc:/network/tor:default
```

Het eerste geeft me de servicestatus en PID. Het tweede vertelt me wat de Service Management Facility geconfigureerd is om te starten. Als ik `tor --version` uitvoer op dat pad, weet ik wat er op schijf staat. Heb ik het bestand net vervangen, dan moet ik nog steeds controleren wanneer het proces gestart is en wat het bij het opstarten heeft gelogd.

Ik houd ook aantekeningen bij over `gtar`, `gmake` en de zoekpaden voor bibliotheken bij deze build. Zo hoef ik ze niet elke keer opnieuw te ontdekken als ik achter een illumos-shell zit.

## Wat ik buiten Tor controleer

Ik houd het beheer gescheiden van het account waaronder Tor draait. Op de Alpine-machines regelt de host SSH en de firewall. De container heeft alleen schrijfrechten nodig op zijn eigen runtimebestanden, logs en gegevens. Een wijziging van de Docker-poorttoewijzingen is reden om de host opnieuw van buitenaf te controleren.

Voor pakketfiltering gebruik ik PF op FreeBSD, DragonFlyBSD en OpenBSD, NPF op NetBSD en IPFilter op OmniOS. Ik controleer de IPv6-kant afzonderlijk. Een werkende IPv4-regel vertelt me niets over welke services via IPv6 bereikbaar zijn.

## Wat ik bij de back-ups bewaar

Ik noteer de oude fingerprint, de servicedefinitie, waar de identiteitssleutels en familiesleutels staan en hoe ik het vorige uitvoerbare bestand kan terugplaatsen. De back-ups zijn versleuteld en worden buiten de relay bewaard. Waar mogelijk verifieer ik de ondertekende broncode-checksum en rond ik de build af vóór het onderhoudsvenster. Ik stop het oude proces voordat ik een identiteit naar een andere installatie verplaats.

Daarna controleer ik bootstrap, maak ik over elk geadverteerd adres een Tor-verbinding en vergelijk ik de fingerprint. Ik zoek de nieuwe descriptor in de directories en controleer alles opnieuw na een herstart. De [broncode-updatebot]({{< relref path="posts/tor-source-update.md" lang="en" >}}) beheert de vastgezette broncodeversie voor het containerproject. De native upgrades doe ik nog altijd afzonderlijk.

## Hoe de vloot is veranderd {#how-the-fleet-has-changed}

Ik heb deze twee screenshots uit juli 2026 bewaard omdat zes besturingssystemen destijds als veel voelden. Bij elke nieuwe build waardeer ik de raad van het Tor Project om een systeem te kiezen waarop ik de weg weet steeds meer.[^tor-platform-diversity]

<div class="post-figure-pair">
{{< post-figure src="images/posts/linux-bsd-sunos/aroi-champion-rankings.png" alt="AROI Champion Rankings vermeldt acht posities voor relays.brokenbotnet.com, waaronder eerste voor Diversity All-Rounder en OS Polyglot" >}}
Acht AROI Champion-posities voor relays.brokenbotnet.com, waaronder eerste voor totale diversiteit en spreiding over besturingssystemen.
{{< /post-figure >}}
{{< post-figure src="images/posts/linux-bsd-sunos/aroi-os-polyglot-ranking.png" alt="De tabel AROI OS Polyglots plaatst relays.brokenbotnet.com eerste met zes verschillende besturingssystemen" >}}
In deze momentopname plaatst de OS Polyglots-ranglijst relays.brokenbotnet.com eerste voor platformspreiding.
{{< /post-figure >}}
</div>

Op 13 december telde de [operatorpagina van 1AEO](https://web.archive.org/web/20261213062956/https://metrics.1aeo.com/relays.brokenbotnet.com/) tien besturingssystemen. Ik heb beschreven [hoe ik Tor aan de praat kreeg op Haiku, GNU/Hurd en SerenityOS]({{< relref path="posts/haiku-hurd-serenity.md" lang="en" >}}), inclusief de keer dat Tor een test afrondde terwijl ik buitengesloten was van het gastsysteem.

Op 18 december 2026 telden [de tabellen van 1AEO](https://metrics.1aeo.com/misc/aroi-leaderboards#platform_breadth) 15 Tor-platformnamen. Het verschil zit in [de vijf namen op de relaykaarten]({{< relref path="posts/shinobi-utsusemi.md" lang="en" >}}#the-other-four-icons). Voor upgrades houd ik nog altijd aantekeningen bij voor tien besturingssystemen.

{{< post-figure src="images/posts/linux-bsd-sunos/os-polyglots-2026-12-18.png" alt="OS Polyglots op 18 december 2026. Shinobi Relays staat eerste met 15 platformnamen en een bandbreedtecapaciteit van 236.8 Mbit/s." class="post-figure--terminal" >}}
OS Polyglots, 18 december 2026. Drie van de 17 openbare relays rapporteerden Linux. Elk van de andere 14 rapporteerde een andere platformnaam.
{{< /post-figure >}}

{{< post-figure src="images/posts/linux-bsd-sunos/non-linux-powerhouses-2026-12-18.png" alt="Non-Linux Powerhouses op 18 december 2026. Shinobi Relays staat derde met 14 vermeldingen die als niet-Linux zijn geclassificeerd." class="post-figure--terminal" >}}
Op de derde en de vierde rij staat allebei 14. Deze tabel telt relays, die erboven telt verschillende namen.
{{< /post-figure >}}

{{< post-figure src="images/posts/linux-bsd-sunos/diversity-2026-12-18.png" alt="Diversity All-Rounders op 18 december 2026. Eerste plaats met 88 punten, 16 landen, 15 platformnamen, 12 autonome systemen en 17 relays." class="post-figure--terminal" >}}
De [diversiteitsscore]({{< relref path="posts/diversity-first.md" lang="en" >}}) bleef op 88 van de 100. De relays waren nog steeds verspreid over dezelfde 16 landen en 12 autonome systemen.
{{< /post-figure >}}

## Bronnen

[^tor-platform-diversity]: Tor Project, [“Technical Considerations: Choosing an Operating System”](https://web.archive.org/web/20260520034931/https://community.torproject.org/relay/technical-considerations/).

- Tor Project, [“How to Verify Tor Source Code”](https://web.archive.org/web/20260611184227/https://support.torproject.org/little-t-tor/getting-started/verifying/#bsd-linux)
- Tor Project, [“Expectations for Relay Operators”](https://web.archive.org/web/20260529215252/https://community.torproject.org/policies/relays/expectations-for-relay-operators/)
