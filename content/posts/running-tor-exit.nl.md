---
title: "De verantwoordelijkheden van een Tor-exitbeheerder"
seo_title: "De operationele verantwoordelijkheden van het beheren van een Tor-exitrelay"
date: 2025-12-15
lastmod: 2026-10-30
description: "Wat er verandert wanneer een relay de laatste hop naar het openbare internet wordt: van toestemming van de provider en exitbeleid tot de afhandeling van misbruikmeldingen en DNS."
summary: "Een Exit levert unieke, waardevolle capaciteit, maar wordt ook het adres dat bestemmingen te zien krijgen. Het beheer ervan vereist transparantie, steun van de provider, weloverwogen beleid en een procedure voor misbruikmeldingen."
image: "images/posts/running-tor-exit/cover.jpg"
image_alt: "Een turkooizen trein komt uit een tunnel een zonnig viaduct aan de kust op"
thumbnail: "images/posts/running-tor-exit/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "exit-relay", "operations", "abuse-handling", "privacy"]
toc: true
draft: false
---

{{< release-update page="posts/v2.2.1" label="Tor Guard Relay v2.2.1 is uitgebracht" >}}met Tor 0.4.9.15+ en de beschermingsmaatregelen tegen directoryverzoeken. De upgradehandleiding behandelt het behoud van je exit-identiteit wanneer je de container opnieuw aanmaakt. Het beleid en de screenshots hieronder stammen uit de oorspronkelijke deployment.{{< /release-update >}}

Een middle-relay stuurt versleuteld Tor-verkeer tussen andere relays door. Een Exit is anders: het is de laatste hop vanuit het Tor-netwerk naar een bestemming op het openbare internet.

De bestemming ziet het adres van de Exit, niet dat van de gebruiker. Dat is de privacy-eigenschap die deze rol biedt, en tegelijkertijd de bron van de verantwoordelijkheid van de beheerder. Klachten, geautomatiseerde blokkades en vragen over verkeer komen bij het adres van de Exit terecht.

Een Exit beheren is niet alleen een configuratiewijziging.

{{< post-figure src="images/posts/running-tor-exit/cover.jpg" alt="Een turkooizen trein komt uit een tunnel een zonnig viaduct aan de kust op" class="post-figure--wide" >}}
Een Exit bevindt zich op de grens tussen Tor-gebruikers en het openbare internet, waar technisch beleid, relaties met providers, misbruikafhandeling en betrouwbaarheid samenkomen.
{{< /post-figure >}}

## Toestemming van de provider komt eerst

De goedkoopste server heeft geen nut als de provider Exit-verkeer verbiedt of het account na de eerste klacht sluit.

Voor deployment wil ik duidelijke antwoorden op de volgende vragen:

- Staat de provider Tor-exits expliciet toe?
- Worden misbruikmeldingen doorgestuurd in plaats van automatisch met beëindiging van de dienst beantwoord?
- Kan de reverse DNS het adres identificeren als Tor-exit?
- Kan de server een exclusief adres gebruiken?
- Begrijpt de provider dat het doorgestuurde verkeer niet afkomstig is van de beheerder?
- Onder welke rechtsgebieden vallen de server, provider en beheerder?

De juridische FAQ van Tor raadt aan om de internetprovider op de hoogte te stellen en transparant te zijn over de rol.[^legal-faq] Steun van de provider is onderdeel van het ontwerp, geen papierwerk om na deployment nog eens te bekijken.

## Houd de Exit gescheiden van persoonlijke diensten

Het Tor Project raadt voor een Exit een afzonderlijke server en een eigen adres aan.[^exit-setup] Ik wil niet dat mijn persoonlijke e-mail, websites, beheerverkeer of andere infrastructuur het adres delen dat bestemmingen met Tor-verkeer associëren.

Scheiding maakt de situatie beter uitlegbaar en beperkt de gevolgen van problemen. Reverse DNS, WHOIS-informatie waar die beschikbaar is, een Exit-verklaring en contactgegevens kunnen allemaal op consistente wijze één doel beschrijven.

De hostnaam hoort de rol duidelijk te maken zonder zich als eigendom van het Tor Project voor te doen. Een informatieve PTR zoals `tor-exit` helpt iemand die een klacht onderzoekt het adres te begrijpen voordat de klacht wordt geëscaleerd.

## Mijn exitbeleid is bewust selectief

Een exitbeleid bepaalt naar welke bestemmingspoorten een relay verkeer doorlaat. Het is geen decoratief configuratieblok. Het is een openbare verklaring over het verkeer dat een beheerder bereid is te ondersteunen en de operationele risico's die hij bereid is te dragen.

Mijn Exit is `ShinobiKenshin`, met fingerprint `64CE119D87F0A28F31D74280FB9675D880CA4BFA`. Het gepubliceerde beleid en de netwerkstatus zijn zichtbaar via zowel [1AEO Metrics][shinobi-1aeo] als [Tor Relay Search][shinobi-tor-metrics]. Op 13 juli 2026 controleerde ik de openbare descriptor aan de hand van dit artikel. De allowlist weerspiegelt de diensten die ik na het daadwerkelijk beheren van de relay bereid ben te ondersteunen, niet een generiek beleid dat naar productie is gekopieerd.

Het beleid weigert eerst private, loopback-, link-local-, relay-eigen en expliciet beschermde infrastructuuradressen. Zo kan de Exit niet worden gebruikt om zijn eigen host, lokale netwerken of andere adressen te bereiken die nooit via de Exit als bestemming bereikbaar mogen zijn. Pas daarna begint de openbare allowlist:

```text
ExitPolicy accept *:20-21
ExitPolicy accept *:43
ExitPolicy accept *:53
ExitPolicy accept *:80-81
ExitPolicy accept *:443
ExitPolicy accept *:5222-5223
ExitPolicy accept *:6667-7000
ExitPolicy accept *:8008
ExitPolicy accept *:8082
ExitPolicy accept *:8332-8333
ExitPolicy accept *:8888
ExitPolicy accept *:9418
ExitPolicy accept *:18080-18081
ExitPolicy accept *:50002
ExitPolicy accept *:64738
ExitPolicy reject *:*
```

Met de allowlist blijft de Exit bruikbaar voor meer dan gewoon webbrowsen, zonder een onbeperkt beleid te voeren:

| Poorten | Gangbaar gebruik waarop het beleid gericht is |
|---|---|
| `20-21`, `43`, `53` | FTP, WHOIS en TCP-verbindingen naar bestemmingspoort 53 |
| `80-81`, `443`, `8008`, `8082`, `8888` | Webverkeer en geselecteerde alternatieve toepassingspoorten |
| `5222-5223` | XMPP-berichtenverkeer |
| `6667-7000` | Gangbare IRC-poorten en een bredere reeks eromheen, waarin ook andere diensten kunnen zitten |
| `8332`, `8333` | Respectievelijk gangbare JSON-RPC- en peer-to-peer-poorten van Bitcoin |
| `9418` | Git-protocol |
| `18080`, `18081` | Respectievelijk gangbare peer-to-peer- en RPC-poorten van Monero |
| `50002` | Electrum via TLS |
| `64738` | Mumble-spraakcommunicatie |

Poorten zoals die voor SMTP-submission en SSH worden niet geaccepteerd. Alles buiten de allowlist valt onder het uiteindelijke `reject *:*`. Die grens vermindert onnodige blootstelling aan misbruik zonder de Exit te beperken tot alleen HTTPS. Poortnummers beschrijven de diensten waarvoor deze regels bedoeld zijn, hoewel het poortnummer op zich niet bewijst welk applicatieprotocol de bestemming gebruikt.

Ik blokkeer bewust de poorten voor directe e-mailbezorging en het indienen van berichten, waaronder SMTP op `25` en message submission via `465` en `587`. De laatste reject-regel blokkeert ook directe POP3- en IMAP-toegang op `110`, `143`, `993` en `995`. Die protocollen toestaan zou de blootstelling aan spam, misbruik van inloggegevens, pogingen tot accountovernames, mailblocklists en een onevenredig aantal providerklachten vergroten. Dat risico zou de langdurige werking van de Exit in gevaar kunnen brengen, terwijl het weinig toevoegt voor mensen die nog steeds veilig webmail via HTTPS kunnen gebruiken. Ik kan de persoon achter een Tor-circuit niet identificeren of beoordelen; daarom wordt de grens consequent op poortniveau toegepast. Het is een operationele keuze om de relay duurzaam te kunnen beheren, geen poging individuele gebruikers te inspecteren of te controleren.

Het beleid is tijdens het gebruik van de relay explicieter geworden. Webtoegang en geselecteerde communicatie-, ontwikkel- en peer-to-peerdiensten blijven beschikbaar, terwijl directe mailprotocollen en beheerstoegang buiten de grens vallen. Ik verifieer het beleid via de openbare descriptor, omdat de gepubliceerde kijk van het netwerk belangrijker is dan alleen het lokale bestand.

Het belangrijke is niet dat elke Exit mijn lijst kopieert. Beheerders hebben verschillende providers, rechtsgebieden, capaciteit en mogelijkheden om misbruikmeldingen af te handelen. De les is dat beleid bewust gekozen, gedocumenteerd, lokaal beschermd en vanuit de openbare relaydescriptor verifieerbaar moet zijn.

tor-guard-relay kan hetzelfde model uitdrukken via `TOR_EXIT_POLICY`, zodat een containerdeployment een expliciete, komma-gescheiden allowlist kan gebruiken, gevolgd door een laatste reject. Het uitgerolde beleid en het herbruikbare project volgen daarmee hetzelfde principe: maak zichtbaar welk verkeer is toegestaan in plaats van op een onverklaarde standaardinstelling te vertrouwen.

## Publiceer een Exit-verklaring

Een Exit-verklaring hoort uit te leggen:

- Dat het adres een Tor-exitrelay beheert.
- Dat de beheerder niet de bron van afzonderlijke verbindingen is.
- Dat Tor een anonimiteitsnetwerk is dat door veel niet aan elkaar gerelateerde mensen wordt gebruikt.
- Waar contactpersonen voor misbruik meer informatie kunnen vinden of de beheerder kunnen bereiken.

Mijn openbare [Tor Exit-verklaring](https://tor-exit.brokenbotnet.com/) geeft die context voor ShinobiKenshin. De verklaring identificeert de server als Exit, publiceert de relaygegevens, legt uit wat de beheerder wel en niet kan vaststellen en vertelt contactpersonen welke informatie nodig is om een melding in behandeling te kunnen nemen.

Zo'n verklaring is geen schild tegen elke klacht. Het biedt een korte weg van een onbekend IP-adres naar een correcte uitleg. Reverse DNS en providerrecords moeten dezelfde boodschap ondersteunen.

## Richt een procedure voor misbruikmeldingen in vóór de eerste klacht

Een abuse-mailbox die niemand controleert, is erger dan een gedocumenteerde procedure.

Ik wil een voorbereide reactie die feitelijk en kalm is:

1. Bevestig dat het adres een Tor-exit is.
2. Leg uit dat het gemelde bronadres tot een relay behoort die veel mensen gebruiken.
3. Claim geen kennis over de gebruiker of het verkeer die de relay niet heeft.
4. Link naar materiaal van het Tor Project dat het netwerk uitlegt.
5. Bewaar de klacht en het antwoord voor de operationele administratie.
6. Leg juridische verzoeken voor aan gekwalificeerd juridisch advies in plaats van te improviseren.

Dit is geen juridisch advies. Wetten en praktische risico's verschillen per rechtsgebied. Een beheerder die niet voorbereid is op die onzekerheid, kan beter een bridge of een non-exitrelay draaien.

## DNS wordt onderdeel van de gezondheid van een Exit

Exits voeren DNS-resolutie uit voor Tor-clients. Een relay kan bandbreedte over hebben en toch slechte dienstverlening bieden omdat zijn resolver traag, geblokkeerd of onbetrouwbaar is.

Dezelfde richtlijnen voor de installatie van Exits adviseren monitoring van DNS-time-outs op grotere Exits en aandacht voor resolverfuncties zoals DNSSEC-validatie en QNAME-minimalisatie. Ook de adressen van de resolver en de uitgaande interfaces verdienen aandacht, omdat blokkades van Tor-adressen indirect de beschikbaarheid van DNS kunnen beïnvloeden.

DNS is geen optionele nevendienst. Het maakt deel uit van de betrouwbaarheid die gebruikers van een Exit ervaren.

In het exitbeleid verbindingen naar bestemmingspoort `53` toestaan staat los van die resolververantwoordelijkheid. Het beleid regelt welke TCP-bestemmingen gebruikers via de Exit kunnen bereiken; de resolver van de Exit behandelt DNS-verzoeken namens Tor-clients.

## Inspecteer het verkeer niet

Het beheren van een Exit rechtvaardigt niet het observeren of wijzigen van gebruikersverkeer. Tors verwachtingen van relaybeheerders zijn helder: bekijk of wijzig het netwerkverkeer niet, geef geen gebruikers- of bestemmingsgegevens prijs, laat veilig loggen ingeschakeld en publiceer geen fijnmazige statistieken die gebruikers kunnen schaden.[^operator-expectations]

Monitoring hoort operationele vragen te beantwoorden, zoals over de processtatus, bereikbaarheid, totale capaciteit en DNS-fouten. Het mag geen surveillance worden van de mensen voor wie de relay juist bestaat.

{{< post-figure src="images/posts/running-tor-exit/shinobikenshin-nyx-bandwidth.png" alt="Nyx monitort ShinobiKenshin met geaggregeerde bandbreedte, uptime, consensusflags, fingerprint en exitbeleid" class="post-figure--wide" >}}
Nyx toont de totale bandbreedte, uptime, consensusflags, fingerprint en het gepubliceerde exitbeleid van de relay. Dat biedt operationeel inzicht zonder gebruikers of hun bestemmingen te identificeren.
{{< /post-figure >}}

## Reputatierapporten hebben context nodig

Openbare reputatiedatabases zijn nuttige operationele signalen, maar geen systemen voor toeschrijving. Een vastgelegd AbuseIPDB-resultaat voor het Tor-exitadres van ShinobiKenshin, `172.234.92.148`, vermeldde 15 meldingen en een confidence-score van 30%. Hetzelfde resultaat herkende het adres als Tor-exit en legde uit dat noch de eigenaar, noch de provider rechtstreeks achter de gemelde actie zat.

{{< post-figure src="images/posts/running-tor-exit/historical-exit-abuseipdb-report.png" alt="AbuseIPDB-resultaat voor 172.234.92.148 met vijftien meldingen, een confidence-score van dertig procent en herkenning als Tor-exitadres" >}}
Op een Exit-adres kunnen zich meldingen opstapelen omdat veel niet aan elkaar gerelateerde gebruikers het delen. De melding is bewijs over de waargenomen reputatie van het adres op dat moment, geen bewijs dat de relayhost of beheerder zelf het verkeer heeft geïnitieerd.
{{< /post-figure >}}

Het resultaat kan ook per database verschillen. De [Spamhaus-reputatiecontrole voor `172.234.92.148`](https://check.spamhaus.org/results?query=172.234.92.148) meldt geen problemen. Noch een schone uitslag, noch een reeks meldingen is permanent. Vermeldingen veranderen, databases meten verschillende zaken en een beheerder moet nog altijd de gezondheid van de host onderzoeken, bevestigen dat Tor het enige publieke doel van het adres blijft en providers bij een klacht correcte context verschaffen.

## Levenscyclus en reputatie kosten tijd

Een nieuwe Exit is niet meteen gelijkwaardig aan een al langer draaiende Exit. Een aanvaard Tor-beleid stelt een configureerbare voorbereidingsfase van vier dagen voor, bedoeld om het inzetten van kwaadaardige Exits duurder te maken. De precieze technische implementatie wordt nog in een vervolgspecificatie verwacht.[^exit-lifecycle]

Dat onderstreept een bredere operationele les: continuïteit telt. Een stabiele identiteit, voorspelbare uptime, juiste contactgegevens en transparant beheer bouwen waarde op die niet gereproduceerd kan worden door instanties snel te vervangen.

## De rol maakt verantwoordelijkheid zichtbaar

Exitcapaciteit is nodig omdat circuits naar het openbare internet een laatste hop vereisen. Circuits naar onion-diensten blijven binnen het Tor-netwerk en gebruiken geen Exit. De rol is waardevol juist doordat hij blootstelling accepteert namens gebruikers die zichzelf niet zouden moeten hoeven onthullen.

Die bijdrage moet gedragen worden door toestemming van de provider, een bewust gekozen beleid, betrouwbare DNS, transparante verklaringen, zorgvuldige monitoring en een procedure voor misbruikmeldingen die bestaat voordat die nodig is. De configuratieregel is het kleinste onderdeel van het beheer van een Exit.

## Bronnen

[^legal-faq]: Tor Project en Electronic Frontier Foundation, [“The Legal FAQ for Tor Relay Operators”](https://web.archive.org/web/20260619110525/https://community.torproject.org/relay/community-resources/eff-tor-legal-faq/).
[^exit-setup]: Tor Project, [“Exit Relay Setup”](https://web.archive.org/web/20260520221647/https://community.torproject.org/relay/setup/exit/).
[^operator-expectations]: Tor Project, [“Expectations for Relay Operators”](https://web.archive.org/web/20260529215252/https://community.torproject.org/policies/relays/expectations-for-relay-operators/).
[^exit-lifecycle]: Tor Project, [“Lifecycle of a Tor Exit”](https://web.archive.org/web/20260529215252/https://community.torproject.org/policies/relays/102-tor-exit-lifecycle/).

[shinobi-1aeo]: https://metrics.1aeo.com/relay/64CE119D87F0A28F31D74280FB9675D880CA4BFA/ "ShinobiKenshin op 1AEO Metrics"
[shinobi-tor-metrics]: https://metrics.torproject.org/rs.html#details/64CE119D87F0A28F31D74280FB9675D880CA4BFA "ShinobiKenshin op Tor Relay Search"
