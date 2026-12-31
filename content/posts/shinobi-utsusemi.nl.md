---
title: "ShinobiUtsusemi en de cicade in de esdoorn"
seo_title: "ShinobiUtsusemi, een cicadehuidje en een Tor-relay"
date: 2026-12-18T17:35:00+09:00
lastmod: 2026-12-19T09:49:23+09:00
description: "Het verhaal achter ShinobiUtsusemi, van een zomerkleed in Het verhaal van Genji tot een kleine gouden cicade op de relaykaart van ShinobiKaede."
summary: "Duizend jaar geleden liet Utsusemi een zomerkleed achter. Vrijdagochtend dook haar naam op in een Tor-descriptor."
image: "images/posts/shinobi-platforms/cover.png"
image_alt: "Een gouden cicade naast zijn lege huidje op een CRT met een gloeiende ui op het scherm, omlijst door rode esdoornbladeren"
thumbnail: "images/posts/shinobi-platforms/cover.png"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "Shinobi", "operations"]
toc: true
draft: false
---

Het kleinste detail op [de relaykaart van ShinobiKaede](https://relays.brokenbotnet.com/#B05A4E4A) verdient waarschijnlijk de langste uitleg. Het is het gouden cicadetje naast **ShinobiUtsusemi**.

Kaede (楓) betekent esdoorn. Als je in de zomer goed naar een boomstam kijkt, zie je misschien een droog, bruin huidje aan de schors hangen, over de rug opengespleten. De cicade die eruit gekropen is, kan drie bomen verderop al een enorm kabaal maken.

Een Japans woord voor dat lege huidje is [*utsusemi* (空蝉)](https://kotobank.jp/word/%E7%A9%BA%E8%9D%89-440813).

{{< post-figure src="images/posts/shinobi-platforms/cover.png" alt="Een gouden cicade en zijn lege huidje op een oude monitor omringd door esdoornbladeren" class="post-figure--wide" >}}
Een esdoorn voor Kaede. Een huidje voor Utsusemi.
{{< /post-figure >}}

## Het zomerkleed

In het begin van de elfde eeuw schreef Murasaki Shikibu aan het Japanse keizerlijke hof [*Het verhaal van Genji*](https://afe.easia.columbia.edu/special/japan_600ce_genji.htm). Het derde hoofdstuk heet *Utsusemi*.

In een scène gaat Genji 's nachts de kamer van een vrouw binnen. Ze glipt weg en laat een dun zomerkleed achter. Later schrijft Genji een gedicht waarin hij het kleed vergelijkt met het huidje dat een cicade afwerpt.

Ik vind het mooi dat we haar vandaag nog kennen door dat ene voorwerp dat ze achterliet.

Als je een minuutje hebt, kijk dan eens naar [de houtsnede van Ebina Masao bij dit hoofdstuk](https://allenartcollection.oberlin.edu/objects/37750/the-shell-of-the-locust-utsusemi-from-the-tale-of-genji). Hij koos een eerder moment, waarop Utsusemi verdiept is in een potje go en Genji stiekem toekijkt.

## Een kleine BSD voor mezelf

**ShinobiUtsusemi is mijn eigen interpretatie van een lichtgewicht BSD-distributie voor Tor-relays, met de nadruk op beveiliging.** Ik heb het ontwerp afgestemd op de kleinste VPS'en die ik huur. Ik wilde eigen builds, mijn eigen closed-source beheerhulpmiddelen en de vrijheid om Tor rechtstreeks vanuit de upstream broncode te blijven compileren.

*Als iemand toegang krijgt tot het account waaronder Tor draait, wat kan diegene dan veranderen voordat ik het merk?*

Die vraag bepaalde de standaardinstellingen. In mijn ontwerp mag Tor in zijn gegevensmap schrijven. Het mag de configuratie lezen en het Tor-programma uitvoeren, maar hoeft geen van beide te kunnen wijzigen. Het account krijgt geen login-shell en heeft niets te zeggen over wat er bij de volgende start wordt geladen.

<figure class="post-figure">
  <div class="boot-sketch">
    <div class="boot-sketch__title">ShinobiUtsusemi <span>Opstartontwerp</span></div>
    <div class="boot-sketch__slots">
      <div><b>A</b><strong>Laatste werkende image</strong>Alleen-lezen BSD + Tor</div>
      <div><b>B</b><strong>Ondertekende update</strong>Alleen-lezen BSD + Tor</div>
    </div>
    <div class="boot-sketch__check">
      <strong>Voordat Tor start</strong>
      Verifieer de handtekening van de image; controleer daarna het datavolume en de relay-identiteit.
      <span>Stop bij een fout</span>
    </div>
    <div class="boot-sketch__account">
      <strong>Tor · apart account</strong>
      <div><b>Alleen lezen</b>Binair bestand en configuratie</div>
      <div><b>Lezen en schrijven</b>Relaysleutels en statusgegevens</div>
    </div>
  </div>
  <figcaption>De relay kan vanaf beide images opstarten. De sleutels staan op een afzonderlijk volume en blijven waar ze zijn als ik van image wissel.</figcaption>
</figure>

Ik zou de image buiten de relay bouwen en ondertekenen, zodat zowel de compiler als de ondertekeningssleutel niet op de VPS hoeven te staan. Terwijl A draait, schrijft een afzonderlijk updateprogramma naar B. De bootloader probeert B één keer. Tenzij het nieuwe systeem bevestigt dat het succesvol is opgestart, gaat de volgende start weer naar A.

De lastige vraag is wat er gebeurt als de machine probleemloos opstart maar het datavolume ontbreekt. Dat is het eerste scenario dat ik zou testen. Ik wil kunnen inloggen en het probleem met het aankoppelen oplossen terwijl Tor uit blijft. Het laatste waar ik om drie uur 's nachts op zit te wachten, is een prachtig groen “Running” naast de verkeerde fingerprint.

Wat dit ontwerp voor me kan doen, heeft zijn grenzen. Tor heeft nog steeds toegang nodig tot de sleutels waarmee het werkt. Opnieuw opstarten met A maakt een gekopieerde sleutel niet weer geheim.

## Vrijdagochtend op Kaede

Vrijdag verscheen de naam Utsusemi in de Tor-descriptor van Kaede. De esdoorn bood de cicade een plekje.

Op 18 december slaagde [ShinobiKaede](https://metrics.1aeo.com/relay/B05A4E4AEB2E5AD92CF882D57162F9EDAAA51815/) voor zowel de IPv4- als de IPv6-bereikbaarheidscontrole. Een seconde later was Tor klaar met bootstrappen. Om 05:15 UTC stond de regel waar ik op had gewacht in de [serverdescriptor](https://spec.torproject.org/dir-spec/server-descriptor-format.html).

`platform Tor 0.4.9.18 on ShinobiUtsusemi`

Ik zocht dezelfde fingerprint op in [Onionoo](https://metrics.torproject.org/onionoo.html). Dit is de verkorte versie van die zoekopdracht.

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

Geen cicade. Toen zag ik de tijd. De momentopname van 04:00 UTC was al meer dan een uur oud toen Kaede zijn descriptor publiceerde. Dit was het resultaat van de momentopname om 06:00 UTC.

```json
{
  "relays_published": "2026-12-18 06:00:00",
  "platform": "Tor 0.4.9.18 on ShinobiUtsusemi"
}
```

Volgende keer kijk ik eerst naar de vier cijfers op de klok en dan pas naar de veertig in de fingerprint xD

## De andere vier pictogrammen {#the-other-four-icons}

Kaede behield zijn nickname en fingerprint. Met de eerste acht tekens van die fingerprint kom je nu rechtstreeks bij de relaykaart uit. Naast de cicade verschenen er nog vier symbolen.

[Busouge](https://relays.brokenbotnet.com/#CA7E23C4) en [Houou](https://relays.brokenbotnet.com/#7E87EC2F) vormen een interessant paar. [QNX](https://qnx.software/en) en [Redox](https://www.redox-os.org/) gebruiken allebei een microkernel. Het ene komt uit de wereld van realtime systemen. Het andere is een Unix-achtig besturingssysteem dat in Rust is geschreven.

De ruit op [Hasu](https://relays.brokenbotnet.com/#586AD06C) staat voor [Apache NuttX](https://nuttx.apache.org/), een realtime besturingssysteem voor embedded apparaten. De kat op [Washi](https://relays.brokenbotnet.com/#9F085BE2) staat voor [Sortix](https://sortix.org/). Mijn favoriete detail van Sortix is dat de website van het project op Sortix zelf draait.

## Kaede starten zonder root

Op [FreeBSD]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}}#freebsd--check-as-the-right-user) voerde ik eens Tors configuratiecontrole uit als root. Ik kreeg een foutmelding over de gegevensmap. Die was eigendom van `_tor`, precies zoals het hoort. Ik had het verkeerde account gebruikt voor de controle.

Op Kaede voert hetzelfde ongeprivilegieerde account zowel `tor --verify-config` uit als de relay zelf. Ik heb ook gecontroleerd of [no new privileges](https://www.kernel.org/doc/html/latest/userspace-api/no_new_privs.html) was ingeschakeld. Als Tor een ander programma start, kunnen een setuid-bit of bestandscapability dat programma geen extra privileges geven.

Ik vergeleek de checksums van het Tor-programma, de configuratie en het fingerprintbestand voor en na de herstart op vrijdag. Alle drie kwamen overeen. Beide ORPorts slaagden voor hun zelftest om 05:15:34 UTC.

## Waar de cicade vervolgens opdook {#where-the-cicada-turned-up-next}

Op 18 december had [1AEO](https://metrics.1aeo.com/relays.brokenbotnet.com/) alle vijf de namen opgepikt. Dezelfde 17 openbare relays waren nu goed voor 15 verschillende Tor-platformnamen. De vloot telde nog altijd tien besturingssystemen op de hosts.

{{< post-figure src="images/posts/shinobi-platforms/os-polyglots-top-three-2026-12-18.png" alt="1AEO OS Polyglots, 18 december 2026. Shinobi Relays staat eerste met 15 gerapporteerde platformnamen." class="post-figure--terminal" >}}
De tabel *Polyglot Legend* van 1AEO op 18 december 2026. In de [volledige ranglijsten]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}}#how-the-fleet-has-changed) staan ook de bandbreedtecijfers.
{{< /post-figure >}}

{{< post-figure src="images/posts/shinobi-platforms/champion-rankings-2026-12-18.png" alt="Acht 1AEO-ranglijsten op 18 december 2026, waaronder een eerste plaats voor Diversity All-Rounder en OS Polyglot en een derde voor Non-Linux Powerhouse." class="post-figure--terminal" >}}
Op de [operatorpagina](https://metrics.1aeo.com/relays.brokenbotnet.com/) stonden we nog altijd tweede bij Jurisdiction Globetrotter en Frontier Builder. Bij Non-Linux Powerhouse gingen we in vijf dagen van de zevende plaats op 13 december naar de derde.
{{< /post-figure >}}
