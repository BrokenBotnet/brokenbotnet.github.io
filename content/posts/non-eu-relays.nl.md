---
title: "Wat het beheren van Tor op vijftien locaties me heeft geleerd"
seo_title: "Lessen uit het beheren van Tor-relays op vijftien locaties"
date: 2026-07-17
lastmod: 2026-07-17
description: "Operationele lessen uit het bouwen en onderhouden van een geografisch en technisch diverse vloot Tor-relays."
summary: "Een grotere relayvloot vermenigvuldigt niet alleen de bandbreedte, maar ook het aantal providers, storingsscenario's en upgradetrajecten, én de verantwoordelijkheid om alle identiteiten en configuraties correct te bewaren."
image: "images/posts/non-eu-relays/cover.jpg"
image_alt: "Een messing wereldbol met lichtjes erop staat naast een kompas met uitzicht over een drukke haven"
thumbnail: "images/posts/non-eu-relays/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "operations", "infrastructure", "privacy"]
toc: true
draft: false
---

Mijn eerste Tor-relay voelde als een server. Een vloot verspreid over locaties, providers, netwerken en besturingssystemen voelt meer als een levend systeem.

Shinobi Relays documenteert momenteel {{< project-stat key="nodes" >}} relays en bridges: {{< project-stat key="public-relays" >}} openbare relays en {{< project-stat key="bridges" >}} bridges verspreid over {{< project-stat key="countries" >}} locaties, {{< project-stat key="autonomous-systems" >}} autonome systemen en {{< project-stat key="platforms" >}} platformfamilies. Die getallen beschrijven mijn inventaris, niet één enkele live netwerkmeting. Het daadwerkelijke operationele bereik omvat elke firewall, pakketbron, servicemanager, bestandssysteemindeling, IPv6-route, identiteitssleutel, elk providerbeleid en elk herstelproces erachter.

Dat werkterrein bestrijkt momenteel 15 locaties buiten de Europese Unie: Japan, Zuid-Korea, Singapore, Maleisië, Indonesië, Vietnam, Hongkong, Australië, Rusland, Turkije, Zuid-Afrika, Canada, de Verenigde Staten, Mexico en Brazilië.

<p class="relay-location-flags" aria-hidden="true">🇯🇵 <span>•</span> 🇰🇷 <span>•</span> 🇸🇬 <span>•</span> 🇲🇾 <span>•</span> 🇮🇩 <span>•</span> 🇻🇳 <span>•</span> 🇭🇰 <span>•</span> 🇦🇺 <span>•</span> 🇷🇺 <span>•</span> 🇹🇷 <span>•</span> 🇿🇦 <span>•</span> 🇨🇦 <span>•</span> 🇺🇸 <span>•</span> 🇲🇽 <span>•</span> 🇧🇷</p>

Het beheer daarvan heeft veranderd hoe ik over Tor-infrastructuur denk.

{{< post-figure src="images/posts/non-eu-relays/cover.jpg" alt="Een messing wereldbol met lichtjes erop staat naast een kompas met uitzicht over een drukke haven" class="post-figure--wide" >}}
Een relayvloot wordt veerkrachtiger als geografie, netwerken, platforms en operationele afhankelijkheden niet allemaal hetzelfde storingsdomein delen.
{{< /post-figure >}}

## Een inventaris is geen netwerkrealiteit

Mijn inventaris beschrijft wat ik van plan ben te beheren. Hij registreert de naam, rol, het adres, de provider, het land, het besturingssysteem en het familielidmaatschap van een relay. Voor het onderhoud is dat nodig, maar het bewijst niet wat het Tor-netwerk momenteel ziet.

De geobserveerde status komt vanuit het netwerk. Een openbare relay kan correct geconfigureerd zijn en toch offline, onbereikbaar of afwezig in de consensus zijn, of nog wachten op een flag. Een relay die als guard-kandidaat geconfigureerd is, is pas een Guard wanneer de directoryautoriteiten die flag toekennen. Bridges ontbreken opzettelijk in de openbare consensus en hebben dus weer een ander model voor zichtbaarheid.

Daarom houdt Shinobi Relays de geconfigureerde rollen gescheiden van de Onionoo-status. Een dashboard mag de bedoeling van een beheerder niet presenteren als een feit over het live netwerk.

## Waarom buiten Europa kijken?

Buiten de gevestigde Europese hostingmarkten kijken kan de geografische en juridische spreiding van het netwerk vergroten, maar alleen als met de nieuwe locatie ook een wezenlijke afhankelijkheid verandert.

Een geografisch label is op zichzelf geen storingsdomein. Meerdere relays op verschillende locaties kunnen nog steeds hetzelfde autonome systeem, upstream-netwerk, provideraccount of dezelfde automatiseringscredentials delen. Het verschil tussen de {{< project-stat key="countries" >}} vermelde locaties en {{< project-stat key="autonomous-systems" >}} autonome systemen in mijn eigen inventaris is een nuttige herinnering: een kaart kan er beter gespreid uitzien dan de achterliggende routering en administratie werkelijk zijn.

Ik beschouw een locatie buiten Europa daarom als uitgangspunt voor onderzoek, niet als bewijs van diversiteit. De nuttige vragen zijn of de relay een nieuw netwerk toevoegt, of de provider die rol accepteert, of het platform te onderhouden is, of de routes betrouwbaar zijn en of ik daadwerkelijk een herstelprocedure kan uitvoeren.

<div class="post-figure-pair post-figure-pair--equal">
{{< post-figure src="images/posts/non-eu-relays/aroi-frontier-builders.png" alt="De AROI Frontier Builders-tabel plaatst relays.brokenbotnet.com derde voor het beheren van relays in zelden vertegenwoordigde landen" >}}
Een [AROI-momentopname](https://web.archive.org/web/20260717142108/https://metrics.1aeo.com/misc/aroi-leaderboards.html#frontier_builders) uit juli 2026 plaatst Shinobi Relays derde wat betreft spreiding over zelden vertegenwoordigde landen. Die ranglijst toont een momentopname en kan veranderen met het openbare netwerk.
{{< /post-figure >}}
{{< post-figure src="images/posts/non-eu-relays/aroi-jurisdiction-globetrotters.png" alt="De AROI Jurisdiction Globetrotters-tabel plaatst relays.brokenbotnet.com tweede met relays in vijftien landen buiten de EU" >}}
Dezelfde momentopname plaatst Shinobi Relays tweede voor spreiding over rechtsgebieden buiten de EU, overeenkomstig de vijftien locaties die in dit artikel zijn beschreven.
{{< /post-figure >}}
</div>

## De identiteit is wat moet overleven

Een defecte container kan worden vervangen. Een defecte server kan opnieuw worden ingericht. Een relay-identiteit hoort beide te overleven als herstel mogelijk is.

De belangrijke toestand ligt niet in de image of pakketinstallatie, maar in de gegevensmap met de relay-identiteit en, bij een familie, de familiesleutel. Als die toestand verloren gaat, krijg je een nieuwe fingerprint en een nieuwe eerste waarnemingsdatum. De vervanger raakt ook de stabiliteitsgeschiedenis van de vorige relay kwijt en moet opnieuw genoeg tijd opbouwen om eventueel in aanmerking te komen voor flags zoals Guard of HSDir.

Daarom beginnen mijn back-upprioriteiten met:

1. Identiteitssleutels van de relay.
2. Happy Families-sleutels.
3. De effectieve `torrc` en de bron ervan.
4. Aantekeningen over provider, adressering, firewall en herstel.
5. Monitoringgegevens om een herstelde relay van een andere relay te kunnen onderscheiden.

Een back-up die nog nooit is teruggezet, blijft een aanname. De locatie en het eigendom van de herstelde sleutels zijn even belangrijk als het archief zelf.

## Standaardiseer het resultaat, niet iedere host

Linux, de BSD-familie en SunOS hebben geen gemeenschappelijke servicemanager, privilegemodel, pakketindeling of bestandssysteemconventie. Net doen alsof dat wel zo is, leidt tot kwetsbare instructies.

Consistente operationele resultaten zijn nuttiger dan identieke commando's:

- Tor draait onder een afzonderlijk ongeprivilegieerd account.
- De gegevensmap is persistent en heeft de juiste eigenaar.
- De configuratie wordt voor een herstart geverifieerd.
- De vereiste poorten zijn bereikbaar.
- Tijdsynchronisatie werkt.
- De logs blijven nuttig zonder gebruikersactiviteit prijs te geven.
- Er bestaan back-ups van identiteits- en familiemateriaal.

Op Debian kan dat `systemd` en `/var/lib/tor` inhouden. OpenBSD gebruikt `rcctl` en `/var/tor`. NetBSD kan identiteitssleutels in `/var/chroot/tor/keys` plaatsen. OmniOS gebruikt SMF en kan een storing tonen als een service in de status `maintenance`. Het doel blijft hetzelfde, terwijl het draaiboek rekening houdt met het besturingssysteem.

## IPv6 is een operationele afhankelijkheid

Elke huidige vermelding van een Shinobi-relay is geconfigureerd voor IPv6. Dat is iets anders dan beweren dat elke route op elk moment extern bereikbaar is. Openbare relays kunnen via Onionoo en externe metingen worden gecontroleerd; bridges vereisen besloten monitoring die hun adressen niet prijsgeeft.

Native IPv6 van een provider en IPv6 via een tunnel falen op verschillende manieren. Een route kan onmiddellijk werken en na een herstart verdwijnen. Een tunnel kan al bestaan voordat de interface gereed is. Een provider kan een prefix delegeren maar een specifieke gateway verplicht stellen. Een service kan starten voordat het adres dat hij verwacht beschikbaar is.

De duurzame test is niet “reageert dit adres nu?” maar:

- Komt het adres terug na een herstart?
- Start Tor pas wanneer het netwerk klaar is?
- Is de ORPort extern bereikbaar via beide adresfamilies?
- Bevat de gepubliceerde descriptor het beoogde adres?
- Kan de configuratie voorkomen dat er wordt gebonden aan een adres dat niet daadwerkelijk van de host kan zijn?

De storingen waren niet overal in de vloot hetzelfde. Sommige hosts hadden persistent herstel van tunnels en routes nodig. Op NetBSD moesten back-ups rekening houden met identiteitssleutels binnen een chroot. OmniOS maakte storingen zichtbaar via de SMF-status `maintenance` in plaats van een systemd-unit. Debian-hosts waren verdeeld over door de host en door een container beheerde Tor-instanties, met verschillende systemen verantwoordelijk voor upgrades. Die verschillen vormen de operationele prijs van diversiteit en zijn de reden dat één gekopieerd draaiboek niet iedere host veilig kan dekken.

## Monitoring heeft een eigenaar nodig

Gezondheidsgegevens zijn bewijsmateriaal, geen herstelmaatregel. Een waarschuwing is alleen nuttig als die bij een persoon of systeem terechtkomt dat kan handelen.

Voor elke relay wil ik ten minste vier omstandigheden kunnen onderscheiden:

1. Het serviceproces draait.
2. De configuratie blijft geldig.
3. Tor is volledig gebootstrapt en zijn ORPort is bereikbaar.
4. Het netwerk neemt de openbare relay nog steeds waar zoals verwacht.

Dat zijn verschillende storingsdomeinen. Een container herstarten kan geen verlopen provideraccount, ontbrekende route, geblokkeerde poort of onjuiste familiemetadata herstellen.

De derde voorwaarde heeft bovendien twee bronnen van bewijs nodig. Tors lokale logboek kan de ORPort-zelftest rapporteren, terwijl een externe meting het openbare netwerkpad toetst. Het ene resultaat mag niet stilletjes in de plaats van het andere worden gebruikt.

## Diversiteit vergroot het werk en verkleint het gedeelde risico

Een ander land of besturingssysteem gebruiken heeft niet automatisch nut. De nieuwe relay moet een wezenlijke gedeelde afhankelijkheid verminderen. Een ander merk kan nog steeds hetzelfde netwerk doorverkopen. Een ander land kan nog steeds via dezelfde upstream verbinding maken. Een tweede besturingssysteem kan een onderhoudsrisico toevoegen als niemand het begrijpt.

Het Tor Project moedigt geografische diversiteit en diversiteit van autonome systemen aan omdat concentratie het netwerk minder veerkrachtig maakt.[^technical-considerations] De verwachtingen voor beheerders leggen ook de nadruk op de veiligheid van gebruikers, een werkend contactadres, het vermijden van onevenredige controle en het zien van relaybeheer als een transparante publieke verantwoordelijkheid.[^operator-expectations]

De les is niet om iedere diversiteitsstatistiek te maximaliseren. De les is te begrijpen welke storingen gedeeld worden en capaciteit toe te voegen waar dat het risico werkelijk verandert.

De openbare momentopname kan fingerprints, flags, autonome systemen, waargenomen uptime en gemeten bandbreedte verifiëren. Ze kan niet de bereikbaarheid van besloten bridges, hersteltests, scheiding van provideraccounts of een gedeeld administratief control-plane bij twee verschillend gemerkte diensten aantonen.

## Wat ik tegen een beginnende vlootbeheerder zou zeggen

Begin met één relay en documenteer die goed. Leer hoe hij verschijnt in Relay Search, hoe lang flags op zich laten wachten, hoe updates verlopen, waar zijn identiteit staat en wat de provider met misbruikmeldingen doet. Voeg pas een tweede toe als je voor de eerste op een betrouwbare herstelprocedure kunt rekenen.

Automatisering wordt waardevol als ze bewijs bewaart. Ze moet laten zien wat er is veranderd, het resultaat valideren en voldoende context achterlaten zodat een mens een storing kan begrijpen. Het doel is niet een groot aantal onbeheerde servers. Het doel is infrastructuur die nuttig kan blijven zonder dat het beheer onzorgvuldig wordt.

Dat is wat het beheer op vijftien locaties me heeft geleerd: schaal is niet het getal op het dashboard. Schaal is het aantal onafhankelijke beloften dat je kunt blijven nakomen.

## Bronnen

[^technical-considerations]: Tor Project, [“Technical Considerations”](https://web.archive.org/web/20260520034931/https://community.torproject.org/relay/technical-considerations/).
[^operator-expectations]: Tor Project, [“Expectations for Relay Operators”](https://web.archive.org/web/20260529215252/https://community.torproject.org/policies/relays/expectations-for-relay-operators/).
