---
title: "Iets terugdoen: de Tor-relaystack bouwen die ik altijd wilde"
seo_title: "Waarom ik Tor Guard Relay heb gebouwd"
date: 2025-11-01
lastmod: 2026-12-18T22:13:00+09:00
description: "Hoe Tor mij in mijn jeugd hielp om internetbeperkingen te overwinnen en hoe die ervaring uiteindelijk leidde tot tor-guard-relay en het Shinobi Relays-netwerk."
summary: "Tor bracht me ooit online toen gewone toegang onmogelijk was. Jaren later bouwde ik tor-guard-relay om iets terug te doen met bridges, openbare relays en transparante infrastructuur."
image: "images/posts/tor-relays-project/cover.jpg"
image_alt: "Een lezer achter een CRT ziet hoe een gloeiende kabel vanaf een ui op het scherm in de zonsondergang door de stad slingert"
thumbnail: "images/posts/tor-relays-project/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "privacy", "open-source", "docker", "self-hosting"]
toc: true
pinned: true
---

{{< release-update page="posts/v2.2.1" label="Tor Guard Relay v2.2.1 is uitgebracht" >}}met Tor 0.4.9.15+ en geverifieerde builds uit upstream broncode. De handleiding legt uit hoe je je relay-identiteit en configuratie tijdens de upgrade behoudt.{{< /release-update >}}

Lang voordat ik Tor als infrastructuur begreep, kende ik het al als gebruiker.

{{< post-figure src="images/posts/tor-relays-project/cover.jpg" alt="Een lezer achter een CRT ziet hoe een gloeiende kabel vanaf een ui op het scherm in de zonsondergang door de stad slingert" class="post-figure--wide" >}}
{{< /post-figure >}}

Ik gebruik Tor Browser nog steeds dagelijks. Door relays te beheren ben ik niet minder gebruiker van Tor geworden; ik ben me juist bewuster geworden van de mensen en systemen achter elk circuit dat ik open.

Toen ik jonger was, maakten overheidsbeperkingen delen van het internet onbereikbaar via een gewone verbinding. Tor bood me een andere weg. Het was geen theoretisch privacyhulpmiddel of een diagram in een beveiligingshandleiding; het was iets waarmee ik informatie kon bereiken waar ik anders niet bij kon.

Opgroeien met die beperkingen heeft ook bepaald wat privacy en beveiliging voor mij kwamen te betekenen. Privacy ging niet over iets te verbergen hebben, maar over de vrijheid om te lezen, te leren en te ontdekken zonder dat onnodig toezicht bepaalde wat ik mocht zien. Beveiliging maakte die vrijheid betrouwbaar. Het gaf me het vertrouwen dat de hulpmiddelen die mijn verbinding beschermden niet ongemerkt degene zouden blootstellen die erop vertrouwde. Lang voordat het technische interesses werden, waren het al persoonlijke waarden.

Soms kon Tor zelf niet op de normale manier verbinding maken. In dat geval leerde ik [bridges aan te vragen bij het Tor Project](https://bridges.torproject.org/) en het opnieuw te proberen. Op dat moment maakte het verschil tussen een bridge en een pluggable transport me niet uit. Ik wist alleen dat een directe verbinding was mislukt en een bridge me een andere ingang gaf.

Later begreep ik wat er achter die kleine wijziging in Tor Browser gebeurde. Een bridge is een ingang die niet zoals een gewone relay openbaar vermeld wordt, waardoor het voor een censor moeilijker is om elk adres uit een openbare lijst te blokkeren. Het adres minder zichtbaar houden is maar een deel van het probleem. Een censor kan ook de verbinding zelf inspecteren en proberen het patroon van Tor-verkeer te herkennen.

Daar helpen pluggable transports bij. Ze veranderen hoe de verbinding er op het netwerk uitziet en maken het moeilijker haar als Tor te herkennen. obfs4 laat het verkeer eruitzien als willekeurige gegevens en biedt weerstand tegen pogingen om bridges via actieve probes te ontdekken. WebTunnel laat een Tor-verbinding lijken op gewoon HTTPS-verkeer naar een website. Snowflake bereikt Tor via kortlevende proxy's van vrijwilligers en laat de verbinding meer op een videogesprek lijken. meek doet voorkomen alsof het gaat om normale toegang tot een grote website via een cloud- of CDN-provider. Ze pakken het op verschillende manieren aan, omdat censuur per netwerk en land verschilt: een methode die op de ene plaats werkt kan op de andere worden geblokkeerd.[^tor-circumvention]

Geen van deze methoden laat censuur verdwijnen. Ze maken selectief blokkeren lastiger en duurder, vooral wanneer het blokkeren van de vermomde verbinding ook het gewone internetgebruik zou verstoren. Voor mij was het resultaat veel eenvoudiger: een bridge kon van een geblokkeerde verbinding weer een werkende maken. Het bewees stilletjes dat een vrijwilliger ergens had besloten een route open te houden voor mensen die hij waarschijnlijk nooit zou ontmoeten.

Eenmaal verbonden, opende ik soms de circuitweergave van Tor Browser voor de site die ik bezocht. Ik kon de route volgen vanaf de eerste relay, via het midden van het circuit, tot de exit die uiteindelijk de bestemming bereikte. In het begin waren het slechts relaynamen, landen en lijnen op een scherm. Later begreep ik wat die lijnen vertegenwoordigden: bandbreedte, servers, onderhoud, kosten en risico's gedragen door relaybeheerders.

Die weergave toonde een circuit naar het openbare internet. Circuits naar onion-diensten werken anders: ze blijven binnen het Tor-netwerk en gebruiken geen Exit.

Dat is me bijgebleven. Mijn toegang was afhankelijk van vrijwilligers die vonden dat een open internet steun verdiende. Hun werk liet me zien dat privacy en beveiliging niet door principes alleen in stand blijven. Er zijn mensen nodig die bereid zijn de infrastructuur erachter te bouwen, beheren, onderhouden en verdedigen.

Ik wilde iets terugdoen. Ik wilde bridges beheren voor mensen die met hetzelfde soort blokkades te maken hebben, guards en middle-relays om het netwerk achter elk circuit te versterken, en exits die bereid zijn de verantwoordelijkheid van de laatste hop te dragen. Niet voor een badge of een groot aantal nodes, maar omdat iedere rol ooit had geholpen de toegang van een ander mogelijk te maken, waaronder die van mij.

De ambitie was er vóór de container. De container was de manier waarop ik die uiteindelijk praktisch uitvoerbaar maakte.

In november 2025 [kondigde ik aan](https://web.archive.org/web/20260717145712/https://infosec.exchange/@r3bo0tbx1/115473541878451693) dat de eerste versie van tor-guard-relay er was. Die richtte zich op een paar praktische doelen: één commando, voorspelbare configuratie, bruikbare diagnostiek en een image die op alles van een Raspberry Pi tot een gewone VPS kon draaien.

Toen ik in juni 2026 [v2.0.0 uitbracht](https://github.com/r3bo0tbx1/tor-guard-relay/releases/tag/v2.0.0), was het project uitgegroeid tot één container voor guards, middle-relays, exits en obfs4-bridges; zes beheerhulpmiddelen; builds voor meerdere architecturen; geautomatiseerd release- en beveiligingswerk; deploymenttemplates; en een echt netwerk verspreid over meerdere providers en landen.

Dit is het verhaal van hoe een hulpmiddel waarop ik bij het opgroeien vertrouwde, infrastructuur werd die ik zelf kon helpen aanbieden voor de volgende persoon die het nodig had.

## Privacy heeft geen excuses nodig

Ik heb “ik heb niets te verbergen” nooit geaccepteerd als antwoord op surveillance. Het vertrekt vanuit het verkeerde uitgangspunt: dat privacy alleen bestaat om schuld te verhullen. Privacy Guides formuleert het onderscheid helder: “Verwar privacy niet met geheimhouding.”[^privacy-guides] We sluiten de badkamerdeur, ook al weet iedereen waar de ruimte voor dient. De deur is geen bewijs van wangedrag. Het is een grens, en die grens zelf kunnen bepalen is onderdeel van mens-zijn.

Daniel Solove legt uit waarom het argument tekortschiet: het reduceert privacy tot de vraag of surveillance een misdaad blootlegt, terwijl het negeert wat gegevensaggregatie, misbruik, fouten, intimidatie en observatie met rechtmatig gedrag doen.[^solove] De VN waarschuwden eveneens dat zelfs de mogelijkheid dat communicatie wordt onderschept een afschrikkend effect kan hebben op vrijheid van meningsuiting en vereniging.[^un-privacy] Bruce Schneier schetst de politieke keuze simpelweg als vrijheid tegenover controle.[^schneier]

Anonimiteit is niet van zichzelf verdacht of onwettig. In *McIntyre v. Ohio Elections Commission* beschreef het Amerikaanse Hooggerechtshof anonimiteit als bescherming tegen vergelding door de meerderheid.[^mcintyre] De Federalist Papers verschenen onder de naam Publius, en artikel 12 van de Universele Verklaring van de Rechten van de Mens beschermt mensen tegen willekeurige inmenging in hun privéleven.[^federalist-papers][^udhr]

Tor staat in die traditie: gewone mensen de ruimte geven om te handelen, lezen en communiceren zonder onnodige blootstelling. Tor-medeoprichter Roger Dingledine omschreef het doel als de bescherming van gewone mensen die zich aan de wet willen houden.[^tor-purpose] Edward Snowden maakte later hetzelfde punt aan de hand van een ander recht: privacy afwijzen omdat je niets te verbergen hebt, is gelijk aan vrijheid van meningsuiting afwijzen omdat je niets te zeggen hebt.[^snowden]

Niets hiervan is voor mij abstract. Ik beheer bridges en openbare relays verspreid over {{< project-stat key="countries" >}} landen. Mensen kunnen die infrastructuur bereiken vanaf plekken waar openlijk spreken, vrij lezen of verbinding maken zonder blijvend spoor gevolgen kan hebben. Zelf publiceer ik ook onder een pseudoniem in plaats van mijn officiële naam. Dat is geen bedrog; het is een grens tussen het werk dat ik openbaar maak en het leven dat ik privé houd. De vergelijking met Publius is geen claim van even groot belang. Het is de erkenning dat ideeën en openbaar werk op eigen benen kunnen staan zonder dat de persoon erachter openbaar bezit wordt.

Privacy en anonimiteit zijn geen noodinstrumenten die je pas uit de kast haalt als er problemen opduiken. Ze behoren tot het fundament waarop mensen kunnen denken, spreken, leren en zich organiseren voordat de macht besluit dat zulke alledaagse handelingen toestemming vereisen. Daarom voelt Tor-infrastructuur beheren voor mij minder als een verzameling servers draaien en meer als het nakomen van een belofte waarvan ik zelf ooit afhankelijk was.

## Het project nu

{{< tor-project-status variant="badges" >}}

Projectstatistieken laatst gecontroleerd op {{< project-stat key="verified-date" >}}:

- de laatst geverifieerde stabiele release is {{< project-stat key="release" >}}
- één image ondersteunt de modi guard, middle, exit en obfs4-bridge
- stable- en edge-builds worden gepubliceerd voor AMD64 en ARM64
- de image bevat negen beheerhulpmiddelen die compatibel zijn met BusyBox
- Docker Hub registreert {{< project-stat key="docker-pulls" >}} pulls
- de openbare inventaris omvat {{< project-stat key="nodes" >}} relays en bridges verspreid over {{< project-stat key="countries" >}} landen

Een pull staat niet gelijk aan één unieke beheerder of een actieve relay. Toch is het cijfer bemoedigend: het project wordt ook gebruikt buiten de infrastructuur waarvoor ik het oorspronkelijk heb gebouwd.

Deze cijfers combineren projectreleasegegevens, mijn onderhouden vlootinventaris en openbare netwerkwaarnemingen. Ze bewijzen niet allemaal hetzelfde. De inventaris legt de beoogde infrastructuur vast; Onionoo en onafhankelijke metrics tonen wat het openbare Tor-netwerk op dit moment kan waarnemen.

{{< post-figure src="images/posts/tor-relays-project/shinobi-relays-dashboard.png" alt="Shinobi Relays-overzicht met 25 nodes, 15 Tor-platformnamen, 12 autonome systemen en 16 landen" class="post-figure--wide" >}}
Het [Shinobi Relays-dashboard](https://relays.brokenbotnet.com/) op 18 december 2026. Deze preview gebruikt voorbeeldwaarden voor status, bandbreedte en tijd. Op de live site hebben de openbare relays en de bridges elk hun eigen kaart- en tabelweergave.
{{< /post-figure >}}

## Relaybeheer herhaalbaar maken

Eén relay draaien is behapbaar. Als je er meerdere bij verschillende providers draait, wordt elke inconsistentie lastiger te negeren.

Iedere deployment heeft een identiteit nodig die upgrades overleeft, een bewuste rolkeuze en exitbeleid, correcte poort- en firewallregels, beschermde sleutels, bandbreedtelimieten, monitoring en voldoende context om een mislukte bootstrap te diagnosticeren. Bij bridges komt een pluggable transport erbij. Meerdere openbare relays brengen familiemetadata met zich mee. Verschillende providers introduceren afwijkend netwerk- en opslaggedrag.

Terwijl ik machines toevoegde, bleef ik hetzelfde werk herhalen. Kleine verschillen stapelden zich op, documentatie liep achter, en een containerlog was vaak het enige beginpunt voor probleemoplossing. `tor-guard-relay` werd de consistente basis voor het deployen en onderhouden van de vloot.

Het vervangt de verantwoordelijkheid van de beheerder niet. De hostkernel, firewall, persistente opslag, back-ups, monitoring, het providerbeleid, de afhandeling van misbruik en de juridische context blijven de verantwoordelijkheid van degene die het draait, vooral bij exits.

## Eén image, vier modi

De rol wordt gekozen met `TOR_RELAY_MODE`:

- `guard` of `middle` voor openbare non-exitrelays
- `exit` voor een expliciet geconfigureerde exit
- `bridge` voor een obfs4-bridge met Lyrebird

Beheerders kunnen configuratie genereren uit omgevingsvariabelen of een volledige `torrc` aankoppelen. Het eerste neemt herhaald instelwerk weg; het tweede behoudt volledige controle wanneer de ingebouwde opties niet volstaan.

Een minimale guarddeployment ziet er als volgt uit:

```bash
docker run -d \
  --name tor-relay \
  --network host \
  --restart unless-stopped \
  -e TOR_RELAY_MODE=guard \
  -e TOR_NICKNAME=MyRelay \
  -e TOR_CONTACT_INFO="email:operator[]example.com" \
  -v tor-data:/var/lib/tor \
  r3bo0tbx1/onion-relay:latest
```

Dat is een inleiding, geen volledige productiechecklist. De [deploymentdocumentatie](https://github.com/r3bo0tbx1/tor-guard-relay/blob/main/docs/DEPLOYMENT.md) behandelt Compose, Cosmos Cloud, Portainer, persistente configuratie, monitoring en indelingen voor meerdere relays.

Dezelfde stabiele release is beschikbaar als `ghcr.io/r3bo0tbx1/onion-relay:latest`. Beheerders die de edge-variant testen, kunnen `ghcr.io/r3bo0tbx1/onion-relay:edge` gebruiken.

De runtime-image is gebaseerd op Alpine. Sinds v2.2.1 wordt Tor gebouwd uit de geauthenticeerde upstream-release en verpakt voor de bijbehorende Alpine-basisimage; Lyrebird wordt in een afzonderlijke Go-buildfase gecompileerd. Compilers en buildafhankelijkheden blijven buiten de uiteindelijke image. Tor draait als ongeprivilegieerde gebruiker `tor` onder `tini`, met restrictieve rechten op de gegevens- en sleutelmappen. De gecomprimeerde imagegrootte varieert naargelang de architectuur, variant en rebuild.

In december schreef ik over [hoe Tor Source Update elke release controleert]({{< relref path="posts/tor-source-update.md" lang="en" >}}), met de 0.4.9.18-update als voorbeeld.

## Wat er gebeurt voordat Tor start

Het entrypoint doorloopt zes zichtbare fasen:

1. Maak de runtimemappen aan en inspecteer ze.
2. Scherp de rechten aan en detecteer bestaande Happy Families-sleutels.
3. Gebruik een aangekoppelde `torrc` of genereer er een vanuit de omgeving.
4. Valideer de effectieve configuratie met `tor --verify-config`.
5. Rapporteer de imageversie, architectuur, relaymodus en configuratiebron.
6. Toon de beschikbare diagnostiek en start Tor.

Uit omgevingsvariabelen gegenereerde configuraties worden gecontroleerd voordat ze worden weggeschreven. Relaymodi, nicknames, contactgegevens, poorten en bandbreedtewaarden worden expliciet gevalideerd. Bridgebeheerders kunnen bijkomende `OBFS4V_*`-opties doorgeven, maar de namen en waarden worden gecontroleerd en de resulterende Tor-optie moet op een allowlist staan. Alles buiten die grens vereist een aangekoppelde configuratie.

Het entrypoint geeft ook terminatiesignalen door, wacht totdat Tor is gestopt en ruimt het log-tail-proces op. Zulke details zie je eenvoudig over het hoofd tot een host opnieuw opstart of een container tijdens een update wordt vervangen.

## Wat “zelfherstellend” werkelijk betekent

De Docker-healthcheck controleert elke vijf minuten of precies het bedoelde Tor-proces draait en valideert de actieve `torrc`. Een ontbrekend proces of een ontbrekende, onleesbare, lege of ongeldige configuratie leidt tot een mislukte controle; drie opeenvolgende fouten zorgen ervoor dat de container als unhealthy gemarkeerd wordt.

> Een ongezonde container wordt niet automatisch herstart door Docker. De healthcheck levert bewijs. De proceslevenscyclus, monitoring en het deploymentplatform bepalen wat er vervolgens gebeurt.[^docker-restart]

Als het Tor-proces stopt, stopt het entrypoint mee en kan een ingesteld herstartbeleid een schone container starten. Als Tor blijft draaien maar de healthcheck mislukt, maakt Docker de toestand zichtbaar zodat een orchestrator of externe monitor kan handelen.

Dat is het herstelmodel van het project: laat storingen tijdens het opstarten snel zichtbaar worden, publiceer tijdens het draaien zinvolle toestandsgegevens, houd de procesgrenzen helder en laat het deploymentplatform zijn beleid toepassen. “Zelfherstellend” mag nooit betekenen dat een terugkerende storing achter een eindeloze herstartlus wordt verborgen.

## Diagnostiek voor beheerders

De image bevat negen kleine beheerhulpmiddelen:

| Commando | Betekenis |
| --- | --- |
| `status` | Leesbare lokale samenvatting van het proces, bootstrap, ORPort-zelftest, identiteit, configuratie, familiestatus, fouten en waarschuwingen. |
| `health` | Machineleesbare JSON-momentopname van lokale processtatus en uit logs afgeleide relaystatus voor monitoring en automatisering. |
| `doctor` | Diagnostiek van het huidige proces en voorgestelde vervolgacties; `--json` toont de gestructureerde gezondheidsbeoordeling. |
| `config` | Valideer configuratie, vergelijk directieven met waarden afgeschermd of pas een gevalideerde kandidaat toe, voor zover het configuratie-eigenaarschap dat toestaat. |
| `refresh` | Valideer de actieve `torrc`, herlaad die zonder het Tor-proces te vervangen en verifieer dat de PID en procesuptime behouden zijn. |
| `fingerprint` | Relaynickname, volledige fingerprint en opzoeklink naar Tor Metrics. |
| `bridge-line` | Gegenereerde obfs4-clientregel voor de bridge en richtlijnen voor delen in bridgemodus. |
| `gen-auth` | ControlPort-wachtwoord en `HashedControlPassword`-waarde voor Nyx. |
| `gen-family` | Generatie van Happy Families-sleutels en `FamilyId`, plus inspectie van bestaande familieconfiguratie. |

Gebruik ze met `docker exec tor-relay <command>`. Om een benoemde Happy Families-sleutel aan te maken gebruik je `docker exec tor-relay gen-family MyRelays`.

De [v2.2.0-update](/2026/10/10/v2.2.0/) introduceerde `doctor` en `config`, gezondheidsbewijs van het huidige proces en versleuteld herstel en vlootinventarisatie aan de hostzijde. Het bijbehorende artikel omvat echte opnames van v2.2.0-deployment en archiefverificatie. v2.2.1 behoudt die functies en leest bridge-/exitdiagnostiek uit de effectieve Tor-configuratie, inclusief includes. De v2.1.0-voorbeelden en screenshots hieronder blijven een historisch verslag van die eerdere release.

In v2.1.0 rapporteert `status` een ingevulde procesuptime, een numeriek aantal fouten en het ORPort-resultaat dat Tor via zijn eigen zelftest heeft geregistreerd:

```text
$ docker exec tor-relay status
Status: RUNNING (PID: 123)
Bootstrap: 100% COMPLETE
ORPort: REACHABLE (Tor self-test)
Nickname: MyGuardRelay
Errors: 0
Uptime: 2d 14h 30m
```

Dezelfde feiten zijn voor monitoring beschikbaar als geldige JSON:

```json
{
  "status": "up",
  "pid": 123,
  "uptime": "2d 14h 30m",
  "bootstrap": 100,
  "reachable": "true",
  "errors": 0,
  "nickname": "MyGuardRelay",
  "tor_version": "0.4.9.1",
  "relay_mode": "guard",
  "build_version": "2.1.0",
  "config_source": "environment"
}
```

De waarde `reachable` is het uit de logs van Tor afgeleide ORPort-zelftestresultaat, niet een nieuwe externe meting. De numerieke `errors`-waarde blijft geldig als het aantal nul is en `uptime` wordt gevuld aan de hand van het draaiende proces in plaats van leeg te blijven.

Het commando `refresh` zorgt voor een gecontroleerde reload van wijzigingen die al in de actieve `torrc` staan:

```bash
docker exec tor-relay refresh
```

Vóór het verzenden van een signaal detecteert het de actieve configuratie en voert daarop `tor --verify-config` uit. Bij een geldige configuratie wordt `SIGHUP` naar de exacte Tor-PID gestuurd. Het commando bevestigt daarna dat zowel de PID als de starttijd van het proces ongewijzigd zijn. Dat toont aan dat Tor is herladen zonder de opgebouwde uptime kwijt te raken. Een ongeldige configuratie wordt afgewezen voordat er een signaal wordt verstuurd, zodat de draaiende relay met zijn bestaande configuratie verdergaat. Wijzigingen van omgevingsvariabelen vereisen nog steeds dat de container opnieuw wordt aangemaakt, omdat die waarden tijdens het opstarten in de configuratie worden verwerkt.

Het JSON-rapport omvat processtatus, uptime, bootstrappercentage, de uit logs afgeleide Tor ORPort-zelfteststatus, foutenaantal, nickname, fingerprint, Tor-versie, relaymodus, imagebuildversie en configuratiebron. Het is lokaal operationeel bewijs, geen nieuwe externe meting van de geadverteerde ORPort. De laatste twee velden zijn belangrijk omdat “welke image is dit?” en “waar komt deze configuratie vandaan?” vragen zijn voor incidentrespons, geen cosmetische metadata.

{{< post-figure src="images/posts/tor-relays-project/onion-relay-operations.png" alt="Nyx toont de bandbreedte en consensusflags van ShinobiKenshin boven JSON-uitvoer van health en een leesbare statussamenvatting" class="post-figure--wide" >}}
[ShinobiKenshin](https://metrics.1aeo.com/relay/64CE119D87F0A28F31D74280FB9675D880CA4BFA/) via drie beheerweergaven: Nyx toont live bandbreedte en consensusflags, terwijl `health` en `status` machineleesbare en voor beheerders toegankelijke relaygegevens leveren.
{{< /post-figure >}}

Bij obfs4-bridges leest `bridge-line` de gegenereerde transportstatus en produceert de clientregel samen met richtlijnen voor het delen ervan. Het brengt een verzameling adres-, poort-, fingerprint-, certificaat- en transportwaarden samen in iets wat de beheerder kan verifiëren en privé kan verspreiden.

{{< post-figure src="images/posts/tor-relays-project/obfs4-bridge-line.png" alt="Kage-Bridge bridge-line-uitvoer met afgeschermd adres, poort, fingerprint en certificaat, gevolgd door instructies voor privé delen" >}}
Een geredigeerd `bridge-line`-resultaat voor Kage-Bridge. Het commando bundelt het adres, de poort, fingerprint, het obfs4-certificaat en de transportparameters tot een clientregel voor Tor Browser en toont daarna richtlijnen om die privé te delen.
{{< /post-figure >}}

## Relayfamilies zonder fingerprintadministratie

Tors ontwerp voor Happy Families vervangt de kwetsbare taak om de fingerprint van elke relay in de `MyFamily`-lijst van iedere andere relay te kopiëren. De beheerder maakt een familiesleutel aan, verkrijgt de base64-`FamilyId` en stelt die verifieerbare familie-identiteit beschikbaar aan iedere deelnemende relay.

Het project ondersteunt sleutelgeneratie en -inspectie met `gen-family`, automatische sleuteldetectie en validatie van `TOR_FAMILY_ID` aan de hand van Tors base64-formaat met 43 tekens zonder padding. Het oudere `MyFamily` blijft nodig tijdens de migratieperiode van Tor. De [uitgebreide migratiehandleiding](/2026/03/02/happy-families/) legt uit hoe je de gedeelde sleutel verspreidt, `FamilyId` configureert, `MyFamily` behoudt en het gepubliceerde familiecertificaat verifieert.[^family-id-guide]

## Testen en releaseautomatisering

De repository bevat voorbeelden voor Docker CLI, Compose, Cosmos Cloud, Portainer, deployments met meerdere relays, Exit-verklaringen en monitoring met Nyx. Dezelfde repository bevat ook de controles waarmee de images worden getest en gepubliceerd.

Voordat een image wordt gepubliceerd:

- controleert de validatieworkflow Dockerfiles met Hadolint en handhaaft hij ShellCheck-waarschuwingen
- valideert hij vastgezette bronversies, documentatie, deploymenttemplates en regressietests
- bouwt hij stable- en edge-kandidaten voor AMD64 en ARM64 en voert gedragsgerichte acceptatiecontroles uit
- bevestigt hij de Tor-versie, diagnostische hulpmiddelen, herkomst van de broncode, buildmetadata en bestandseigendom
- controleert hij transportafhankelijkheden en scant kandidaten met het beoordeelde beveiligingsbeleid

Releasetaken promoveren precies de kandidaten die de volledige matrix doorlopen hebben. BuildKit voegt herkomstgegevens en een SBOM toe, terwijl de GitHub-release downloadbare CycloneDX- en SPDX-inventarissen voor beide varianten bevat. Stable-images worden wekelijks opnieuw gebouwd met bijgewerkte pakketten; edge wordt vaker opnieuw gebouwd. Geplande rebuilds en handmatige rebuilds met een lege `source_tag` gebruiken de vastgelegde `main`-commit onder de imagenaamruimte van de laatst uitgebrachte versie. Een expliciete `source_tag` selecteert de oorspronkelijke getagde broncode. De geregistreerde broncodecommit geeft aan wat er gebouwd is. Bij rebuilds wordt de Git-releasetag nooit verplaatst.

Registryonderhoud beschermt de huidige AMD64/ARM64-imagegrafen en de beoordeelde deployment- en rollback-identiteiten. Om vervangen images te verwijderen zijn ook het venster na de openbare aankondiging, actuele volledige deploymentbescherming en een ongewijzigd opschoningsplan vereist. Alleen een succesvolle inventarisatie bewijst niet dat er iets is verwijderd.

Een image publiceren is slechts één onderdeel van een release. De tests, herkomst, het upgradepad en het gedocumenteerde gedrag bij storingen maken het mogelijk om hem op de lange termijn veilig te beheren.

## Van container naar een echt netwerk

[Shinobi Relays](https://relays.brokenbotnet.com/) is de openbare weergave van de infrastructuur die ik beheer. De huidige inventaris bevat {{< project-stat key="bridges" >}} obfs4-bridges en {{< project-stat key="public-relays" >}} openbare relays verspreid over {{< project-stat key="countries" >}} landen, {{< project-stat key="autonomous-systems" >}} autonome systemen en {{< project-stat key="platforms" >}} families van besturingssystemen. Het dashboard vermeldt {{< project-stat key="ipv6-enabled" >}} relays en bridges waarvoor IPv6 is ingesteld. Openbare Onionoo-gegevens en besloten bridgemonitoring zijn nodig om te verifiëren of die paden extern bereikbaar blijven.

De [broncode van Shinobi Relays](https://github.com/r3bo0tbx1/shinobi-relays) heeft opzettelijk geen afhankelijkheden. Relaykaarten, totalen, filters en verdelingsoverzichten worden vanuit één gegevensarray gerenderd in plaats van uit verschillende handmatig gesynchroniseerde delen.

De geconfigureerde bedoeling wordt losgehouden van de geobserveerde status. Een machine wordt niet als een actieve Guard gepresenteerd enkel omdat de configuratie `guard` vermeldt; onlinestatus, consensusflags, eerste waarneming en laatste waarneming komen uit Tors Onionoo-dienst. Alleen het netwerk kan bevestigen wat het netwerk momenteel ziet.

Diversiteit telt hier meer dan het kale aantal instanties. Twintig relays geconcentreerd bij één provider, in één rechtsgebied of op één besturingssysteem delen dezelfde storingsdomeinen. Het doel is infrastructuur die bruikbaar blijft als een van die domeinen uitvalt.

## Onafhankelijke verificatie

De vloot heeft ook een onafhankelijke [metricspagina van 1AEO](https://web.archive.org/web/20260717141247/https://metrics.1aeo.com/relays.brokenbotnet.com/). Die controleert de openbare relays aan de hand van Tor-gegevens in plaats van op mijn inventaris te vertrouwen. Het rapport valideert het AROI- en CIISS v3-contactrecord, het bewijs van lidmaatschap van de relayfamilie, geografische en netwerkdiversiteit, platforms, uptime en gemeten bandbreedte.

In de gegevensmomentopname van 17 juli 2026 ziet en valideert 1AEO alle zestien openbare relays met succes. De acht bridges ontbreken bewust, omdat bridges niet in de openbare consensus worden vermeld.

{{< post-figure src="images/posts/tor-relays-project/1aeo-independent-validation.png" alt="Contact- en netwerkoverzicht van 1AEO dat alle zestien openbare relays voor relays.brokenbotnet.com verspreid over vijftien locaties valideert" class="post-figure--wide" >}}
De weergave van 1AEO, vastgelegd op 17 juli 2026, valideert de complete verzameling openbare relays. Mijn dashboard documenteert de beoogde infrastructuur; Onionoo en 1AEO laten zien wat het openbare Tor-netwerk kan verifiëren.
{{< /post-figure >}}

Ook dit bewijs heeft grenzen. Openbare metrics kunnen de bereikbaarheid van private bridges, de kwaliteit van back-ups, onafhankelijkheid van providers of het delen van een upstream control-plane door twee verschillend gemerkte diensten niet verifiëren.

## Wat het beheer me leerde

Door het project te beheren, ben ik op andere dingen gaan letten:

- **Een unhealthy-status lost het probleem niet op.** Docker meldt de mislukte healthcheck, maar herstart de container niet automatisch. Een beheerder, monitoringsysteem of orchestrator moet nog steeds beslissen wat er gaat gebeuren.
- **De herkomst van configuratie is belangrijk.** Een aangekoppeld bestand en uit de omgeving gegenereerde configuratie gedragen zich misschien identiek tot dat niet meer zo is; de beheerder moet kunnen vaststellen welk traject de draaiende toestand heeft voortgebracht.
- **Opgegeven rollen zijn geen consensusflags.** Een relay die als guard-kandidaat is geconfigureerd, is pas een actieve Guard als de autoriteiten dat bevestigen.
- **Vlootdiversiteit weegt zwaarder dan vlootgrootte.** Providers, netwerken, rechtsgebieden, platforms en adresfamilies zijn allemaal operationele afhankelijkheden.
- **Automatisering hoort bewijs achter te laten.** Tests, imageherkomst, SBOM's, release notes en openbare netwerkgegevens zijn nuttiger dan alleen een groene publicatietaak.

De volgende fase draait niet om het toevoegen van elke denkbare optie. Het gaat om scherpere monitoring, minder metadata-afwijkingen, veiligere upgrades, duidelijkere feedback aan beheerders en documentatie die blijft aansluiten op wat de image werkelijk doet.

De broncode, deploymenthandleidingen, templates en issuetracker staan in de [tor-guard-relay](https://github.com/r3bo0tbx1/tor-guard-relay)-repository. De infrastructuur die het ondersteunt, is zichtbaar op Shinobi Relays en onafhankelijk via 1AEO.

Tor heeft meer capaciteit nodig, maar capaciteit alleen is niet het doel. Het gaat om diverse infrastructuur die zorgvuldig, transparant en voor de lange termijn wordt beheerd.

## Bronnen

[^privacy-guides]: Privacy Guides, [“Why Privacy Matters”](https://web.archive.org/web/20260716061824/https://www.privacyguides.org/en/basics/why-privacy-matters/).
[^solove]: Daniel J. Solove, [“Why Privacy Matters Even if You Have ‘Nothing to Hide’”](https://web.archive.org/web/20260704211435/https://www.chronicle.com/article/why-privacy-matters-even-if-you-have-nothing-to-hide/), *The Chronicle of Higher Education*.
[^un-privacy]: United Nations Human Rights Council, [“The Right to Privacy in the Digital Age”](https://web.archive.org/web/20260504060931/https://www.ohchr.org/sites/default/files/HRBodies/HRC/RegularSessions/Session27/Documents/A.HRC.27.37_en.pdf), A/HRC/27/37.
[^schneier]: Bruce Schneier, [“Q&A with Bruce Schneier”](https://web.archive.org/web/20230605025904/https://www.schneier.com/news/archives/2009/02/qa_with_bruce_schnei_1.html).
[^mcintyre]: United States Supreme Court, [*McIntyre v. Ohio Elections Commission*, 514 U.S. 334 (1995)](https://web.archive.org/web/20260630123542/https://supreme.justia.com/cases/federal/us/514/334/).
[^federalist-papers]: Library of Congress, [“Federalist Papers: Primary Documents in American History”](https://web.archive.org/web/20260422063417/https://guides.loc.gov/federalist-papers).
[^udhr]: United Nations, [“Universal Declaration of Human Rights, Article 12”](https://web.archive.org/web/20260713200629/https://www.un.org/en/about-us/universal-declaration-of-human-rights#article-12).
[^tor-purpose]: Roger Dingledine, [“Re: Tor and the National Security Letters”](https://archive.torproject.org/websites/lists.torproject.org/pipermail/tor-talk/2005-February/005029.html), archief van de Tor Project-mailinglijst.
[^snowden]: The Guardian, [“Edward Snowden: NSA Reform in the US Is Only the Beginning”](https://web.archive.org/web/20260425013735/https://www.theguardian.com/us-news/2015/may/22/edward-snowden-nsa-reform).
[^tor-circumvention]: Tor Project, [“Unblocking Tor”](https://support.torproject.org/tor-browser/circumvention/unblocking-tor/).
[^docker-restart]: Docker, [“Start Containers Automatically”](https://web.archive.org/web/20260706103641/https://docs.docker.com/engine/containers/start-containers-automatically/).
[^family-id-guide]: Tor Project, [“Relay Family IDs”](https://web.archive.org/web/20260515152914/https://community.torproject.org/relay/setup/post-install/family-ids/).
