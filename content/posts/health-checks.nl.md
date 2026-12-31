---
title: "Veiligere container-healthchecks voor Tor-relays bouwen"
seo_title: "Veiligere Docker-healthchecks voor Tor-relays bouwen"
date: 2026-01-31
lastmod: 2026-10-30
description: "Wat een healthcheck voor een Tor-relay wel en niet kan aantonen, en hoe je voorkomt dat monitoring operationele storingen verhult."
summary: "Een groene container is niet hetzelfde als een gezonde relay. Zinvolle healthchecks stellen een beperkte vraag, leveren bewijs en laten het herstelbeleid over aan het systeem dat moet handelen."
image: "images/posts/health-checks/cover.jpg"
image_alt: "Een gele inspectierobot ontdekt een losgekoppelde ethernetkabel naast een Tor-server met groene statuslampjes"
thumbnail: "images/posts/health-checks/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "docker", "monitoring", "health-checks", "operations"]
toc: true
draft: false
---

{{< release-update page="posts/v2.2.1" label="Tor Guard Relay v2.2.1 is uitgebracht" >}}met Tor 0.4.9.15+. De bridge- en exitcontroles lezen nu de effectieve configuratie, inclusief bestanden die via %include worden ingeladen. Bereikbaarheid test ik nog altijd van buiten het netwerk.{{< /release-update >}}

Bij containerbeheer kan de status “healthy” van alles betekenen.

Een container kan draaien terwijl Tor een ongeldige configuratie heeft. Tor kan draaien terwijl de bootstrap vastloopt. Zelfs als de bootstrap helemaal is afgerond, kan de ORPort van de relay vanaf het internet onbereikbaar zijn. Een openbare relay kan bereikbaar zijn terwijl die in de consensus ontbreekt.

Eén groen lampje kan al die lagen niet aantonen.

{{< post-figure src="images/posts/health-checks/cover.jpg" alt="Een gele inspectierobot ontdekt een losgekoppelde ethernetkabel naast een Tor-server met groene statuslampjes" class="post-figure--wide" >}}
Een bruikbaar gezondheidsmodel maakt onderscheid tussen lokale configuratiecontroles en signalen over het proces, bootstrap, bereikbaarheid, consensus en monitoring.
{{< /post-figure >}}

## Begin met één duidelijk afgebakende controle

De Docker-healthcheck in tor-guard-relay verifieert of precies het bedoelde Tor-proces nog draait en of de actieve configuratie bestaat, leesbaar is, niet leeg is en wordt geaccepteerd door `tor --verify-config`. De controle van het specifieke proces is toegevoegd in v2.2.0; daarvoor werd alleen de configuratie gecontroleerd.

De image voert de controle elke vijf minuten uit, met een time-out van vijftien seconden, een startperiode van dertig seconden en drie nieuwe pogingen:

```dockerfile
HEALTHCHECK --interval=5m --timeout=15s --start-period=30s --retries=3 \
  CMD /usr/local/bin/healthcheck.sh
```

Het script controleert lokaal of het proces draait en of de configuratie geldig is. Het kan niet vaststellen of het netwerk een werkende relay ziet; bootstrap, gereedheid en externe bereikbaarheid blijven afzonderlijke observaties.

Die duidelijke afbakening maakt het resultaat begrijpelijk. Ze betekent ook dat het resultaat niet als bewijs van bereikbaarheid of een gezonde consensusstatus mag worden gepresenteerd.

`tor --verify-config` heeft zelf ook beperkingen. Het verifieert de configuratie zoals Tor die leest. Het bewijst niet dat de bestandseigenaren voor elk pad tijdens runtime correct zijn, dat het draaiende proces het nieuwste bestand heeft geladen of dat een geadverteerde poort vanaf het internet bereikbaar is.

## Docker repareert een ongezonde container niet

Docker houdt de gezondheidstoestand bij, maar een resultaat `unhealthy` zorgt niet automatisch voor een herstart van de container. Een herstartbeleid geldt wanneer het containerproces stopt. Het zet een mislukte healthcheck op zichzelf niet om in een herstart.

Dat onderscheid is belangrijk, omdat beheerders vaak denken dat `--restart unless-stopped` beide situaties afdekt.

Dit is het veiligere model:

- Het entrypoint stopt wanneer het Tor-proces stopt.
- Docker kan het ingestelde herstartbeleid op die processtoring toepassen.
- De healthcheck maakt een proces- of configuratiestoring zichtbaar als containerstatus.
- Monitoring of een orchestrator bepaalt wat een ongezonde toestand in gang moet zetten.

Het moet duidelijk zijn welk systeem verantwoordelijk is voor het herstel. Anders ontstaat er een waarschuwing zonder eigenaar.

## Verdeel de gezondheidstoestand in lagen

Ik beschouw de gezondheid van een relay als een aantal samenhangende controles, niet als één score.

### Laag 1: Configuratie

Vragen:

- Bestaat de bedoelde `torrc`?
- Kan de Tor-gebruiker die lezen?
- Is het bestand niet leeg?
- Accepteert `tor --verify-config` de configuratie?
- Is het bestand aangekoppeld of gegenereerd vanuit omgevingsvariabelen?

Deze controle hoort dicht bij de container, omdat ze weinig kost, voorspelbaar is en geen netwerktoegang vereist.

### Laag 2: Proces

Vragen:

- Draait het Tor-proces nog?
- Is het gestopt en opnieuw gestart?
- Houdt het entrypoint nog toezicht op het verwachte childproces?
- Heeft de container de terminatiesignalen correct ontvangen en doorgegeven?

Storingen in de proceslevenscyclus moeten zichtbaar zijn. Een wrapperproces dat blijft draaien nadat Tor is uitgevallen, laat de container gezonder lijken dan die werkelijk is.

### Laag 3: Bootstrap en lokale status

Vragen:

- Heeft Tor honderd procent bootstrap bereikt?
- Welke fouten of waarschuwingen staan er in het recente logboek?
- Welke relaymodus en imageversie draaien er?
- Welke fingerprint heeft deze instantie geladen?

tor-guard-relay maakt dit zichtbaar via de leesbare uitvoer van `status` en de JSON-uitvoer van `health`:

```sh
docker exec tor-relay status
docker exec tor-relay health
```

JSON is hier nuttig, omdat monitoring de velden rechtstreeks kan verwerken zonder opgemaakte terminaluitvoer te ontleden.

De huidige velden voor bootstrap en de ORPort-zelftest worden uit de logs van Tor gehaald. Ze beschrijven wat Tor lokaal rapporteerde, niet het resultaat van een nieuwe externe meting.

Een monitoringpayload kan dus nuttig zijn zonder als volledig bewijs te worden behandeld:

```json
{
  "status": "up",
  "bootstrap": 100,
  "reachable": "true",
  "fingerprint": "...",
  "config_source": "environment"
}
```

### Laag 4: Externe bereikbaarheid

Vragen:

- Kan een ander systeem de geadverteerde ORPort bereiken?
- Werkt IPv6 onafhankelijk van IPv4?
- Is er iets veranderd aan een firewall, een ACL van de provider, een route of een tunnel?

Deze controle moet buiten de host worden uitgevoerd. Een server die zijn eigen socket test, bewijst niet dat de openbare route werkt.

### Laag 5: Observaties vanuit het netwerk

Voor openbare relays:

- Ziet Onionoo de fingerprint?
- Draait de relay?
- Welke consensusflags zijn aanwezig?
- Wanneer is de relay voor het eerst en voor het laatst gezien?

Bridges zijn opzettelijk niet zichtbaar in de openbare consensus. Monitoring moet dat onderscheid respecteren in plaats van de identifiers of adressen van bridges te publiceren.

## Voorkom herstartlussen die bewijs uitwissen

Automatisch herstel kan de uitvaltijd beperken, maar het kan een duidelijke storing ook in een zich herhalende storing veranderen.

Bewaar vóór een herstart voldoende gegevens om deze vragen te kunnen beantwoorden:

- Wat ging er mis?
- Welke configuratiebron was actief?
- Welke imageversie draaide er?
- Begon de storing na een wijziging aan de host of het netwerk?
- Is dezelfde herstart eerder al mislukt?

Als er een begrensd aantal procesherstarts nodig is, ondersteunt Docker `on-failure:N`. Een orchestrator kan eigen limieten voor herhalingspogingen en wachttijden instellen. `unless-stopped` is bij het stoppen van processen bewust onbeperkt. Welk beleid je ook kiest, waarschuwingen en bewaard bewijs blijven belangrijk. Een verlopen account, door de provider geblokkeerde poort, ontbrekende IPv6-route, beschadigd volume of incorrect bestandseigendom is namelijk niet vanuit de container te repareren.

| Signaal | Verantwoordelijk systeem of beheerder |
| --- | --- |
| Tor-proces stopt | Docker-herstartbeleid of orchestrator |
| Container krijgt de status unhealthy | Monitoring of orchestrator |
| Bootstrap loopt vast | Waarschuwing aan beheerder en onderzoek van logs |
| Tor meldt een mislukte ORPort-zelftest | Onderzoek van netwerk en firewall |
| Externe ORPort-meting mislukt | Onderzoek van host, routering, firewall of provider |
| Openbare relay verdwijnt uit Onionoo | Onderzoek door beheerder, rekening houdend met publicatievertraging |

## Ontwerp controles voor storingen, niet vanuit optimisme

Een bruikbare healthcheck moet:

1. Eén duidelijk gedocumenteerde afspraak toetsen.
2. Snel en voorspelbaar klaar zijn.
3. De toestand van het systeem ongemoeid laten.
4. Waar praktisch mogelijk met dezelfde rechten draaien als de workload.
5. Een zinvolle foutmelding geven.
6. Externe afhankelijkheden bij de meest elementaire controle vermijden.
7. Uitgebreidere statusgegevens afzonderlijk beschikbaar stellen voor monitoring.

Een healthcheck mag geen succes melden omdat er een PID bestaat, het systeem repareren onder het mom van observatie of onzekerheid verbergen achter het ene label “gezond”.

Het doel is niet om elk lampje groen te krijgen. Het doel is om elke storing begrijpelijk genoeg te maken, zodat het juiste systeem erop kan reageren.

## Wat deze controles niet bewijzen

Een geldige configuratie bewijst geen bereikbaarheid. Een draaiend proces bewijst geen geslaagde bootstrap. Een lokale zelftest bewijst niet dat elke openbare route werkt. Zichtbaarheid in Onionoo bewijst niet dat met back-ups dezelfde identiteit kan worden hersteld.

Gezondheidsrapportage wordt betrouwbaar als elk signaal zijn afgebakende betekenis behoudt en vastligt welk systeem verantwoordelijk is voor de reactie.

## Bronnen

- [Monitoringhandleiding voor tor-guard-relay](https://web.archive.org/web/20260514132423/https://github.com/r3bo0tbx1/tor-guard-relay/blob/main/docs/MONITORING.md)
- [Healthcheck van tor-guard-relay](https://github.com/r3bo0tbx1/tor-guard-relay/blob/main/healthcheck.sh)
- [Dockerfile-referentie voor `HEALTHCHECK`](https://web.archive.org/web/20260716140130/https://docs.docker.com/reference/dockerfile/#healthcheck)
- [Docker-herstartbeleid](https://web.archive.org/web/20260706103641/https://docs.docker.com/engine/containers/start-containers-automatically/)
