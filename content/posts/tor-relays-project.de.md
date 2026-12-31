---
title: "Etwas zurückgeben: Wie ich die Tor-Relay-Infrastruktur gebaut habe, die ich mir immer gewünscht hatte"
seo_title: "Warum ich Tor Guard Relay entwickelt habe"
date: 2025-11-01
lastmod: 2026-12-18T22:13:00+09:00
description: "Wie Tor mir in meiner Jugend geholfen hat, Internetbeschränkungen zu überwinden, und warum aus dieser Erfahrung schließlich tor-guard-relay und das Shinobi-Relays-Netzwerk entstanden."
summary: "Tor hat mir einst einen Zugang ermöglicht, den ich auf gewöhnlichem Weg nicht hatte. Jahre später entwickelte ich tor-guard-relay, um mit Bridges, öffentlichen Relays und transparenter Infrastruktur etwas davon zurückzugeben."
image: "images/posts/tor-relays-project/cover.jpg"
image_alt: "Eine lesende Person vor einem Röhrenmonitor beobachtet, wie sich ein leuchtendes Kabel von einer Zwiebel auf dem Bildschirm bei Sonnenuntergang durch die Stadt schlängelt"
thumbnail: "images/posts/tor-relays-project/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "privacy", "open-source", "docker", "self-hosting"]
toc: true
pinned: true
---

{{< release-update page="posts/v2.2.1" label="Tor Guard Relay v2.2.1 ist erschienen" >}}mit Tor 0.4.9.15+ und verifizierten Builds aus Upstream-Quellcode. Die Anleitung erklärt, wie eure Relay-Identität und -Konfiguration beim Upgrade erhalten bleiben.{{< /release-update >}}

Ich kannte Tor lange als Nutzer, bevor ich verstand, was dahinter an Infrastruktur steckt.

{{< post-figure src="images/posts/tor-relays-project/cover.jpg" alt="Eine lesende Person vor einem Röhrenmonitor beobachtet, wie sich ein leuchtendes Kabel von einer Zwiebel auf dem Bildschirm bei Sonnenuntergang durch die Stadt schlängelt" class="post-figure--wide" >}}
{{< /post-figure >}}

Ich nutze Tor Browser immer noch jeden Tag. Dass ich Relays betreibe, hat mein Verhältnis zu Tor als Nutzer nicht ersetzt. Es hat mir bewusster gemacht, welche Menschen und Systeme hinter jedem Circuit stehen, den ich öffne.

Als ich jünger war, machten staatliche Beschränkungen Teile des Internets über eine gewöhnliche Verbindung unerreichbar. Tor eröffnete mir einen anderen Weg. Es war kein theoretisches Werkzeug zum Schutz der Privatsphäre und kein Diagramm in einem Sicherheitsleitfaden. Es war etwas, das mir Zugang zu Informationen verschaffte, an die ich sonst nicht herangekommen wäre.

Mit diesen Einschränkungen aufzuwachsen hat auch geprägt, was Privatsphäre und Sicherheit für mich bedeuten. Bei Privatsphäre ging es nicht darum, etwas zu verbergen, sondern um die Freiheit zu lesen, zu lernen und Neues zu erkunden, ohne dass unnötige Überwachung darüber bestimmte, was ich sehen durfte. Sicherheit machte diese Freiheit verlässlich. Sie gab mir das Vertrauen, dass die Werkzeuge zum Schutz meiner Verbindung die darauf angewiesene Person nicht unbemerkt bloßstellen würden. Privatsphäre und Sicherheit wurden lange vor meinem technischen Interesse zu persönlichen Werten.

Manchmal konnte selbst Tor auf gewöhnlichem Weg keine Verbindung herstellen. Wenn das geschah, lernte ich, [Bridges beim Tor Project anzufragen](https://bridges.torproject.org/) und es erneut zu versuchen. Damals spielte die Unterscheidung zwischen einer Bridge und einem Pluggable Transport für mich keine Rolle. Ich wusste nur, dass die direkte Verbindung gescheitert war und eine Bridge mir einen anderen Zugang verschaffte.

Später verstand ich, was hinter dieser kleinen Änderung im Tor Browser geschah. Eine Bridge ist ein Zugangspunkt, der anders als gewöhnliche Relays nicht öffentlich aufgelistet ist. Das erschwert es einer Zensurstelle, alle Adressen einer öffentlichen Liste zu blockieren. Die Adresse weniger sichtbar zu machen ist allerdings nur ein Teil des Problems. Eine Zensurstelle kann auch die Verbindung selbst untersuchen und versuchen, die Muster von Tor-Verkehr zu erkennen.

Hier helfen Pluggable Transports. Sie verändern, wie die Verbindung im Netzwerk erscheint, sodass man sie schwerer als Tor erkennen kann. obfs4 lässt den Verkehr wie Zufallsdaten aussehen und erschwert Versuche, Bridges durch aktives Sondieren ausfindig zu machen. WebTunnel lässt eine Tor-Verbindung wie gewöhnlichen HTTPS-Verkehr zu einer Website erscheinen. Snowflake erreicht Tor über kurzlebige, von Freiwilligen betriebene Proxys und lässt die Verbindung eher wie einen Videoanruf aussehen, während meek sie als gewöhnlichen Zugriff auf eine große Website über einen Cloud- oder CDN-Anbieter erscheinen lässt. Die Ansätze unterscheiden sich, weil auch Zensur je nach Netz und Land unterschiedlich funktioniert: Eine Methode, die an einem Ort funktioniert, kann an einem anderen blockiert sein.[^tor-circumvention]

Keines dieser Verfahren lässt Zensur verschwinden. Sie machen gezieltes Blockieren schwieriger und aufwendiger, insbesondere wenn das Blockieren einer getarnten Verbindung auch die gewöhnliche Internetnutzung stören würde. Für mich war das Ergebnis viel einfacher: Eine Bridge konnte aus einer blockierten Verbindung eine funktionierende machen. Sie zeigte ganz nebenbei, dass sich irgendwo ein Freiwilliger entschieden hatte, einen Weg für Menschen offen zu halten, die er wahrscheinlich niemals treffen würde.

Sobald die Verbindung stand, öffnete ich hin und wieder die Circuit-Anzeige im Tor Browser für die Website, die ich gerade besuchte. Ich konnte den Weg vom ersten Relay durch die Mitte des Circuits bis zum Exit verfolgen, der schließlich das Ziel erreichte. Anfangs waren es nur Relay-Namen, Länder und Linien auf einem Bildschirm. Später verstand ich, was diese Linien repräsentierten: Bandbreite, Server, Wartungsaufwand, Kosten und Risiken, die Relay-Betreiber auf sich nahmen.

Diese Anzeige zeigte einen Circuit ins öffentliche Internet. Circuits zu Onion-Diensten funktionieren anders: Sie bleiben innerhalb des Tor-Netzwerks und verwenden keinen Exit.

Das ist bei mir hängen geblieben. Mein Zugang hing von Freiwilligen ab, die ein offenes Internet für unterstützenswert hielten. Durch ihre Arbeit habe ich verstanden, dass Privatsphäre und Sicherheit nicht allein durch Grundsätze aufrechterhalten werden können. Dafür braucht es Menschen, die bereit sind, die Infrastruktur dahinter aufzubauen, zu betreiben, zu warten und zu verteidigen.

Ich wollte etwas davon zurückgeben. Ich wollte Bridges für Menschen betreiben, die mit denselben Arten von Sperren konfrontiert sind, Guards und Middle-Relays, um das Netzwerk hinter jedem Circuit zu stärken, und Exits, die die Verantwortung des letzten Hops auf sich nehmen. Nicht für irgendeine Auszeichnung oder eine große Knotenzahl, sondern weil jede dieser Rollen einst dazu beigetragen hatte, einer anderen Person den Zugang zu ermöglichen, auch mir.

Der Ehrgeiz war vor dem Container da. Mit dem Container habe ich ihn schließlich praktisch umsetzen können.

Im November 2025 [kündigte ich die erste Version von tor-guard-relay an](https://web.archive.org/web/20260717145712/https://infosec.exchange/@r3bo0tbx1/115473541878451693). Es ging um wenige konkrete Ziele: ein Befehl, vorhersehbare Konfiguration, nützliche Diagnose und ein Image, das auf einem Raspberry Pi ebenso laufen konnte wie auf einem gewöhnlichen VPS.

Bis ich im Juni 2026 [v2.0.0 veröffentlichte](https://github.com/r3bo0tbx1/tor-guard-relay/releases/tag/v2.0.0), hatte sich das Projekt weiterentwickelt: ein Container für Guards, Middle-Relays, Exits und obfs4-Bridges, sechs Betreiber-Werkzeuge, Builds für mehrere Architekturen, automatisierte Release- und Sicherheitsarbeit, Deployment-Vorlagen und ein echtes Netzwerk über mehrere Provider und Länder.

Das ist die Geschichte davon, wie aus einem Werkzeug, auf das ich als Heranwachsender angewiesen war, Infrastruktur geworden ist, die ich der nächsten Person, die sie braucht, mit zur Verfügung stellen kann.

## Privatsphäre braucht keine Rechtfertigung

Ich habe „Ich habe nichts zu verbergen“ nie als Antwort auf Überwachung akzeptiert. Das geht von der falschen Annahme aus, Privatsphäre diene nur dazu, Schuld zu verbergen. Privacy Guides bringt den Unterschied auf den Punkt: „You shouldn't confuse privacy with secrecy.“[^privacy-guides] Man sollte Privatsphäre also nicht mit Geheimhaltung verwechseln. Wir schließen die Badezimmertür, obwohl jeder weiß, wofür dieser Raum da ist. Die Tür ist kein Beleg für Fehlverhalten. Sie ist eine Grenze. Diese Grenze selbst ziehen zu können, gehört zum Menschsein.

Daniel Solove erklärt, warum dieses Argument nicht trägt: Es reduziert Privatsphäre auf die Frage, ob Überwachung eine Straftat aufdeckt, und lässt Datenzusammenführung, Missbrauch, Fehler, Einschüchterung und die Art außer Acht, wie Beobachtung gesetzeskonformes Verhalten verändert.[^solove] Auch die UN hat davor gewarnt, dass allein die Möglichkeit aufgezeichneter Kommunikation Menschen davon abhalten kann, sich frei zu äußern und zusammenzuschließen.[^un-privacy] Bruce Schneier beschreibt die politische Entscheidung schlicht als die zwischen Freiheit und Kontrolle.[^schneier]

Anonymität ist nicht von sich aus verdächtig oder außerhalb des Rechts. In *McIntyre v. Ohio Elections Commission* beschrieb der Oberste Gerichtshof der Vereinigten Staaten Anonymität als Schutz vor Vergeltung durch eine Mehrheit.[^mcintyre] Die Federalist Papers erschienen unter dem Namen Publius, und Artikel 12 der Allgemeinen Erklärung der Menschenrechte schützt Menschen vor willkürlichen Eingriffen in ihre Privatsphäre.[^federalist-papers][^udhr]

Tor steht in dieser Tradition. Es gibt gewöhnlichen Menschen Raum zu handeln, zu lesen und zu kommunizieren, ohne sich unnötig offenlegen zu müssen. Tor-Mitbegründer Roger Dingledine beschrieb seinen Zweck als Schutz gewöhnlicher Menschen, die sich an das Gesetz halten wollen.[^tor-purpose] Edward Snowden führte dasselbe Argument später anhand eines anderen Rechts vor Augen: Privatsphäre abzulehnen, weil man nichts zu verbergen hat, sei so, als würde man die Meinungsfreiheit ablehnen, weil man nichts zu sagen hat.[^snowden]

Für mich ist nichts davon abstrakt. Ich betreibe Bridges und öffentliche Relays in {{< project-stat key="countries" >}} Ländern. Manche Menschen erreichen diese Infrastruktur aus Gegenden, in denen offene Äußerungen, freies Lesen oder eine Verbindung ohne dauerhafte Spuren Konsequenzen nach sich ziehen können. Auch ich veröffentliche unter einem Pseudonym statt unter meinem bürgerlichen Namen. Das ist keine Täuschung, sondern eine Grenze zwischen der Arbeit, die ich öffentlich mache, und dem Leben, das ich privat halte. Der Vergleich mit Publius ist keine Behauptung gleicher Bedeutung. Er drückt aus, dass Ideen und öffentliche Arbeit für sich stehen können, ohne die Person dahinter zu öffentlichem Eigentum zu machen.

Privatsphäre und Anonymität sind keine Notfallwerkzeuge, zu denen man erst greifen sollte, wenn es Schwierigkeiten gibt. Sie gehören zu den Grundlagen, die Menschen das Denken, Sprechen, Lernen und Organisieren ermöglichen, bevor diejenigen an der Macht entscheiden, dass solche gewöhnlichen Handlungen einer Erlaubnis bedürfen. Deshalb fühlt sich der Betrieb von Tor-Infrastruktur für mich weniger danach an, eine Ansammlung von Servern zu verwalten, als vielmehr danach, ein Versprechen einzuhalten, auf das ich selbst einmal angewiesen war.

## Das Projekt heute

{{< tor-project-status variant="badges" >}}

Projektstatistiken zuletzt geprüft am {{< project-stat key="verified-date" >}}:

- Das letzte bestätigte Stable-Release ist {{< project-stat key="release" >}}.
- Ein Image unterstützt Guard-, Middle-, Exit- und obfs4-Bridge-Modus.
- Stable- und Edge-Builds gibt es für AMD64 und ARM64.
- Neun BusyBox-kompatible Betreiber-Werkzeuge sind im Image enthalten.
- Docker Hub verzeichnet {{< project-stat key="docker-pulls" >}} Downloads.
- Das öffentliche Inventar umfasst {{< project-stat key="nodes" >}} Relays und Bridges in {{< project-stat key="countries" >}} Ländern.

Ein Download entspricht weder einem einzelnen Betreiber noch einem aktiven Relay. Die Zahl ist trotzdem erfreulich: Das Projekt wird über die Infrastruktur hinaus genutzt, die seine Entwicklung ursprünglich begründet hat.

Diese Zahlen kombinieren Release-Daten des Projekts, mein gepflegtes Flotteninventar und Beobachtungen aus dem öffentlichen Netzwerk. Sie belegen nicht alle dasselbe. Das Inventar dokumentiert die vorgesehene Infrastruktur. Onionoo und unabhängige Metriken zeigen, was das öffentliche Tor-Netzwerk aktuell beobachten kann.

{{< post-figure src="images/posts/tor-relays-project/shinobi-relays-dashboard.png" alt="Shinobi-Relays-Übersicht mit 25 Knoten, 15 von Tor gemeldeten Plattformnamen, 12 autonomen Systemen und 16 Ländern" class="post-figure--wide" >}}
Das [Shinobi-Relays-Dashboard](https://relays.brokenbotnet.com/) am 18. Dezember 2026. Diese Vorschau verwendet Beispielwerte für Status, Bandbreite und Zeitangaben. Auf der Live-Seite gibt es für öffentliche Relays und Bridges jeweils eine eigene Karten- und Tabellenansicht.
{{< /post-figure >}}

## Den Relay-Betrieb wiederholbar machen

Ein Relay zu betreiben ist überschaubar. Bei mehreren Relays über unterschiedliche Provider fällt jeder Unterschied immer stärker auf.

Jedes Deployment braucht eine Identität, die Upgrades übersteht, eine bewusst ausgewählte Rolle und Exit Policy, korrekte Port- und Firewallregeln, geschützte Schlüssel, Bandbreitenlimits, Monitoring und genügend Kontext, um einen fehlgeschlagenen Bootstrap zu untersuchen. Bei Bridges kommt ein Pluggable Transport hinzu. Mehrere öffentliche Relays benötigen Familienmetadaten. Verschiedene Provider bringen unterschiedliche Eigenheiten bei Netzwerk und Speicher mit.

Mit jedem weiteren Rechner wiederholte ich dieselbe Arbeit. Kleine Unterschiede häuften sich an, die Dokumentation wich immer weiter vom tatsächlichen Zustand ab und häufig war ein Containerprotokoll der einzige Ausgangspunkt für die Fehlersuche. `tor-guard-relay` wurde zu einer einheitlichen Grundlage für Deployment und Wartung der Flotte.

Es ersetzt die Verantwortung der Betreiber nicht. Host-Kernel, Firewall, persistenter Speicher, Sicherungen, Monitoring, Provider-Richtlinien, der Umgang mit Missbrauchsmeldungen und der rechtliche Kontext bleiben in der Verantwortung der Person, die das Relay betreibt, insbesondere bei Exits.

## Ein Image, vier Modi

Die Rolle wird mit `TOR_RELAY_MODE` ausgewählt:

- `guard` oder `middle` für öffentliche Relays ohne Exit-Funktion
- `exit` für ein ausdrücklich konfiguriertes Exit-Relay
- `bridge` für eine obfs4-Bridge mit Lyrebird

Betreiber können entweder eine Konfiguration aus Umgebungsvariablen erzeugen lassen oder eine vollständige `torrc` einbinden. Der erste Weg beseitigt wiederkehrende Einrichtungsarbeit, der zweite erhält die vollständige Kontrolle, falls die eingebauten Optionen nicht ausreichen.

Ein minimales Guard-Deployment sieht so aus:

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

Das ist ein Einstieg, keine vollständige Checkliste für den Produktivbetrieb. Die [Deployment-Dokumentation](https://github.com/r3bo0tbx1/tor-guard-relay/blob/main/docs/DEPLOYMENT.md) behandelt Compose, Cosmos Cloud, Portainer, persistente Konfiguration, Monitoring und Aufbauten mit mehreren Relays.

Dasselbe Stable-Release ist als `ghcr.io/r3bo0tbx1/onion-relay:latest` verfügbar. Betreiber, die die Edge-Variante testen, können `ghcr.io/r3bo0tbx1/onion-relay:edge` verwenden.

Das Laufzeit-Image basiert auf Alpine. Seit v2.2.1 wird Tor aus dem authentifizierten Upstream-Release gebaut und für die passende Alpine-Basis paketiert. Lyrebird wird in einer separaten Go-Builder-Phase kompiliert. Compiler und Build-Abhängigkeiten bleiben aus dem finalen Image heraus. Tor läuft unter `tini` als unprivilegierter Benutzer `tor` mit restriktiven Berechtigungen für Daten- und Schlüsselverzeichnisse. Die komprimierte Image-Größe variiert je nach Architektur, Variante und Rebuild.

Im Dezember beschrieb ich [wie Tor Source Update jedes Release prüft]({{< relref path="posts/tor-source-update.md" lang="en" >}}), am Beispiel des Updates auf 0.4.9.18.

## Was vor dem Start von Tor geschieht

Der Entrypoint durchläuft sechs sichtbare Phasen:

1. Laufzeitverzeichnisse erstellen und überprüfen.
2. Berechtigungen absichern und vorhandene Happy-Families-Schlüssel erkennen.
3. Eine eingebundene `torrc` verwenden oder eine aus der Umgebung erzeugen.
4. Die effektive Konfiguration mit `tor --verify-config` validieren.
5. Image-Version, Architektur, Relay-Modus und Konfigurationsquelle ausgeben.
6. Die verfügbaren Diagnosewerkzeuge auflisten und Tor starten.

Aus der Umgebung generierte Konfigurationen werden vor dem Schreiben geprüft. Relay-Modi, Nicknames, Kontaktinformationen, Ports und Bandbreitenwerte werden ausdrücklich validiert. Bridge-Betreiber können zusätzliche `OBFS4V_*`-Optionen übergeben. Deren Namen und Werte werden jedoch geprüft, und die daraus resultierende Tor-Option muss auf einer Liste erlaubter Optionen stehen. Alles außerhalb dieser Grenze erfordert eine eingebundene Konfiguration.

Der Entrypoint leitet zudem Beendigungssignale weiter, wartet auf das Ende von Tor und räumt den Prozess auf, der die Logdatei verfolgt. Solche Details übersieht man leicht, bis ein Host neu startet oder ein Container bei einem Update ersetzt wird.

## Was „Self-Healing“ tatsächlich bedeutet

Der Docker-Healthcheck prüft alle fünf Minuten, ob der exakte Tor-Prozess noch läuft, und validiert die aktive `torrc`. Ein fehlender Prozess oder eine fehlende, unlesbare, leere oder ungültige Konfiguration führt zum Fehlschlagen der Prüfung. Drei aufeinanderfolgende Fehler markieren den Container als unhealthy.

> Ein Container mit dem Status unhealthy wird von Docker nicht automatisch neu gestartet. Der Healthcheck liefert Belege. Der Prozesslebenszyklus, das Monitoring und die Deployment-Plattform legen fest, was als Nächstes geschieht.[^docker-restart]

Wird der Tor-Prozess beendet, endet auch der Entrypoint und eine konfigurierte Restart Policy kann einen sauberen Container starten. Läuft Tor noch, aber der Healthcheck schlägt fehl, stellt Docker diesen Zustand einem Orchestrator oder externem Monitoring zur Reaktion bereit.

Das ist das Wiederherstellungsmodell des Projekts: beim Start schnell und sichtbar scheitern, im Betrieb aussagekräftige Zustände veröffentlichen, klare Prozessgrenzen wahren und die Deployment-Plattform ihre Richtlinien anwenden lassen. „Self-Healing“ sollte niemals bedeuten, einen wiederkehrenden Fehler hinter einer endlosen Neustartschleife zu verbergen.

## Diagnose für Betreiber

Das Image enthält neun kleine Betreiber-Werkzeuge:

| Befehl | Bedeutung |
| --- | --- |
| `status` | Lesbare lokale Übersicht über Prozess, Bootstrap, ORPort-Selbsttest, Identität, Konfiguration, Familienzustand, Fehler und Warnungen. |
| `health` | Maschinenlesbare JSON-Momentaufnahme des lokalen Prozesszustands und des aus Protokollen abgeleiteten Relay-Zustands für Monitoring und Automatisierung. |
| `doctor` | Diagnose des aktuellen Laufs und Empfehlungen für nächste Schritte; `--json` liefert die strukturierte Zustandsbewertung. |
| `config` | Konfiguration validieren, Direktiven bei ausgeblendeten Werten vergleichen oder einen validierten Kandidaten unter Berücksichtigung der Zuständigkeit für die Konfiguration anwenden. |
| `refresh` | Aktive `torrc` validieren, neu laden, ohne den Tor-Prozess zu ersetzen, und sicherstellen, dass PID und Prozesslaufzeit erhalten blieben. |
| `fingerprint` | Relay-Nickname, vollständiger Fingerabdruck und Tor-Metrics-Link. |
| `bridge-line` | Generierte obfs4-Client-Bridge-Zeile und Hinweise zur Weitergabe für den Bridge-Modus. |
| `gen-auth` | ControlPort-Passwort und `HashedControlPassword`-Wert für Nyx. |
| `gen-family` | Erzeugung von Happy-Families-Schlüssel und `FamilyId` sowie Kontrolle der vorhandenen Familienkonfiguration. |

Diese Werkzeuge werden mit `docker exec tor-relay <command>` ausgeführt. Um einen benannten Happy-Families-Schlüssel zu erstellen, verwendet `docker exec tor-relay gen-family MyRelays`.

Das [v2.2.0-Update](/2026/10/10/v2.2.0/) führte `doctor` und `config`, Zustandsbelege des aktuellen Laufs sowie hostseitige verschlüsselte Wiederherstellung und Flotteninventar ein. Der Artikel dazu enthält reale Aufnahmen des v2.2.0-Deployments und der Archivprüfung. v2.2.1 behält diese Funktionen bei und leitet Bridge-/Exit-Diagnosen aus Tors effektiver Konfiguration einschließlich Includes ab. Die folgenden v2.1.0-Beispiele und Screenshots bleiben ein historischer Nachweis des früheren Releases.

In v2.1.0 gibt `status` die Prozesslaufzeit, eine numerische Fehleranzahl und das von Tor durch seinen eigenen Selbsttest aufgezeichnete ORPort-Ergebnis aus:

```text
$ docker exec tor-relay status
Status: RUNNING (PID: 123)
Bootstrap: 100% COMPLETE
ORPort: REACHABLE (Tor self-test)
Nickname: MyGuardRelay
Errors: 0
Uptime: 2d 14h 30m
```

Die gleichen Fakten stehen dem Monitoring als gültiges JSON zur Verfügung:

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

Der Wert `reachable` ist Tors aus dem Protokoll abgeleitetes ORPort-Selbsttestergebnis und kein neuer externer Test. Der numerische Wert `errors` bleibt auch bei null gültig. `uptime` wird anhand des laufenden Prozesses ausgefüllt, statt leer zu bleiben.

Der Befehl `refresh` ermöglicht ein abgesichertes erneutes Laden von Änderungen, die sich bereits in der aktiven `torrc` befinden:

```bash
docker exec tor-relay refresh
```

Bevor er ein Signal sendet, ermittelt er die aktive Konfiguration und führt dafür `tor --verify-config` aus. Bei gültiger Konfiguration erhält der exakte Tor-PID ein `SIGHUP`. Anschließend überprüft der Befehl, dass sowohl PID als auch Prozessstartzeit unverändert sind. Das zeigt, dass Tor die Konfiguration neu geladen hat, ohne seine aufgelaufene Prozesslaufzeit zu verlieren. Bei ungültiger Konfiguration wird der Vorgang vor dem Signal abgebrochen, sodass das laufende Relay seine bisherige Konfiguration behält. Änderungen an Umgebungsvariablen erfordern weiterhin die Neuerstellung des Containers, weil diese Werte beim Start in die Konfiguration übernommen werden.

Der JSON-Bericht enthält Prozesszustand, Laufzeit, Bootstrap-Prozentsatz, Tors aus dem Protokoll abgeleiteten ORPort-Selbsttestzustand, Fehleranzahl, Nickname, Fingerabdruck, Tor-Version, Relay-Modus, Image-Build-Version und Konfigurationsquelle. Es sind lokale betriebliche Belege und kein neuer externer Test des angekündigten ORPorts. Die beiden letzten Felder sind wichtig, weil „Welches Image ist das?“ und „Woher stammt diese Konfiguration?“ Fragen bei der Behandlung von Vorfällen sind, keine kosmetischen Metadaten.

{{< post-figure src="images/posts/tor-relays-project/onion-relay-operations.png" alt="Nyx zeigt ShinobiKenshins Bandbreite und Konsens-Flags oberhalb einer JSON-Health-Ausgabe und einer lesbaren Statusübersicht" class="post-figure--wide" >}}
[ShinobiKenshin](https://metrics.1aeo.com/relay/64CE119D87F0A28F31D74280FB9675D880CA4BFA/) aus drei Sichtweisen für Betreiber: Nyx zeigt Live-Bandbreite und Konsens-Flags, während `health` und `status` einen für Maschinen bzw. Betreiber gut lesbaren Relay-Zustand bereitstellen.
{{< /post-figure >}}

Bei obfs4-Bridges liest `bridge-line` den erzeugten Transportzustand aus und erstellt die Client-Zeile samt Hinweisen zur Weitergabe. Damit wird aus einer Sammlung von Adressen-, Port-, Fingerabdruck-, Zertifikat- und Transportwerten etwas, das der Betreiber kontrollieren und privat verbreiten kann.

{{< post-figure src="images/posts/tor-relays-project/obfs4-bridge-line.png" alt="Bridge-line-Ausgabe für Kage-Bridge mit ausgeblendeten Adresse-, Port-, Fingerabdruck- und Zertifikatwerten sowie Hinweisen zur privaten Weitergabe" >}}
Ein anonymisiertes `bridge-line`-Ergebnis für Kage-Bridge. Der Befehl setzt Adresse, Port, Fingerabdruck, obfs4-Zertifikat und Transportparameter zu einer Client-Zeile für Tor Browser zusammen und gibt anschließend Hinweise zur privaten Weitergabe aus.
{{< /post-figure >}}

## Relay-Familien ohne wiederholte Fingerabdruckverwaltung

Tors Happy-Families-Konzept ersetzt die fehleranfällige Aufgabe, jeden Relay-Fingerabdruck in die `MyFamily`-Liste jedes anderen Relays kopieren zu müssen. Der Betreiber erstellt einen Familienschlüssel, erhält dessen Base64-`FamilyId` und stellt diese überprüfbare Familienidentität jedem teilnehmenden Relay zur Verfügung.

Das Projekt unterstützt Schlüsselerzeugung und -prüfung mit `gen-family`, automatische Schlüsselerkennung und die Validierung von `TOR_FAMILY_ID` anhand von Tors 43 Zeichen langem Base64-Format ohne Padding. Das alte `MyFamily` bleibt während Tors Migrationsphase erforderlich. Die [ausführliche Migrationsanleitung](/2026/03/02/happy-families/) erklärt, wie sich der gemeinsame Schlüssel verteilen, `FamilyId` konfigurieren, `MyFamily` beibehalten und das veröffentlichte Familienzertifikat überprüfen lässt.[^family-id-guide]

## Testen und automatisierte Releases

Das Repository enthält Beispiele für die Docker-CLI, Compose, Cosmos Cloud, Portainer, Deployments mit mehreren Relays, Exit-Hinweise und das Monitoring mit Nyx. Im selben Repository liegen auch die Prüfungen zum Testen und Veröffentlichen der Images.

Vor Veröffentlichung eines Images führt der Validierungs-Workflow folgende Schritte aus:

- Dockerfiles mit Hadolint überprüfen und ShellCheck-Warnungen durchsetzen.
- Festgelegte Quellen, Dokumentation, Deployment-Vorlagen und Regressionstests validieren.
- Stable- und Edge-Kandidaten für AMD64 und ARM64 bauen und Verhaltens-Abnahmetests ausführen.
- Tor-Version, Diagnosewerkzeuge, Herkunft der Quellen, Build-Metadaten und Dateibesitz überprüfen.
- Transportabhängigkeiten prüfen und Kandidaten nach der überprüften Sicherheitsrichtlinie scannen.

Die Release-Jobs veröffentlichen genau die Kandidaten, die die vollständige Matrix bestanden haben. BuildKit fügt Herkunftsnachweise und eine SBOM hinzu. Das GitHub-Release enthält herunterladbare CycloneDX- und SPDX-Inventare für beide Varianten. Stable-Images werden wöchentlich mit aktualisierten Paketen neu gebaut; Edge wird häufiger gebaut. Geplante Rebuilds und manuelle Rebuilds mit leerem `source_tag` verwenden den erfassten `main`-Commit unter dem Image-Namensraum der neuesten veröffentlichten Version. Ein expliziter `source_tag` wählt die ursprünglichen getaggten Quellen. Der aufgezeichnete Quell-Commit zeigt, was gebaut wurde, und Rebuilds verschieben den Git-Release-Tag niemals.

Bei der Registry-Wartung werden die aktuellen AMD64-/ARM64-Image-Graphen sowie geprüfte Deployment- und Rollback-Identitäten geschützt. Das Entfernen überholter Images erfordert außerdem eine öffentliche Ankündigungsfrist, einen aktuellen vollständigen Deployment-Schutz und einen unveränderten Bereinigungsplan. Der erfolgreiche Lauf eines Inventars allein beweist nicht, dass irgendetwas gelöscht wurde.

Die Veröffentlichung eines Images ist nur ein Teil eines Releases. Die Tests, Herkunftsnachweise, Upgrade-Wege und das dokumentierte Verhalten im Fehlerfall ermöglichen einen sicheren langfristigen Betrieb.

## Vom Container zum echten Netzwerk

[Shinobi Relays](https://relays.brokenbotnet.com/) ist die öffentliche Übersicht der Infrastruktur, die ich betreibe. Das aktuelle Inventar enthält {{< project-stat key="bridges" >}} obfs4-Bridges und {{< project-stat key="public-relays" >}} öffentliche Relays in {{< project-stat key="countries" >}} Ländern, {{< project-stat key="autonomous-systems" >}} autonomen Systemen und auf {{< project-stat key="platforms" >}} Betriebssystemfamilien. Im Dashboard stehen {{< project-stat key="ipv6-enabled" >}} für IPv6 konfigurierte Relays und Bridges. Um zu prüfen, ob diese Wege von außen erreichbar bleiben, sind öffentliche Onionoo-Daten und privates Bridge-Monitoring nötig.

Der [Quellcode von Shinobi Relays](https://github.com/r3bo0tbx1/shinobi-relays) kommt bewusst ohne Abhängigkeiten aus. Relay-Karten, Summen, Filter und Verteilungsübersichten werden aus einem einzigen Daten-Array erzeugt statt aus mehreren von Hand synchronisierten Abschnitten.

Die beabsichtigte Konfiguration wird vom beobachteten Zustand getrennt. Ein Rechner wird nicht allein deshalb als aktiver Guard dargestellt, weil in seiner Konfiguration `guard` steht. Der Online-Zustand, die Konsens-Flags sowie die Zeiten der ersten und letzten Sichtung kommen von Tors Onionoo-Dienst. Nur das Netzwerk kann bestätigen, was das Netzwerk gerade sieht.

Vielfalt ist hier wichtiger als die bloße Zahl der Instanzen. Zwanzig Relays bei einem einzigen Provider, in einem einzigen Rechtsraum oder auf demselben Betriebssystem teilen dieselben Ausfalldomänen. Ziel ist Infrastruktur, die nützlich bleibt, wenn eine dieser Domänen ausfällt.

## Unabhängige Überprüfung

Die Flotte hat auch eine unabhängige Seite bei [1AEO Metrics](https://web.archive.org/web/20260717141247/https://metrics.1aeo.com/relays.brokenbotnet.com/). Sie prüft die öffentlichen Relays anhand von Tor-Daten, statt meinem Inventar zu vertrauen. Ihr Bericht validiert den AROI- und CIISS-v3-Kontakteintrag, den Nachweis der Relay-Familie, geografische und Netzwerkvielfalt, Plattformen, Betriebszeit und gemessene Bandbreite.

In der Datenmomentaufnahme vom 17. Juli 2026 sieht und validiert 1AEO alle sechzehn öffentlichen Relays erfolgreich. Die acht Bridges fehlen mit Absicht, da Bridges im öffentlichen Konsens nicht aufgeführt sind.

{{< post-figure src="images/posts/tor-relays-project/1aeo-independent-validation.png" alt="Kontakt- und Netzwerkübersicht von 1AEO, die alle sechzehn öffentlichen Relays für relays.brokenbotnet.com an fünfzehn Standorten validiert" class="post-figure--wide" >}}
Die am 17. Juli 2026 gespeicherte 1AEO-Ansicht validiert sämtliche öffentlichen Relays. Mein Dashboard dokumentiert die vorgesehene Infrastruktur; Onionoo und 1AEO zeigen, was das öffentliche Tor-Netzwerk überprüfen kann.
{{< /post-figure >}}

Auch diese Nachweise haben Grenzen. Öffentliche Metriken können weder die private Erreichbarkeit von Bridges, die Qualität von Sicherungen und die Unabhängigkeit der Provider noch eine gemeinsame Upstream-Verwaltungsebene hinter zwei unterschiedlich benannten Diensten belegen.

## Was ich durch den Betrieb gelernt habe

Durch den Betrieb des Projekts achte ich heute auf andere Dinge:

- **Ein Status „unhealthy“ behebt das Problem nicht.** Docker meldet den fehlgeschlagenen Healthcheck, startet den Container aber nicht automatisch neu. Ein Betreiber, ein Monitoring-System oder ein Orchestrator muss noch entscheiden, was als Nächstes geschieht.
- **Die Herkunft der Konfiguration ist wichtig.** Eine eingebundene Datei und aus der Umgebung erzeugte Konfiguration können sich identisch verhalten, bis sie es nicht mehr tun. Der Betreiber sollte feststellen können, welcher Weg zum laufenden Zustand geführt hat.
- **Deklarierte Rollen sind keine Konsens-Flags.** Ein als Guard-Kandidat konfiguriertes Relay ist erst dann ein aktiver Guard, wenn die Directory Authorities das bestätigen.
- **Flottenvielfalt ist wichtiger als Flottengröße.** Provider, Netze, Rechtsräume, Plattformen und Adressfamilien sind sämtlich betriebliche Abhängigkeiten.
- **Automatisierung sollte Belege hinterlassen.** Tests, Herkunftsnachweise von Images, SBOMs, Release Notes und Daten aus dem öffentlichen Netzwerk sind nützlicher als ein grüner Publish-Job allein.

In der nächsten Phase geht es nicht darum, jede denkbare Option hinzuzufügen. Es geht um lückenloseres Monitoring, weniger voneinander abweichende Metadaten, sicherere Upgrades, verständlicheres Feedback für Betreiber und Dokumentation, die mit dem tatsächlichen Verhalten des Images im Einklang bleibt.

Quellcode, Deployment-Anleitungen, Vorlagen und der Issue-Tracker befinden sich im [tor-guard-relay](https://github.com/r3bo0tbx1/tor-guard-relay)-Repository. Die damit betriebene Infrastruktur ist auf Shinobi Relays und unabhängig davon bei 1AEO sichtbar.

Tor braucht mehr Kapazität, doch Kapazität allein ist nicht das Ziel. Es kommt auf vielfältige Infrastruktur an, die sorgfältig, transparent und langfristig betrieben wird.

## Quellen

[^privacy-guides]: Privacy Guides, [„Why Privacy Matters“](https://web.archive.org/web/20260716061824/https://www.privacyguides.org/en/basics/why-privacy-matters/).
[^solove]: Daniel J. Solove, [„Why Privacy Matters Even if You Have ‘Nothing to Hide’“](https://web.archive.org/web/20260704211435/https://www.chronicle.com/article/why-privacy-matters-even-if-you-have-nothing-to-hide/), *The Chronicle of Higher Education*.
[^un-privacy]: Menschenrechtsrat der Vereinten Nationen, [„The Right to Privacy in the Digital Age“](https://web.archive.org/web/20260504060931/https://www.ohchr.org/sites/default/files/HRBodies/HRC/RegularSessions/Session27/Documents/A.HRC.27.37_en.pdf), A/HRC/27/37.
[^schneier]: Bruce Schneier, [„Q&A with Bruce Schneier“](https://web.archive.org/web/20230605025904/https://www.schneier.com/news/archives/2009/02/qa_with_bruce_schnei_1.html).
[^mcintyre]: Supreme Court der Vereinigten Staaten, [*McIntyre v. Ohio Elections Commission*, 514 U.S. 334 (1995)](https://web.archive.org/web/20260630123542/https://supreme.justia.com/cases/federal/us/514/334/).
[^federalist-papers]: Library of Congress, [„Federalist Papers: Primary Documents in American History“](https://web.archive.org/web/20260422063417/https://guides.loc.gov/federalist-papers).
[^udhr]: Vereinte Nationen, [„Universal Declaration of Human Rights, Article 12“](https://web.archive.org/web/20260713200629/https://www.un.org/en/about-us/universal-declaration-of-human-rights#article-12).
[^tor-purpose]: Roger Dingledine, [„Re: Tor and the National Security Letters“](https://archive.torproject.org/websites/lists.torproject.org/pipermail/tor-talk/2005-February/005029.html), Mailinglistenarchiv des Tor Projects.
[^snowden]: The Guardian, [„Edward Snowden: NSA Reform in the US Is Only the Beginning“](https://web.archive.org/web/20260425013735/https://www.theguardian.com/us-news/2015/may/22/edward-snowden-nsa-reform).
[^tor-circumvention]: Tor Project, [„Unblocking Tor“](https://support.torproject.org/tor-browser/circumvention/unblocking-tor/).
[^docker-restart]: Docker, [„Start Containers Automatically“](https://web.archive.org/web/20260706103641/https://docs.docker.com/engine/containers/start-containers-automatically/).
[^family-id-guide]: Tor Project, [„Relay Family IDs“](https://web.archive.org/web/20260515152914/https://community.torproject.org/relay/setup/post-install/family-ids/).
