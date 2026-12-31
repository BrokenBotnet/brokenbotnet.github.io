---
title: "Wie ich Tor Guard Relay auf dem neuesten Stand halte"
seo_title: "Tor Source Update · Tor-Versionen für Tor Guard Relay prüfen"
date: 2026-12-13T11:00:00+09:00
description: "Wie Tor Source Update Tor 0.4.9.18 entdeckte, das Quellarchiv authentifizierte und acht veröffentlichte Images prüfte, bevor es einen Pull Request eröffnete."
summary: "Tor 0.4.9.18 erschien auf dem Distributionsserver, bevor ich es auf der Downloadseite sah. Mein Bot hatte eine Änderung von zwei Zeilen zur Prüfung vorbereitet."
image: "images/posts/tor-source-update/cover.jpg"
image_alt: "Ein Aufziehroboter betrachtet ein Zwiebelsiegel durch eine Lupe"
thumbnail: "images/posts/tor-source-update/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "Docker", "GitHub Actions", "automation", "self-hosting"]
toc: true
draft: false
---

Als ich nach Tor 0.4.9.18 suchte, stand auf der Downloadseite noch die vorherige Version. Dabei lagen das [Quellarchiv](https://dist.torproject.org/tor-0.4.9.18.tar.gz), seine [Prüfsumme](https://dist.torproject.org/tor-0.4.9.18.tar.gz.sha256sum) und die [Signatur dieser Prüfsumme](https://dist.torproject.org/tor-0.4.9.18.tar.gz.sha256sum.asc) bereits auf dem Distributionsserver.

Genau dort schaut mein Bot nach. Das Ergebnis war [Pull Request #218](https://github.com/r3bo0tbx1/tor-guard-relay/pull/218). Die [gesamte Änderung](https://github.com/r3bo0tbx1/tor-guard-relay/commit/4c341f22c8e642acbcc18adb71d2274347919652) bestand aus zwei Zeilen in `build/tor/source.json`. Die Version wechselte von 0.4.9.17 auf 0.4.9.18 und die SHA-256-Prüfsumme änderte sich. Der Fingerabdruck des Signaturschlüssels blieb unverändert.

{{< post-figure src="images/posts/tor-source-update/cover.jpg" alt="Ein kleiner Aufziehroboter untersucht ein zwiebelförmiges Wachssiegel" class="post-figure--wide" >}}
Zwei Zeilen, die ich früher von Hand aktualisiert habe.
{{< /post-figure >}}

## Warum ich angefangen habe, die Upstream-Versionen zu prüfen

Bis zu [Tor Guard Relay v2.2.1]({{< relref path="posts/v2.2.1.md" lang="en" >}}) musste ich darauf warten, dass das benötigte Tor-Paket in Alpine erschien. Inzwischen baue ich Tor für jede Alpine-Basis direkt aus dem Upstream-Quellcode. Damit kam eine neue Aufgabe hinzu: Sobald Tor eine neue Version veröffentlichte, musste ich das mitbekommen, prüfen, wer sie signiert hatte, und die Datei aktualisieren, auf die sämtliche Builds zugreifen.

[**Tor Source Update**](https://github.com/apps/tor-source-update) ist die GitHub-App, die im Pull Request auftaucht. Die eigentlichen Prüfungen liegen im Repository. Man kann sie sich auch ansehen, ohne die App zu installieren.

{{< post-figure src="images/posts/tor-source-update/github-app.png" alt="Die GitHub-App Tor Source Update führt Prüfungen signierter Versionen, Schutz vor Downgrades und einen einzelnen Pull-Request-Entwurf auf" class="post-figure--terminal" >}}
Die App eröffnet und aktualisiert den Entwurf. Die Freigabe kommt weiterhin von mir.
{{< /post-figure >}}

## Welche Datei hat Tor signiert?

Der [zeitgesteuerte Workflow](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/.github/workflows/security.yml) läuft alle sechs Stunden, jeweils 23 Minuten nach der vollen Stunde. Ich kann ihn auch manuell auslösen. Die regelmäßige Prüfung sucht nach der höchsten stabilen vierteiligen Versionsnummer auf [dist.torproject.org](https://dist.torproject.org/). Vorabversionen lässt sie aus, und meistens hat sie nichts zu tun.

Ein Blick auf das Ende des Dateinamens lohnt sich. Bei dieser Version endet es auf `.tar.gz.sha256sum.asc`. Die Signatur gilt für die Prüfsummendatei. Das Archiv selbst muss noch geprüft werden.

1. Der [Verifier](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/build/tor/source.py) importiert die öffentlichen Release-Schlüssel, die ich im Repository aufbewahre, in einen temporären GnuPG-Schlüsselbund. Das automatische Abrufen von Schlüsseln ist deaktiviert.
2. Er überprüft die Signatur und gleicht den vollständigen Fingerabdruck des Signaturschlüssels mit den zugelassenen Signaturschlüsseln ab. Taucht ein neuer Schlüssel auf, muss ich ihn anhand von [Tors Anleitungen zur Verifizierung](https://support.torproject.org/little-t-tor/getting-started/verifying/) überprüfen.
3. Er sucht in der authentifizierten Prüfsummendatei den Eintrag mit exakt dem Namen des Archivs. Dann berechnet er den Hash des heruntergeladenen Archivs und vergleicht beide Werte.

Der Builder wiederholt die Prüfung anhand der zuvor freigegebenen, festgelegten Quelldaten, bevor er den Quellcode entpackt. Eine erfolgreiche Prüfung am Dienstag sagt mir nichts darüber, was ein neuer Builder am Freitag heruntergeladen hat.

## Warum acht Images für ein Update prüfen?

Angenommen, im Repository steht 0.4.9.17 und der Bot findet 0.4.9.18. Wenn eines der Images, die Nutzer bereits herunterladen, 0.4.9.19 enthält, könnte das Zusammenführen dieser Änderung bei ihnen einen Downgrade bewirken.

Das [Update-Skript](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/scripts/release/update-tor-source.py) prüft Docker Hub und GitHub Container Registry. Beide stellen Stable- und Edge-Images für AMD64 und ARM64 bereit. Das ergibt acht Prüfungen.

Das Skript löst jedes Image auf seinen Digest auf und prüft die darin enthaltene Tor-Version. Kann es nicht alle acht überprüfen oder findet es in einem davon eine neuere Tor-Version, wird der Änderungsvorschlag an dieser Stelle abgebrochen. Beide Kanäle verwenden dieselbe festgelegte Tor-Quelle. Das Wort *edge* bezieht sich auf die Alpine-Basis.

## Was mein Daumen nach oben bewirkt

Der Bot hält einen Entwurf auf `build/tor-source-update` offen. Ich lese das Upstream-Changelog und die Hinweise für Relay-Betreiber. Wenn ich mit der Änderung zufrieden bin, reagiere ich auf den Freigabekommentar des Bots für diese konkrete Revision mit 👍.

Ein Daumen nach oben auf die PR-Beschreibung reicht nicht. Die Reaktion einer anderen Person ebenso wenig. Aktualisiert der Bot den Entwurf auf eine neuere Version, muss ich diese Revision erneut prüfen.

Beim nächsten zeitgesteuerten oder manuellen Durchlauf überprüft die [Merge-Logik](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/scripts/release/propose-tor-update.py) die Freigabe, die vorgeschriebenen Prüfungen und den genauen Commit, den sie zusammenführen soll. Sobald alles übereinstimmt, kennzeichnet sie den Entwurf als bereit und führt einen Squash-Merge durch.

## Was ändert sich an einem laufenden Relay?

Wenn ich den PR zusammenführe, passiert mit einem laufenden Container erst einmal nichts. Der [Release-Workflow](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/.github/workflows/release.yml) baut und testet die Images, bevor er sie veröffentlicht. Ich kann eine aktualisierte Tor-Version bereitstellen, ohne den Git-Release-Tag des Projekts zu verschieben.

Anschließend muss ich das aktualisierte Image nach wie vor herunterladen und den Container mit seinem bestehenden Daten-Volume neu erstellen. Bei einem Container namens `onion-relay` sind es diese beiden Dinge, die ich danach prüfe.

```sh
docker exec onion-relay tor --version
docker exec onion-relay cat /usr/share/tor/source.json
```

Der erste Befehl gibt die installierte Tor-Version aus. Der zweite zeigt die Quellversion, die Prüfsumme und den Signaturschlüssel an, die der Build verwendet hat.

Der Bot hat 0.4.9.18 für mich gefunden. Das Wochenende habe ich trotzdem damit verbracht, es unter BSD zu bauen. Wie er sich um [meine übrigen Relays]({{< relref path="posts/haiku-hurd-serenity.md" lang="en" >}}) kümmern kann, habe ich ihm noch nicht beigebracht.
