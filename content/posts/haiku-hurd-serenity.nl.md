---
title: "Tor-relays draaien op Haiku, GNU/Hurd en SerenityOS"
seo_title: "Tor-relays draaien op Haiku, GNU/Hurd en SerenityOS"
date: 2026-12-13T15:15:00+09:00
lastmod: 2026-12-18T22:13:00+09:00
description: "Drie Tor-relays in Santiago, Mexico-Stad en São Paulo. Hoe ik een vastgelopen worker-pipe opspoorde, de resultaten van een Hurd-test terughaalde en Midori naar SerenityOS verhuisde."
summary: "Op Haiku bereikte Tor 100% en reageerde het niet meer. Op Hurd reageerde SSH niet meer, terwijl Tor doorging. Daarna probeerde ik SerenityOS."
image: "images/posts/haiku-hurd-serenity/cover.jpg"
image_alt: "Een condor vliegt langs een maan in de vorm van een ui boven drie terminals met een Haiku-blad, een gnoe en de SerenityOS Ladyball"
thumbnail: "images/posts/haiku-hurd-serenity/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "Haiku", "GNU/Hurd", "SerenityOS", "operations"]
toc: true
draft: false
---

Ik had twee terminals open. Op de Haiku-machine had Tor net `Bootstrapped 100% (done): Done` getoond. Vanaf een Debian-machine kon ik via zowel IPv4 als IPv6 verbinding maken met de relay. En daarna zat ik maar op de TLS-handshake te wachten tot die een time-out gaf.

Een paar dagen later had ik op GNU/Hurd het tegenovergestelde probleem. Ik kon niet eens meer via SSH naar binnen om te zien of Tor nog draaide. Tor had de hele test afgerond en de resultaten op schijf achtergelaten.

{{< post-figure src="images/posts/haiku-hurd-serenity/cover.jpg" alt="Een condor boven drie terminals op een heuvel met een Haiku-blad, een gnoe en de SerenityOS Ladyball" class="post-figure--wide" >}}
[Kondoru](https://metrics.1aeo.com/relay/CFF616271A0DD35972178EAADA4EEB7BAD46FB57/) in Santiago, [Saboten](https://metrics.1aeo.com/relay/BE4BC9C6B08AA3124D1ABFA2B1DBE08755D8719B/) in Mexico-Stad en [Midori](https://metrics.1aeo.com/relay/01DBD999270E5F730AF584BAA89E8328E0F3947F/) in São Paulo. Rechts staat de [Ladyball](https://man.serenityos.org/man1/Applications/About.html) van Katalin Kult: de eigen draai van SerenityOS aan yin en yang.
{{< /post-figure >}}

Ik had [Tor al draaien op Linux, verschillende BSD's en SunOS]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}}). Ik wilde zien wat er stuk zou gaan als ik de onderliggende netwerkstack veranderde.

## Haiku · ShinobiKondoru

[Kondoru][kondoru] is vernoemd naar de Andescondor. Een tijdje kende ik hem beter aan de getallen **14, 45 en 100**.

Bij 14% was Tor een handshake aan het onderhandelen met een relay. Ik stelde de non-blocking-modus expliciet in met `fcntl`. Bij 45% had ik een gecachete consensus en precies nul van de 9.551 microdescriptors die Tor wilde hebben. Het uitschakelen van Libevents `poll`-backend hielp een verse client helemaal door bootstrap heen. Ik heb die workaround in de build behouden en kan dus niet zeggen of hij na de andere fixes nog nodig was.

Daarna kwam het probleem bij 100%. De externe TLS-client had zijn ClientHello verstuurd. Waarom las Tor het niet?

### Een lege pipe en een positieve foutcode

In `strace` zag ik telkens hetzelfde verzoek om 32 bytes uit een pipe te lezen. Elke poging eindigde met “Operation would block”. Dit was de pipe waarmee de workers van Tor de hoofdthread wakker maken.

Het detail dat ik had gemist, was het voorteken. Op deze build van Haiku was `EAGAIN` al negatief. Door `-errno` terug te geven, werd het een positief getal. Voor de lus die de pipe leeglas, betekende een positief resultaat dat er bytes waren gelezen. Dus probeerde hij de lege pipe nog een keer leeg te lezen.

Ik repareerde de foutafhandeling op dat pad. Bij de volgende uitvoering bereikte Tor 100% in tien seconden. Drie seconden later waren beide ORPort-zelftests geslaagd. De Debian-machine voltooide TLS 1.3 via beide adresfamilies.

Ik bouwde Tor op Kondoru vanuit broncode. Als je HaikuPorts gebruikt: [Ali](https://claire.shoryuken.me/) van ClaireNET heeft de [POSIX errno-fix](https://github.com/haikuports/haikuports/pull/15111) ingediend. Dank aan OscarL en Begasus voor de review en merge.

De privilegescheiding in Haiku is beperkt. Ik gebruik een default-deny-firewall bij de provider, beperk beheerstoegang tot een vertrouwde host en laat Tor onder een apart account draaien. Ik controleer ook de bestandsintegriteit en bewaar versleutelde back-ups buiten de machine. Ik beschouw deze relay nog steeds als experimenteel.

## GNU/Hurd · ShinobiSaboten

[Saboten][saboten] was al een FreeBSD-relay. Ik wilde de VPS, beide adressen en de fingerprint behouden. Ik begon met een wegwerpidentiteit in een QEMU-gast met 512 MB op dezelfde machine. De gast had één geëmuleerde CPU. Zelfs de klok onder belasting synchroon houden kostte wat werk.

Een rustige testpoort werkte. De gebruikelijke relaypoort openen betekende omgaan met alle peers die al wisten waar ze Saboten konden vinden. Tijdens een latere proef stopte ik Tor op FreeBSD, laadde ik de oorspronkelijke identiteit in de gast en hield ik de descriptorpublicatie uitgeschakeld. Beide openbare bereikbaarheidscontroles slaagden. Daarna begonnen de SSH-controles time-outs te geven.

### Het resultaat lezen nadat de gast was gestopt

Ik had de gast elke healthcheck naar schijf laten schrijven. Nadat FreeBSD via herstel weer was opgestart, las ik de schijf van de gestopte gast zonder hem opnieuw te booten.

| Opgeslagen observatie | Resultaat |
| --- | ---: |
| Voltooide healthchecks | 21 |
| Verstreken tijd op de gast | 916 seconden |
| Toename van de leesteller van Tor | 20.165.364 bytes |
| Toename van de schrijfteller van Tor | 16.448.801 bytes |

Bij de laatste meting liepen beide tellers nog op. Tor was door de test van vijftien minuten heen. SSH had kennelijk een middagje vrij genomen. Ik had nog een betrouwbare manier nodig om de gast te beheren en netjes af te sluiten.

[ClaireIS](https://metrics.1aeo.com/relay/1DFB48002708ED6C539D383B17FBCE5927C2BFC0/) rapporteerde al `GNU` in Onionoo. Ik [vroeg Ali op tor-relays](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/K37RGBC57CPLGGXRJDIZSXUGITTEFP4Y/) hoe het was ingericht. Ik merkte ook op dat ik nog een reden nodig had om mijn avonden te besteden aan het lezen van socketcode. Ali kwam me tegemoet met [vier patches](https://github.com/ClaireNET-relays/Hurd/).

Twee ervan trokken mijn aandacht. De ene verhoogde de limiet van 4.096 vermeldingen in pfinets IPv4-routecache. De andere veranderde de foutcode die werd teruggegeven wanneer een peer een verbinding resette vóór `accept()`. Met `ENOTCONN` kon Tor de listener sluiten vanwege één afgebroken verbinding.

Dankzij het werk aan VirtIO kon ik Debian GNU/Hurd rechtstreeks op de VPS proberen. Daarbij miste ik bijna een IPv6-bug. Een statische buurvermelding in het lab had verkeer doorgelaten zonder multicast neighbour discovery te gebruiken. Ik repareerde de multicastregistratie in het netwerkstuurprogramma en herhaalde de test met een lege neighbourcache.

Op 11 december startte Saboten GNU/Hurd op vanaf schijf. Ik controleerde de oorspronkelijke sleutels, testte de relay vanaf buiten via beide adressen en schakelde publicatie in. Vier directoryautoriteiten leverden de nieuwe descriptor met `Tor 0.4.9.18 on GNU`. Ik startte hem nog een keer opnieuw op om te controleren of hij vanzelf terugkwam.

## SerenityOS · ShinobiMidori

[Midori][midori] draaide op DragonFlyBSD in São Paulo. Ik begon met [Ali's werk voor relays op grotere schaal](https://github.com/ali-raheem/serenity/tree/91a4a542b30a3f753c7243583c393cfd2388316c) en oefende de migratie lokaal. Ik wilde weten of dezelfde ene CPU en 1 GB RAM voldoende zouden zijn.

Het eerste waar ik niet bij kon, was de gateway.

### Dertig ARP-verzoeken

Ik reproduceerde de storing in een lokale VM. Frames konden binnenkomen voordat de netwerkreceive-callback geïnstalleerd was. Ze kwamen in de wachtrij terecht zonder de bijbehorende verhoging van het aantal wachtende pakketten. Ik telde 30 ARP-verzoeken en geen IPv4-verkeer.

Ik veranderde hoe het stuurprogramma met die vroege frames omging en ruimde de wachtende verzoeken op. Bij de volgende lokale uitvoering zag ik IPv4-verkeer zes milliseconden na de ARP-uitwisseling. Dat was genoeg om op de VPS nog een keer vanuit RAM op te starten, zonder de DragonFly-schijf aan te raken.

### Beide poorten antwoordden terwijl de overdrachten vastliepen

Ik zette een kopie van Midori op in een besloten Tor-netwerk. Eén client gebruikte hem als IPv4-middle-relay. Een andere bereikte hem via IPv6 als eerste hop. Beide bleven hetzelfde bestand van 512 KiB downloaden en controleerden de SHA-256 ervan.

Aan IPv6-kant liep het na 328 overdrachten vast. Beide listeners bleven op de metingen reageren.

Ik verkortte de delayed ACK-timer van 500 ms naar 20 ms en paste aan hoe de stack segmenten telde. Bij de herhaling voltooiden de twee clients respectievelijk 563 en 545 overdrachten. Dat is 554 MiB geverifieerde data in ongeveer vijf minuten op het besloten netwerk. Ik zou die cijfers niet gebruiken als schatting van de openbare bandbreedte.

### Van live-image naar schijf

Ik verwijderde de live-image van de VPS en controleerde of DragonFly nog de oorspronkelijke fingerprint teruggaf. De schijfbuild bracht vervolgens een opstartcrash aan het licht die ik bij de RAM-tests nooit had gezien. De opstartmodus eerder tijdens het starten van de kernel cachen, loste het op. Ik oefende twee boots vanaf schijf met een wegwerpidentiteit.

Voor de echte verhuizing had ik een snapshot en een versleutelde back-up. Ik hield de relaysleutels buiten het ISO-bestand. Nadat de oude service was gestopt, controleerde ik voor de installatie de identiteit aan de hand van de back-up. Midori start SerenityOS nu vanaf schijf op, met de ISO losgekoppeld. SystemServer start Tor onder zijn eigen account.

{{< post-figure src="images/posts/haiku-hurd-serenity/midori-bootstrap.jpg" alt="De SerenityOS-console van Midori toont beide ORPort-bereikbaarheidscontroles en Tor dat honderd procent bootstrap bereikt" class="post-figure--terminal" >}}
13 december 2026, UTC. Beide ORPort-zelftests slaagden om 04:15:53. Tor was klaar met bootstrap om 04:16:10.
{{< /post-figure >}}

Ik maakte van buitenaf verbinding en controleerde het identiteitscertificaat dat Tor via elk adres terugstuurde. Beide kwamen overeen met de fingerprint die ik op DragonFly had genoteerd. Twee directoryautoriteiten, tor26 en gabelmoo, leverden dezelfde ondertekende [serverdescriptor](https://spec.torproject.org/dir-spec/server-descriptor-format.html). Op de platformregel stond `Tor 0.4.9.18 on SerenityOS`.

### Wat er na bootstrap gebeurde

De consensus van 04:00 UTC verwees nog naar Midori's DragonFlyBSD-descriptor. Ik controleerde opnieuw bij tor26 en gabelmoo. Geen van beide kopieën van de consensus van 06:00 bevatte Midori's fingerprint.

De [operatorpagina van 1AEO](https://web.archive.org/web/20261213062956/https://metrics.1aeo.com/relays.brokenbotnet.com/) toonde Midori als **UP** op **SerenityOS** in de update van 06:15 UTC. Om 06:43 probeerde ik beide adressen opnieuw. TCP maakte bij beide binnen ongeveer 400 ms verbinding. Ik gaf TLS 30 seconden en kreeg op geen van beide een handshake.

Midori dook later weer op in de consensus. Na Kondoru kwam de time-out me bekend voor, al weet ik niet of beide dezelfde oorzaak hadden.

## Tien besturingssystemen

Saboten en Midori behielden hun fingerprints bij beide verhuizingen. [Kaimon](https://metrics.1aeo.com/relay/0EEE0B1EED5E35E1E3F2575CD0AFF160925FA63F/) draait nog steeds FreeBSD en [Okami](https://metrics.1aeo.com/relay/38FF19F5014E110F196D4AEB81189B375EDA4530/) nog DragonFlyBSD. Zo groeide de vloot van acht naar tien besturingssystemen, op dezelfde machines.

{{< post-figure src="images/posts/haiku-hurd-serenity/os-polyglots-top-three-2026-12-13.png" alt="Eerste plaats bij OS Polyglots van 1AEO met tien besturingssystemen en negen niet-Linux-relays" class="post-figure--terminal" >}}
[1AEO](https://web.archive.org/web/20261213062826/https://metrics.1aeo.com/misc/aroi-leaderboards#platform_breadth) noemde me op 13 december 2026 een *Polyglot Legend*. Ik kijk nog steeds in mijn aantekeningen voordat ik Tor herstart.
{{< /post-figure >}}

{{< post-figure src="images/posts/haiku-hurd-serenity/diversity-top-three-2026-12-13.png" alt="Eerste plaats bij Diversity All-Rounders met een score van 88 van de 100 en de titel Diversity Legend" class="post-figure--terminal" >}}
Op [13 december 2026](https://web.archive.org/web/20261213062956/https://metrics.1aeo.com/relays.brokenbotnet.com/) telde 1AEO 17 openbare relays verspreid over 16 landen en 12 autonome systemen. Ik heb de [tabellen van 18 december naast de ranglijsten van juli]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}}#how-the-fleet-has-changed) bewaard.
{{< /post-figure >}}

{{< post-figure src="images/posts/haiku-hurd-serenity/non-linux-top-three-2026-12-18.png" alt="1AEO Non-Linux Powerhouses op 18 december 2026, met Shinobi Relays derde en 14 als niet-Linux geclassificeerde relays." class="post-figure--terminal" >}}
Vijf dagen later plaatste 1AEO ons derde bij Non-Linux Powerhouses. Ik schreef over [waarom het aantal van negen naar veertien ging]({{< relref path="posts/shinobi-utsusemi.md" lang="en" >}}#where-the-cicada-turned-up-next) toen Kaede zijn cicade kreeg.
{{< /post-figure >}}

Ik bewaar dat bestand van 512 KiB voor de volgende relay die ik verhuis. Als ik na de poortcontroles was gestopt, had ik de IPv6-stagnatie helemaal gemist.

Als deze aantekeningen je hebben geholpen een relay aan de praat te krijgen, hoor ik graag wat je hebt geprobeerd. [Donaties]({{< relref path="donate.md" lang="en" >}}) worden altijd gewaardeerd en gaan naar de servers en bandbreedte die deze relays online houden.

[kondoru]: https://metrics.1aeo.com/relay/CFF616271A0DD35972178EAADA4EEB7BAD46FB57/
[saboten]: https://metrics.1aeo.com/relay/BE4BC9C6B08AA3124D1ABFA2B1DBE08755D8719B/
[midori]: https://metrics.1aeo.com/relay/01DBD999270E5F730AF584BAA89E8328E0F3947F/
