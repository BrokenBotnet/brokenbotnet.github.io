---
title: "Web2Onion-dev/beta bouwen: Onion-mirrors als deployments behandelen"
seo_title: "Web2Onion-dev/beta: betrouwbare statische onion-mirrors bouwen"
date: 2026-08-10
lastmod: 2026-08-10
description: "Waarom ik Web2Onion-dev/beta heb gebouwd, wat het voor mijn statische onion-mirrors doet, wat ik vervolgens test en waarom de broncode voorlopig gesloten blijft."
summary: "Een statische site via Tor aanbieden is het eenvoudige deel. De onion-mirror gesynchroniseerd, verifieerbaar, herstelbaar en onder controle van de beheerder houden: dat is het probleem dat Web2Onion-dev/beta moet oplossen."
image: "images/posts/web2onion/cover.jpg"
image_alt: "Een miniatuurpagode in het zonlicht verschijnt in een messing spiegel onder een halve maan"
thumbnail: "images/posts/web2onion/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "onion-service", "operations", "automation", "self-hosting", "privacy"]
toc: true
draft: false
---

Een statische website via Tor aanbieden is eenvoudig. De mirror beheren als infrastructuur is dat niet.

Een onion-dienst kan online zijn terwijl hij de verkeerde build aanbiedt. Een deployment kan afronden terwijl verouderde clearnet-URL's in de gegenereerde uitvoer zijn blijven staan. Een broncode-update kan op de openbare site slagen terwijl de onion-versie achterblijft. Een rollback heeft geen nut als de vorige release niet te identificeren en te vertrouwen is.

Die problemen hebben geleid tot `Web2Onion-dev/beta`.

Het zijn de private hulpmiddelen die ik momenteel rond mijn eigen statische onion-mirrors gebruik. Het doel is niet om simpelweg een website achter een `.onion`-adres te kopiëren. Ik wil dat de onion-build voortkomt uit een bekende bronstatus, alleen de bedoelde transformaties uitvoert, als volledige release actief wordt en genoeg bewijs achterlaat om bij problemen te begrijpen wat er is gebeurd.

{{< post-figure src="images/posts/web2onion/cover.jpg" alt="Een miniatuurpagode in het zonlicht verschijnt in een messing spiegel onder een halve maan" class="post-figure--wide" >}}
Web2Onion-dev/beta behandelt de onion-mirror als een eigen gecontroleerde deployment: broncode, build, validatie, activering en herstel zijn aparte stappen in plaats van één grote kopieeractie.
{{< /post-figure >}}

## De mirror heeft zijn eigen build

Het eerste nuttige onderscheid is dat een onion-mirror niet per se de clearnet-build is die via een andere hostnaam wordt aangeboden.

Broken Botnet bevat links tussen de hoofdsite, de relaysite, diensten van het Tor Project, archieven, sleutels, ondertekende verklaringen, normale pagina's en pagina's zonder JavaScript. Sommige daarvan horen een onion-equivalent te hebben. Sommige horen exact te blijven zoals ze gegenereerd zijn.

Dat betekent dat het omzetten naar onion-URL's context vereist.

Een gewone URL in gegenereerde pagina-inhoud kan een legitiem doel voor transformatie zijn. Dezelfde bytes binnen een ondertekende verklaring zijn een ander verhaal. Als je die verandert, verbeter je de mirror niet; je maakt het artefact kapot.

`Web2Onion-dev/beta` scheidt daarom de omzetting tijdens de build van de presentatie bij een webverzoek en houdt het transformatiebeleid los van de deployment-engine zelf.

Die grens vind ik belangrijker dan het vervangen van iedere zichtbare clearnet-URL.

Het doel is een onion-build waarvan de verschillen bewust gekozen en uitlegbaar zijn.

## Een build moet een release worden

Ik wilde ook niet dat de productieomgeving uit een map bestond die langzaam onder de webserver vandaan veranderde.

Een Web2Onion-deployment maakt een release aan, valideert die en maakt de release pas dan actief. De vorige release blijft bruikbaar als herstelpunt in plaats van door de nieuwe te worden overschreven.

Dat maakt een aantal vragen gemakkelijker te beantwoorden:

- Uit welke bronstatus komt wat nu wordt aangeboden voort?
- Is de onion-specifieke build afgerond?
- Welke release is actief?
- Is er een oudere release die nog kan worden gebruikt?
- Kan bij een mislukte validatie na deployment de vorige bekende toestand worden hersteld?

Een rollback betekent dus het activeren van een reeds gebouwde, daarvoor geschikte release. Het betekent niet de site van gisteren opnieuw bouwen en hopen dat het resultaat hetzelfde is.

De onion-identiteit valt buiten die levenscyclus. Deployment, opruimen van releases, rollback, updates en onderhoud mogen die niet zomaar vervangen of verwijderen.

Een website-release is vervangbaar. Een onion-identiteit is dat niet.

## Synchronisatie is geen deployment

Een andere grens is die tussen nieuwe broncode binnenhalen en de productieomgeving veranderen.

`Web2Onion-dev/beta` kan de bronrepositories waarvoor het verantwoordelijk is synchroniseren, ze vergelijken met de actieve release en besluiten dat er niets hoeft te gebeuren.

Dat nietsdoen is belangrijk.

Als de bronstatus al met productie overeenkomt, moet een automatische reconciliatie dat kunnen melden en stoppen. Het bestaan van een geplande taak is geen reden om nog een release aan te maken.

Als er wel iets is veranderd, vormt een geslaagde synchronisatie nog steeds geen bewijs dat de mirror gezond is. De resulterende build heeft zijn eigen validatie, activering, routecontroles en herstelpad.

Het is hetzelfde probleem waarover ik bij relaymonitoring schreef: het succes van één laag mag niet als bewijs voor het succes van alle lagen erboven worden beschouwd.

## Automatisering moet ergens kunnen stoppen

Ik wil dat de mirrors veranderingen in de broncode volgen zonder dat ik elke keer handmatig opnieuw hoef te bouwen. Ik wil niet dat dit gemak een GitHub-workflow onbeperkte macht over de server geeft.

De openbare deploymentworkflow van Broken Botnet toont een deel van die scheiding.

Na de normale GitHub Pages-deployment heeft de workflow een afzonderlijke taak, [**Request onion mirror rebuild**](https://github.com/BrokenBotnet/brokenbotnet.github.io/blob/9303b540d9abe7c29560659fb117256fe8f79951/.github/workflows/deploy.yml#L94).[^deploy-handoff]

De woordkeuze is bewust: **request**, een verzoek.

De openbare repository kan melden dat een broncode-deployment is afgerond en de private Web2Onion-kant vragen de onion-mirrors te reconciliëren. Die openbare kant mag er niet van uitgaan dat er in productie een wijziging moet plaatsvinden.

De private kant heeft nog steeds zijn eigen validatie en door de beheerder gecontroleerde beslispunten. Die kan vaststellen dat de bronstatus al actueel is, werk weigeren als het systeem bewust bevroren is of stoppen wanneer de verwachte toestand niet aangetoond kan worden.

Automatisering hoort herhaling weg te nemen. Niet de grens waar onzekerheid een probleem voor de beheerder wordt.

## De beta heeft openbare sporen achtergelaten

`Web2Onion-dev/beta` is privaat, maar het bestaan ervan hoeft niet geheim te zijn.

Er zijn al een paar sporen in de openbare repository van Broken Botnet.

Commit [`fe2ba7a`](https://github.com/BrokenBotnet/brokenbotnet.github.io/commit/fe2ba7a674c525962f878a02df2f4d96ae5725b7) voegde een kleine marker, `WEB2ONION-PHASE11G.md`, toe tijdens een gecontroleerde deployment- en rollbackoefening.[^phase11g]

De openbare deploymentworkflow bevat de hierboven beschreven overdracht van het verzoek om de onion-mirror opnieuw te bouwen.

De bijbehorende [GitHub Actions-taak](https://github.com/BrokenBotnet/brokenbotnet.github.io/actions/runs/31334576861/job/93298293665) van 9 augustus 2026 laat zien dat `Request onion mirror rebuild` succesvol was.[^onion-job]

Dat laatste resultaat heeft een beperkte betekenis.

Het bewijst dat de openbare kant van de overdracht met succes om een nieuwe build heeft gevraagd. Het geeft geen toegang tot de private repository en bewijst op zichzelf niet dat elke server-side deployment, validatie en routecontrole daarna is voltooid.

De private deploymentregistratie dekt die kant van het systeem af. Ik publiceer bewust geen hostconfiguratie, autorisatiegegevens, identiteiten, vertrouwensmateriaal of andere informatie die een artikel over het project zou veranderen in documentatie over de productiegrens.

Er is genoeg openbaar bewijs dat `Web2Onion-dev/beta` bestaat en op echte infrastructuur wordt beproefd.

Dat is voorlopig genoeg.

## Herstel is onderdeel van het ontwerp

Succesvolle deployments zijn de gemakkelijke tests.

Het grootste deel van het werk aan `Web2Onion-dev/beta` blijkt te zitten in wat er gebeurt wanneer iets wordt onderbroken, verouderd is, al draait, gedeeltelijk veranderd of gewoon onjuist is.

Daarom houdt het project de verificatie van deployments en rollback dicht bij elkaar. Het bewaren van releases draait niet alleen om schijfruimte besparen. Voordat oude releases verdwijnen, wil ik een herstelpad hebben dat niet afhankelijk is van het later opnieuw aanmaken ervan.

Onderhoud is een ander onderdeel van die grens.

Er zijn momenten waarop ik automatische deployments en updates wil stilzetten terwijl ik het systeem inspecteer of wijzig. Een onderhoudsstatus geeft me één plek om die wijzigingspaden te bevriezen en later alleen de runtime-status te herstellen die actief was toen het werk begon.

Dat klinkt minder spannend dan het deployen van een onion-mirror.

Het is ook het onderdeel dat ik meer vertrouw.

Een geautomatiseerd systeem is het gemakkelijkst te begrijpen als de voorwaarden waaronder het stopt even zorgvuldig zijn ontworpen als de weg naar succes.

## Waarom de broncode nog gesloten is

De private repository is geen beveiligingsmaatregel.

Ik wil niet dat `Web2Onion-dev/beta` afhankelijk is van het feit dat niemand weet hoe het werkt. Authenticatie, validatie, beperkte invoer, release-identiteit, rollbackgrenzen, bestandssysteemrechten en beheercontrole moeten op zichzelf deugen.

Ik houd de broncode privaat omdat ik het project nog steeds als een ontwikkel- en betasysteem beschouw.

Het dagelijkse gebruik heeft het ontwerp al meerdere keren veranderd. Dingen die als losse operaties correct leken, gedroegen zich anders toen deployment, releasebewaring, onderhoud, updates, validatie en herstel op een echte host samenkwamen.

Precies daarom test ik het op infrastructuur die ik zelf beheer, voordat ik het presenteer als iets waarop een andere beheerder zou moeten kunnen vertrouwen.

Er is ook nog een verschil tussen de herbruikbare Web2Onion-engine en mijn eigen omgeving.

Vandaag kent het project het broncode- en deploymentmodel dat ik daadwerkelijk gebruik. Het sitespecifieke URL-beleid is al losgemaakt van de software, maar algemeen beheer van meerdere sites is nog werk voor later.

Ik vermeld die beperking liever uitdrukkelijk dan haar achter een generiek configuratiebestand te verbergen en het project af te noemen.

Broncode publiceren brengt ook een ander soort verplichting mee. Zodra anderen productieautomatisering rond een interface bouwen, wordt het wijzigen van die interface voor hen ook een operationeel probleem.

Voordat ik me daar goed bij voel, wil ik dat de saaie onderdelen werkelijk saai zijn:

1. Installatie en verwijdering.
2. Upgrades.
3. Herstarts.
4. Mislukte en onderbroken deployments.
5. Het bewaren van releases.
6. Rollback.
7. Diagnostiek.
8. Het bewaren van bewijs.
9. Configuratiewijzigingen.
10. Documentatie die nog met de code overeenkomt nadat al die dingen zijn veranderd.

Het moment waarop een repository openbaar wordt, hoort niet het moment te zijn waarop die vragen pas beantwoord gaan worden.

## Wat komt er hierna?

Op korte termijn gaat het er vooral om het bestaande systeem gemakkelijker te inspecteren en minder vatbaar voor misverstanden te maken.

Ik wil betere deployment- en updategeschiedenis, duidelijker bewaard bewijs, meer machineleesbare uitvoer voor read-only-commando's en meer tests die de herstelpaden bewust onderbreken in plaats van alleen te bewijzen dat het ideale scenario werkt.

Ook tests met herstarts zijn belangrijk. Een systeem kan maanden perfect werken en toch op verkeerde aannames berusten over wat er na een herstart overblijft.

Daarna staan al een paar grotere richtingen op de planning: algemene definities voor meer dan de huidige sites, uitrol over meerdere hosts of in canary-stijl, bronnen buiten het huidige GitHub-model, betere externe notificatiehooks en uiteindelijk betere ondersteuning voor replicatie en bootstrap.

Dat zijn latere lagen.

Ik wil geen orkestratie van tien servers oplossen voordat ik erop vertrouw dat één server op de juiste manier kan falen.

Sommige dingen blijven ook bewust onder controle van de beheerder. Wijzigingen van de onion-identiteit, omgang met geheime sleutels, definitief opschonen van beschermd bewijs, acceptatie van een beveiligingsbaseline en het kiezen van een rollbackdoel voor productie zijn geen beslissingen die ik zomaar aan automatisering wil overlaten.

Meer automatisering is niet automatisch betere automatisering.

## Wat ik wil dat Web2Onion-dev/beta wordt

Ik wil niet dat `Web2Onion-dev/beta` slim is.

Ik wil dat het saaie infrastructuur wordt.

Er verandert iets in de broncode. De onion-kant merkt het op. Als er niets veranderd is, wordt er niets gedeployd. Als er wel iets veranderd is, wordt vanuit een bekende bronstatus een nieuwe onion-build aangemaakt. De transformaties zijn uitlegbaar. De release wordt voor en na activering gecontroleerd. De vorige toestand blijft herstelbaar. De onion-identiteit blijft buiten het bereik van de mogelijke schade.

En wanneer het systeem niet voldoende kan aantonen om veilig verder te gaan, stopt het.

Dat is het project dat ik nu test.

`Web2Onion-dev/beta` doet al echt werk achter mijn onion-mirrors, maar het beta-label staat er niet voor niets. Ik blijf die grenzen liever in beslotenheid aanscherpen dan dat ik het te vroeg publiceer en andere operators ze voor me laat ontdekken.

## Bronnen

[^phase11g]: Broken Botnet, [`fe2ba7a`: Web2Onion Phase 11G deployment proof](https://github.com/BrokenBotnet/brokenbotnet.github.io/commit/fe2ba7a674c525962f878a02df2f4d96ae5725b7).

[^deploy-handoff]: Broken Botnet, [`deploy.yml`: Request onion mirror rebuild](https://github.com/BrokenBotnet/brokenbotnet.github.io/blob/9303b540d9abe7c29560659fb117256fe8f79951/.github/workflows/deploy.yml#L94).

[^onion-job]: Broken Botnet, [GitHub Actions job `93298293665`](https://github.com/BrokenBotnet/brokenbotnet.github.io/actions/runs/31334576861/job/93298293665).
