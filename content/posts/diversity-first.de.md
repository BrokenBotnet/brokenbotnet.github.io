---
title: "Warum Relay-Vielfalt wichtiger als die reine Anzahl der Knoten ist"
seo_title: "Warum Tor-Relay-Vielfalt wichtiger als die Knotenzahl ist"
date: 2026-05-22
lastmod: 2026-12-18T22:13:00+09:00
description: "Warum Provider, autonome Systeme, Rechtsräume, Betriebssysteme und Adressfamilien wichtiger als eine beeindruckende Anzahl an Relays sind."
summary: "Zwanzig Relays, die alle von denselben potenziellen Fehlerquellen abhängen, bieten nicht dieselbe Ausfallsicherheit wie eine kleinere, auf tatsächlich unabhängige Netze und Plattformen verteilte Flotte."
image: "images/posts/diversity-first/cover.jpg"
image_alt: "Drei Leuchttürme auf getrennten Inseln leuchten durch einen Sturm"
thumbnail: "images/posts/diversity-first/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "diversity", "networking", "infrastructure"]
toc: true
draft: false
---

Eine Knotenzahl ist leicht zu verstehen. Nur allzu leicht kann man auch auf das falsche Ergebnis hin optimieren.

Ein Dashboard mit 24 Relays und Bridges sieht besser aus als eines mit zwölf. Dieser Vergleich sagt wenig aus, wenn die größere Flotte bei einem Provider, in einem autonomen System, einem Rechtsraum, auf einem Betriebssystem oder in einem einzigen Verwaltungsprozess konzentriert ist, der überall gleichzeitig ausfallen kann.

Kapazität und Vielfalt sind unterschiedliche Eigenschaften. Ein Relay in einem unterrepräsentierten Netzwerk kann die Ausfallsicherheit nur verbessern, wenn es stabil, sicher und erreichbar ist und nennenswerten Verkehr weiterleiten kann. Ein ungewöhnlicher Standort gleicht die Unzuverlässigkeit eines Relays nicht aus.

{{< post-figure src="images/posts/diversity-first/cover.jpg" alt="Drei Leuchttürme auf getrennten Inseln leuchten durch einen Sturm" class="post-figure--wide" >}}
Die bloße Knotenzahl kann eine hohe Konzentration verdecken. Vielfalt verteilt Relays auf voneinander unabhängige Netze, Standorte, Systeme und Betreiber.
{{< /post-figure >}}

## Der Name eines Providers sagt nichts über sein Netz aus

Zwei Hosting-Unternehmen können ihren Verkehr über dasselbe autonome System leiten. Ein Wiederverkäufer kann nach außen unter einem anderen Namen auftreten, während er dieselbe Upstream-Infrastruktur nutzt. Server in unterschiedlichen Städten können trotzdem von derselben zentralen Verwaltungsebene, demselben Abrechnungskonto, DNS-Anbieter, Automatisierungszugang, Monitoring-Dienst oder Arbeitsplatzrechner des Betreibers abhängen.

Die Vielfalt der Provider sollte daher mit der Vielfalt der Netze abgeglichen werden. Bevor ich ein Relay hinzufüge, möchte ich wissen:

- Welches autonome System kündigt die Adresse an?
- Ist der Provider ein Wiederverkäufer?
- Wo befindet sich der Server physisch und in welchem Rechtsraum?
- Trägt das Netzwerk bereits einen großen Teil der Tor-Kapazität?
- Erlaubt der Provider die vorgesehene Relay-Rolle ausdrücklich?
- Ist IPv6 nativ verfügbar, getunnelt oder gar nicht vorhanden?

Das Tor Project empfiehlt, bei der Wahl eines Hosters die Vielfalt autonomer Systeme und Länder zu berücksichtigen. Außerdem rät es, bereits stark konzentrierte Netze zu meiden, sofern eine vernünftige Alternative besteht.[^tor-diversity]

Ich überprüfe diese Angaben, statt dem Markenauftritt des Providers zu vertrauen. Relay Search und Onionoo zeigen die Adresse eines öffentlichen Relays, sein autonomes System, seine Flags, den Zeitpunkt seiner ersten Sichtung und den beobachteten Zustand an. Eigentums- und Wiederverkäuferverhältnisse muss man separat prüfen. So entsteht eine Übersicht über Abhängigkeiten und nicht bloß eine Liste von Firmennamen.

## Geografie ist mehr als eine Flagge

Hinter einer Länderangabe können sich mehrere Abhängigkeiten verbergen. Die Abrechnung des Servers kann über einen anderen Rechtsraum erfolgen, ein Unternehmen in einem anderen Land kann ihn verwalten, oder die Netzwerkanbindung kann über einen Upstream in einer anderen Region laufen.

Die geografische Verteilung bleibt dennoch wertvoll. Regionale Ausfälle, Routing-Störungen, Naturkatastrophen, rechtliche Anordnungen und Änderungen der Provider-Richtlinien betreffen nicht jeden Standort in gleicher Weise. Es geht nicht darum, Flaggen zu sammeln. Vielmehr geht es darum, eine Flotte zu vermeiden, die verschwinden kann, weil sich in einer einzigen Region oder bei einer einzigen Behörde etwas ändert.

## Betriebssystemvielfalt hat ihren Preis

In denselben Empfehlungen des Tor Projects steht auch, dass BSD und andere Nicht-Linux-Systeme die Plattformvielfalt verbessern. Das bedeutet nicht, dass jeder Betreiber ein ihm unbekanntes System allein wegen der Statistik einsetzen sollte.

Plattformvielfalt wird dann nützlich, wenn der Betreiber alle Systeme warten kann. Jedes bringt eigene Besonderheiten mit:

- Installationswege für Pakete oder Builds aus Quellcode.
- Dienstverwaltung.
- Privilegien- und Benutzermodell.
- Firewallsyntax.
- Konventionen für Datenverzeichnisse.
- Upgrade- und Rollback-Verfahren.
- Fehlerverhalten nach einem Neustart.

Ein vernachlässigtes BSD-Relay ist nicht besser als ein sorgfältig gewartetes Linux-Relay. Zu Vielfalt gehört auch betriebliche Kompetenz.

## Unterschiedliche Adressfamilien sind mehr als ein gesetztes Häkchen

IPv6 kann die Abhängigkeit vom IPv4-Verbindungsweg verringern, allerdings nur, wenn es sich auch im tatsächlichen Betrieb bewährt. Eine konfigurierte Adresse, die nach jedem Neustart verschwindet, führt eher zu neuen Schwachstellen im Betrieb als zu mehr Ausfallsicherheit.

Für jedes Relay erfasse ich, ob IPv6 nativ oder getunnelt ist, wie es wiederhergestellt wird und ob Tor den vorgesehenen ORPort veröffentlichen und erreichen kann. Shinobi Relays führt derzeit {{< project-stat key="ipv6-enabled" >}} Relays und Bridges mit IPv6-Konfiguration auf. Die aussagekräftige Kennzahl ist jedoch, wie viele davon nach Wartungsarbeiten und Störungen erreichbar bleiben.

## Unterschiedliche Rollen sollten nicht alle dieselben Abhängigkeiten haben

Bridges, Middle-Relays, Guard-Kandidaten und Exits sind unterschiedlich exponiert.

Eine Bridge über eine Adresse zu veröffentlichen, die bereits mit einem öffentlichen Relay verbunden ist, untergräbt ihren Nutzen für Nutzer, die von Zensur betroffen sind. Exit-Relays sind Richtlinien der Provider und dem Druck durch Missbrauchsbeschwerden ausgesetzt, der bei Middle-Relays so nicht entsteht. Liegen sämtliche Rollen unter einem einzigen Konto oder bei demselben Provider, schafft das eine gemeinsame administrative Ausfallursache.

Zu Rollenvielfalt gehört daher Vielfalt bei den Abhängigkeiten. Es reicht nicht aus, verschiedene Tor-Modi auf einer ansonsten identischen Infrastruktur zu betreiben.

## Konfigurierten und beobachteten Zustand getrennt messen

Ein Inventar kann die konfigurierte Infrastruktur erfassen. Onionoo und der Konsens zeigen, was das Netzwerk beobachtet. Keine der beiden Sichtweisen ersetzt die andere.

Das Inventar verwende ich für die Zuordnung, die vorgesehene Rolle, das Betriebssystem, die Region und Informationen zur Wiederherstellung. Die Netzwerkdaten nutze ich für Erreichbarkeit, Flags, Zeiten der ersten und letzten Sichtung sowie den Konsensstatus. So vermeide ich, allein anhand einer Konfigurationsdatei auf eine tatsächlich ausgeübte Rolle zu schließen.

Ein aussagekräftiger Bericht über Vielfalt sollte folgende Fragen beantworten:

1. Wie viele aktive öffentliche Relays sieht das Netzwerk?
2. Wie viele Bridges fehlen absichtlich in dieser Übersicht?
3. Bei welchen Relays sind Provider und autonome Systeme identisch?
4. Welche Betriebssysteme und Dienstmodelle haben Relays gemeinsam?
5. Welche Relays hängen am selben Konto, Tunnel oder Wartungsprozess?
6. Bei welchem Ausfall würde eine einzigartige Region, Rolle oder Plattform verloren gehen?

{{< post-figure src="images/posts/diversity-first/aroi-diversity-all-rounders.png" alt="Die AROI-Liste Diversity All-Rounders führt relays.brokenbotnet.com auf Platz eins, mit 15 Ländern, sechs Betriebssystemen und elf autonomen Systemen" class="post-figure--wide" >}}
Eine [AROI-Momentaufnahme](https://web.archive.org/web/20260717142108/https://metrics.1aeo.com/misc/aroi-leaderboards.html#most_diverse) von Mitte Juli 2026 führt Shinobi Relays insgesamt auf Platz eins, gemessen an der kombinierten Vielfalt von Standorten, Plattformen, Netzen und Flottengröße. Ranglisten verändern sich. Die hier gemessenen Eigenschaften sagen jedoch mehr aus als die reine Relay-Anzahl.
{{< /post-figure >}}

{{< post-figure src="images/posts/diversity-first/diversity-top-three-2026-12-18.png" alt="1AEO Diversity All-Rounders, 18. Dezember 2026. Shinobi Relays belegt mit 88 von 100 Punkten den ersten Rang bei 16 Ländern, 15 Plattformnamen, 12 autonomen Systemen und 17 öffentlichen Relays." class="post-figure--terminal" >}}
18. Dezember 2026. Die [vollständige Tabelle]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}}#how-the-fleet-has-changed) zeigt, wie unterschiedlich die Netzwerke hinter den drei höchsten Punktzahlen sind.
{{< /post-figure >}}

Zwischen dem 13. und 18. Dezember stieg die Anzahl der [von Tor gemeldeten Plattformnamen]({{< relref path="posts/shinobi-utsusemi.md" lang="en" >}}) von zehn auf fünfzehn. Meine Punktzahl blieb bei 88. Wäre am Freitag ein Upstream-Netz ausgefallen, hätte es immer noch dieselben Relays betroffen wie am Sonntag. Auf diese Frage kommt es mir an, wenn ich nach einem weiteren Hoster suche.

Tors Anforderungen an Betreiber setzen zudem eine netzwerkweite Grenze: Ein einzelner Betreiber sollte vermeiden, mehr als 20 Prozent der gesamten Exit-Kapazität oder zehn Prozent des gesamten Konsensgewichts zu kontrollieren.[^operator-expectations] Shinobi Relays liegt weit unter diesen Schwellenwerten. Sie erinnern aber daran, dass die Konzentration bei einzelnen Betreibern ebenso eine Rolle spielt wie die Konzentration bei Providern und Plattformen.

## Was Vielfalt nicht beweist

- Unterschiedliche Länder garantieren keine unterschiedlichen Upstream-Routen.
- Unterschiedliche Provider-Marken garantieren keine unterschiedlichen Muttergesellschaften oder Verwaltungsebenen.
- Unterschiedliche autonome Systeme garantieren keine getrennte Abrechnung, DNS-Infrastruktur, Automatisierung oder Überwachung.
- Unterschiedliche Betriebssysteme helfen nicht, wenn ein einziger kompromittierter Zugang sämtliche Hosts verändern kann.
- Ungewöhnlichere Standorte gleichen Instabilität, geringe Bandbreite oder mangelhafte Wartung nicht aus.

## Die bessere Frage

Statt zu fragen „Wie viele Relays kann ich hinzufügen?“, frage ich „Welche gemeinsame Abhängigkeit kann ich beseitigen?“.

Manchmal lautet die Antwort ein anderes Land. Manchmal ein anderes autonomes System, ein Provider mit nativem IPv6, eine Nicht-Linux-Plattform oder ein separater betrieblicher Prozess. Manchmal ist es am sinnvollsten, die Überwachung und Datensicherung für die bereits laufenden Relays zu verbessern.

Die Knotenzahl zu veröffentlichen lohnt sich weiterhin. Sie sollte als Inventarsumme verstanden werden, nicht als Punktzahl. Die stärkere Flotte ist diejenige, die auch dann noch für Nutzer da ist, wenn ein Provider, eine Route, eine Plattform oder ein Rechtsraum ausfällt.

## Quellen

[^tor-diversity]: Tor Project, [„Technical Considerations: AS/Location Diversity and Choosing an Operating System“](https://web.archive.org/web/20260520034931/https://community.torproject.org/relay/technical-considerations/).
[^operator-expectations]: Tor Project, [„Expectations for Relay Operators“](https://web.archive.org/web/20260529215252/https://community.torproject.org/policies/relays/expectations-for-relay-operators/).

- Tor Project, [„Relay Search“](https://web.archive.org/web/20260707162626/https://metrics.torproject.org/rs.html)
- Tor Project, [„Onionoo Protocol“](https://web.archive.org/web/20260710132722/https://metrics.torproject.org/onionoo.html)
