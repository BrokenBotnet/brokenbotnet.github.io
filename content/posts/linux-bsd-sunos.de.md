---
title: "Tor-Relays unter Linux, BSD und SunOS betreiben"
seo_title: "Tor-Relays auf Linux, BSD und SunOS betreiben"
date: 2026-04-07
lastmod: 2026-12-18T22:13:00+09:00
description: "Wie ich Tor unter Debian, Alpine, FreeBSD, OpenBSD, NetBSD, DragonFlyBSD, MidnightBSD und OmniOS baue, neu starte und wiederherstelle."
summary: "Ein NetBSD-chroot, zwei Routingtabellen unter MidnightBSD und eine Berechtigungsprüfung unter FreeBSD, die scheiterte, weil ich Root war."
image: "images/posts/linux-bsd-sunos/cover.jpg"
image_alt: "Eine schwarze Katze schläft auf drei Monitoren, die einen Pinguin, den BSD-Daemon und eine aufgehende Sonne zeigen"
thumbnail: "images/posts/linux-bsd-sunos/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "linux", "BSD", "MidnightBSD", "SunOS", "operations", "self-hosting"]
toc: true
draft: false
---

Unter FreeBSD führte ich als Root eine Konfigurationsprüfung aus und Tor meldete, dass es nicht auf sein Datenverzeichnis zugreifen könne. Das Verzeichnis gehörte `_tor`, genau wie ich es vorgesehen hatte. Ich hatte das Dienstkonto bei der Prüfung nicht berücksichtigt.

Unter NetBSD lieferten drei Starteinstellungen zwei verschiedene Antworten. Die letzte Einstellung verwies auf 0.4.9.17. Der Prozess, der die ganze Zeit munter weitergelaufen war, hinkte um zwei Patch-Versionen hinterher.

Solche Dinge halte ich mir inzwischen schriftlich fest. Sobald eine neue Tor-Version erscheint, muss ich wissen, welche Binärdatei läuft, welche nach einem Neustart gestartet wird und wo das betreffende Relay seine Schlüssel aufbewahrt.

{{< post-figure src="images/posts/linux-bsd-sunos/cover.jpg" alt="Eine schwarze Katze schläft auf drei Monitoren, die einen Pinguin, den BSD-Daemon und eine aufgehende Sonne zeigen" class="post-figure--wide" >}}
Die Katze ist für MidnightBSD.
{{< /post-figure >}}

## Wo ich zuerst nachschaue

Diese Verzeichnisstrukturen verwende ich bei [Shinobi Relays](https://relays.brokenbotnet.com/). Ein Build aus Quellcode, ein Paket oder ein lokales Startskript kann dieselben Dateien an unterschiedlichen Orten ablegen. Vor einem erneuten Build prüfe ich den laufenden Dienst und sein effektives Datenverzeichnis.

| Plattform | Dienst | Tor-Benutzer | torrc | Daten / Schlüssel |
| --- | --- | --- | --- | --- |
| Debian | `systemd` | `debian-tor` | `/etc/tor/torrc` | `/var/lib/tor` (`keys/`) |
| Alpine | Docker | `tor` (UID 100) | `/etc/tor/torrc` | `/var/lib/tor` (`keys/`) |
| FreeBSD | `service` / rc.d | `_tor` | `/usr/local/etc/tor/torrc` | `/var/db/tor` |
| OpenBSD | `rcctl` | `_tor` | `/etc/tor/torrc` | `/var/tor` |
| NetBSD | rc.d | `tor` | `/usr/pkg/etc/tor/torrc` | `/var/db/tor`, `/var/chroot/tor/keys` |
| DragonFlyBSD | rc.d | `_tor` | `/usr/local/etc/tor/torrc` | `/var/db/tor` |
| MidnightBSD | rc.d | `tor` | `/usr/local/etc/tor/torrc` | `/var/lib/tor` |
| OmniOS / SunOS | SMF | `tor` | `/usr/local/etc/tor/torrc` | `/var/lib/tor` |
{class="platform-paths-table"}

## Linux · Wem gehört der Prozess?

Meine Debian-Relays laufen unter `systemd` als `debian-tor`. Auf Alpine betreibe ich [Tor Guard Relay]({{< relref path="posts/tor-relays-project.md" lang="en" >}}) in Docker unter dem Benutzer `tor`. In der Tabelle sehen die Pfade identisch aus. Auf Alpine liegen diese Pfade innerhalb des Containers.

Beim Austausch eines Containers überprüfe ich, welches Volume unter `/var/lib/tor` eingebunden ist. Ein neuer, scheinbar völlig intakter Container mit einem leeren Datenverzeichnis kann fröhlich eine neue Identität erstellen. Auf diese Weise festzustellen, dass man das falsche Volume eingebunden hat, ist ausgesprochen unangenehm.

Unter Debian überprüfe ich den Startbefehl der Unit und die ausführbare Datei hinter der laufenden PID. Ich baue die neue Version, während das bestehende Relay noch Verkehr weiterleitet. Der Neustart kann warten, bis die neue Binärdatei ihre Konfigurationsprüfung bestanden hat.

## FreeBSD · Unter dem richtigen Benutzer prüfen {#freebsd--check-as-the-right-user}

Auf [ShinobiKaimon](https://metrics.1aeo.com/relay/0EEE0B1EED5E35E1E3F2575CD0AFF160925FA63F/) meldete der Paketmanager, dass Tor auf 0.4.9.11 festgesetzt war. Ich war gerade dabei, 0.4.9.18 aus dem Quellcode zu kompilieren. Beide Aussagen ergaben Sinn, sobald ich mir die ausführbare Datei im rc.d-Dienst ansah.

Danach kam der eingangs erwähnte Berechtigungsfehler. Eine Änderung der Besitzrechte hätte eine funktionierende Konfiguration kaputtgemacht. Es war wesentlich sinnvoller, die von mir manuell übergebenen Argumente mit denen zu vergleichen, über die der Dienst `_tor` als Benutzer auswählt.

## OpenBSD · Wo der Benutzerwechsel stattfindet

Mein OpenBSD-Build liegt unter `/usr/local/bin` und liest `/etc/tor/torrc`. Hier enthält die Konfiguration selbst `User _tor`. Ich führe die Prüfung über `doas` aus und lasse Tor dieselben Benutzer- und Gruppenwechsel vornehmen, die beim Start stattfinden. Startet man die Prüfung bereits als unprivilegierter Benutzer, kann sie bei diesem Wechsel scheitern.

Ich verwalte den Dienst mit `rcctl`. Die PID-Datei liegt auf diesem Rechner unter `/var/tor`.

## NetBSD · Was würde tatsächlich wiederhergestellt?

Das rc.d-Skript von [ShinobiHishoken](https://metrics.1aeo.com/relay/5F926760730D0229C2F2D16D0DE0E8A3C2682ED1/) legte nahe dem Anfang einen Befehl fest, las die lokale Konfiguration und setzte später einen anderen Befehl. Selbst die Statusprüfung des Dienstes widersprach dem laufenden Prozess. Ich unterbrach das Upgrade an dieser Stelle, um den laufenden Befehl mit dem Startskript zu vergleichen.

Für die Wiederherstellung war `/var/chroot/tor/keys` das wichtigere Detail. Bei einer Sicherung ausschließlich von `/var/db/tor` wären mir die Schlüssel entgangen, die ich zur Bewahrung von Hishokens Fingerabdruck benötigte.

## DragonFlyBSD · IPv6 nach einem Neustart wiederbekommen

Für Build-Abhängigkeiten nutze ich Ravenports und kompiliere Tor aus dem Quellcode. Ein Großteil der Verzeichnisstruktur unterscheidet sich kaum von FreeBSD. Die Unterschiede zeigten sich, als ich versuchte, einen IPv6-Tunnel beim Systemstart wiederherzustellen.

Auf diesem Host verwendet der Route-Befehl `-inet6`. Ich halte die Tunnelkonfiguration in einem eigenen Startskript fest und prüfe die Route nach einem Neustart erneut. Eine Schnittstelle, die ich von Hand aktiviert habe, sagt mir wenig darüber, was beim nächsten Start des VPS passiert.

## MidnightBSD · Zwei Routingtabellen für Kuma {#midnightbsd--two-routing-tables-for-kuma}

[ShinobiKuma](https://metrics.1aeo.com/relay/576E77EE584906041FF504592E5C51EE471707A2/) lief früher unter Debian. Unter MidnightBSD wollte ich, dass Tor den Hurricane-Electric-Tunnel nutzt, während der Host die Routen seines Providers beibehält. Ich legte sie in getrennten Routingtabellen ab, die auf diesem System FIBs heißen.

| Routingtabelle | Wofür ich sie verwende |
| --- | --- |
| FIB 0 | Die normalen IPv4- und IPv6-Standardrouten des Hosts |
| FIB 1 | Die für Tor ausgewählte Routingtabelle einschließlich des IPv6-Tunnels |

Nach einem Upgrade kontrolliere ich die FIB des **laufenden Tor-Prozesses**. Würde ich etwas aus meiner Login-Shell heraus anpingen, würde ich nur die Standardroute des Hosts testen.

Für 0.4.9.18 gab es bei `mport` keine Paketaktualisierungen für mich. Mein Build aus Quellcode benötigte weiterhin einen expliziten OpenSSL-Präfix, weil ich eine statische OpenSSL-Einbindung vorgesehen hatte. Nach dem erfolgreichen Build konnten die ersten Statusprüfungen unmittelbar nach dem Neustart den neuen Prozess noch nicht bestätigen. Dann erschien er unter `tor`, mit einem Listener auf jeder Adresse. Ich behielt die vorherige Dienstdatei, bis ich den neuen Prozess und seine Routen überprüft hatte.

## OmniOS · Dem SMF-Dienst folgen

Auf [ShinobiShishi](https://metrics.1aeo.com/relay/A24D263E817AA29F4E1F210AC519EF590DB443CD/) beginne ich mit zwei Befehlen.

```sh
svcs -p svc:/network/tor:default
svcprop -p start/exec svc:/network/tor:default
```

Der erste liefert mir den Dienstzustand und die PID. Der zweite sagt mir, was die Service Management Facility starten soll. Ein `tor --version` über diesen Pfad verrät mir, was auf der Festplatte liegt. Habe ich die Datei gerade ersetzt, muss ich weiterhin prüfen, wann der Prozess gestartet wurde und was er beim Start protokolliert hat.

Bei diesem Build halte ich mir auch Notizen zu `gtar`, `gmake` und den Bibliothekssuchpfaden fest. Das erspart mir die erneute Suche, wann immer ich mich wieder vor eine illumos-Shell setze.

## Was ich außerhalb von Tor prüfe

Ich trenne die Administration vom Konto, unter dem Tor läuft. Auf den Alpine-Rechnern übernimmt der Host SSH und die Firewall. Der Container braucht nur Schreibzugriff auf seine eigenen Laufzeitdateien, Protokolle und Daten. Wenn sich die Docker-Portzuordnungen ändern, ist das ein Grund, den Host erneut von außen zu prüfen.

Zur Paketfilterung nutze ich PF unter FreeBSD, DragonFlyBSD und OpenBSD, NPF unter NetBSD und IPFilter unter OmniOS. IPv6 prüfe ich separat. Eine funktionierende IPv4-Regel sagt mir nichts darüber, welche Dienste über IPv6 erreichbar sind.

## Was ich zusammen mit den Sicherungen aufbewahre

Ich dokumentiere den alten Fingerabdruck, die Dienstdefinition, die Speicherorte der Identitäts- und Familienschlüssel und wie sich die vorherige ausführbare Datei wiederherstellen lässt. Die Sicherungen sind verschlüsselt und liegen außerhalb des Relays. Wenn möglich, überprüfe ich die signierte Quellprüfsumme und führe den Build vor dem Wartungsfenster aus. Bevor ich eine Identität in eine andere Installation verschiebe, stoppe ich den alten Prozess.

Danach prüfe ich den Bootstrap, stelle über jede angekündigte Adresse eine Tor-Verbindung her und vergleiche den Fingerabdruck. Ich suche in den Verzeichnissen nach dem neuen Deskriptor und überprüfe ihn nach einem Neustart erneut. Der [Quellupdate-Bot]({{< relref path="posts/tor-source-update.md" lang="en" >}}) pflegt die festgelegte Tor-Quelle des Containerprojekts. Die nativen Upgrades nehme ich weiterhin separat vor.

## Wie sich die Flotte verändert hat {#how-the-fleet-has-changed}

Diese beiden Screenshots vom Juli 2026 habe ich aufgehoben, weil sich sechs Betriebssysteme damals nach einer großen Zahl anfühlten. Bei jedem erneuten Build weiß ich den Rat des Tor Projects, ein System zu wählen, auf dem ich mich auskenne, mehr zu schätzen.[^tor-platform-diversity]

<div class="post-figure-pair">
{{< post-figure src="images/posts/linux-bsd-sunos/aroi-champion-rankings.png" alt="Die AROI Champion Rankings zeigen acht Platzierungen für relays.brokenbotnet.com, darunter den ersten Platz bei Diversity All-Rounder und OS Polyglot" >}}
Acht AROI-Champion-Platzierungen für relays.brokenbotnet.com, darunter der erste Platz bei der Gesamtvielfalt und der Betriebssystemvielfalt.
{{< /post-figure >}}
{{< post-figure src="images/posts/linux-bsd-sunos/aroi-os-polyglot-ranking.png" alt="Die AROI-Tabelle OS Polyglots führt relays.brokenbotnet.com mit sechs unterschiedlichen Betriebssystemen auf Platz eins" >}}
In dieser Momentaufnahme setzt die OS-Polyglots-Rangliste relays.brokenbotnet.com bei der Plattformvielfalt auf Platz eins.
{{< /post-figure >}}
</div>

Am 13. Dezember zählte die [1AEO-Betreiberseite](https://web.archive.org/web/20261213062956/https://metrics.1aeo.com/relays.brokenbotnet.com/) bereits zehn Betriebssysteme. Ich habe darüber geschrieben, [wie ich Tor unter Haiku, GNU/Hurd und SerenityOS zum Laufen bekam]({{< relref path="posts/haiku-hurd-serenity.md" lang="en" >}}), einschließlich des einen Mals, als Tor einen Test beendete, während ich mich aus dem Gastsystem ausgesperrt hatte.

Am 18. Dezember 2026 führten [1AEOs Tabellen](https://metrics.1aeo.com/misc/aroi-leaderboards#platform_breadth) 15 von Tor gemeldete Plattformnamen auf. Der Unterschied liegt in [den fünf Namen auf den Relay-Karten]({{< relref path="posts/shinobi-utsusemi.md" lang="en" >}}#the-other-four-icons). Für Upgrades pflege ich weiterhin Notizen für zehn Betriebssysteme.

{{< post-figure src="images/posts/linux-bsd-sunos/os-polyglots-2026-12-18.png" alt="OS Polyglots am 18. Dezember 2026. Shinobi Relays belegt mit 15 Plattformnamen und 236,8 Mbit/s Bandbreitenkapazität Platz eins." class="post-figure--terminal" >}}
OS Polyglots, 18. Dezember 2026. Drei der 17 öffentlichen Relays meldeten Linux. Jedes der anderen 14 meldete einen anderen Plattformnamen.
{{< /post-figure >}}

{{< post-figure src="images/posts/linux-bsd-sunos/non-linux-powerhouses-2026-12-18.png" alt="Non-Linux Powerhouses am 18. Dezember 2026. Shinobi Relays belegt mit 14 als Nicht-Linux eingestuften Einträgen den dritten Platz." class="post-figure--terminal" >}}
Sowohl in der dritten als auch in der vierten Zeile steht eine 14. Diese Tabelle zählt Relays, während die darüber unterschiedliche Namen zählt.
{{< /post-figure >}}

{{< post-figure src="images/posts/linux-bsd-sunos/diversity-2026-12-18.png" alt="Diversity All-Rounders am 18. Dezember 2026. Platz eins mit 88 Punkten, 16 Ländern, 15 Plattformnamen, 12 autonomen Systemen und 17 Relays." class="post-figure--terminal" >}}
Die [Vielfaltspunktzahl]({{< relref path="posts/diversity-first.md" lang="en" >}}) blieb bei 88 von 100 Punkten. Die Relays waren weiterhin auf dieselben 16 Länder und zwölf autonomen Systeme verteilt.
{{< /post-figure >}}

## Quellen

[^tor-platform-diversity]: Tor Project, [„Technical Considerations: Choosing an Operating System“](https://web.archive.org/web/20260520034931/https://community.torproject.org/relay/technical-considerations/).

- Tor Project, [„How to Verify Tor Source Code“](https://web.archive.org/web/20260611184227/https://support.torproject.org/little-t-tor/getting-started/verifying/#bsd-linux)
- Tor Project, [„Expectations for Relay Operators“](https://web.archive.org/web/20260529215252/https://community.torproject.org/policies/relays/expectations-for-relay-operators/)
