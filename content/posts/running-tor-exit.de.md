---
title: "Die Verantwortung beim Betrieb eines Tor-Exits"
seo_title: "Die betriebliche Verantwortung beim Betrieb eines Tor-Exit-Relays"
date: 2025-12-15
lastmod: 2026-10-30
description: "Was sich ändert, wenn ein Relay zum letzten Hop ins öffentliche Internet wird: von der Zustimmung des Providers und der Exit Policy bis zum Umgang mit Missbrauchsmeldungen und DNS."
summary: "Ein Exit stellt besonders wertvolle Kapazität bereit, wird aber auch zu der Adresse, die die Zielsysteme sehen. Sein Betrieb erfordert Transparenz, Unterstützung durch den Provider, eine bewusst gewählte Richtlinie und einen Prozess für Missbrauchsmeldungen."
image: "images/posts/running-tor-exit/cover.jpg"
image_alt: "Ein türkisfarbener Zug fährt aus einem Tunnel auf einen sonnigen Küstenviadukt"
thumbnail: "images/posts/running-tor-exit/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "exit-relay", "operations", "abuse-handling", "privacy"]
toc: true
draft: false
---

{{< release-update page="posts/v2.2.1" label="Tor Guard Relay v2.2.1 ist erschienen" >}}mit Tor 0.4.9.15+ und dessen Abwehrmechanismen für Verzeichnisanfragen. In der Upgrade-Anleitung steht, wie die Identität eures Exits erhalten bleibt, wenn ihr den Container neu erstellt. Die Richtlinie und die folgenden Screenshots stammen aus dem ursprünglichen Deployment.{{< /release-update >}}

Ein Middle-Relay leitet verschlüsselten Tor-Verkehr zwischen anderen Relays weiter. Ein Exit ist anders: Er ist der letzte Hop vom Tor-Netzwerk zu einem Ziel im öffentlichen Internet.

Das Ziel sieht die Adresse des Exits, nicht die des Nutzers. Darin besteht der Schutz der Privatsphäre, den diese Rolle bietet, und darin liegt auch die Verantwortung des Betreibers. Beschwerden, automatische Sperren und Fragen zum Verkehr erreichen die Adresse des Exits.

Einen Exit zu betreiben erfordert mehr als eine Konfigurationsänderung.

{{< post-figure src="images/posts/running-tor-exit/cover.jpg" alt="Ein türkisfarbener Zug fährt aus einem Tunnel auf einen sonnigen Küstenviadukt" class="post-figure--wide" >}}
Ein Exit befindet sich an der Grenze zwischen Tor-Nutzern und dem öffentlichen Internet, wo technische Richtlinien, Provider-Beziehungen, der Umgang mit Missbrauchsmeldungen und Zuverlässigkeit zusammentreffen.
{{< /post-figure >}}

## Die Zustimmung des Providers steht an erster Stelle

Der billigste Server nützt nichts, wenn der Provider Exit-Verkehr verbietet oder nach der ersten Beschwerde das Konto schließt.

Vor einem Deployment möchte ich klare Antworten auf folgende Fragen:

- Erlaubt der Provider Tor-Exits ausdrücklich?
- Werden Missbrauchsmeldungen weitergeleitet, statt automatisch zur Kündigung zu führen?
- Kann die Adresse durch Reverse DNS als Tor-Exit gekennzeichnet werden?
- Kann der Server eine dedizierte Adresse verwenden?
- Versteht der Provider, dass der Betreiber nicht die Quelle des weitergeleiteten Verkehrs ist?
- Welchen Rechtsordnungen unterliegen Server, Provider und Betreiber?

Die rechtlichen FAQ zu Tor empfehlen, den Internetanbieter zu informieren und die Rolle transparent zu machen.[^legal-faq] Die Unterstützung durch den Provider ist Teil des Konzepts, keine Formalität, auf die man nach dem Deployment noch einmal zurückkommt.

## Den Exit von privaten Diensten trennen

Das Tor Project empfiehlt einen dedizierten Server und eine dedizierte Adresse für einen Exit.[^exit-setup] Ich möchte nicht, dass meine persönliche E-Mail, meine Websites, der administrative Verkehr oder sonstige Infrastruktur dieselbe Adresse verwenden, die Zielsysteme mit Tor-Verkehr in Verbindung bringen.

Die Trennung verbessert sowohl die Nachvollziehbarkeit als auch die Eingrenzung möglicher Auswirkungen. Reverse DNS, gegebenenfalls WHOIS-Informationen, ein Exit-Hinweis und Kontaktangaben können alle denselben Zweck beschreiben.

Der Hostname sollte die Rolle ersichtlich machen, ohne vorzugeben, dass der Server dem Tor Project gehört. Ein aussagekräftiger PTR-Eintrag wie `tor-exit` hilft bei der Einordnung der Adresse, bevor eine Beschwerde eskaliert wird.

## Meine Exit Policy ist bewusst selektiv

Eine Exit Policy legt fest, zu welchen Zielports ein Relay Verkehr weiterleitet. Sie ist kein dekorativer Konfigurationsblock. Sie ist eine öffentliche Erklärung dazu, welche Arten von Verkehr ein Betreiber unterstützen möchte und welche damit verbundenen betrieblichen Risiken er zu tragen bereit ist.

Mein Exit heißt `ShinobiKenshin`, Fingerabdruck `64CE119D87F0A28F31D74280FB9675D880CA4BFA`. Seine veröffentlichte Richtlinie und sein Netzwerkzustand sind sowohl über [1AEO Metrics][shinobi-1aeo] als auch über [Tor Relay Search][shinobi-tor-metrics] einsehbar. Am 13. Juli 2026 habe ich den öffentlichen Deskriptor mit diesem Artikel abgeglichen. Die Liste erlaubter Ports spiegelt die Dienste wider, die ich nach meinen Erfahrungen im Betrieb des Relays zu unterstützen bereit bin. Sie ist keine generische, in die Produktivumgebung kopierte Richtlinie.

Die Richtlinie lehnt zunächst private, Loopback- und Link-Local-Adressen sowie dem Relay selbst zugehörige und ausdrücklich geschützte Infrastrukturadressen ab. Damit wird verhindert, dass der Exit verwendet wird, um seinen eigenen Host, lokale Netze oder andere Adressen zu erreichen, die über ihn niemals als Ziel erreichbar sein sollten. Erst danach beginnt die öffentliche Liste erlaubter Ports:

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

Die Liste hält den Exit für mehr als gewöhnliches Surfen im Web nutzbar, ohne eine uneingeschränkte Richtlinie zuzulassen:

| Ports | Übliche Verwendung, die die Richtlinie abbildet |
|---|---|
| `20-21`, `43`, `53` | FTP, WHOIS und TCP-Verbindungen zu Zielport 53 |
| `80-81`, `443`, `8008`, `8082`, `8888` | Web und ausgewählte alternative Anwendungsports |
| `5222-5223` | XMPP-Nachrichten |
| `6667-7000` | Gängige IRC-Ports und ein größerer umliegender Bereich, der auch andere Dienste enthalten kann |
| `8332`, `8333` | Gängige Bitcoin-Ports für JSON-RPC bzw. Peer-to-Peer |
| `9418` | Git-Protokoll |
| `18080`, `18081` | Gängige Monero-Ports für Peer-to-Peer bzw. RPC |
| `50002` | Electrum über TLS |
| `64738` | Mumble-Sprachkommunikation |

Ports für Dienste wie SMTP-Submission und SSH werden nicht akzeptiert. Alles außerhalb der Liste erlaubter Ports fällt unter das abschließende `reject *:*`. Diese Grenze verringert unnötige Risiken von Missbrauchsmeldungen, ohne den Exit auf HTTPS zu beschränken. Die Portnummern beschreiben die Dienste, deren Unterstützung mit diesen Regeln beabsichtigt ist. Eine Portnummer allein kann jedoch nicht nachweisen, welches Anwendungsprotokoll ein Ziel verwendet.

Ich blockiere die Ports für den direkten E-Mail-Versand und die Nachrichteneinlieferung bewusst, einschließlich SMTP auf `25` und Submission auf `465` und `587`. Das abschließende Reject blockiert auch direkten POP3- und IMAP-Zugriff auf `110`, `143`, `993` und `995`. Würde ich diese Protokolle erlauben, stiegen die Risiken von Spam, Missbrauch von Zugangsdaten, Versuchen der Kontoübernahme, Mail-Blocklisten und unverhältnismäßig vielen Provider-Beschwerden. Das könnte den langfristigen Betrieb des Exits gefährden, während es Menschen, die weiterhin Webmail sicher über HTTPS nutzen können, wenig zusätzlichen Nutzen bringt. Ich kann die Person hinter einem Tor-Circuit weder identifizieren noch beurteilen. Deshalb wird die Grenze auf Portebene einheitlich durchgesetzt. Es ist eine betriebliche Entscheidung, die den dauerhaften Betrieb des Relays ermöglichen soll, kein Versuch, einzelne Nutzer zu beobachten oder zu kontrollieren.

Die Richtlinie wurde im Laufe des Relay-Betriebs immer expliziter. Webzugriff und ausgewählte Kommunikations-, Entwicklungs- und Peer-to-Peer-Dienste bleiben verfügbar; direkte Mail-Protokolle und administrativer Zugriff bleiben ausgeschlossen. Ich überprüfe die Richtlinie anhand des öffentlichen Deskriptors, weil die im Netzwerk veröffentlichte Sicht wichtiger ist als allein die lokale Datei.

Entscheidend ist nicht, dass jeder Exit meine Liste übernehmen sollte. Betreiber haben unterschiedliche Provider, Rechtsräume, Kapazitäten und Möglichkeiten, auf Missbrauchsmeldungen zu reagieren. Die Lehre daraus ist, dass eine Richtlinie bewusst gewählt, dokumentiert, lokal geschützt und anhand des öffentlichen Relay-Deskriptors überprüfbar sein sollte.

tor-guard-relay kann dieses Modell über `TOR_EXIT_POLICY` abbilden. Damit kann ein Container-Deployment eine explizite, durch Kommas getrennte Liste erlaubter Ports und ein abschließendes Reject verwenden. Die produktiv verwendete Richtlinie und das wiederverwendbare Projekt folgen somit demselben Prinzip: Erlaubten Verkehr sichtbar machen, statt sich auf eine nicht erklärte Standardeinstellung zu verlassen.

## Einen Exit-Hinweis veröffentlichen

Ein Exit-Hinweis sollte Folgendes erläutern:

- Unter der Adresse wird ein Tor-Exit-Relay betrieben.
- Der Betreiber ist nicht der Ursprung einzelner Verbindungen.
- Tor ist ein Anonymitätsnetzwerk, das viele voneinander unabhängige Personen nutzen.
- Wo sich Abuse-Kontakte näher informieren oder den Betreiber erreichen können.

Mein öffentlicher [Tor-Exit-Hinweis](https://tor-exit.brokenbotnet.com/) liefert diesen Kontext für ShinobiKenshin. Er weist den Server als Exit aus, veröffentlicht die Relay-Details, erläutert, was der Betreiber feststellen kann und was nicht, und erklärt Abuse-Kontakten, welche Informationen eine Meldung für die Bearbeitung brauchbar machen.

Der Hinweis ist kein Schutzschild gegen jede Beschwerde. Er bietet einen schnellen Weg von einer unbekannten IP-Adresse zu einer zutreffenden Erklärung. Reverse DNS und Aufzeichnungen des Providers sollten dieselbe Aussage stützen.

## Vor der ersten Meldung einen Abuse-Prozess einrichten

Ein Abuse-Postfach, das niemand beobachtet, ist schlechter als ein dokumentiertes Verfahren.

Ich möchte eine vorbereitete, sachliche und ruhige Antwort:

1. Bestätigen, dass die Adresse ein Tor-Exit ist.
2. Erklären, dass die gemeldete Quelladresse einem Relay gehört, das viele Personen benutzen.
3. Keine Kenntnisse über den Nutzer oder Verkehr behaupten, über die das Relay nicht verfügt.
4. Auf Material des Tor Projects verweisen, das das Netzwerk erklärt.
5. Die Beschwerde und die Antwort für die Betriebsunterlagen aufbewahren.
6. Rechtliche Anfragen an einen qualifizierten Rechtsbeistand weiterleiten, statt improvisiert zu reagieren.

Das ist keine Rechtsberatung. Die Rechtslage und die praktischen Risiken unterscheiden sich je nach Rechtsraum. Betreiber, die auf diese Unsicherheit nicht vorbereitet sind, sollten stattdessen eine Bridge oder ein Relay ohne Exit-Funktion betreiben.

## DNS wird Teil des Zustands eines Exits

Exits lösen DNS-Namen für Tor-Clients auf. Ein Relay kann freie Bandbreite haben und trotzdem einen schlechten Dienst leisten, weil sein Resolver langsam, blockiert oder unzuverlässig ist.

Dieselbe Exit-Setup-Anleitung empfiehlt, das Verhalten bei DNS-Timeouts auf größeren Exits zu überwachen und Resolver-Funktionen wie DNSSEC-Validierung und QNAME-Minimierung zu erwägen. Die Adressen der Resolver und ausgehenden Schnittstellen verdienen ebenfalls Beachtung, weil Sperren, die Tor-Adressen betreffen, mittelbar auch die DNS-Verfügbarkeit beeinträchtigen können.

DNS ist kein optionaler Nebendienst. Es gehört zur Zuverlässigkeit des Exits aus Sicht seiner Nutzer.

Die Zulassung von Verbindungen zu Zielport `53` in der Exit Policy ist von dieser Resolver-Aufgabe zu unterscheiden. Die Richtlinie bestimmt, welche TCP-Ziele Nutzer über den Exit erreichen dürfen. Der Resolver des Exits bearbeitet DNS-Anfragen im Auftrag der Tor-Clients.

## Den Verkehr nicht inspizieren

Der Betrieb eines Exits rechtfertigt weder die Beobachtung noch die Veränderung des Nutzerverkehrs. Die Erwartungen an Tor-Relay-Betreiber sind eindeutig: Netzwerkverkehr weder ansehen noch verändern, keine Angaben zu Nutzern oder ihren Zielen offenlegen, sichere Protokollierung aktiviert lassen und keine feingranularen Statistiken veröffentlichen, die Nutzern schaden könnten.[^operator-expectations]

Das Monitoring sollte betriebliche Fragen zu Prozesszustand, Erreichbarkeit, aggregierter Kapazität und DNS-Fehlern beantworten. Es darf nicht zur Überwachung der Menschen werden, die das Relay eigentlich schützen soll.

{{< post-figure src="images/posts/running-tor-exit/shinobikenshin-nyx-bandwidth.png" alt="Nyx überwacht ShinobiKenshin mit aggregierter Bandbreite, Betriebszeit, Konsens-Flags, Fingerabdruck und Exit Policy" class="post-figure--wide" >}}
Nyx zeigt die aggregierte Bandbreite des Relays, seine Betriebszeit, Konsens-Flags, seinen Fingerabdruck und die veröffentlichte Exit Policy. Das macht den Betrieb nachvollziehbar, ohne Nutzer oder ihre Ziele zu identifizieren.
{{< /post-figure >}}

## Reputationsmeldungen brauchen Kontext

Öffentliche Reputationsdatenbanken liefern nützliche betriebliche Signale, sind aber keine Systeme zur Feststellung der Urheberschaft. Ein gespeichertes AbuseIPDB-Ergebnis für ShinobiKenshins Tor-Exit-Adresse `172.234.92.148` zeigte 15 Meldungen und einen Confidence Score von 30 %. Dasselbe Ergebnis erkannte die Adresse als Tor-Exit und erläuterte, dass weder der Inhaber noch der Provider unmittelbar hinter der gemeldeten Handlung stand.

{{< post-figure src="images/posts/running-tor-exit/historical-exit-abuseipdb-report.png" alt="AbuseIPDB-Ergebnis für 172.234.92.148 mit fünfzehn Meldungen, 30 Prozent Confidence Score und dem Hinweis, dass es sich um einen Tor-Exit handelte" >}}
Bei einer Exit-Adresse können sich Meldungen ansammeln, weil viele voneinander unabhängige Nutzer sie teilen. Die Meldung ist ein Beleg für die zu diesem Zeitpunkt beobachtete Reputation der Adresse, kein Beweis dafür, dass der Relay-Host oder der Betreiber den Verkehr verursacht hat.
{{< /post-figure >}}

Das Ergebnis kann sich je nach Datenbank unterscheiden. Die [Reputationsprüfung von Spamhaus für `172.234.92.148`](https://check.spamhaus.org/results?query=172.234.92.148) meldet keine Auffälligkeiten. Weder ein unauffälliges Ergebnis noch eine Reihe von Meldungen sind dauerhaft. Listeneinträge ändern sich, Datenbanken messen unterschiedliche Dinge, und Betreiber müssen weiterhin den Zustand des Hosts prüfen, bestätigen, dass Tor der einzige öffentliche Zweck der Adresse bleibt, und bei eintreffenden Beschwerden dem Provider den zutreffenden Kontext vermitteln.

## Der Lebenszyklus und die Reputation benötigen Zeit

Ein neuer Exit ist nicht sofort einem seit Langem laufenden Exit gleichwertig. Eine angenommene Tor-Richtlinie schlägt eine konfigurierbare viertägige Anlaufphase vor, die den Aufwand für das Einrichten bösartiger Exits erhöhen soll. Die genaue technische Umsetzung wird noch in einer Folgespezifikation erwartet.[^exit-lifecycle]

Das unterstreicht einen allgemeineren betrieblichen Punkt: Kontinuität zählt. Eine stabile Identität, vorhersehbare Betriebszeiten, korrekte Kontaktinformationen und transparenter Betrieb schaffen Werte, die sich nicht durch schnelles Ersetzen von Instanzen reproduzieren lassen.

## In dieser Rolle wird Verantwortung sichtbar

Exit-Kapazität ist notwendig, weil Circuits ins öffentliche Internet einen letzten Hop benötigen. Circuits zu Onion-Diensten bleiben innerhalb des Tor-Netzwerks und verwenden keinen Exit. Gerade deshalb ist diese Rolle wertvoll: Sie nimmt die öffentliche Sichtbarkeit stellvertretend für Nutzer auf sich, die sich nicht selbst offenbaren sollten.

Dieser Beitrag muss durch die Zustimmung des Providers, eine bewusst gewählte Richtlinie, zuverlässiges DNS, transparente Hinweise, sorgfältiges Monitoring und einen bereits vor dem ersten Bedarf bestehenden Abuse-Prozess abgesichert sein. Die einzelne Konfigurationszeile ist der kleinste Teil des Betriebs eines Exits.

## Quellen

[^legal-faq]: Tor Project und Electronic Frontier Foundation, [„The Legal FAQ for Tor Relay Operators“](https://web.archive.org/web/20260619110525/https://community.torproject.org/relay/community-resources/eff-tor-legal-faq/).
[^exit-setup]: Tor Project, [„Exit Relay Setup“](https://web.archive.org/web/20260520221647/https://community.torproject.org/relay/setup/exit/).
[^operator-expectations]: Tor Project, [„Expectations for Relay Operators“](https://web.archive.org/web/20260529215252/https://community.torproject.org/policies/relays/expectations-for-relay-operators/).
[^exit-lifecycle]: Tor Project, [„Lifecycle of a Tor Exit“](https://web.archive.org/web/20260529215252/https://community.torproject.org/policies/relays/102-tor-exit-lifecycle/).

[shinobi-1aeo]: https://metrics.1aeo.com/relay/64CE119D87F0A28F31D74280FB9675D880CA4BFA/ "ShinobiKenshin bei 1AEO Metrics"
[shinobi-tor-metrics]: https://metrics.torproject.org/rs.html#details/64CE119D87F0A28F31D74280FB9675D880CA4BFA "ShinobiKenshin bei Tor Relay Search"
