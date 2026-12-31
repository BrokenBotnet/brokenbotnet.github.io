---
title: "Overstappen van MyFamily naar Happy Families"
seo_title: "Tor-relays migreren van MyFamily naar Happy Families"
date: 2026-03-02
lastmod: 2026-10-30
description: "Hoe Tors ontwerp van Happy Families op basis van sleutels kwetsbare fingerprintlijsten vervangt, en hoe je migreert zonder de integriteit van de familie aan te tasten."
summary: "Met MyFamily herhaalde elke relay dezelfde steeds langere fingerprintlijst. Happy Families vervangt die administratie door een gedeelde cryptografische familie-identiteit."
image: "images/posts/happy-families/cover.jpg"
image_alt: "Drie opwindbare computers verzamelen zich rond een messing sleutel met een paarse ui als handvat"
thumbnail: "images/posts/happy-families/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "happy-families", "operations", "cryptography"]
toc: true
draft: false
---

{{< release-update page="posts/v2.2.1" label="Tor Guard Relay v2.2.1 is uitgebracht" >}}met Tor 0.4.9.15+. De upgradecontroles hebben betrekking op de relay, zijn familie en transportidentiteit. Offline hoofdsleutels bewaar ik nog steeds afzonderlijk van de gegevensmap en configuratie.{{< /release-update >}}

Voor één Tor-relay heb je geen familiemetadata nodig. Voor meerdere relays van dezelfde beheerder wel.

Tor-clients moeten vermijden dat ze relays onder het beheer van dezelfde operator voor meerdere posities in één circuit selecteren. Familieverklaringen verschaffen het netwerk de informatie die daarvoor nodig is.

Jarenlang legden operators die relatie vast met `MyFamily`. Elke relay somde de fingerprints op van de andere relays die erbij hoorden. Het werkte, maar het beheer werd steeds bewerkelijker naarmate de vloot groeide.

{{< post-figure src="images/posts/happy-families/cover.jpg" alt="Drie opwindbare computers verzamelen zich rond een messing sleutel met een paarse ui als handvat" class="post-figure--wide" >}}
Happy Families vervangt de herhaalde administratie van fingerprints door een gedeelde, cryptografisch verifieerbare familie-identiteit.
{{< /post-figure >}}

## Waarom MyFamily kwetsbaar werd

Eén relay toevoegen betekende dat alle andere moesten worden bijgewerkt. Eén verwijderen betekende dat hetzelfde werk opnieuw gedaan moest worden. Een ontbrekende fingerprint of verouderde configuratie kon ertoe leiden dat de familie slechts gedeeltelijk was opgegeven.

Het schaalprobleem raakte ook directorygegevens. Tor-voorstel 321 beschrijft hoe fingerprintlijsten kwadratisch groeien en een aanzienlijk deel van relaydescriptors in beslag nemen.[^proposal-321]

Het operationele probleem was eenvoudiger: een familie hoort één identiteit te zijn, niet een verzameling kopieën van een lijst die allemaal hetzelfde moeten blijven.

## Wat Happy Families verandert

Happy Families introduceert een cryptografische familiesleutel. Elke deelnemende relay bewijst het lidmaatschap met die familie-identiteit. De configuratie bevat een van de sleutel afgeleide `FamilyId`.

Operators hebben hiervoor Tor 0.4.9.2-alpha of hoger nodig. De gegenereerde `FamilyId` is base64, geen base32-fingerprint in hoofdletters. Kleine letters en tekens zoals `/` kunnen dus geldige onderdelen van de waarde zijn.[^family-id-guide]

De relatie is niet langer “dit zijn alle fingerprints die ik niet ben vergeten op te geven”. Het wordt “deze relay bezit het sleutelmateriaal van deze familie en publiceert een verifieerbaar certificaat”.

Dit scheelt het grootste deel van de fingerprintadministratie, maar introduceert een geheim dat goed beschermd moet worden.

## Behandel de familiesleutel als identiteitsmateriaal

Het bestand `.secret_family_key` hoort thuis bij de back-ups van relay-identiteiten, niet in een openbare repository of in een gewone variabele voor configuratiebeheer.

Elke deelnemende relay heeft dezelfde familiesleutel en de bijbehorende `FamilyId` nodig. Als je die sleutel kwijtraakt, moet je een nieuwe familie-identiteit genereren en de vervanging over de hele vloot coördineren. Een gelekte sleutel zorgt voor een ander probleem: iemand die hem in handen krijgt, kan mogelijk claimen tot de familie te behoren.

Mijn regels zijn:

1. Genereer de sleutel één keer.
2. Bewaar een offline back-up.
3. Verstuur de sleutel via een beveiligd kanaal.
4. Sla hem op met beperkt eigendom en beperkte toegangsrechten.
5. Leg vast welke relays hem hebben ontvangen.
6. Controleer na de uitrol de gepubliceerde familiestatus.

## De sleutel genereren in tor-guard-relay

De container bevat een hulpmiddel `gen-family` rond Tors commando om sleutels te genereren:

```sh
docker exec tor-relay gen-family MyRelays
```

De tool toont de regel `FamilyId` en het pad naar de gegenereerde sleutel. De permanente sleutel staat in de Tor-gegevensmap:

```text
/var/lib/tor/keys/MyRelays.secret_family_key
```

Om de sleutel naar een andere relay over te brengen, haal je hem op in een beschermde tijdelijke map en gebruik je een beveiligd overdrachtskanaal:

```sh
umask 077
family_transfer_dir=$(mktemp -d)
docker cp tor-relay:/var/lib/tor/keys/MyRelays.secret_family_key "$family_transfer_dir/MyRelays.secret_family_key"
chmod 600 "$family_transfer_dir/MyRelays.secret_family_key"
```

De ontvangende relay heeft de sleutel nodig in zijn eigen permanente Tor-datavolume. De bestandseigenaar moet overeenkomen met de Tor-gebruiker in de container.

Die kopie voor de overdracht is onversleuteld sleutelmateriaal, geen versleutelde back-up. Verwijder de tijdelijke kopie nadat de overdracht is geverifieerd. Gebruik voor herstel de volledige procedure voor het aanmaken, controleren en terugzetten van een versleutelde back-up uit [het v2.2.0-artikel](/2026/10/10/v2.2.0/#encrypted-recovery-belongs-beside-deployment) en bewaar de ontsleutelingsidentiteit van het archief afzonderlijk. Zet niet de hele identiteit van een andere relay terug om slechts een gedeelde familiesleutel te verspreiden.

`gen-family --show` toont de lokale sleutelbestanden en de geconfigureerde `FamilyId`. Het is een inspectiehulpmiddel, geen onafhankelijk cryptografisch bewijs dat de handmatig ingevoerde waarde van de weergegeven geheime sleutel is afgeleid.

## Een gefaseerde migratie

Ik werk liever in stappen dan dat ik de hele vloot in één keer omzet.

### 1. Breng de bestaande familie in kaart

Leg elke openbare relayfingerprint vast en bevestig dat de huidige `MyFamily`-verklaringen overeenstemmen. Neem geen reeds gebrekkige familieconfiguratie mee in de migratie.

### 2. Maak back-ups van identiteiten en configuraties

Maak een back-up van de identiteitssleutels en effectieve `torrc` van elke relay, en van de pas gegenereerde familiesleutel. Controleer voordat je iets wijzigt of de archieven de verwachte bestanden bevatten.

### 3. Verspreid de familiesleutel

Plaats dezelfde sleutel op alle deelnemende relays, met het juiste pad, eigenaar, groep en permissiemodus. De bestandssysteemconventies buiten de container verschillen, vooral op Linux-, BSD- en SunOS-hosts.

### 4. Voeg de FamilyId toe

Voeg de exact gegenereerde regel toe aan elke deelnemende relay:

```torrc
FamilyId <generated-family-id>
```

De bestandsnaam van de sleutel en de `FamilyId` moeten dezelfde familie beschrijven.

### 5. Behoud MyFamily tijdens de overgang

tor-guard-relay kan beide verklaringen in een aangekoppelde `torrc` bewaren of ze genereren vanuit `TOR_FAMILY_ID` en `TOR_MY_FAMILY`. `TOR_FAMILY_ID` accepteert Tors exacte base64-waarde met 43 tekens zonder padding. Het is nuttiger om beide verklaringen gedurende de door het Tor Project aanbevolen periode te behouden dan de oude te vroeg te verwijderen.

### 6. Verifieer voordat je verdergaat

Herstart één relay, lees de logs en controleer de lokale status:

```sh
docker exec tor-relay gen-family --show
docker exec tor-relay status
```

Controleer vervolgens wat het netwerk publiceert voordat je verdergaat met de volgende relay. De serverdescriptor moet `family-cert` bevatten. Onionoo of microdescriptorgegevens moeten de verwachte `family_ids` laten zien. Een geslaagde procesherstart bewijst niet dat het familiecertificaat correct bij het netwerk terecht is gekomen.

### 7. Roteer sleutels zonder de familie te splitsen

Rotatie van de familiesleutel gebeurt ook gefaseerd:

1. Genereer de vervangende sleutel.
2. Voeg de nieuwe `FamilyId` naast de oude toe op elke deelnemende relay.
3. Wacht enkele dagen tot descriptors en directorygegevens zijn gepropageerd.
4. Bevestig dat in de hele vloot beide identiteiten zichtbaar zijn zoals verwacht.
5. Verwijder de oude identiteit pas nadat de propagatie en verificatie zijn afgerond.

Meerdere `FamilyId`-regels tijdens die overlap zijn bewust. Overal in één keer de oude identiteit vervangen, zou een vermijdbare periode veroorzaken waarin relays het niet eens zijn over het familielidmaatschap.[^family-id-guide]

## Storingsscenario's om rekening mee te houden

- **Een andere sleutel op één relay:** de `FamilyId` kan geldig lijken terwijl de relay tot een andere cryptografische familie behoort.
- **Incorrect bestandseigendom:** Tor kan de sleutel niet lezen, hoewel die op het verwachte pad staat.
- **Een vluchtig containerpad:** de sleutel verdwijnt bij vervanging omdat hij nooit in het permanente volume is opgeslagen.
- **Geforceerd overschrijven:** wie de familiesleutel vervangt, moet hem gecoördineerd opnieuw over alle relays verspreiden.
- **Gedeeltelijke uitrol:** de vloot bestaat tijdelijk uit relays die alleen de oude methode gebruiken en Happy Families-leden. Zorgvuldige verificatie is dan belangrijk.
- **Ongeverifieerde lokale weergave:** `gen-family --show` kan bevestigen wat er op schijf staat zonder te bewijzen dat elk gepubliceerd certificaat ermee overeenkomt.

## Meer dan een kortere configuratie

Het belangrijkste voordeel is niet dat `FamilyId` korter is dan een lijst fingerprints. Familielidmaatschap verandert van herhaalde administratie door de beheerder in een verifieerbare identiteit.

Dat remt de groei van descriptors en voorkomt een categorie configuratieafwijkingen. Het maakt ook het omgaan met sleutels belangrijker. Happy Families is alleen gemakkelijker te onderhouden als de familiesleutel even zorgvuldig wordt behandeld als de relay-identiteiten die hij met elkaar verbindt.

## Bronnen

[^proposal-321]: Tor Project, [“Proposal 321: Better Performance and Usability for the MyFamily Option”](https://web.archive.org/web/20260623145223/https://spec.torproject.org/proposals/321-happy-families.html).
[^family-id-guide]: Tor Project, [“Relay Family IDs”](https://web.archive.org/web/20260515152914/https://community.torproject.org/relay/setup/post-install/family-ids/).
