---
title: "Waarom relaydiversiteit belangrijker is dan het aantal nodes"
seo_title: "Waarom diversiteit van Tor-relays belangrijker is dan het aantal nodes"
date: 2026-05-22
lastmod: 2026-12-18T22:13:00+09:00
description: "Waarom providers, autonome systemen, rechtsgebieden, besturingssystemen en adresfamilies zwaarder wegen dan een indrukwekkend totaal aan relays."
summary: "Twintig relays binnen één storingsdomein bieden niet dezelfde veerkracht als een kleinere vloot verspreid over werkelijk onafhankelijke netwerken en platforms."
image: "images/posts/diversity-first/cover.jpg"
image_alt: "Drie vuurtorens op verschillende eilanden schijnen door een storm heen"
thumbnail: "images/posts/diversity-first/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "diversity", "networking", "infrastructure"]
toc: true
draft: false
---

Het aantal nodes is gemakkelijk te begrijpen. Je kunt er ook gemakkelijk op optimaliseren met het verkeerde resultaat voor ogen.

Een dashboard met vierentwintig relays en bridges lijkt sterker dan een dashboard met twaalf. Die vergelijking zegt weinig als de grotere vloot geconcentreerd is bij één provider, in één autonoom systeem, in één rechtsgebied, op één besturingssysteem of binnen één administratief proces dat overal tegelijk kan uitvallen.

Capaciteit en diversiteit zijn verschillende eigenschappen. Een relay in een ondervertegenwoordigd netwerk kan de veerkracht alleen vergroten als hij stabiel, veilig en bereikbaar is en nuttig verkeer kan verwerken. Een bijzondere locatie maakt een onbetrouwbare relay niet goed.

{{< post-figure src="images/posts/diversity-first/cover.jpg" alt="Drie vuurtorens op verschillende eilanden schijnen door een storm heen" class="post-figure--wide" >}}
Een totaal aantal nodes kan concentratie verhullen. Diversiteit spreidt relays over onafhankelijke netwerken, locaties, systemen en beheerders.
{{< /post-figure >}}

## De naam van een provider is nog geen netwerk

Twee hostingbedrijven kunnen hun verkeer via hetzelfde autonome systeem routeren. Een reseller kan zich presenteren met een eigen winkel terwijl hij dezelfde upstream-infrastructuur gebruikt. Servers in verschillende steden kunnen nog altijd afhangen van hetzelfde control-plane, facturatieaccount, dezelfde DNS-provider, automatiseringscredentials, monitoringdienst of werkcomputer van de beheerder.

Providerdiversiteit moet daarom getoetst worden aan netwerkdiversiteit. Voordat ik een relay toevoeg, wil ik het volgende weten:

- Welk autonoom systeem kondigt het adres aan?
- Is de provider een reseller?
- Waar bevindt de server zich fysiek en juridisch?
- Draagt het netwerk al een groot deel van de Tor-capaciteit?
- Staat de provider de beoogde relayrol uitdrukkelijk toe?
- Is IPv6 native, via een tunnel beschikbaar of helemaal afwezig?

Het Tor Project raadt aan om bij de keuze van een host rekening te houden met diversiteit van autonome systemen en landen. Het adviseert ook om al sterk geconcentreerde netwerken te mijden wanneer er een redelijk alternatief is.[^tor-diversity]

Ik verifieer dat soort claims in plaats van de merknaam van een provider te vertrouwen. Relay Search en Onionoo tonen van openbare relays het adres, het autonome systeem, de flags, de eerste waarneming en de geobserveerde status. Eigendoms- en resellerrelaties moeten afzonderlijk worden uitgezocht. Het resultaat is een overzicht van afhankelijkheden, niet simpelweg een lijst bedrijfsnamen.

## Geografie is meer dan een vlag

Een landlabel kan verschillende afhankelijkheden verbergen. De facturatie van de server kan via een ander rechtsgebied lopen, het beheer via een bedrijf elders of de netwerkverbinding via een upstream-provider in een andere regio.

Geografische spreiding blijft wel waardevol. Regionale storingen, routeringsincidenten, natuurrampen, gerechtelijke bevelen en wijzigingen in het providerbeleid treffen niet alle locaties in gelijke mate. Het gaat er niet om vlaggen te verzamelen. Het gaat erom dat de vloot niet zomaar kan verdwijnen doordat de situatie in één regio verandert of één autoriteit een besluit neemt.

## Diversiteit in besturingssystemen heeft een prijs

In dezelfde richtlijnen merkt het Tor Project op dat BSD en andere niet-Linux-systemen de platformdiversiteit vergroten. Dat betekent niet dat elke relaybeheerder louter voor het cijfer een onbekend systeem moet inrichten.

Platformdiversiteit heeft nut wanneer de beheerder de systemen kan onderhouden. Elk systeem introduceert zijn eigen:

- Installatietraject via pakketten of builds uit broncode.
- Servicebeheer.
- Privilege- en gebruikersmodel.
- Firewallsyntaxis.
- Conventies voor de gegevensmap.
- Upgrade- en rollbackprocedure.
- Gedrag bij storingen na een herstart.

Een verwaarloosde BSD-relay is niet beter dan een zorgvuldig onderhouden Linux-relay. Diversiteit moet ook gepaard gaan met operationele kennis.

## Diversiteit in adresfamilies is geen afvinkvakje

IPv6 kan de afhankelijkheid van het IPv4-traject verminderen, maar alleen als het de dagelijkse praktijk doorstaat. Een geconfigureerd adres dat na een herstart verdwijnt, voegt kwetsbaarheid toe in plaats van veerkracht.

Voor elke relay houd ik bij of IPv6 native is of via een tunnel loopt, hoe het hersteld wordt en of Tor de beoogde ORPort kan publiceren en bereiken. Shinobi Relays vermeldt momenteel {{< project-stat key="ipv6-enabled" >}} relays en bridges waarop IPv6 geconfigureerd is, maar het zinvolle cijfer is hoeveel daarvan na onderhoud en storingen bereikbaar blijven.

## Niet elke rol moet alle afhankelijkheden delen

Bridges, middle-relays, guard-kandidaten en exits zijn aan verschillende risico's blootgesteld.

Een bridge publiceren vanaf een adres dat al aan een openbare relay is gekoppeld, vermindert het nut van die bridge voor gebruikers die met censuur te maken hebben. Exitrelays hebben te maken met providerbeleid en misbruikmeldingen waar middle-relays minder aan blootstaan. Een vloot die elke rol onder één account of provider onderbrengt, creëert een gemeenschappelijk administratief storingspunt.

Diversiteit in rollen vereist dus ook diversiteit in afhankelijkheden. Het volstaat niet om verschillende Tor-modi op verder identieke infrastructuur te draaien.

## Meet de geconfigureerde en de geobserveerde status afzonderlijk

Een inventaris telt wat er geconfigureerd is. Onionoo en de consensus laten zien wat het netwerk waarneemt. Geen van beide biedt een vervanging voor het andere.

Ik gebruik de inventaris voor eigendom, beoogde rol, besturingssysteem, regio en herstelinformatie. Netwerkgegevens gebruik ik voor bereikbaarheid, flags, eerste en laatste waarnemingen en de consensusstatus. Zo claim ik geen actieve rol alleen op grond van een configuratiebestand.

Een bruikbaar diversiteitsrapport moet deze vragen beantwoorden:

1. Hoeveel actieve openbare relays ziet het netwerk?
2. Hoeveel bridges ontbreken opzettelijk in dat overzicht?
3. Welke providers en autonome systemen worden gedeeld?
4. Welke besturingssystemen en servicemodellen worden gedeeld?
5. Welke relays zijn afhankelijk van hetzelfde account, dezelfde tunnel of hetzelfde onderhoudsproces?
6. Welk verlies zou een unieke regio, rol of platform uit de vloot verwijderen?

{{< post-figure src="images/posts/diversity-first/aroi-diversity-all-rounders.png" alt="De AROI Diversity All-Rounders-tabel plaatst relays.brokenbotnet.com bovenaan met dekking in vijftien landen, zes besturingssystemen en elf autonome systemen" class="post-figure--wide" >}}
Een [AROI-momentopname](https://web.archive.org/web/20260717142108/https://metrics.1aeo.com/misc/aroi-leaderboards.html#most_diverse) van midden juli 2026 noemt Shinobi Relays als eerste in het totaalbeeld van geografische, platform- en netwerkdiversiteit en de omvang van de vloot. De ranglijsten veranderen, maar de gemeten dimensies leveren meer informatie op dan alleen het aantal relays.
{{< /post-figure >}}

{{< post-figure src="images/posts/diversity-first/diversity-top-three-2026-12-18.png" alt="1AEO Diversity All-Rounders, 18 december 2026. Shinobi Relays staat eerste met 88 van de 100 punten, verspreid over 16 landen, 15 platformnamen, 12 autonome systemen en 17 openbare relays." class="post-figure--terminal" >}}
18 december 2026. De [volledige tabel]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}}#how-the-fleet-has-changed) laat zien hoezeer de netwerken achter de drie hoogste scores verschillen.
{{< /post-figure >}}

Tussen 13 en 18 december steeg het aantal [Tor-platformnamen]({{< relref path="posts/shinobi-utsusemi.md" lang="en" >}}) van tien naar vijftien. Mijn score bleef op 88. Als vrijdag een upstream-netwerk was uitgevallen, waren nog altijd dezelfde relays mee uitgevallen als de zondag ervoor. Dat is de vraag die ik belangrijk vind als ik een nieuwe host zoek.

De verwachtingen die Tor aan beheerders stelt, voegen daar een grens voor het hele netwerk aan toe: één operator hoort niet meer dan 20 procent van de totale exitcapaciteit of 10 procent van het totale consensusgewicht te beheersen.[^operator-expectations] Shinobi Relays zit ver onder die drempels, maar ze herinneren ons er terecht aan dat concentratie van operators net zo belangrijk is als concentratie van providers en platforms.

## Wat diversiteit niet bewijst

- Verschillende landen garanderen geen verschillende upstream-routes.
- Verschillende providernamen garanderen geen verschillende moederbedrijven of control-planes.
- Verschillende autonome systemen garanderen geen gescheiden facturatie, DNS, automatisering of monitoring.
- Verschillende besturingssystemen helpen niet als met één gestolen credential alle hosts kunnen worden gewijzigd.
- Bijzondere locaties maken instabiliteit, beperkte bandbreedte of slecht onderhoud niet goed.

## De betere vraag

In plaats van “Hoeveel relays kan ik erbij zetten?” vraag ik me af: “Welke gedeelde afhankelijkheid kan ik wegnemen?”

Soms is het antwoord een ander land. Soms een ander autonoom systeem, een provider met native IPv6, een niet-Linux-platform of een afzonderlijk beheerproces. Soms is het juiste antwoord betere monitoring en back-ups voor de relays die al draaien.

Het totale aantal nodes is nog altijd het publiceren waard. Maar behandel het als een inventariscijfer, niet als een score. De sterkere vloot is degene die gebruikers blijft bedienen als een provider, route, platform of rechtsgebied uitvalt.

## Bronnen

[^tor-diversity]: Tor Project, [“Technical Considerations: AS/Location Diversity and Choosing an Operating System”](https://web.archive.org/web/20260520034931/https://community.torproject.org/relay/technical-considerations/).
[^operator-expectations]: Tor Project, [“Expectations for Relay Operators”](https://web.archive.org/web/20260529215252/https://community.torproject.org/policies/relays/expectations-for-relay-operators/).

- Tor Project, [“Relay Search”](https://web.archive.org/web/20260707162626/https://metrics.torproject.org/rs.html)
- Tor Project, [“Onionoo Protocol”](https://web.archive.org/web/20260710132722/https://metrics.torproject.org/onionoo.html)
