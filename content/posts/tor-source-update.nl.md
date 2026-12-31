---
title: "Zo houd ik Tor Guard Relay up-to-date"
seo_title: "Tor Source Update – Tor-releases controleren voor Tor Guard Relay"
date: 2026-12-13T11:00:00+09:00
description: "Hoe Tor Source Update Tor 0.4.9.18 vond, het broncodearchief verifieerde en acht gepubliceerde images controleerde voordat er een pull request werd geopend."
summary: "Tor 0.4.9.18 stond al op de distributieserver voordat ik het op de downloadpagina zag. Mijn bot had een wijziging van twee regels klaarstaan ter beoordeling."
image: "images/posts/tor-source-update/cover.jpg"
image_alt: "Een opwindbare robot bekijkt een zegel in de vorm van een ui door een vergrootglas"
thumbnail: "images/posts/tor-source-update/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "Docker", "GitHub Actions", "automation", "self-hosting"]
toc: true
draft: false
---

Toen ik op zoek ging naar Tor 0.4.9.18, stond op de downloadpagina nog de vorige release. Het [broncodearchief](https://dist.torproject.org/tor-0.4.9.18.tar.gz), de [checksum](https://dist.torproject.org/tor-0.4.9.18.tar.gz.sha256sum) en de [handtekening van die checksum](https://dist.torproject.org/tor-0.4.9.18.tar.gz.sha256sum.asc) stonden al op de distributieserver.

Dat is waar mijn bot zoekt. Het resultaat was [pull request #218](https://github.com/r3bo0tbx1/tor-guard-relay/pull/218). De [hele wijziging](https://github.com/r3bo0tbx1/tor-guard-relay/commit/4c341f22c8e642acbcc18adb71d2274347919652) besloeg twee regels in `build/tor/source.json`. De versie ging van 0.4.9.17 naar 0.4.9.18 en de SHA-256 veranderde. De fingerprint van de ondertekenaar bleef dezelfde.

{{< post-figure src="images/posts/tor-source-update/cover.jpg" alt="Een kleine opwindbare robot controleert een lakzegel in de vorm van een ui" class="post-figure--wide" >}}
Twee regels die ik vroeger met de hand bijwerkte.
{{< /post-figure >}}

## Waarom ik upstream ben gaan controleren

Tot [Tor Guard Relay v2.2.1]({{< relref path="posts/v2.2.1.md" lang="en" >}}) moest ik wachten tot het Tor-pakket dat ik nodig had in Alpine verscheen. Nu bouw ik Tor vanuit de oorspronkelijke broncode voor elke Alpine-basisimage. Dat leverde me een nieuw klusje op. Bij elke nieuwe Tor-release moest ik die opmerken, controleren wie haar had ondertekend en het bestand bijwerken dat alle builds gebruiken.

[**Tor Source Update**](https://github.com/apps/tor-source-update) is de GitHub App die je bij het pull request ziet. De eigenlijke controles staan in de repository. Je kunt ze lezen zonder de app te installeren.

{{< post-figure src="images/posts/tor-source-update/github-app.png" alt="Tor Source Update op GitHub toont controles van ondertekende releases, bescherming tegen downgrades en één concept-pull-request" class="post-figure--terminal" >}}
De app opent en actualiseert het concept. Ik ben nog steeds degene die het goedkeurt.
{{< /post-figure >}}

## Welk bestand heeft Tor ondertekend?

De [geplande workflow](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/.github/workflows/security.yml) draait elke zes uur, telkens om 23 minuten over het uur. Ik kan hem ook handmatig starten. Tijdens de periodieke controle zoekt hij op [dist.torproject.org](https://dist.torproject.org/) naar de hoogste stabiele versie die uit vier getallen bestaat. Pre-releases worden overgeslagen en meestal valt er niets te doen.

Het interessante zit aan het einde van de bestandsnaam. Bij deze release eindigt de handtekening op `.tar.gz.sha256sum.asc`. Ze hoort bij het checksumbestand. Het archief zelf moet nog worden gecontroleerd.

1. De [verifier](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/build/tor/source.py) importeert de openbare releasesleutels die ik in de repository bewaar in een tijdelijke GnuPG-sleutelring. Automatisch ophalen van sleutels staat uit.
2. Hij verifieert de handtekening en vergelijkt de volledige fingerprint van de ondertekenaar met de goedgekeurde ondertekenaars. Als er een nieuwe sleutel opduikt, moet ik die aan de hand van [Tors verificatie-instructies](https://support.torproject.org/little-t-tor/getting-started/verifying/) nakijken.
3. Hij zoekt de vermelding voor precies die archiefnaam in het geauthenticeerde checksumbestand. Vervolgens berekent hij de hash van het gedownloade archief en vergelijkt beide waarden.

De builder voert de verificatie met de beoordeelde, vastgezette versie opnieuw uit voordat hij de broncode uitpakt. Een succesvolle controle op dinsdag zegt me niet wat een nieuwe builder op vrijdag heeft gedownload.

## Waarom acht images controleren voor één update?

Stel dat er in de repository 0.4.9.17 staat en de bot 0.4.9.18 vindt. Als een van de images die mensen al binnenhalen Tor 0.4.9.19 bevat, zou het samenvoegen van die wijziging hen kunnen terugzetten naar een oudere versie.

Het [updatescript](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/scripts/release/update-tor-source.py) controleert Docker Hub en GitHub Container Registry. Beide hebben stable- en edge-images voor AMD64 en ARM64. Samen acht controles.

Het script zoekt de digest van elke image op en controleert de versie van Tor daarin. Als het niet alle acht in kaart krijgt of in een van de images een nieuwere Tor-versie vindt, strandt het voorstel daar. Beide kanalen gebruiken dezelfde vastgezette Tor-broncode. Het woord *edge* slaat op de Alpine-basisimage.

## Wat mijn duimpje doet

De bot houdt één concept open op `build/tor-source-update`. Ik lees de upstream changelog en eventuele aanwijzingen voor relaybeheerders. Als ik tevreden ben met de wijziging, reageer ik met 👍 op het goedkeuringsbericht van de bot bij die revisie.

Een duimpje op de beschrijving van het pull request volstaat niet. De reactie van iemand anders evenmin. Als de bot het concept ververst met een nieuwere release, moet ik die revisie opnieuw beoordelen.

Bij de volgende geplande of handmatige uitvoering controleert de [mergecode](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/scripts/release/propose-tor-update.py) de goedkeuring, de vereiste controles en de precieze commit die op het punt staat te worden samengevoegd. Zodra die allemaal overeenkomen, markeert hij het concept als gereed en voegt het via een squash-merge samen.

## Wat verandert er op een draaiende relay?

Er gebeurt niets met een draaiende container als ik het pull request samenvoeg. De [releaseworkflow](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/.github/workflows/release.yml) bouwt en test de images voordat ze worden gepubliceerd. Ik kan Tor vernieuwen zonder de Git-releasetag van het project te verplaatsen.

Ik moet nog steeds de bijgewerkte image binnenhalen en de container opnieuw aanmaken met het bestaande datavolume. Voor een container met de naam `onion-relay` zijn dit de twee dingen die ik daarna controleer.

```sh
docker exec onion-relay tor --version
docker exec onion-relay cat /usr/share/tor/source.json
```

De eerste opdracht toont de geïnstalleerde Tor-versie. De tweede laat zien welke versie van de broncode, checksum en ondertekenaar de build heeft gebruikt.

De bot vond 0.4.9.18 voor me. Ik heb vervolgens alsnog het weekend besteed aan het bouwen ervan op BSD. Hoe hij [de rest van mijn relays]({{< relref path="posts/haiku-hurd-serenity.md" lang="en" >}}) moet onderhouden, heb ik hem nog niet geleerd.
