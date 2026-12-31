---
title: "Tor-Relays auf Haiku, GNU/Hurd und SerenityOS betreiben"
seo_title: "Tor-Relays auf Haiku, GNU/Hurd und SerenityOS betreiben"
date: 2026-12-13T15:15:00+09:00
lastmod: 2026-12-18T22:13:00+09:00
description: "Drei Tor-Relays in Santiago, Mexiko-Stadt und São Paulo. Wie ich einer festhängenden Worker-Pipe auf den Grund ging, die Ergebnisse eines Hurd-Tests wiederbekam und Midori zu SerenityOS umzog."
summary: "Unter Haiku erreichte Tor 100 % und antwortete nicht mehr. Unter Hurd antwortete SSH nicht mehr, während Tor weiterlief. Und dann versuchte ich es mit SerenityOS."
image: "images/posts/haiku-hurd-serenity/cover.jpg"
image_alt: "Ein Kondor fliegt an einem zwiebelförmigen Mond vorbei über drei Terminals, die das Haiku-Blatt, ein Gnu und SerenityOS' Ladyball zeigen"
thumbnail: "images/posts/haiku-hurd-serenity/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "Haiku", "GNU/Hurd", "SerenityOS", "operations"]
toc: true
draft: false
---

Ich hatte zwei Terminals geöffnet. Auf dem Haiku-Rechner hatte Tor gerade `Bootstrapped 100% (done): Done` ausgegeben. Von einem Debian-Rechner aus konnte ich mich über IPv4 und IPv6 mit dem Relay verbinden. Dann wartete ich auf den TLS-Handshake, bis der Timeout eintrat.

Ein paar Tage später hatte ich das umgekehrte Problem unter GNU/Hurd. Ich kam nicht einmal mehr per SSH hinein, um zu sehen, ob Tor noch lief. Dabei hatte es den ganzen Test abgeschlossen und mir die Ergebnisse auf der Festplatte hinterlassen.

{{< post-figure src="images/posts/haiku-hurd-serenity/cover.jpg" alt="Ein Kondor über drei Terminals am Berghang mit einem Haiku-Blatt, einem Gnu und dem SerenityOS-Ladyball" class="post-figure--wide" >}}
[Kondoru](https://metrics.1aeo.com/relay/CFF616271A0DD35972178EAADA4EEB7BAD46FB57/) in Santiago, [Saboten](https://metrics.1aeo.com/relay/BE4BC9C6B08AA3124D1ABFA2B1DBE08755D8719B/) in Mexiko-Stadt und [Midori](https://metrics.1aeo.com/relay/01DBD999270E5F730AF584BAA89E8328E0F3947F/) in São Paulo. Rechts ist Katalin Kults [Ladyball](https://man.serenityos.org/man1/Applications/About.html) zu sehen, die SerenityOS-Version von Yin und Yang.
{{< /post-figure >}}

Ich hatte [Tor bereits unter Linux, den BSDs und SunOS zum Laufen gebracht]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}}). Jetzt wollte ich wissen, was schiefgehen würde, wenn ich den darunterliegenden Netzwerkstack austauschte.

## Haiku · ShinobiKondoru

[Kondoru][kondoru] ist nach dem Andenkondor benannt. Eine Zeit lang kannte ich ihn vor allem unter den Zahlen **14, 45 und 100**.

Bei 14 % versuchte Tor, einen Handshake mit einem Relay auszuhandeln. Ich setzte den nicht blockierenden Modus ausdrücklich mit `fcntl`. Bei 45 % hatte ich einen zwischengespeicherten Konsens und exakt null der 9.551 Microdeskriptoren, die Tor benötigte. Nachdem ich Libevents `poll`-Backend deaktiviert hatte, konnte ein frisch gestarteter Client den Bootstrap vollständig abschließen. Ich behielt diesen Workaround im Build, sodass ich nicht sagen kann, ob er nach den übrigen Korrekturen noch erforderlich war.

Dann kam das Problem bei 100 %. Der entfernte TLS-Client hatte sein ClientHello gesendet. Warum las Tor es nicht?

### Eine leere Pipe und ein positiver Fehlerwert

In `strace` sah ich immer wieder denselben Versuch, 32 Byte aus einer Pipe zu lesen. Jeder Versuch endete mit „Operation would block“. Es war jene Pipe, über die Tors Worker den Hauptthread aufwecken.

Das Detail, das ich übersehen hatte, war das Vorzeichen. In diesem Haiku-Build war `EAGAIN` bereits negativ. Die Rückgabe von `-errno` machte daraus eine positive Zahl. Für die Schleife, die die Pipe leerte, bedeutete ein positives Ergebnis, dass sie einige Bytes gelesen hatte. Also versuchte sie erneut, die leere Pipe zu leeren.

Ich korrigierte die Fehlerbehandlung an dieser Stelle. Beim nächsten Durchlauf erreichte Tor in zehn Sekunden die 100 %. Drei Sekunden später waren beide ORPort-Selbsttests erfolgreich. Der Debian-Rechner schloss TLS 1.3 über beide Adressfamilien ab.

Ich baute Tor auf Kondoru aus dem Quellcode. Wer HaikuPorts verwendet: [Ali](https://claire.shoryuken.me/) von ClaireNET hat die [Korrektur für POSIX-errno](https://github.com/haikuports/haikuports/pull/15111) eingereicht. Danke an OscarL und Begasus für die Prüfung und das Zusammenführen.

Haikus Trennung von Privilegien ist eingeschränkt. Ich nutze eine standardmäßig alles blockierende Firewall beim Provider, beschränke administrativen Zugriff auf einen vertrauenswürdigen Host und lasse Tor unter einem separaten Konto laufen. Ich prüfe außerdem die Dateiintegrität und bewahre verschlüsselte Sicherungen außerhalb des Rechners auf. Dieses Relay betrachte ich weiterhin als experimentell.

## GNU/Hurd · ShinobiSaboten

[Saboten][saboten] war bereits ein FreeBSD-Relay. Den VPS, beide Adressen und den Fingerabdruck wollte ich behalten. Ich begann mit einer vorübergehenden Identität in einem QEMU-Gastsystem mit 512 MB RAM auf demselben Rechner. Das Gastsystem hatte eine emulierte CPU. Schon die Uhr auch unter Last synchron zu halten, erforderte einigen Aufwand.

Ein wenig genutzter Testport funktionierte. Sobald ich den üblichen Port des Relays öffnete, musste es mit allen Gegenstellen umgehen, die bereits wussten, wo Saboten zu finden war. Bei einem späteren Versuch stoppte ich Tor unter FreeBSD, lud im Gastsystem die ursprüngliche Identität und ließ die Deskriptorveröffentlichung deaktiviert. Beide öffentlichen Erreichbarkeitsprüfungen waren erfolgreich. Dann häuften sich Timeouts bei den SSH-Prüfungen.

### Die Ergebnisse nach dem Anhalten des Gastsystems lesen

Ich hatte das Gastsystem so eingerichtet, dass es jeden Healthcheck auf die Festplatte schrieb. Nachdem ich durch die Wiederherstellung wieder zu FreeBSD gelangt war, las ich die Festplatte des gestoppten Gastsystems aus, ohne es erneut zu booten.

| Gespeicherte Beobachtung | Ergebnis |
| --- | ---: |
| Abgeschlossene Healthchecks | 21 |
| Verstrichene Zeit im Gastsystem | 916 Sekunden |
| Zuwachs von Tors Lesezähler | 20.165.364 Byte |
| Zuwachs von Tors Schreibzähler | 16.448.801 Byte |

Beide Zähler stiegen auch bei der letzten Stichprobe weiter an. Tor hatte seinen 15-Minuten-Test bestanden. SSH hatte sich offenbar den Nachmittag freigenommen. Ich brauchte dennoch eine verlässliche Möglichkeit, das Gastsystem zu verwalten und ordnungsgemäß herunterzufahren.

[ClaireIS](https://metrics.1aeo.com/relay/1DFB48002708ED6C539D383B17FBCE5927C2BFC0/) meldete in Onionoo bereits `GNU`, also [fragte ich Ali auf tor-relays](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/K37RGBC57CPLGGXRJDIZSXUGITTEFP4Y/) nach der Konfiguration. Dabei erwähnte ich, ich bräuchte noch einen Grund, meine Abende mit Socket-Code zu verbringen. Ali half mir mit [vier Patches](https://github.com/ClaireNET-relays/Hurd/) weiter.

Zwei davon fielen mir besonders auf. Einer hob die Obergrenze von 4.096 Einträgen im IPv4-Routencache von pfinet an. Der andere änderte den Fehler, der zurückgegeben wurde, wenn eine Gegenstelle eine Verbindung vor `accept()` durch einen Reset beendete. Mit `ENOTCONN` konnte Tor den Listener wegen einer einzigen abgebrochenen Verbindung schließen.

Die Arbeit an VirtIO ermöglichte mir, Debian GNU/Hurd direkt auf dem VPS auszuprobieren. Dabei hätte ich beinahe einen IPv6-Fehler übersehen. Ein statischer Nachbareintrag in der Testumgebung hatte Verkehr ermöglicht, ohne die Multicast-Nachbarerkennung zu beanspruchen. Ich korrigierte die Multicast-Registrierung im Netzwerktreiber und wiederholte den Test mit einem leeren Nachbarcache.

Am 11. Dezember bootete Saboten GNU/Hurd von der Festplatte. Ich überprüfte die ursprünglichen Schlüssel, testete das Relay von außen über beide Adressen und aktivierte die Veröffentlichung. Vier Directory Authorities lieferten den neuen Deskriptor mit `Tor 0.4.9.18 on GNU` aus. Ich startete das System erneut, um zu prüfen, ob es selbstständig wieder hochkam.

## SerenityOS · ShinobiMidori

[Midori][midori] lief unter DragonFlyBSD in São Paulo. Als Ausgangspunkt nahm ich [Alis Vorarbeiten zum Relay-Betrieb](https://github.com/ali-raheem/serenity/tree/91a4a542b30a3f753c7243583c393cfd2388316c) und probte den Umzug lokal. Ich wollte wissen, ob ich weiterhin mit nur einer CPU und 1 GB RAM auskommen würde.

Das Erste, was ich nicht erreichen konnte, war das Gateway.

### Dreißig ARP-Anfragen

Ich reproduzierte den Fehler in einer lokalen VM. Frames konnten eintreffen, bevor der Callback für den Netzwerkempfang eingerichtet war. Sie wurden der Warteschlange hinzugefügt, ohne dass die Anzahl ausstehender Pakete entsprechend erhöht wurde. Ich zählte 30 ARP-Anfragen und keinerlei IPv4-Verkehr.

Ich änderte die Behandlung dieser frühen Frames im Treiber und räumte die ausstehenden Anfragen auf. Im nächsten lokalen Durchlauf sah ich sechs Millisekunden nach dem ARP-Austausch IPv4-Verkehr. Damit konnte ich einen weiteren RAM-Boot auf dem VPS versuchen, ohne DragonFlys Festplatte anzutasten.

### Beide Ports antworteten, während die Übertragungen stockten

Ich richtete eine Kopie von Midori in einem privaten Tor-Netzwerk ein. Ein Client nutzte sie als IPv4-Middle-Relay. Ein anderer erreichte sie über IPv6 als ersten Hop. Beide luden immer wieder dieselbe 512-KiB-Datei herunter und prüften ihre SHA-256-Prüfsumme.

Auf der IPv6-Seite stockte die Übertragung nach 328 Downloads. Beide Listener beantworteten weiterhin die Testanfragen.

Ich verkürzte den Delayed-ACK-Timer von 500 ms auf 20 ms und passte an, wie der Stack die Segmente zählte. Bei der Wiederholung beendeten die beiden Clients jeweils 563 bzw. 545 Übertragungen. Das sind 554 MiB verifizierter Daten in etwa fünf Minuten im privaten Netzwerk. Zur Abschätzung der öffentlichen Bandbreite würde ich diese Werte nicht heranziehen.

### Vom Live-Image auf die Festplatte

Ich entfernte das Live-Image vom VPS und überprüfte, ob DragonFly noch immer den ursprünglichen Fingerabdruck lieferte. Der Build für die Festplatteninstallation brachte daraufhin einen Absturz beim Booten ans Licht, den ich bei den RAM-Tests nie gesehen hatte. Ich behob ihn, indem ich den Boot-Modus zu einem früheren Zeitpunkt beim Kernelstart zwischenspeicherte. Zwei Starts von der Festplatte probte ich mit einer vorübergehenden Identität.

Für den tatsächlichen Umzug hatte ich einen Snapshot und eine verschlüsselte Sicherung. Die Relay-Schlüssel ließ ich aus der ISO-Datei heraus. Nachdem ich den alten Dienst gestoppt hatte, glich ich vor der Installation die Identität mit der Sicherung ab. Midori startet jetzt SerenityOS von der Festplatte, ohne eingelegte ISO. SystemServer startet Tor unter dessen eigenem Benutzerkonto.

{{< post-figure src="images/posts/haiku-hurd-serenity/midori-bootstrap.jpg" alt="Midoris SerenityOS-Konsole zeigt beide ORPort-Erreichbarkeitsprüfungen und Tors Bootstrap bei 100 Prozent" class="post-figure--terminal" >}}
13. Dezember 2026, UTC. Beide ORPort-Selbsttests waren um 04:15:53 Uhr erfolgreich. Tor schloss den Bootstrap um 04:16:10 Uhr ab.
{{< /post-figure >}}

Ich stellte von außen Verbindungen her und kontrollierte das Identitätszertifikat, das Tor über jede der beiden Adressen zurücksandte. Beide stimmten mit dem von mir unter DragonFly aufgezeichneten Fingerabdruck überein. Zwei Directory Authorities, tor26 und gabelmoo, lieferten denselben signierten [Server-Deskriptor](https://spec.torproject.org/dir-spec/server-descriptor-format.html). Die Plattformzeile lautete `Tor 0.4.9.18 on SerenityOS`.

### Was nach dem Bootstrap geschah

Der Konsens von 04:00 Uhr UTC verwies noch immer auf Midoris DragonFlyBSD-Deskriptor. Ich prüfte erneut bei tor26 und gabelmoo. In keiner der beiden Fassungen des Konsenses von 06:00 Uhr war Midoris Fingerabdruck enthalten.

Im Update von 06:15 Uhr UTC zeigte die [1AEO-Betreiberseite](https://web.archive.org/web/20261213062956/https://metrics.1aeo.com/relays.brokenbotnet.com/) Midori als **UP** unter **SerenityOS** an. Um 06:43 Uhr versuchte ich es über beide Adressen erneut. Die TCP-Verbindung kam jeweils nach etwa 400 ms zustande. Ich gab TLS 30 Sekunden Zeit, erhielt aber bei keiner Adresse einen Handshake.

Später tauchte Midori wieder im Konsens auf. Nach Kondoru kam mir der Timeout bekannt vor, allerdings weiß ich nicht, ob die beiden Fälle dieselbe Ursache hatten.

## Zehn Betriebssysteme

Saboten und Midori behielten ihre Fingerabdrücke bei beiden Umzügen. [Kaimon](https://metrics.1aeo.com/relay/0EEE0B1EED5E35E1E3F2575CD0AFF160925FA63F/) läuft nach wie vor unter FreeBSD und [Okami](https://metrics.1aeo.com/relay/38FF19F5014E110F196D4AEB81189B375EDA4530/) weiterhin unter DragonFlyBSD. Damit wuchs die Flotte auf denselben Rechnern von acht auf zehn Betriebssysteme.

{{< post-figure src="images/posts/haiku-hurd-serenity/os-polyglots-top-three-2026-12-13.png" alt="Erster Platz bei 1AEOs OS Polyglots mit zehn Betriebssystemen und neun Nicht-Linux-Relays" class="post-figure--terminal" >}}
[1AEO](https://web.archive.org/web/20261213062826/https://metrics.1aeo.com/misc/aroi-leaderboards#platform_breadth) nannte mich am 13. Dezember 2026 eine *Polyglot Legend*. Ich schaue trotzdem immer noch in meine Notizen, bevor ich Tor neu starte.
{{< /post-figure >}}

{{< post-figure src="images/posts/haiku-hurd-serenity/diversity-top-three-2026-12-13.png" alt="Erster Platz bei Diversity All-Rounders mit 88 von 100 Punkten und dem Titel Diversity Legend" class="post-figure--terminal" >}}
Am [13. Dezember 2026](https://web.archive.org/web/20261213062956/https://metrics.1aeo.com/relays.brokenbotnet.com/) zählte 1AEO 17 öffentliche Relays in 16 Ländern und zwölf autonomen Systemen. Die [Tabellen vom 18. Dezember habe ich neben den Juli-Ranglisten aufbewahrt]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}}#how-the-fleet-has-changed).
{{< /post-figure >}}

{{< post-figure src="images/posts/haiku-hurd-serenity/non-linux-top-three-2026-12-18.png" alt="1AEO Non-Linux Powerhouses am 18. Dezember 2026 mit Shinobi Relays auf Platz drei und 14 als Nicht-Linux klassifizierten Relays" class="post-figure--terminal" >}}
Fünf Tage später setzte 1AEO uns bei Non-Linux Powerhouses auf Platz drei. Ich habe darüber geschrieben, [warum die Zahl von neun auf vierzehn stieg]({{< relref path="posts/shinobi-utsusemi.md" lang="en" >}}#where-the-cicada-turned-up-next), als Kaede seine Zikade bekam.
{{< /post-figure >}}

Diese 512-KiB-Datei bewahre ich für den nächsten Relay-Umzug auf. Hätte ich bei den Portprüfungen aufgehört, wäre mir der IPv6-Stillstand völlig entgangen.

Falls euch diese Notizen dabei geholfen haben, ein Relay zum Laufen zu bringen, würde ich gerne hören, was ihr ausprobiert habt. Über [Spenden]({{< relref "donate.md" >}}) freue ich mich immer. Sie kommen den Servern und der Bandbreite zugute, die diese Relays online halten.

[kondoru]: https://metrics.1aeo.com/relay/CFF616271A0DD35972178EAADA4EEB7BAD46FB57/
[saboten]: https://metrics.1aeo.com/relay/BE4BC9C6B08AA3124D1ABFA2B1DBE08755D8719B/
[midori]: https://metrics.1aeo.com/relay/01DBD999270E5F730AF584BAA89E8328E0F3947F/
