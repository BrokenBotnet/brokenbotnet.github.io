---
title: "Drei Sperren, zwei Neuinstallationen und ein Tor-Relay, das gar nicht lief"
seo_title: "ShinobiKuma und die Missbrauchsmeldungen zu TCP-Port 22"
date: 2026-12-29T23:15:00+09:00
lastmod: 2026-12-31T02:07:10+09:00
description: "Mein russisches Tor-Relay ohne Exit-Funktion wurde wegen angeblicher Scans von Port 22 gemeldet, fast drei Stunden nachdem ich Tor gestoppt hatte. Das haben die Pakete und JustHosts Netzwerkaufzeichnungen ergeben."
summary: "Ein Paketmitschnitt, ein frisch aufgesetzter VPS und schon wieder eine Missbrauchsmeldung. Den Mitschnitt hatte ich 78 Minuten zu früh beendet."
image: "images/posts/spoofed-abuse-reports/cover.jpg"
image_alt: "Der schneebedeckte Kuma liest neben einem dunklen Terminal eine Missbrauchsmeldung, während vier mit Warnsymbolen versehene Briefumschläge über Sankt Petersburg hinwegfliegen."
thumbnail: "images/posts/spoofed-abuse-reports/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "Shinobi", "operations"]
toc: true
draft: false
---

Am 21. Dezember um 20:13 Uhr UTC hatte ich zwei Zähler meiner Firewall vor mir. Der eine stand bei 15, der andere bei null. Drei Minuten später waren es 21 und null.

Der erste zählte Pakete, die nach Antworten fremder SSH-Server aussahen. Der zweite zählte ausgehende Pakete, die meine Firewall auf dem Weg zu Port 22 blockierte.

Tor war gestoppt. Ich hatte den Server gerade neu installiert.

{{< post-figure src="images/posts/spoofed-abuse-reports/cover.jpg" alt="Schnee fällt auf Kuma, der neben einem stillen Rechner eine Missbrauchsmeldung liest. Kalter Kaffee hat Spuren auf den Schreiben zu seinen Füßen hinterlassen. Vier weitere Briefumschläge fliegen über die Silhouette von Sankt Petersburg." class="post-figure--wide" >}}
Kuma (熊) ist Japanisch für Bär. Ich hätte diesem hier über Weihnachten nur zu gern seinen Winterschlaf gegönnt.
{{< /post-figure >}}

Auf Vorschlag von [JustHost](https://justhost.ru/) begann ich, den Netzwerkverkehr mitzuschneiden. Ich schickte ihnen noch am selben Abend die Datei und behielt eine Kopie. Das letzte darin enthaltene Paket traf um 21:23:15 Uhr ein.

Die nächste Missbrauchsmeldung bezog sich auf **22:41:26 Uhr**. Offenbar sollte mein Server schon wieder Port 22 gescannt haben.

## Die Beschwerden, die immer wieder auftauchten

[ShinobiKuma](https://relays.brokenbotnet.com/#576E77EE) ist mein Tor-Relay ohne Exit-Funktion in Sankt Petersburg, Russland. Ich hatte bereits darüber geschrieben, [wie ich es unter MidnightBSD betrieb]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}}#midnightbsd--two-routing-tables-for-kuma), mit getrennten Routingtabellen für Tor und das Hostsystem. Die IP-Adresse in den Beschwerden war `194.87.197.42`. Kumas [Tor-Fingerabdruck](https://metrics.torproject.org/rs.html#details/576E77EE584906041FF504592E5C51EE471707A2) lautet `576E 77EE 5849 0604 1FF5 0459 2E5C 51EE 4717 07A2`.

Der erste Eintrag von [VXG-NET](https://www.abuseipdb.com/user/169013) stammt vom 26. November. Laut JustHosts Aufzeichnungen erfolgte meine erste Neuinstallation am 29. November.

Am 16. Dezember meldete dasselbe Konto Kuma erneut. Im Kundenbereich sah ich zwei Beschwerden, doch der Support bestätigte mir, dass es sich um dieselbe, doppelt aufgeführte Beschwerde handelte. Am folgenden Tag hoben sie die Sperre auf, ohne eine Neuinstallation zu verlangen.

Drei Tage später war ich wieder offline. [JustHosts Antwort vom 20. Dezember](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/02-Provider-Correspondence/01-JustHost-Response-RU.png) erklärte, weshalb mir die Daten so bekannt vorkamen. Von den drei Einträgen war nur der vom 19. neu. Alle drei tauchten erneut in der Beschwerde auf, die am 22. zur Sperrung meines Servers führte.

Hier sind die [vier Einträge](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/06-Recurring-Abuse-Complaint/01-VXG-NET-Report-2026-12-21.webp) in zeitlicher Reihenfolge. Alle Zeitangaben in diesem Artikel sind in UTC.

| VXG-NET-Meldung | Uhrzeit (UTC) |
| --- | --- |
| 26. November 2026 | 13:49:05 |
| 16. Dezember 2026 | 17:51:42 |
| 19. Dezember 2026 | 22:23:53 |
| 21. Dezember 2026 | 22:41:26 |

Alle vier Meldungen wurden vom Konto `169013` unter den Kategorien *Port Scan* und *Hacking* eingereicht. Der vollständige Kommentar war jedes Mal identisch, bis hin zur Zeichensetzung.

```text
port=22, indicator_type=N/A
```

Bei den Screenshots kommt es leicht zu einer Verwechslung. Am [21. um 20:44 Uhr](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/06-Packet-Capture-and-AbuseIPDB.webp) zeigte die API bereits **vier Meldungen** von zwei meldenden Konten an, mit einem Abuse Confidence Score von 13 %. Nur drei davon stammten von VXG-NET. Die andere war eine Meldung der Kategorie *Exploited Host* von ICS Labs vom 26. November um 12:07:16 Uhr. Ob sie damit zusammenhing, weiß ich nicht. Der [ältere Export](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/03-AbuseIPDB/01-Original-Report-Export.csv) enthält außerdem Einträge vom Juli 2026 und März 2023, die außerhalb dieser API-Momentaufnahme liegen. Bei meiner Abfrage zeigte [Spamhaus](https://check.spamhaus.org/results?query=194.87.197.42) keine Auffälligkeiten.

## Was hatte Kuma auf Port 22 zu suchen?

Mein eigener SSH-Server lauschte auf einem anderen Port. Das sagte mir genau nichts darüber, wohin der VPS **ausgehende** Verbindungen aufbauen konnte.

Kumas [Exit Policy](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/01-Technical-Evidence/05-Tor-Identity-and-Configuration.txt) lautete `reject *:*`. Niemand konnte ihn als letzte Station auf dem Weg aus dem Tor-Netzwerk nutzen, um sich per SSH mit einem fremden Rechner zu verbinden. Das ließ aber immer noch sämtliche Prozesse auf dem VPS offen, einschließlich Tor selbst.

Unter MidnightBSD 4.0.10 hatte die IPFW-Regel `1202` [44 Pakete blockiert](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/01-Technical-Evidence/07-IPFW-Accounting.txt), insgesamt 2.640 Byte. Ich hatte die Protokollierung für die Regel auf 20 Einträge begrenzt. Von den [20 Paketen, die ich einzeln nachvollziehen konnte](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/01-Technical-Evidence/04-IPFW-Historical-Denials.txt), gingen 18 an NTH302R1 und zwei an NTH303R1.

[Beides waren Tor-Relays](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/04-Public-Verification/01-Relay-References.txt). Beide hatten Port 22 als ORPort gewählt, also als Port, auf dem sie Verbindungen von anderen Tor-Relays annahmen.

Damit hatte ich einen völlig gewöhnlichen Grund dafür, dass Kuma diese beiden Adressen kontaktieren wollte. Dem Protokoll konnte ich weder entnehmen, welcher Prozess die einzelnen Pakete gesendet hatte, noch wohin die restlichen 24 unterwegs waren. Der älteste blockierte Verbindungsversuch in meinen Aufzeichnungen stammte vom 1. Dezember. Was im November geschehen war, konnte ich daraus nicht ableiten.

Ich wollte diese Adressen mit denen aus der Beschwerde vergleichen. Dort war keine einzige Zieladresse angegeben.

## Frische Installation, dieselbe IP-Adresse

JustHost gab mir 24 Stunden Netzwerkzugang, um meine Daten zu sichern. Tor sollte gestoppt bleiben, und ich sollte ausgehende Verbindungen zu TCP-Port 22 verhindern. Eine weitere Beschwerde konnte zur erneuten Sperrung des Servers führen.

Per SSH kam ich noch hinein, doch die noVNC-Konsole war wegen Wartungsarbeiten nicht verfügbar. Am 21. Dezember übernahm JustHost die Neuinstallation für mich. Debian 13 stand nicht als Vorlage zur Verfügung, also verwendeten wir Debian 12, das ich anschließend auf Version 13 aktualisierte. Beide IP-Adressen blieben gleich.

Als zusätzliche Vorsichtsmaßnahme nutze ich [zwei Jump Hosts](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/SX6IGB2BTOEJIPUOULPNA4SH4C4O2OQZ/), um per SSH auf Kuma zuzugreifen. Nach der Neuinstallation richtete ich erneut SSH mit ausschließlicher Schlüsselauthentifizierung, Fail2Ban und dauerhafte Protokollierung ein. Eingehenden Verkehr verweigerte die Firewall standardmäßig.

Diesmal wollte ich die Anzahl der Pakete selbst dann kennen, wenn die Protokolle vollliefen. Mit nftables blockierte und zählte ich jedes ausgehende Paket zu TCP-Port 22, sowohl über IPv4 als auch über IPv6. Nur für die Protokollierung gab es eine Ratenbegrenzung.

Sobald die Sperrregel aktiv war, ließ ich Tor kurzzeitig mit [deaktivierter Deskriptorveröffentlichung](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/04-Outbound-TCP22-Blocked.webp) laufen, stoppte es danach und deaktivierte den automatischen Start. Laut [Protokoll der Abschaltung](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/02-Tor-Shutdown-Evidence.txt) war das um **19:59:27 Uhr**. So kam es, dass ich wenige Tage vor Weihnachten [diese beiden Zähler](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/05-Firewall-Counters.webp) beobachtete.

Die Meldung von 22:41 Uhr folgte fast drei Stunden, nachdem ich Tor gestoppt hatte. JustHost erhielt die Beschwerde am folgenden Morgen, dem 22. Dezember, um 05:42 Uhr. [Kuma wurde erneut vom Netz getrennt](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/06-Recurring-Abuse-Complaint/03-JustHost-Investigation-Response.txt).

Zwei Neuinstallationen und drei Sperren. Im Neuinstallieren von Kuma wurde ich langsam richtig gut. Lieber hätte ich ihn am Laufen gehalten.

## Antworten auf eine Frage, die ich nie gestellt hatte

Wenn ich mich per SSH mit einem Rechner verbinde, sendet meine Seite normalerweise zunächst ein TCP-Paket namens SYN. Lauscht auf der Gegenseite ein Dienst, antwortet diese mit einem SYN-ACK. Meine Seite bestätigt das mit einem ACK. Das ist der [Drei-Wege-Handshake](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.5), der abgeschlossen sein muss, bevor ich überhaupt zur SSH-Authentifizierung komme. Ein geschlossener Port kann auf das SYN stattdessen mit einem Reset antworten.

So sahen zwei der Pakete aus, ohne die Adressen der Gegenstellen. Beide kamen am 21. Dezember von Port 22. Die Zeitangaben habe ich auf ganze Sekunden gekürzt.

| UTC | Port auf Kuma | Flags |
| --- | --- | --- |
| 20:44:24 | 53475 | RST-ACK |
| 20:46:34 | 47635 | SYN-ACK |

Ich konnte zu keiner der beiden Verbindungen die ausgehenden Pakete finden.

Angenommen, bei einem fremden Rechner trifft ein Paket ein, bei dem meine IP-Adresse im Quellfeld steht. Wohin geht die Antwort? Zu mir. Wenn jemand diese Quelladresse gefälscht hat, spricht man von IP-Spoofing. Die Antworten, die dabei bei mir ankommen, heißen Backscatter.

<figure class="post-figure">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 450 268" width="100%" role="img" aria-labelledby="kuma-flow-title kuma-flow-desc">
  <title id="kuma-flow-title">Wie eine unveranlasste Antwort Kuma erreichen konnte</title>
  <desc id="kuma-flow-desc">Ein gestrichelter Pfeil stellt ein hypothetisches SYN mit Kumas Adresse dar, das von einem unbekannten Absender zu einem entfernten Port 22 gesendet wird. Der durchgezogene Pfeil zeigt die bei Kuma beobachtete Richtung: ein eingehendes SYN-ACK oder RST-ACK von Port 22. Das erste Paket wurde nicht beobachtet.</desc>
  <rect width="450" height="268" rx="12" fill="#111e30"/>
  <g font-family="sans-serif" font-size="19" font-weight="bold" text-anchor="middle">
    <rect x="16" y="16" width="418" height="46" rx="8" fill="#302b31" stroke="#efb775"/>
    <text x="225" y="46" fill="#ffd191">Unbekannter Absender</text>
    <path d="M42 63v37" stroke="#efb775" stroke-width="3" stroke-dasharray="6 5"/>
    <path d="m34 97 8 11 8-11" fill="#efb775"/>
    <text x="62" y="91" text-anchor="start" fill="#ffd191" font-weight="normal">Mögliches SYN mit Kumas Adresse</text>
    <rect x="16" y="110" width="418" height="46" rx="8" fill="#223653" stroke="#91b3eb"/>
    <text x="225" y="140" fill="#d9e6ff">TCP-Port 22 der Gegenstelle</text>
    <path d="M42 157v37" stroke="#6be4cd" stroke-width="3"/>
    <path d="m34 191 8 11 8-11" fill="#6be4cd"/>
    <text x="62" y="185" text-anchor="start" fill="#88efdc" font-weight="normal">Beobachtetes SYN-ACK oder RST-ACK</text>
    <rect x="16" y="204" width="418" height="46" rx="8" fill="#163739" stroke="#6be4cd"/>
    <text x="225" y="234" fill="#c4fff3">ShinobiKuma</text>
  </g>
</svg>
<figcaption>Eine mögliche Erklärung für den Backscatter. Ich sah Pakete in der Richtung des durchgezogenen Pfeils bei Kuma eintreffen. Der gestrichelte Teil ist meine Hypothese.</figcaption>
</figure>

Der [anonymisierte Paketmitschnitt (PCAP)](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/07-TCP22-Packet-Capture-Redacted-IPv4.pcap) enthält 109 IPv4-Pakete. Ich zählte 52 SYN-ACKs und 50 RST-ACKs, die **von** Port 22 kamen. Bei den übrigen sieben handelte es sich um SYNs, die an Port 22 **auf Kuma** gerichtet waren. Zählt man einfach alles, worin irgendwo eine 22 vorkommt, geraten diese sieben leicht mit hinein.

Ich habe in diesem Zeitraum keine ausgehenden IPv4-Pakete aufgezeichnet, an denen TCP-Port 22 beteiligt war. In der öffentlichen Kopie habe ich 24 nicht relevante IPv6-Einträge ausgelassen und die Adressen auf der Sicherungsschicht unkenntlich gemacht. Die [Anmerkungen zum Mitschnitt](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/08-Packet-Capture-Summary.txt) enthalten die genauen Zeitangaben und beide Datei-Hashes.

Ich hätte JustHost nur zu gern einen Mitschnitt geschickt, der auch 22:41 Uhr abdeckt. Meiner endete 78 Minuten zu früh. Und eine null an einer nftables-Regel sagt mir nur, was durch diese Regel gelaufen ist. Sie kann nicht jede Möglichkeit ausschließen, rohe Pakete von einem Rechner aus zu versenden.

Also fragte ich JustHost weiter, was **sie** an ausgehendem Verkehr von meinem VPS sehen konnten.

## Wer bekam diese Meldungen noch?

Als ich [Pierre Bourdons Artikel vom Oktober 2024](https://delroth.net/posts/spoofed-mass-scan-abuse/) las, kam mir der Teil bekannt vor, in dem delroth nach ausgehenden Scans suchte und stattdessen eingehende Reset-Pakete fand. Auch er hatte sich ganz vernünftigerweise angesehen, welche Tor-Relays Port 22 nutzten.

Im darauffolgenden Monat [berichtete gus über die Untersuchung des Tor Projects](https://blog.torproject.org/defending-tor-mitigating-IP-spoofing/). Ein koordinierter IP-Spoofing-Angriff hatte Missbrauchsmeldungen gegen Tor-Infrastruktur ausgelöst, darunter auch Relays ohne Exit-Funktion. Mithilfe der Community, InterSecLab und GreyNoise konnten sie die Quelle ausfindig machen und am 7. November 2024 abschalten lassen. Ich schickte JustHost den Artikel. Belege für einen Zusammenhang zwischen den Verantwortlichen von damals und Kuma zwei Jahre später hatte ich nicht.

Am 22. Dezember [fragte ich auf tor-relays](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/thread/CZHZFJYWUTOUVYNTNRIQSZ6OJUZQJRNT/), ob auch andere von demselben meldenden Konto gehört hatten.

[Marco Moock](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/XOS2B75WIY3SS7C7L6TBVFZJC2EESWHM/) schlug vor, die offenen Sockets und die Connection-Tracking-Tabelle der Firewall zu prüfen. Das hätte ich am liebsten sofort getan. SSH war nicht erreichbar, und die Konsole funktionierte immer noch nicht. Es ist etwas unpraktisch, einen Server erst vom Netz zu trennen und anschließend untersuchen zu wollen, was darauf passiert.

[Ali von ClaireNET](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/Z75INPFZJFF3XK7LZDU74VQS34LXTVFQ/) hatte bereits Beschwerden aus mehreren Quellen erhalten. Hilfreich war in Alis Fall, den Provider selbst ausgehenden Verkehr zu Port 22 blockieren und eine Anmerkung zum Backscatter hinterlegen zu lassen. Ich bat ebenfalls um eine Sperre auf der Seite des Providers.

Ein weiterer Betreiber, forest, wies mich auf [eine Diskussion auf LowEndTalk](https://lowendtalk.com/discussion/comment/5029074/#Comment_5029074) hin. Laut [forests Schilderung auf der Mailingliste](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/XQSK47XSTDS3HNMZN5L3ET7RKIPAMW4V/) hatte JustHost im beanstandeten Zeitraum keine ausgehenden Pakete zu Port 22 gefunden. Die betreffenden Server verwarfen ungültige Pakete stillschweigend, und trotzdem kamen die Beschwerden weiter. Als eine Möglichkeit nannte forest, dass jemand unabhängig voneinander gefälschten Verkehr an beide Seiten schickte. Von meiner Seite aus konnte ich nicht feststellen, ob die in meinem Mitschnitt enthaltenen Gegenstellen irgendetwas mit den Beschwerden zu tun hatten.

Den Namen VXG-NET fanden wir in [ENTERNETs Liste der IX-Teilnehmer](https://www.enternet.jp/services/ix/members/). [forest hatte bereits Kontakt aufgenommen](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/D43Y6XA5W2BMJFYJNWO4EEBZFHALNOSB/), und zwar zu ENTERNET, dem Network Operations Center einer japanischen Universität sowie einem weiteren Relay-Betreiber. Deshalb verzichtete ich zunächst auf eine weitere Runde E-Mails. Ich weiß bis heute nicht, ob dieser IX-Teilnehmer und das AbuseIPDB-Konto außer dem Namen etwas gemeinsam haben.

[George](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/YDIPATZ2ZSM5ZOPBWDK4JOLZA3O72A63/) schlug vor, auch die Empfänger der vermeintlichen Scans über die mögliche Erklärung zu informieren. Es half mir, mir deren Protokolle vorzustellen. Darin konnte meine IP-Adresse korrekt als Quelle eines eingehenden SYNs vermerkt sein, während ich keinerlei Aufzeichnung davon hatte, es gesendet zu haben.

Ich konnte Weihnachten damit verbringen, Kumas Firewallregeln neu zu schreiben, und jemand in einem anderen Netzwerk konnte dennoch meine IP-Adresse in ein SYN eintragen. Das erste Paket, das meine Firewall davon zu sehen bekam, konnte die Antwort sein.

Hier setzt [BCP 38](https://www.rfc-editor.org/rfc/rfc2827) an. Der Provider, über den dieses SYN versendet wird, kann die Quelladresse mit den Adressbereichen vergleichen, die dem sendenden Kunden zugewiesen wurden. Liegt sie außerhalb davon, kann der Provider das Paket verwerfen, bevor es ins Internet gelangt. Was ich als Kunde tun konnte, war, JustHost zu bitten, zu prüfen, was Kuma um 22:41 Uhr tatsächlich verlassen hatte.

### Sollte ich Port 22 einfach gesperrt lassen?

[Roger Dingledine](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/7N3J4WOLAHBXTI7KM7NSOH7Q765RYOE6/) wies auf etwas hin, das ich mit meinen eigenen IPFW-Protokollen bereits hatte zeigen können: Ein Relay kann Port 22 als ORPort verwenden. Eine Bridge ebenso. Eine dauerhafte Sperre kann eine legitime Relay-Verbindung verhindern oder die Erreichbarkeitsprüfung einer Bridge verzögern.

Eine vorübergehende Sperre kann bei der Klärung einer Beschwerde helfen, insbesondere wenn der Provider sie unabhängig überprüfen kann. Im regulären Betrieb würde ich mich an [Tors Empfehlungen zu ausgehenden Filtern](https://support.torproject.org/relays/running/configure-outgoing-filters/) halten. Bitte übernehmt meine Regel zur Fehlersuche nicht in eure Relay-Konfiguration.

## Was JustHost um 22:41 Uhr sah

Am ersten Weihnachtstag bekam ich endlich einen Einblick in die 15 Minuten, die meinem eigenen Mitschnitt fehlten. JustHosts Techniker hatten den Zeitraum von **22:35 bis 22:50 Uhr UTC am 21. Dezember** geprüft. Wer die russische Antwort unten liest: Das entspricht am 22. Dezember 01:35 bis 01:50 Uhr Moskauer Zeit.

{{< post-figure src="images/posts/spoofed-abuse-reports/network-findings-2026-12-25.png" alt="In JustHosts teilweise anonymisierter russischer Antwort steht, dass im untersuchten Zeitraum kaum ausgehender Verkehr und keine Scans von Port 22 festgestellt wurden. Für die drei früheren Daten fehlten portbezogene Angaben." class="post-figure--terminal" >}}
JustHost, 25. Dezember. [Meine englische Übersetzung](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/07-Independent-Network-Investigation/02-JustHost-Network-Findings-EN.txt). Die Zeitangaben im Antworttext sind in Moskauer Zeit.
{{< /post-figure >}}

Ihre Techniker fanden **keine ausgehenden Scans von Port 22** von meinem VPS und insgesamt kaum ausgehenden Verkehr. Unveranlasste SYN-ACKs und RST-ACKs ohne ausgehende Verbindungen beschrieben sie als typisch für die Fälschung meiner IP-Adresse durch Dritte.

Für den entscheidenden Zeitraum hatte ich damit erstmals eine Antwort, die nicht von meinem eigenen Rechner stammte. Sie sagten mir auch genau, wo ihre Aufzeichnungen an ihre Grenzen stießen. Für den 26. November, den 16. Dezember und den 19. Dezember hatten sie keine vergleichbaren portbezogenen Daten.

Der VPS war weiterhin vom Netz getrennt. Am nächsten Tag sollte sich meine Laufzeit verlängern.

## Wer bekommt die Missbrauchsmeldungen?

[JustHost bat mich, mich an InterLIR zu wenden](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/07-Independent-Network-Investigation/04-InterLIR-Referral-EN.txt). Ich bezahle JustHost für meinen VPS. Was hatte InterLIR damit zu tun?

Ich schlug `194.87.197.42` in der RIPE-Datenbank nach. Wenn man von diesem einen Eintrag aus den Verweisen folgt, kommt man bei einer ganzen Reihe verschiedener Organisationen an.

* Die übergeordnete [Zuweisung 194.87.0.0/16](https://rest.db.ripe.net/ripe/inetnum/194.87.0.0%20-%20194.87.255.255.json) ist auf [Reliable Communications s.r.o.](https://rest.db.ripe.net/ripe/organisation/ORG-RCS23-RIPE.json) registriert. Das Länderfeld lautet CZ. Mein VPS stand in Russland.
* Die spezifischere [Zuweisung 194.87.196.0/23](https://rest.db.ripe.net/ripe/inetnum/194.87.196.0%20-%20194.87.197.255.json) nennt [Baxet Group Inc.](https://rest.db.ripe.net/ripe/organisation/ORG-BGI3-RIPE.json) und den Maintainer `interlir-mnt`. Folgt man dem [Verweis zum Abuse-Kontakt](https://rest.db.ripe.net/ripe/role/ACRO45564-RIPE.json), landet man bei `ripe@interlir.com`.
* Bei [RIPEstat](https://stat.ripe.net/data/network-info/data.json?resource=194.87.197.42) wurde das /23 von [AS51659](https://rest.db.ripe.net/ripe/aut-num/AS51659.json) angekündigt, also [LLC Baxet](https://rest.db.ripe.net/ripe/organisation/ORG-LB12-RIPE.json). Die [RPKI-Prüfung](https://stat.ripe.net/data/rpki-validation/data.json?resource=AS51659&prefix=194.87.196.0/23) ergab zum Zeitpunkt meiner Abfrage den Status „valid“. Das sagt mir, dass das AS berechtigt war, die Route anzukündigen. Darüber, wer ein bestimmtes TCP-Paket gesendet hat, sagt es nichts.

Das erklärte die E-Mail-Adresse. Welche Geschäftsbeziehungen zwischen diesen Organisationen bestehen, kann ich anhand einer Registerabfrage nicht beurteilen.

Am 25. Dezember schickte ich von meiner Abuse-Adresse eine signierte E-Mail mit der IP-Adresse, der Zeit der jüngsten Meldung, JustHosts Untersuchungsergebnissen und meinem Paketmitschnitt. Ich bat um Ziel-IP-Adressen und Ports, genaue Zeitstempel einschließlich Zeitzonen, die ursprünglichen Aufzeichnungen der Erkennung und eine Erläuterung, wie mein Server als Quelle identifiziert worden war.

JustHost hatte mich gebeten, ihnen die Antwort weiterzuleiten. InterLIR ersparte mir diesen Schritt und leitete meine eigene E-Mail direkt zurück an JustHost.

Antworten auf meine Fragen lagen nicht bei. Der Support bestätigte, dass InterLIRs Beschwerde vom 22. Dezember dieselben vier auf die Minute genauen Zeiten, *Port Scan*, *Hacking* und Port 22 enthielt. Keine Zieladressen, keine Zeitzone, keine Netzwerkprotokolle. Wir konnten die Einträge den AbuseIPDB-Meldungen zuordnen. Wie InterLIR an sie gelangt war, weiß ich bis heute nicht.

JustHost bat auch seinerseits InterLIR um die Zieladressen, Ports, Zeitangaben, Protokolle und die Grundlage dafür, meine IP-Adresse als Quelle zu identifizieren. Sie baten um Rücknahme der Beschwerde. Mein Einspruch könne anhand ihrer eigenen Netzwerkdaten entschieden werden, selbst wenn InterLIR nie antwortete.

### War nur meine Adresse betroffen?

Ich wollte wissen, wie häufig dasselbe Konto andere Adressen desselben Netzwerks gemeldet hatte. Damit war meine Weihnachtslektüre gefunden.

Ich fragte AbuseIPDB für einen Zeitraum von 365 Tagen nach jeder Adresse in `194.87.197.0/24`, sieben Adressen von JustHost-Websites und einer weiteren Baxet-Adresse ab. In den gespeicherten Ergebnissen fanden sich **838 Meldungen zu 264 Adressen**. Nur zu Kumas Adresse lagen Meldungen von VXG-NET vor.

Ich hatte dieses /24 ausgewählt, weil sich mein Server darin befand. Damit bleibt ein erheblicher Teil von JustHosts Netz ununtersucht. Und darüber, ob es jemand gezielt auf Kuma abgesehen hatte, sagt diese Stichprobe sehr wenig aus.

Außerhalb dieser Stichprobe hatte ich bereits [auf tor-relays erwähnt](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/FXMKS7KSQGW7LFEBIQFHTRUOHWHAZ6WK/), dass 1AEOs Relay ohne Exit-Funktion namens [token](https://metrics.1aeo.com/relay/6AF0FA4268DA70A58D5C97247D9E9377DDDBA0A3/) mit ähnlichen [Meldungen gegen 64.65.62.41](https://www.abuseipdb.com/check/64.65.62.41) konfrontiert war. Die letzte, die ich dort sah, stammte vom 21. Dezember um 18:26:50 Uhr.

Ich fragte, ob ich Kuma zu einer Adresse aus einem anderen Bereich umziehen könnte, vorzugsweise aus einem direkt dem Hoster zugewiesenen Bereich. JustHost vergibt die Adressen automatisch aus dem Pool des jeweiligen Standorts. Einen bestimmten Bereich oder Inhaber konnten sie nicht zusagen. Und sollte das Problem an der öffentlichen Adresse eines Relays hängen, wie lange würde mir dann eine neue helfen?

## Keine dritte Neuinstallation

Seit Dezember 2025 war ich Kunde bei JustHost. Für die nächsten Monate hatte ich bereits genug Geld auf meinem Konto hinterlegt und ich stand kurz davor, für einen weiteren Monat auf einem VPS zu bezahlen, den ich nicht erreichen konnte. Zu JustHosts Ehren muss man sagen, dass sie meine Laufzeitverlängerung vom 26. Dezember auf den 1. Januar verschoben. Damit bekam ich sechs zusätzliche Tage.

Bis zum 27. Dezember hatten sie [die Beschwerde zurückgezogen und den Netzwerkzugang wiederhergestellt](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/07-Independent-Network-Investigation/07-JustHost-Final-Decision-EN.txt). Die Untersuchungsergebnisse ihrer Techniker reichten aus. Ich durfte die bestehende Installation behalten, und eine Antwort von InterLIR war nicht mehr erforderlich. Sie sagten, die Kennzeichnung eines Verstoßes werde automatisch entfernt, und ich könnte dann wieder die IP-Adresse oder den Standort wechseln. Diesen Teil konnte ich nicht unabhängig überprüfen.

Am 27. kontaktierte ich InterLIR erneut per Live-Chat. Ich erhielt eine automatische Eingangsbestätigung. Außerdem versuchte ich es über ihr Ticketsystem, das ein ausgefülltes Profil voraussetzte. Dort reichte ich kein Ticket ein. Als JustHost die Beschwerde abschloss, hatte keiner von uns die Zieladressen oder die Protokolle, um die ich gebeten hatte. Ich habe keine Bestätigung, dass InterLIR auf seiner Seite irgendetwas bereinigt hat.

Über mein AbuseIPDB-Konto hatte ich auch die Löschung der Meldungen beantragt. Ich teilte die Firewallaufzeichnungen und ergänzte den freigegebenen Ordner laufend um neue Belege, sobald weitere Meldungen und Antworten eintrafen. Zwei Stellen in ihren [Melderichtlinien](https://www.abuseipdb.com/reporting-policy) waren dabei besonders relevant. Sie schließen Meldungen aus, bei denen die Quelladresse vermutlich gefälscht wurde, und setzen bei TCP-Verbindungen einen abgeschlossenen Drei-Wege-Handshake voraus.

Deshalb wollte ich sehen, was **nach** dem SYN-ACK zurückkam. Hatte der Rechner auf der Gegenseite je das abschließende ACK erhalten?

{{< post-figure src="images/posts/spoofed-abuse-reports/takedown-2026-12-29.png" alt="AbuseIPDB zeigt den Löschantrag für 194.87.197.42 am 29. Dezember 2026 als genehmigt (Approved) an." class="post-figure--terminal" >}}
29. Dezember. [Die Bestätigung per E-Mail](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/08-AbuseIPDB-Resolution/01-Takedown-Approval-Email-Redacted.png) bestätigte die Löschung. [Die öffentliche Abfrage von diesem Tag](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/08-AbuseIPDB-Resolution/03-Clean-IP-Status.png) zeigte 0 % Abuse Confidence Score und keine Meldungen.
{{< /post-figure >}}

Ich glaube, ich habe mich noch nie so sehr darüber gefreut, [Kumas IP-Seite](https://www.abuseipdb.com/check/194.87.197.42) zu öffnen und dort rein gar nichts lesen zu können. Woher die vermutlich gefälschten Pakete kamen, wer sie gesendet hat und warum, weiß ich immer noch nicht. Die Entscheidung verrät mir weder, was VXG-NET gesehen hat, noch belegt sie, dass irgendjemand wissentlich eine falsche Meldung abgegeben hat.

## Belege so aufbewahren, dass ich sie auch erreichen kann

Zunächst verschickte ich Protokolle und Screenshots privat. Jedes Mal, wenn eine neue Beschwerde einging, musste ich erklären, welche Daten wir schon durchgegangen waren, welches System ich zu welchem Zeitpunkt betrieben hatte und welcher Beleg welche Stunde abdeckte. Selbst meine erste README war am Ende des Tages, an dem ich sie geschrieben hatte, schon überholt.

Diese [erste README](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/01-Technical-Evidence/00-Original-README-2026-12-21.txt) habe ich im [Shinobi Public Archive](https://archive.brokenbot.net/) aufbewahrt, zusammen mit dem ursprünglichen Export der Meldungen, Auszügen aus den Firewallprotokollen, dem anonymisierten IPv4-Mitschnitt, den russischsprachigen Antworten des Supports samt englischen Übersetzungen und der Entscheidung über den Löschantrag. Wer die Zeiten abgleichen möchte, beginnt am besten mit der [Chronologie](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/07-Independent-Network-Investigation/05-Investigation-Timeline-UTC.txt). Der gesamte Ordner steht auch [als ZIP zum Download](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence-2026-12-29.zip) bereit.

Das [SHA-256-Manifest](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/SHA256SUMS.txt) habe ich mit [meinem OpenPGP-Schlüssel](/0xB3BD6196E1CFBFB4.asc) signiert. Mit der [separaten Signatur](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/SHA256SUMS.txt.asc) lässt sich überprüfen, dass es sich um die von mir bereitgestellten Dateien handelt. Die nicht anonymisierten Originale behalte ich für mich.

## Warum ich weiterhin ein Relay in Russland betreiben will

Als ich am [29. Dezember wieder an die Mailingliste schrieb](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/WHEZ6BEWHR5TFC3EIKZ65I7YAKMIY73L/), war Tor gestoppt und der VPS ausgeschaltet. Diesmal hatte ich ihn selbst abgeschaltet.

JustHost bestätigte, dass ich ein Relay ohne Exit-Funktion betreiben dürfte. Ich fragte, was passieren würde, wenn ich es wieder einschaltete und morgen eine weitere Beschwerde mit demselben einzeiligen Kommentar einginge.

Sie konnten mir nicht zusagen, dass mein Netzwerkzugang bestehen bliebe. Bevor ich Tor wieder startete, sollte außerdem ausgehender Verkehr zu Port 22 blockiert sein. Die Netzwerksperre erfolgt automatisch. Bei Beschwerden wegen Portscans sieht ihr übliches Verfahren eine Neuinstallation vor, wobei jeder Fall einzeln geprüft wird. Sie sagten jedoch, ihre Untersuchung und meine Protokolle bei künftigen Prüfungen zu berücksichtigen. Zudem rieten sie mir, eine Kopie der Tor-Konfiguration und der Identitätsschlüssel außerhalb des Servers aufzubewahren.

Das ist ein guter Rat. Bewahrt solche Sicherungen verschlüsselt auf und stellt sicher, dass ihr sie wiederherstellen könnt. Nach dieser Woche würde ich noch etwas ergänzen: Sichert auch die Belege außerhalb des Servers. Genau dann, wenn man ein Protokoll am dringendsten braucht, kann der SSH-Zugang verloren gehen.

Falls ihr auf der Hosting-Seite arbeitet: Das Hilfreichste, was JustHost für mich getan hat, war die Überprüfung von 15 Minuten Netzwerkverkehr **außerhalb** meines VPS. Bitte bewahrt solche Daten lange genug auf, um einen Einspruch zu prüfen, und schaut vor einer erneuten Sperre nach, welche Einträge bereits geklärt sind. Wenn ihr die Meldung verschickt, gebt das Ziel, die Zeitzone und eure Beobachtungen zum Handshake an. Ich hätte Weihnachten gerne damit verbracht, zwei Sätze von Zeitstempeln zu vergleichen, wenn ich beide gehabt hätte.

Den VPS zu kündigen wäre eine völlig vernünftige Entscheidung. Einen weiteren Monat Hosting kann ich einplanen. Es ist deutlich schwieriger, jedes Mal einen weiteren Abend zum Neuaufsetzen eines Rechners einzuplanen, wenn jemand dessen Adresse in einem Protokoll sieht.

In [Returning the Favor]({{< relref path="posts/tor-relays-project.md" lang="en" >}}) habe ich darüber geschrieben, wie ich um Bridges bitten musste, wenn ich Tor nicht direkt erreichen konnte. Eine [Bridge](https://bridges.torproject.org/) bietet einen anderen Zugang, wenn öffentliche Relay-Adressen blockiert werden. Kumas Adresse steht ganz offen in der öffentlichen Liste. Dass er in Sankt Petersburg steht, hilft jemandem in Russland nicht, diese Sperre zu überwinden. Als Middle-Relay leitet er Verkehr zwischen anderen Relays weiter, sobald jemand einen Zugang zum Tor-Netzwerk gefunden hat.

Ich betreibe beide Arten. Ich erinnere mich daran, wie ich die erste brauchte und den Rest des Circuits für selbstverständlich hielt.

Wenn ich nach einem Standort für [ein weiteres Relay]({{< relref path="posts/diversity-first.md" lang="en" >}}) suche, achte ich auf das Land, das autonome System, das die Adresse ankündigt, und darauf, welche Betriebssysteme ich dort betreiben und warten kann. Es wäre einfach, die nächsten Relays in Netzwerken unterzubringen, deren Supportteams ich schon kenne und in denen ich funktionierende Installationen innerhalb weniger Minuten aufsetzen kann. Dann könnte eine Entscheidung eines einzigen Providers gleich mehrere davon vom Netz nehmen.

Wenn ich jedes Land ausschließe, sobald es dort schwierig wird, ein Relay zu betreiben, bleibt am Ende eine sehr kurze Liste von Ländern übrig, in denen ich gerne hosten würde. Ich möchte nicht zuerst ausgerechnet die Orte streichen, an denen die Menschen ohnehin schon Schwierigkeiten haben, Tor zu erreichen.

Danke an alle auf tor-relays, die einen Teil ihrer Weihnachtszeit damit verbracht haben, sich mit mir Port 22 anzusehen. <3

Ich möchte Kuma weiterhin in Russland betreiben. Bevor ich ihn wieder einschalte, muss ich zwei Dinge mit einem Hoster klären: Kann Kuma die anderen Relays erreichen, auch die auf Port 22? Und wenn dieselben vier Daten wieder auftauchen und diesmal ein fünftes daruntersteht, können wir uns dieses fünfte ansehen, bevor ich die Festplatte lösche?
