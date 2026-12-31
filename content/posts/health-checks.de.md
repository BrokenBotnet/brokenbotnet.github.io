---
title: "Sicherere Container-Healthchecks für Tor-Relays entwickeln"
seo_title: "Sicherere Docker-Healthchecks für Tor-Relays entwickeln"
date: 2026-01-31
lastmod: 2026-10-30
description: "Was ein Healthcheck für ein Tor-Relay nachweisen kann, was nicht, und wie man verhindert, dass Monitoring betriebliche Fehler verdeckt."
summary: "Ein grüner Containerstatus ist nicht gleichbedeutend mit einem gesunden Relay. Sinnvolle Healthchecks bleiben auf eine klare Aufgabe beschränkt, liefern Belege und überlassen die Wiederherstellung dem dafür zuständigen System."
image: "images/posts/health-checks/cover.jpg"
image_alt: "Ein gelber Inspektionsroboter entdeckt ein abgezogenes Ethernetkabel neben einem Tor-Server mit grünen Statusanzeigen"
thumbnail: "images/posts/health-checks/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "docker", "monitoring", "health-checks", "operations"]
toc: true
draft: false
---

{{< release-update page="posts/v2.2.1" label="Tor Guard Relay v2.2.1 ist erschienen" >}}mit Tor 0.4.9.15+. Die Bridge- und Exit-Prüfungen lesen nun die effektive Konfiguration einschließlich der mit %include eingebundenen Dateien. Die Erreichbarkeit teste ich weiterhin von außerhalb des Netzwerks.{{< /release-update >}}

Kaum ein Begriff hat im Containerbetrieb so viele Bedeutungen wie „healthy“.

Ein Container kann laufen, während Tor eine ungültige Konfiguration hat. Tor kann laufen, während der Bootstrap feststeckt. Auch nach erfolgreichem Bootstrap kann der ORPort eines Relays aus dem Internet unerreichbar sein. Ein öffentliches Relay kann erreichbar sein, obwohl es im Konsens fehlt.

Eine einzige grüne Anzeige kann nicht all diese Ebenen nachweisen.

{{< post-figure src="images/posts/health-checks/cover.jpg" alt="Ein gelber Inspektionsroboter entdeckt ein abgezogenes Ethernetkabel neben einem Tor-Server mit grünen Statusanzeigen" class="post-figure--wide" >}}
Ein sinnvolles Zustandsmodell unterscheidet zwischen lokalen Konfigurationsprüfungen, Prozesszustand, Bootstrap, Erreichbarkeit, Konsens und Monitoring-Signalen.
{{< /post-figure >}}

## Mit einer klar abgegrenzten Aufgabe beginnen

Der Docker-Healthcheck in tor-guard-relay prüft, ob der konkrete Tor-Prozess läuft und ob seine aktive Konfiguration vorhanden, lesbar und nicht leer ist und `tor --verify-config` erfolgreich durchläuft. Die Prüfung des konkreten laufenden Prozesses wurde mit v2.2.0 eingeführt; früher wurde lediglich die Konfiguration geprüft.

Das Image führt diese Prüfung alle fünf Minuten aus, mit einem Timeout von 15 Sekunden, einer Anlaufzeit von 30 Sekunden und drei Wiederholungsversuchen:

```dockerfile
HEALTHCHECK --interval=5m --timeout=15s --start-period=30s --retries=3 \
  CMD /usr/local/bin/healthcheck.sh
```

Das Skript prüft den lokalen Prozess und die Gültigkeit der Konfiguration. Ob das Netzwerk ein funktionierendes Relay sieht, kann es nicht feststellen. Bootstrap, Betriebsbereitschaft und externe Erreichbarkeit bleiben eigenständige Beobachtungen.

Gerade diese enge Aufgabenbeschreibung macht das Ergebnis verständlich. Sie bedeutet aber auch, dass man das Ergebnis nicht als Beleg für Erreichbarkeit oder den Zustand im Konsens ausgeben darf.

`tor --verify-config` hat seine eigenen Grenzen. Es prüft die Konfiguration so, wie Tor sie einliest. Es weist nicht nach, dass alle zur Laufzeit benötigten Pfade dem richtigen Benutzer gehören, dass der laufende Prozess die neueste Datei geladen hat oder dass irgendein angekündigter Port aus dem Internet erreichbar ist.

## Docker repariert keinen Container mit fehlgeschlagenem Healthcheck

Docker erfasst den Zustand eines Containers, doch das Ergebnis `unhealthy` führt nicht automatisch zu einem Neustart. Eine Restart Policy greift, wenn der Containerprozess beendet wird. Für sich genommen löst eine solche Richtlinie bei einem fehlgeschlagenen Healthcheck keinen Neustart aus.

Diese Unterscheidung ist wichtig, weil Betreiber oft davon ausgehen, dass `--restart unless-stopped` beide Fälle abdeckt.

Das sicherere Modell sieht so aus:

- Der Entrypoint wird beendet, wenn der Tor-Prozess endet.
- Docker kann auf diesen Prozessausfall mit der konfigurierten Restart Policy reagieren.
- Der Healthcheck meldet Prozess- oder Konfigurationsfehler über den Containerstatus.
- Das Monitoring oder ein Orchestrator entscheidet, welche Reaktion ein fehlerhafter Zustand auslösen soll.

Es sollte klar benannt sein, welches System für die Wiederherstellung zuständig ist. Ansonsten gibt es einen Alarm, für den niemand verantwortlich ist.

## Den Zustand eines Relays auf mehreren Ebenen prüfen

Für mich ergibt sich der Relay-Zustand aus mehreren zusammenhängenden Prüfungen, nicht aus einer einzigen Kennzahl.

### Ebene 1: Konfiguration

Fragen:

- Ist die vorgesehene `torrc` vorhanden?
- Kann der Tor-Benutzer sie lesen?
- Ist sie nicht leer?
- Akzeptiert `tor --verify-config` sie?
- Wurde sie eingebunden oder aus Umgebungsvariablen erzeugt?

Diese Prüfung gehört unmittelbar zum Container, weil sie wenig Aufwand erfordert, deterministisch ist und keinen Netzwerkzugriff benötigt.

### Ebene 2: Prozess

Fragen:

- Läuft der Tor-Prozess?
- Ist er beendet und neu gestartet worden?
- Überwacht der Entrypoint noch den vorgesehenen Kindprozess?
- Hat der Container Beendigungssignale korrekt erhalten und weitergeleitet?

Fehler im Prozesslebenszyklus müssen sichtbar sein. Wenn nach dem Ende von Tor noch ein Wrapper-Prozess weiterläuft, wirkt der Container gesünder, als er tatsächlich ist.

### Ebene 3: Bootstrap und lokaler Zustand

Fragen:

- Hat Tor den Bootstrap zu 100 Prozent abgeschlossen?
- Welche Fehler oder Warnungen enthält das aktuelle Protokoll?
- Welcher Relay-Modus und welche Image-Version laufen?
- Welchen Fingerabdruck hat diese Instanz geladen?

tor-guard-relay stellt diese Informationen über das menschenlesbare Werkzeug `status` und die JSON-Ausgabe von `health` bereit:

```sh
docker exec tor-relay status
docker exec tor-relay health
```

JSON ist hier nützlich, weil das Monitoring die Felder direkt auswerten kann, ohne dekorative Terminalausgaben analysieren zu müssen.

Die aktuellen Felder für Bootstrap und ORPort-Selbsttest werden aus Tors Protokollen abgeleitet. Sie beschreiben, was Tor lokal gemeldet hat, nicht das Ergebnis einer neuen externen Prüfung.

Eine Monitoring-Ausgabe kann deshalb durchaus nützlich sein, ohne als vollständiger Nachweis zu gelten:

```json
{
  "status": "up",
  "bootstrap": 100,
  "reachable": "true",
  "fingerprint": "...",
  "config_source": "environment"
}
```

### Ebene 4: Externe Erreichbarkeit

Fragen:

- Kann ein anderes System den angekündigten ORPort erreichen?
- Funktioniert IPv6 unabhängig von IPv4?
- Haben sich Firewall, Provider-ACL, Route oder Tunnel geändert?

Diese Prüfung sollte außerhalb des Hosts durchgeführt werden. Wenn ein Server seinen eigenen Socket testet, beweist das nicht, dass der öffentliche Verbindungsweg funktioniert.

### Ebene 5: Beobachtungen aus dem Netzwerk

Bei öffentlichen Relays:

- Sieht Onionoo den Fingerabdruck?
- Läuft das Relay?
- Welche Konsens-Flags sind gesetzt?
- Wann wurde es erstmals und zuletzt gesehen?

Bei Bridges ist die öffentliche Sichtbarkeit im Konsens bewusst nicht gegeben. Das Monitoring muss diesen Unterschied berücksichtigen, statt Bridge-Kennungen oder Adressen offenzulegen.

## Neustartschleifen vermeiden, die Belege vernichten

Eine automatische Wiederherstellung kann Ausfallzeiten verkürzen. Sie kann aber auch aus einem klar erkennbaren Fehler einen wiederkehrenden machen.

Vor einem Neustart sollte man ausreichend Belege sichern, um folgende Fragen zu beantworten:

- Was ist fehlgeschlagen?
- Welche Konfigurationsquelle war aktiv?
- Welche Image-Version lief?
- Trat der Fehler erstmals nach einer Änderung am Host oder am Netzwerk auf?
- Ist derselbe Neustart bereits fehlgeschlagen?

Wenn eine begrenzte Anzahl von Prozessneustarts erforderlich ist, unterstützt Docker `on-failure:N`; ein Orchestrator kann eigene Wiederholungslimits und Wartezeiten vorgeben. Bei Prozessabbrüchen ist `unless-stopped` bewusst unbegrenzt. Unabhängig davon, welche Richtlinie zum Einsatz kommt, sind Alarmierung und die Aufbewahrung von Belegen wichtig. Ein abgelaufenes Kundenkonto, ein vom Provider gesperrter Port, eine fehlende IPv6-Route, ein beschädigtes Volume oder falsche Besitzrechte lassen sich nicht innerhalb des Containers beheben.

| Signal | Zuständiges System für die Reaktion |
| --- | --- |
| Der Tor-Prozess endet | Docker Restart Policy oder Orchestrator |
| Containerstatus wechselt auf unhealthy | Monitoring oder Orchestrator |
| Bootstrap bleibt hängen | Betreiber alarmieren und Protokolle untersuchen |
| Tor meldet fehlgeschlagenen ORPort-Selbsttest | Netzwerk und Firewall untersuchen |
| Externer ORPort-Test schlägt fehl | Host, Routing, Firewall oder Provider untersuchen |
| Öffentliches Relay verschwindet aus Onionoo | Untersuchung durch den Betreiber nach Berücksichtigung der Veröffentlichungsverzögerung |

## Prüfungen für den Fehlerfall entwerfen, nicht aus Optimismus

Ein sinnvoller Healthcheck sollte:

1. Eine klar dokumentierte Aufgabe prüfen.
2. Schnell und vorhersehbar abgeschlossen sein.
3. Den Zustand nicht verändern.
4. Soweit praktikabel, mit denselben Berechtigungen wie die eigentliche Anwendung laufen.
5. Eine aussagekräftige Fehlermeldung ausgeben.
6. Im innersten Prüfschritt auf externe Abhängigkeiten verzichten.
7. Umfangreichere Zustandsinformationen separat für das Monitoring bereitstellen.

Er sollte keinen Erfolg melden, nur weil eine PID existiert, das System reparieren, während er vorgibt, es lediglich zu beobachten, oder Ungewissheiten hinter einer einzigen „Healthy“-Anzeige verbergen.

Das Ziel ist nicht, jede Anzeige auf Grün zu bringen. Es geht darum, jeden Fehler so verständlich zu machen, dass das zuständige System darauf reagieren kann.

## Was diese Prüfungen nicht nachweisen

Eine gültige Konfiguration beweist keine Erreichbarkeit. Ein laufender Prozess beweist keinen abgeschlossenen Bootstrap. Ein lokaler Selbsttest beweist nicht, dass alle Wege aus dem öffentlichen Netz funktionieren. Die Sichtbarkeit in Onionoo ist kein Beweis dafür, dass sich dieselbe Identität aus einer Sicherung wiederherstellen lässt.

Zustandsberichte werden dann vertrauenswürdig, wenn jedes Signal seine klar abgegrenzte Bedeutung behält und dokumentiert ist, welches System darauf reagieren muss.

## Quellen

- [Monitoring-Leitfaden zu tor-guard-relay](https://web.archive.org/web/20260514132423/https://github.com/r3bo0tbx1/tor-guard-relay/blob/main/docs/MONITORING.md)
- [Healthcheck von tor-guard-relay](https://github.com/r3bo0tbx1/tor-guard-relay/blob/main/healthcheck.sh)
- [Dockerfile-Referenz zu `HEALTHCHECK`](https://web.archive.org/web/20260716140130/https://docs.docker.com/reference/dockerfile/#healthcheck)
- [Docker Restart Policies](https://web.archive.org/web/20260706103641/https://docs.docker.com/engine/containers/start-containers-automatically/)
