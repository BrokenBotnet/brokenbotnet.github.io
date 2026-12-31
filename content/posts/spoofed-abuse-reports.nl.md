---
title: "Drie schorsingen, twee herinstallaties en een Tor-relay die niet eens draaide"
seo_title: "ShinobiKuma en de misbruikmeldingen over TCP-poort 22"
date: 2026-12-29T23:15:00+09:00
lastmod: 2026-12-31T02:07:10+09:00

description: "Bijna drie uur nadat ik Tor had gestopt, werd mijn Tor-relay in Rusland gemeld voor het scannen van poort 22. Het was geen exitrelay. Dit lieten de pakketten en de netwerkgegevens van JustHost zien."
summary: "Ik had een packet capture, een net opnieuw geïnstalleerde VPS en wéér een klacht. Ik had de opname 78 minuten te vroeg gestopt."
image: "images/posts/spoofed-abuse-reports/cover.jpg"
image_alt: "De met sneeuw bedekte Kuma leest een misbruikmelding naast een donkere terminal terwijl vier met waarschuwingen gestempelde enveloppen boven Sint-Petersburg vliegen."
thumbnail: "images/posts/spoofed-abuse-reports/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "Shinobi", "operations"]
toc: true
draft: false
---

Op 21 december om 20:13 UTC had ik twee firewalltellers voor me. De ene stond op 15, de andere op nul. Drie minuten later was het 21 en nul.

De eerste telde wat op antwoorden van andermans SSH-servers leek. De tweede telde uitgaande pakketten die mijn firewall op weg naar poort 22 blokkeerde.

Tor was gestopt. Ik had de server net opnieuw geïnstalleerd.

{{< post-figure src="images/posts/spoofed-abuse-reports/cover.jpg" alt="Kuma leest in de sneeuw een klacht naast een stille computer. Op de meldingen aan zijn voeten zitten vlekken koude koffie. Vier enveloppen vliegen boven Sint-Petersburg." class="post-figure--wide" >}}
Kuma (熊) is Japans voor beer. Ik had deze beer graag tijdens Kerst een winterslaap gegund.
{{< /post-figure >}}

Op aanraden van [JustHost](https://justhost.ru/) startte ik een packet capture. Die avond stuurde ik ze het bestand en bewaarde ik zelf een kopie. Het laatste pakket daarin kwam om 21:23:15 binnen.

De volgende misbruikmelding ging over **22:41:26**. Blijkbaar zou mijn server opnieuw poort 22 aan het scannen zijn geweest.

## De klachten die steeds terugkwamen

[ShinobiKuma](https://relays.brokenbotnet.com/#576E77EE) is mijn Tor-relay zonder exitfunctie in Sint-Petersburg, Rusland. Ik [schreef eerder over het gebruik van MidnightBSD]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}}#midnightbsd--two-routing-tables-for-kuma) met afzonderlijke routeringstabellen voor Tor en de host. Het IP-adres in de klachten was `194.87.197.42`. Kuma's [Tor-fingerprint](https://metrics.torproject.org/rs.html#details/576E77EE584906041FF504592E5C51EE471707A2) is `576E 77EE 5849 0604 1FF5 0459 2E5C 51EE 4717 07A2`.

De eerste melding van [VXG-NET](https://www.abuseipdb.com/user/169013) dateerde van 26 november. Volgens JustHost vond mijn eerste herinstallatie plaats op 29 november.

Op 16 december meldde hetzelfde account Kuma opnieuw. Ik zag twee klachten in het paneel, maar de helpdesk bevestigde dat het twee keer dezelfde melding was. De volgende dag hieven ze de beperking op zonder te vragen om opnieuw te installeren.

Drie dagen later was ik alweer offline. [JustHosts antwoord van 20 december](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/02-Provider-Correspondence/01-JustHost-Response-RU.png) verklaarde waarom die datums me zo bekend voorkwamen. Van de drie meldingen was alleen die van de 19e nieuw. Alle drie doken opnieuw op in de klacht waardoor mijn verbinding op de 22e werd afgesloten.

Hier staan de [vier meldingen](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/06-Recurring-Abuse-Complaint/01-VXG-NET-Report-2026-12-21.webp) in chronologische volgorde. Ik gebruik overal UTC.

| Melding door VXG-NET | Tijd (UTC) |
| --- | --- |
| 26 november 2026 | 13:49:05 |
| 16 december 2026 | 17:51:42 |
| 19 december 2026 | 22:23:53 |
| 21 december 2026 | 22:41:26 |

Alle vier werden door melder `169013` ingediend onder *Port Scan* en *Hacking*. De volledige opmerking was elke keer hetzelfde, tot aan de interpunctie toe.

```text
port=22, indicator_type=N/A
```

Wie naar de screenshots kijkt, kan zich hier gemakkelijk vergissen. Om [20:44 op de 21e](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/06-Packet-Capture-and-AbuseIPDB.webp) vermeldde de API al **vier meldingen** van twee melders, met een misbruikscore van 13%. Slechts drie daarvan waren afkomstig van VXG-NET. De andere was een melding van ICS Labs onder *Exploited Host* om 12:07:16 op 26 november. Ik weet niet of die ermee te maken had. De [oudere export](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/03-AbuseIPDB/01-Original-Report-Export.csv) bevat ook meldingen uit juli 2026 en maart 2023, buiten die API-momentopname. [Spamhaus](https://check.spamhaus.org/results?query=194.87.197.42) gaf geen problemen aan toen ik het controleerde.

## Wat deed Kuma op poort 22?

Mijn eigen SSH-server luisterde op een andere poort. Dat vertelde me precies niets over waar de VPS **uitgaand** verbinding mee kon maken.

Kuma's [exitbeleid](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/01-Technical-Evidence/05-Tor-Identity-and-Configuration.txt) was `reject *:*`. Niemand kon het als laatste Tor-hop gebruiken om via SSH verbinding te maken met andermans machine. Daarmee moesten nog altijd alle processen op de VPS, inclusief Tor zelf, worden onderzocht.

Op MidnightBSD 4.0.10 had IPFW-regel `1202` [44 pakketten geblokkeerd](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/01-Technical-Evidence/07-IPFW-Accounting.txt), samen 2.640 bytes. Ik had de regel beperkt tot 20 logregels. Van de [20 die ik afzonderlijk kon opzoeken](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/01-Technical-Evidence/04-IPFW-Historical-Denials.txt) waren er 18 bestemd voor NTH302R1 en twee voor NTH303R1.

[Beide waren Tor-relays](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/04-Public-Verification/01-Relay-References.txt). Ze gebruikten allebei poort 22 als ORPort, de poort waarop ze verbindingen van andere Tor-relays accepteerden.

Dat gaf me een volkomen normale reden waarom Kuma die twee adressen zou proberen te bereiken. Het log vertelde me niet welk proces elk pakket had verzonden, en ook niet waar de overige 24 naartoe gingen. De oudste blokkering die ik had, dateerde van 1 december. Daarmee kon ik niets zeggen over gebeurtenissen in november.

Ik wilde die adressen vergelijken met die uit de klacht. Er stond geen enkel bestemmingsadres in.

## Een schone installatie met hetzelfde IP-adres

JustHost gaf me 24 uur netwerktoegang om mijn gegevens veilig te stellen. Ik moest Tor uitgeschakeld houden en uitgaande verbindingen naar TCP-poort 22 verhinderen. Een nieuwe klacht kon ertoe leiden dat de server opnieuw werd afgesloten.

SSH werkte, maar de noVNC-console was wegens onderhoud niet beschikbaar. JustHost voerde op 21 december de herinstallatie voor me uit. Er was geen Debian 13-sjabloon beschikbaar, dus gebruikten we Debian 12 en voerde ik de upgrade naar 13 uit. Beide IP-adressen bleven hetzelfde.

Als extra voorzorgsmaatregel gebruik ik [twee jump hosts](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/SX6IGB2BTOEJIPUOULPNA4SH4C4O2OQZ/) om via SSH op Kuma in te loggen. Na de herinstallatie stelde ik SSH met uitsluitend sleutelauthenticatie, Fail2Ban en permanente logregistratie opnieuw in. Mijn firewall weigerde standaard inkomend verkeer.

Deze keer wilde ik ook kunnen tellen wanneer de logbestanden vol raakten. Ik stelde nftables in om elk uitgaand pakket naar TCP-poort 22 via IPv4 of IPv6 te blokkeren en te tellen. Alleen het loggen had een snelheidslimiet.

Nadat de blokkade was ingesteld, liet ik Tor kort draaien met [publicatie van descriptors uitgeschakeld](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/04-Outbound-TCP22-Blocked.webp). Daarna stopte ik Tor en schakelde ik automatisch opstarten uit. Volgens [het stoplog](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/02-Tor-Shutdown-Evidence.txt) gebeurde dat om **19:59:27**. Zo kwam het dat ik een paar dagen voor Kerst naar [die twee tellers](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/05-Firewall-Counters.webp) zat te kijken.

De melding van 22:41 kwam bijna drie uur nadat ik Tor had gestopt. JustHost ontving de klacht de volgende ochtend, 22 december, om 05:42. [Kuma werd opnieuw afgesloten](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/06-Recurring-Abuse-Complaint/03-JustHost-Investigation-Response.txt).

Twee herinstallaties en drie onderbrekingen. Ik werd behoorlijk handig in het opnieuw installeren van Kuma. Ik had het liever gewoon laten draaien.

## Antwoorden op een vraag die ik niet had gesteld

Wanneer ik via SSH met een machine verbind, verstuurt mijn kant normaal een TCP-pakket genaamd SYN. Als de andere kant luistert, komt er een SYN-ACK terug. Mijn kant bevestigt dat met een ACK. Dat is de [drieweg-handshake](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.5), nog voordat ik me bij SSH authenticeer. Een gesloten poort kan een SYN beantwoorden met een reset.

Zo zagen twee van de pakketten eruit, zonder de externe adressen. Beide kwamen op 21 december vanaf poort 22 binnen. Ik heb de tijden afgerond op hele seconden.

| UTC | Poort op Kuma | Flags |
| --- | --- | --- |
| 20:44:24 | 53475 | RST-ACK |
| 20:46:34 | 47635 | SYN-ACK |

Ik kon van geen van beide gesprekken de uitgaande helft vinden.

Stel dat iemand anders een pakket ontvangt met mijn IP-adres in het bronveld. Waar gaat de reactie naartoe? Naar mij. Als iemand dat bronadres heeft vervalst, heet dat IP-spoofing. De antwoorden die bij mij terugkomen, noemen we backscatter.

<figure class="post-figure">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 450 268" width="100%" role="img" aria-labelledby="kuma-flow-title kuma-flow-desc">
  <title id="kuma-flow-title">Hoe een ongevraagde reactie Kuma kan bereiken</title>
  <desc id="kuma-flow-desc">De gestippelde pijl stelt een hypothetische SYN voor die met Kuma's adres als bron van een onbekende afzender naar een externe poort 22 gaat. De doorgetrokken pijl geeft de bij Kuma waargenomen richting aan: een inkomende SYN-ACK of RST-ACK vanaf poort 22. Het eerste pakket is niet waargenomen.</desc>
  <rect width="450" height="268" rx="12" fill="#111e30"/>
  <g font-family="sans-serif" font-size="19" font-weight="bold" text-anchor="middle">
    <rect x="16" y="16" width="418" height="46" rx="8" fill="#302b31" stroke="#efb775"/>
    <text x="225" y="46" fill="#ffd191">Onbekende afzender</text>
    <path d="M42 63v37" stroke="#efb775" stroke-width="3" stroke-dasharray="6 5"/>
    <path d="m34 97 8 11 8-11" fill="#efb775"/>
    <text x="62" y="91" text-anchor="start" fill="#ffd191" font-weight="normal">Mogelijke SYN met Kuma's adres</text>
    <rect x="16" y="110" width="418" height="46" rx="8" fill="#223653" stroke="#91b3eb"/>
    <text x="225" y="140" fill="#d9e6ff">Externe TCP-poort 22</text>
    <path d="M42 157v37" stroke="#6be4cd" stroke-width="3"/>
    <path d="m34 191 8 11 8-11" fill="#6be4cd"/>
    <text x="62" y="185" text-anchor="start" fill="#88efdc" font-weight="normal">Waargenomen SYN-ACK of RST-ACK</text>
    <rect x="16" y="204" width="418" height="46" rx="8" fill="#163739" stroke="#6be4cd"/>
    <text x="225" y="234" fill="#c4fff3">ShinobiKuma</text>
  </g>
</svg>
<figcaption>Een mogelijke verklaring voor de backscatter. Ik zag pakketten bij Kuma aankomen in de richting van de doorgetrokken pijl. Het gestippelde gedeelte is mijn hypothese.</figcaption>
</figure>

De [geredigeerde packet capture (PCAP)](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/07-TCP22-Packet-Capture-Redacted-IPv4.pcap) bevat 109 IPv4-pakketten. Ik telde 52 SYN-ACK's en 50 RST-ACK's **vanaf** poort 22. De overige zeven waren SYN's die **naar** poort 22 op Kuma kwamen. Die zeven tel je gemakkelijk mee als je simpelweg alles met 22 erin meetelt.

In dat tijdvenster legde ik geen uitgaande IPv4-pakketten vast waarbij TCP/22 betrokken was. Ik liet 24 niet-gerelateerde IPv6-records weg en wiste de linklaagadressen in de openbare kopie. In de [toelichting bij de capture](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/08-Packet-Capture-Summary.txt) staan de exacte tijden en beide bestandshashes.

Ik had JustHost graag een capture gestuurd die 22:41 bevatte. De mijne stopte 78 minuten te vroeg. Een nul op een nftables-regel vertelt me bovendien alleen wat door die regel heen ging. Het sluit niet elke mogelijke manier uit om ruwe pakketten vanuit een machine te versturen.

Daarom bleef ik JustHost vragen wat **zij** mijn VPS zagen verlaten.

## Wie kreeg nog meer deze meldingen?

Toen ik [het artikel van Pierre Bourdon uit oktober 2024](https://delroth.net/posts/spoofed-mass-scan-abuse/) las, herkende ik het stuk waarin delroth uitgaande scans zocht en juist resets in de andere richting aantrof. Hij had ook nagegaan welke Tor-relays poort 22 gebruikten, een volkomen logische controle.

De volgende maand [publiceerde gus het onderzoek van het Tor Project](https://blog.torproject.org/defending-tor-mitigating-IP-spoofing/). Een gecoördineerde spoofingaanval had tot klachten tegen Tor-infrastructuur geleid, waaronder relays zonder exitfunctie. Met hulp van de gemeenschap, InterSecLab en GreyNoise spoorden ze de bron op en lieten die op 7 november 2024 stoppen. Ik stuurde JustHost dat artikel. Ik had geen bewijs dat degene achter die aanval ook iets met Kuma's problemen twee jaar later te maken had.

Op 22 december [vroeg ik op tor-relays](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/thread/CZHZFJYWUTOUVYNTNRIQSZ6OJUZQJRNT/) of iemand anders ook meldingen van dezelfde melder kreeg.

[Marco Moock](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/XOS2B75WIY3SS7C7L6TBVFZJC2EESWHM/) stelde voor open sockets en de connection-trackingtabel van de firewall te controleren. Dat had ik graag meteen gedaan. SSH was onbereikbaar en de console lag nog plat. Een server afsluiten en vervolgens proberen te onderzoeken wat erop gebeurt, is enigszins onpraktisch.

[Ali van ClaireNET](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/Z75INPFZJFF3XK7LZDU74VQS34LXTVFQ/) had klachten van meerdere kanten gekregen. In dat geval hielp het om de provider zelf uitgaand verkeer naar poort 22 te laten blokkeren en een opmerking over de backscatter te laten vastleggen. Ik vroeg ook om zo'n blokkade aan de kant van de provider.

Een andere beheerder, forest, wees me op [een discussie op LowEndTalk](https://lowendtalk.com/discussion/comment/5029074/#Comment_5029074). Volgens [forests verslag op de mailinglijst](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/XQSK47XSTDS3HNMZN5L3ET7RKIPAMW4V/) had JustHost tijdens het betwiste tijdvak geen uitgaande pakketten naar poort 22 gevonden. Die servers negeerden ongeldige pakketten stilletjes, maar de klachten bleven komen. Een mogelijkheid die forest opperde, was dat iemand aan beide kanten afzonderlijk vervalste pakketten stuurde. Ik kon van mijn kant niet vaststellen of de hosts in mijn capture iets met de klachten te maken hadden.

We vonden de naam VXG-NET wel op [de IX-ledenlijst van ENTERNET](https://www.enternet.jp/services/ix/members/). [Forest had al gemaild](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/D43Y6XA5W2BMJFYJNWO4EEBZFHALNOSB/) naar ENTERNET, het netwerkbeheer van een Japanse universiteit en een andere relaybeheerder, dus ik wachtte met nog een ronde e-mails. Ik weet nog steeds niet of het IX-lid en het AbuseIPDB-account meer gemeen hebben dan de naam.

[George](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/YDIPATZ2ZSM5ZOPBWDK4JOLZA3O72A63/) stelde voor om de uitleg ook bij de vermeende ontvangers van de scans neer te leggen. Het hielp om na te denken over hoe hun logs eruit konden zien. Zij konden mijn IP-adres nauwkeurig in een ontvangen SYN vastleggen, terwijl ik nog steeds geen registratie van een verstuurd pakket had.

Ik kon de hele Kerst besteden aan het herschrijven van Kuma's firewallregels, en iemand op een ander netwerk kon nog altijd mijn IP-adres op een SYN zetten. Het eerste pakket dat mijn firewall zou zien, kon de reactie zijn.

Daar komt [BCP 38](https://www.rfc-editor.org/rfc/rfc2827) om de hoek kijken. De provider die dat SYN-pakket doorstuurt, kan controleren of het bronadres binnen het aan de afzender toegewezen bereik valt. Zo niet, dan kan de provider het pakket laten vallen voordat het het internet bereikt. Als klant kon ik JustHost vragen wat Kuma om 22:41 daadwerkelijk had verstuurd.

### Moet ik poort 22 dan maar geblokkeerd laten?

[Roger Dingledine](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/7N3J4WOLAHBXTI7KM7NSOH7Q765RYOE6/) wees op wat ik met mijn eigen IPFW-logs al had kunnen aantonen. Een relay kan poort 22 als ORPort gebruiken. Een bridge ook. Een permanente blokkade kan een legitieme relayverbinding verhinderen of de controle op de bereikbaarheid van een bridge vertragen.

Een tijdelijke blokkade kan helpen bij het onderzoek van een klacht, vooral als de provider die onafhankelijk kan verifiëren. Voor normaal gebruik zou ik [Tor's richtlijnen voor uitgaande filters](https://support.torproject.org/relays/running/configure-outgoing-filters/) volgen. Kopieer alsjeblieft niet mijn tijdelijke probleemoplossingsregel naar je relay.

## Wat JustHost om 22:41 zag

Op eerste kerstdag kreeg ik eindelijk inzicht in de vijftien minuten die mijn capture had gemist. De technici van JustHost hadden op **21 december van 22:35 tot 22:50 UTC** gekeken. In het onderstaande Russische antwoord is dat op de 22e van 01:35 tot 01:50 Moskouse tijd.

{{< post-figure src="images/posts/spoofed-abuse-reports/network-findings-2026-12-25.png" alt="De geredigeerde Russische reactie van JustHost: vrijwel geen uitgaand verkeer en geen scans naar poort 22 gedurende het onderzochte tijdvak; geen gegevens per poort voor de drie eerdere datums." class="post-figure--terminal" >}}
JustHost, 25 december. [Mijn Engelse vertaling](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/07-Independent-Network-Investigation/02-JustHost-Network-Findings-EN.txt). De tijden in hun antwoord zijn in Moskouse tijd.
{{< /post-figure >}}

Hun technici vonden **geen uitgaande scans naar poort 22** van mijn VPS en vrijwel helemaal geen uitgaand verkeer. Ongevraagde SYN-ACK's en RST-ACK's zonder uitgaande verbindingen omschreven ze als kenmerkend voor het spoofen van mijn adres door een derde.

Dat was het eerste antwoord van buiten mijn eigen machine over het tijdstip dat ertoe deed. Ze vertelden me ook precies waar hun gegevens ophielden. Voor 26 november, 16 december en 19 december hadden ze geen vergelijkbare gegevens per poort.

De VPS was nog steeds afgesloten. De volgende dag moest ik verlengen.

## Wie ontvangt de klachtenmail?

[JustHost vroeg me InterLIR te schrijven](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/07-Independent-Network-Investigation/04-InterLIR-Referral-EN.txt). Ik betaal JustHost voor mijn VPS. Waar kwam InterLIR vandaan?

Ik zocht `194.87.197.42` op in de RIPE-database. Via de links in dat ene record kom je bij behoorlijk wat verschillende organisaties uit.

* De bovenliggende [toewijzing 194.87.0.0/16](https://rest.db.ripe.net/ripe/inetnum/194.87.0.0%20-%20194.87.255.255.json) staat op naam van [Reliable Communications s.r.o.](https://rest.db.ripe.net/ripe/organisation/ORG-RCS23-RIPE.json). Het landveld vermeldt CZ. Mijn VPS stond in Rusland.
* De specifiekere [toewijzing 194.87.196.0/23](https://rest.db.ripe.net/ripe/inetnum/194.87.196.0%20-%20194.87.197.255.json) noemt [Baxet Group Inc.](https://rest.db.ripe.net/ripe/organisation/ORG-BGI3-RIPE.json) en de maintainer `interlir-mnt`. Via [het misbruikcontact](https://rest.db.ripe.net/ripe/role/ACRO45564-RIPE.json) kom je uit bij `ripe@interlir.com`.
* [RIPEstat](https://stat.ripe.net/data/network-info/data.json?resource=194.87.197.42) liet zien dat de /23 werd geadverteerd door [AS51659](https://rest.db.ripe.net/ripe/aut-num/AS51659.json), [LLC Baxet](https://rest.db.ripe.net/ripe/organisation/ORG-LB12-RIPE.json). De [RPKI-controle](https://stat.ripe.net/data/rpki-validation/data.json?resource=AS51659&prefix=194.87.196.0/23) was geldig toen ik keek. Dat zegt dat het AS bevoegd was om die route te origineren. Het zegt niets over wie een specifiek TCP-pakket verstuurde.

Dat verklaarde het e-mailadres. Welke commerciële afspraken ze onderling hebben, kan ik uit een register niet opmaken.

Op 25 december stuurde ik een ondertekende mail vanaf mijn abuse-adres, met het IP, de tijd van de laatste melding, JustHosts bevindingen en mijn capture. Ik vroeg om de bestemmings-IP's en -poorten, exacte tijdstempels met tijdzones, de oorspronkelijke detectierecords en de manier waarop ze mijn server als bron hadden geïdentificeerd.

JustHost had me gevraagd het antwoord aan hen door te sturen. InterLIR bespaarde me die stap en stuurde mijn eigen mail rechtstreeks terug naar JustHost.

Er zat geen antwoord bij. De helpdesk bevestigde dat InterLIRs klacht van 22 december exact dezelfde vier tijden tot op de minuut vermeldde, *Port Scan*, *Hacking* en poort 22. Geen bestemmingen, geen tijdzone en geen netwerklogs. We konden de vermeldingen naast de AbuseIPDB-meldingen leggen. Ik weet nog altijd niet hoe InterLIR eraan kwam.

JustHost vroeg InterLIR zelf ook om de bestemmingen, poorten, tijden, logs en de onderbouwing van de identificatie van mijn IP. Ze vroegen de klacht in te trekken. Ze waren bereid mijn bezwaar op basis van hun eigen netwerkgegevens te behandelen, ook als InterLIR nooit antwoordde.

### Was het alleen mijn adres?

Ik wilde weten hoe vaak hetzelfde account andere adressen op hetzelfde netwerk meldde. Daarmee had ik mijn leeswerk voor eerste kerstdag gevonden.

Ik bevroeg AbuseIPDB over een periode van 365 dagen voor elk adres in `194.87.197.0/24`, zeven adressen van JustHost-websites en één extra Baxet-adres. Mijn opgeslagen resultaten bevatten **838 meldingen verspreid over 264 adressen**. Alleen Kuma's adres had meldingen van VXG-NET.

Ik koos die /24 omdat ik erin zat. Dat laat een heel groot deel van JustHost buiten beschouwing. Het vertelt me ook nauwelijks of iemand Kuma specifiek had uitgekozen.

Buiten die steekproef had ik [op tor-relays al vermeld](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/FXMKS7KSQGW7LFEBIQFHTRUOHWHAZ6WK/) dat de relay zonder exitfunctie [token](https://metrics.1aeo.com/relay/6AF0FA4268DA70A58D5C97247D9E9377DDDBA0A3/) van 1AEO soortgelijke [meldingen tegen 64.65.62.41](https://www.abuseipdb.com/check/64.65.62.41) had. De recentste die ik daar zag was van 21 december om 18:26:50.

Ik vroeg of ik Kuma naar een adres in een ander bereik kon verplaatsen, bij voorkeur rechtstreeks aan de host toegewezen. JustHost deelt adressen automatisch uit de pool van die locatie uit. Ze konden geen specifiek bereik of eigenaar garanderen. En als het probleem het openbare relayadres volgde, hoelang zou een nieuw adres dan helpen?

## Geen derde herinstallatie

Sinds december 2025 was ik klant bij JustHost. Ik had al voldoende saldo voor de komende maanden gestort en stond op het punt weer voor een maand van een onbereikbare VPS te betalen. Eerlijk is eerlijk: JustHost verplaatste mijn verlenging van 26 december naar 1 januari. Dat leverde zes extra dagen op.

Uiterlijk op 27 december hadden ze [de klacht ingetrokken en de netwerktoegang hersteld](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/07-Independent-Network-Investigation/07-JustHost-Final-Decision-EN.txt). De bevindingen van hun technici waren voldoende. Ik mocht de bestaande installatie behouden en een antwoord van InterLIR was niet meer nodig. Ze zeiden dat de overtredingsmarkering automatisch zou verdwijnen en dat ik IP-adres of locatie weer kon wijzigen. Dat heb ik niet onafhankelijk bevestigd.

Ik nam op 27 december via livechat opnieuw contact op met InterLIR en kreeg een automatische ontvangstbevestiging. Ook probeerde ik hun ticketportaal, waarvoor een ingevuld profiel nodig was. Daar diende ik geen ticket in. Toen JustHost de klacht sloot, had geen van ons de gevraagde bestemmingsadressen of logs gekregen. Ik heb geen bevestiging dat InterLIR aan zijn kant iets heeft opgeheven.

Ik had via mijn AbuseIPDB-account ook een verwijderingsverzoek ingediend. Ik deelde de firewalllogs en bleef de bewijsmap aanvullen terwijl nieuwe meldingen en antwoorden binnenkwamen. Twee bepalingen uit [hun meldingsbeleid](https://www.abuseipdb.com/reporting-policy) waren bijzonder relevant: meldingen mogen niet gaan over verkeer waarvan het bronadres waarschijnlijk vervalst is, en bij een TCP-verbinding moet de drieweg-handshake zijn voltooid voordat die gemeld mag worden.

Daarom wilde ik weten wat er **na** de SYN-ACK terugkwam. Had de machine aan de overkant ooit de laatste ACK gezien?

{{< post-figure src="images/posts/spoofed-abuse-reports/takedown-2026-12-29.png" alt="AbuseIPDB toont op 29 december 2026 dat het verwijderingsverzoek voor 194.87.197.42 is goedgekeurd." class="post-figure--terminal" >}}
29 december. [De goedkeuringsmail](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/08-AbuseIPDB-Resolution/01-Takedown-Approval-Email-Redacted.png) bevestigde de verwijdering. [De openbare zoekopdracht van die dag](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/08-AbuseIPDB-Resolution/03-Clean-IP-Status.png) liet een misbruikscore van 0% en geen meldingen zien.
{{< /post-figure >}}

Ik denk niet dat ik ooit zo blij ben geweest om [Kuma's IP-pagina](https://www.abuseipdb.com/check/194.87.197.42) te openen en helemaal niets te lezen te hebben. Ik weet nog steeds niet waar de vermoedelijk vervalste pakketten vandaan kwamen, wie ze verstuurde of waarom. De goedkeuring vertelt me niet wat VXG-NET heeft waargenomen en bewijst niet dat iemand bewust een verkeerde melding indiende.

## Het bewijs bewaren op een plek waar ik erbij kon

Aanvankelijk verstuurde ik logs en screenshots privé. Bij elke nieuwe klacht moest ik opnieuw uitleggen welke datums we al behandeld hadden, welk systeem ik draaide en welk bewijs welk uur afdekte. Mijn eerste README was aan het einde van de dag waarop ik hem schreef al verouderd.

Ik heb [die eerste README](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/01-Technical-Evidence/00-Original-README-2026-12-21.txt) bewaard in het [Shinobi Public Archive](https://archive.brokenbot.net/), samen met de oorspronkelijke meldingenexport, firewallfragmenten, de geredigeerde IPv4-capture, Russische supportreacties met Engelse vertalingen en de verwijderingsbeslissing. Begin bij de [tijdlijn](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/07-Independent-Network-Investigation/05-Investigation-Timeline-UTC.txt) om de tijden naast elkaar te leggen. Je kunt ook [de hele map als ZIP downloaden](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence-2026-12-29.zip).

Ik ondertekende het [SHA-256-manifest](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/SHA256SUMS.txt) met [mijn OpenPGP-sleutel](/0xB3BD6196E1CFBFB4.asc). Met de [losse handtekening](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/SHA256SUMS.txt.asc) kun je controleren of je de juiste bestanden hebt. De ongeredigeerde originelen houd ik privé.

## Waarom ik nog steeds een relay in Rusland wil

Toen ik [op 29 december op de mailinglijst antwoordde](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/WHEZ6BEWHR5TFC3EIKZ65I7YAKMIY73L/), stond Tor stil en was de VPS uitgeschakeld. Deze keer had ik dat zelf gedaan.

JustHost bevestigde dat ik een Tor-relay zonder exitfunctie mocht draaien. Ik vroeg wat er zou gebeuren als ik hem weer aanzette en er morgen opnieuw een klacht kwam met precies dezelfde opmerking van één regel.

Ze konden me niet beloven dat ik verbonden zou blijven. Ze wilden bovendien dat de uitgaande blokkade voor poort 22 aanwezig was voordat ik Tor opnieuw startte. De netwerkbeperking treedt automatisch in werking. Standaard vereist hun procedure bij klachten over poortscans een herinstallatie, met een individuele beoordeling. Ze zeiden wel dat ze hun onderzoek en mijn logs bij toekomstige beoordelingen zouden meenemen. Ze stelden ook voor Tor's configuratie en identiteitssleutels buiten de server te bewaren.

Dat is goed advies. Bewaar die back-ups versleuteld en controleer of je ze kunt terugzetten. Na deze week zou ik er nog iets aan toevoegen: bewaar ook je bewijs buiten de server. Juist wanneer je een log het hardst nodig hebt, kan SSH onbereikbaar worden.

Als je bij een hostingprovider werkt: het meest nuttige wat JustHost voor me deed was vijftien minuten verkeer **buiten** mijn VPS controleren. Bewaar die gegevens lang genoeg om een bezwaar te kunnen beoordelen en kijk welke meldingen al zijn afgehandeld voordat je een klant opnieuw afsluit. Als je de melding indient, vermeld dan de bestemming, de tijdzone en wat je van de handshake hebt gezien. Ik had graag Kerst doorgebracht met het vergelijken van twee reeksen tijdstempels, als ik ze allebei had gehad.

De VPS opzeggen zou een volkomen redelijke beslissing zijn. Een extra maand hosting kan ik in mijn budget opnemen. Elke keer een avond reserveren om een machine te herbouwen omdat iemand het adres in een log ziet, is een stuk moeilijker.

In [Returning the Favor (iets terugdoen)]({{< relref path="posts/tor-relays-project.md" lang="en" >}}) schreef ik dat ik bridges moest aanvragen toen ik Tor niet rechtstreeks kon bereiken. Een [bridge](https://bridges.torproject.org/) geeft iemand een alternatieve ingang wanneer openbare relayadressen geblokkeerd zijn. Kuma's adres staat gewoon in de openbare lijst. Hem in Sint-Petersburg neerzetten helpt iemand in Rusland niet voorbij die blokkade. Als middle relay transporteert hij verkeer tussen andere relays, zodra iemand een ingang heeft gevonden.

Ik beheer beide soorten. Ik weet nog dat ik de eerste nodig had en de rest van het circuit als vanzelfsprekend beschouwde.

Wanneer ik een plek zoek voor [weer een relay]({{< relref path="posts/diversity-first.md" lang="en" >}}), kijk ik naar het land, welk autonoom systeem het adres adverteert en welke besturingssystemen ik daar kan onderhouden. Het zou gemakkelijk zijn om de volgende paar op netwerken te plaatsen waar ik het supportteam al ken en binnen een paar minuten een werkende installatie kan opzetten. Dan kan één beslissing van één provider er meerdere tegelijk offline halen.

Als ik een land afschrijf telkens wanneer het daar moeilijk wordt een relay te draaien, houd ik een heel kort lijstje over van plekken waar ik graag host. Ik wil niet als eerste de landen schrappen waar mensen nu al moeite hebben Tor te bereiken.

Bedankt aan iedereen op tor-relays die tijdens Kerst tijd vrijmaakte om samen met mij naar poort 22 te kijken. <3

Ik wil Kuma nog steeds in Rusland draaien. Voor ik hem weer inschakel, moet ik twee dingen met een host regelen. Kan Kuma andere relays bereiken, ook die op poort 22? En als dezelfde vier datums terugkomen met een vijfde eronder, kunnen we die vijfde eerst onderzoeken voordat ik de schijf wis?
