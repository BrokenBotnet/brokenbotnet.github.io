---
title: "Was ich beim Betrieb von Tor an fünfzehn Standorten gelernt habe"
seo_title: "Erfahrungen aus dem Betrieb von Tor-Relays an fünfzehn Standorten"
date: 2026-07-17
lastmod: 2026-07-17
description: "Betriebliche Erfahrungen aus dem Aufbau und der Wartung einer geografisch und technisch vielfältigen Tor-Relay-Flotte."
summary: "Eine größere Relay-Flotte vervielfacht nicht nur die Bandbreite. Auch die Zahl der Provider, Fehlerarten, Upgrade-Verfahren und die Verantwortung für korrekte Identitäten und Konfigurationen wachsen."
image: "images/posts/non-eu-relays/cover.jpg"
image_alt: "Ein Globus aus Messing mit leuchtenden Punkten steht neben einem Kompass mit Blick auf einen belebten Hafen"
thumbnail: "images/posts/non-eu-relays/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "operations", "infrastructure", "privacy"]
toc: true
draft: false
---

Das erste Tor-Relay fühlte sich an wie ein Server. Eine auf verschiedene Standorte, Provider, Netzwerke und Betriebssysteme verteilte Flotte fühlt sich eher an wie ein lebendiges System.

Shinobi Relays dokumentiert derzeit {{< project-stat key="nodes" >}} Relays und Bridges: {{< project-stat key="public-relays" >}} öffentliche Relays und {{< project-stat key="bridges" >}} Bridges an {{< project-stat key="countries" >}} Standorten, in {{< project-stat key="autonomous-systems" >}} autonomen Systemen und auf {{< project-stat key="platforms" >}} Plattformfamilien. Diese Zahlen beschreiben mein Inventar, keine einzelne Live-Messung des Netzwerks. Dahinter steckt jede Firewall, Paketquelle, Dienstverwaltung, jedes Dateisystemlayout, jede IPv6-Route, jeder Identitätsschlüssel, jede Provider-Richtlinie und jedes Wiederherstellungsverfahren.

Diese Infrastruktur erstreckt sich derzeit über 15 Standorte außerhalb der Europäischen Union: Japan, Südkorea, Singapur, Malaysia, Indonesien, Vietnam, Hongkong, Australien, Russland, die Türkei, Südafrika, Kanada, die Vereinigten Staaten, Mexiko und Brasilien.

<p class="relay-location-flags" aria-hidden="true">🇯🇵 <span>•</span> 🇰🇷 <span>•</span> 🇸🇬 <span>•</span> 🇲🇾 <span>•</span> 🇮🇩 <span>•</span> 🇻🇳 <span>•</span> 🇭🇰 <span>•</span> 🇦🇺 <span>•</span> 🇷🇺 <span>•</span> 🇹🇷 <span>•</span> 🇿🇦 <span>•</span> 🇨🇦 <span>•</span> 🇺🇸 <span>•</span> 🇲🇽 <span>•</span> 🇧🇷</p>

Der Umgang mit dieser Infrastruktur hat verändert, wie ich über den Betrieb von Tor nachdenke.

{{< post-figure src="images/posts/non-eu-relays/cover.jpg" alt="Ein Globus aus Messing mit leuchtenden Punkten steht neben einem Kompass mit Blick auf einen belebten Hafen" class="post-figure--wide" >}}
Eine Relay-Flotte wird ausfallsicherer, wenn Standorte, Netzwerke, Plattformen und betriebliche Abhängigkeiten nicht alle denselben Ausfallursachen ausgesetzt sind.
{{< /post-figure >}}

## Das Inventar ist nicht gleich dem Zustand des Netzwerks

Mein Inventar beschreibt, was ich betreiben möchte. Es erfasst Relay-Namen, Rolle, Adresse, Provider, Land, Betriebssystem und Familienmitgliedschaft. Das ist für die Wartung notwendig, beweist aber nicht, was das Tor-Netzwerk aktuell sieht.

Der beobachtete Zustand stammt aus dem Netzwerk. Ein öffentliches Relay kann korrekt konfiguriert und dennoch offline, unerreichbar oder nicht im Konsens vertreten sein oder noch auf ein bestimmtes Flag warten. Ein als Guard-Kandidat konfiguriertes Relay ist erst dann ein Guard, wenn die Directory Authorities ihm dieses Flag zuweisen. Bridges fehlen absichtlich im öffentlichen Konsens. Bei ihnen ist die Sichtbarkeit wiederum anders geregelt.

Deshalb hält Shinobi Relays die konfigurierten Rollen und den Onionoo-Zustand getrennt. Ein Dashboard sollte nicht die Absicht eines Betreibers in eine Aussage über das Live-Netzwerk verwandeln.

## Warum der Blick über Europa hinaus?

Wer auch außerhalb der etablierten europäischen Hosting-Märkte sucht, kann die geografische Verteilung des Netzwerks und die Vielfalt seiner Rechtsräume erweitern. Das gilt aber nur, wenn der neue Standort auch eine relevante Abhängigkeit verändert.

Eine geografische Bezeichnung ist keine eigenständige Ausfalldomäne. Mehrere Relays an verschiedenen Standorten können immer noch dasselbe autonome System, Upstream-Netzwerk, Provider-Konto oder dieselben Automatisierungs-Zugangsdaten teilen. Die Differenz zwischen {{< project-stat key="countries" >}} aufgeführten Standorten und {{< project-stat key="autonomous-systems" >}} autonomen Systemen in meinem eigenen Inventar ist eine gute Erinnerung daran: Auf der Landkarte kann etwas verteilter aussehen, als es bei Routing und Verwaltung tatsächlich ist.

Deshalb sehe ich einen Standort außerhalb Europas als Ausgangspunkt für weitere Fragen, nicht als Beweis für Vielfalt. Entscheidend ist, ob das Relay ein neues Netz, einen Provider, der die Rolle erlaubt, eine wartbare Plattform und verlässliche Routen hinzufügt sowie ein Wiederherstellungsverfahren besitzt, das ich tatsächlich umsetzen kann.

<div class="post-figure-pair post-figure-pair--equal">
{{< post-figure src="images/posts/non-eu-relays/aroi-frontier-builders.png" alt="Die AROI-Rangliste Frontier Builders führt relays.brokenbotnet.com auf Platz drei für den Betrieb von Relays in selten vertretenen Ländern" >}}
Eine [AROI-Momentaufnahme](https://web.archive.org/web/20260717142108/https://metrics.1aeo.com/misc/aroi-leaderboards.html#frontier_builders) vom Juli 2026 setzt Shinobi Relays bei der Abdeckung selten vertretener Länder auf Platz drei. Die Rangliste ist eine Momentaufnahme und kann sich mit dem öffentlichen Netzwerk ändern.
{{< /post-figure >}}
{{< post-figure src="images/posts/non-eu-relays/aroi-jurisdiction-globetrotters.png" alt="Die AROI-Rangliste Jurisdiction Globetrotters führt relays.brokenbotnet.com mit Relays in fünfzehn Nicht-EU-Ländern auf Platz zwei" >}}
Dieselbe Momentaufnahme setzt Shinobi Relays bei der Verteilung über Nicht-EU-Rechtsräume auf Platz zwei, entsprechend den fünfzehn in diesem Artikel dokumentierten Standorten.
{{< /post-figure >}}
</div>

## Die Identität ist der Teil, der überleben muss

Ein ausgefallener Container lässt sich ersetzen. Ein ausgefallener Server lässt sich wieder aufsetzen. Eine Relay-Identität sollte beides überstehen, sofern eine Wiederherstellung möglich ist.

Der wichtige Zustand steckt nicht im Image oder der Paketinstallation. Entscheidend ist das Datenverzeichnis mit der Relay-Identität und bei einer Familie mit dem Familienschlüssel. Geht dieser Zustand verloren, entsteht ein neuer Fingerabdruck und ein neuer Zeitpunkt der ersten Sichtung. Das Ersatz-Relay verliert außerdem die bisherige Stabilitätsgeschichte des ursprünglichen Relays und muss erst wieder die Voraussetzungen für Flags wie Guard oder HSDir erfüllen, sofern diese für seine Rolle relevant sind.

Meine Prioritäten bei der Datensicherung beginnen deshalb mit:

1. Relay-Identitätsschlüsseln.
2. Happy-Families-Schlüsseln.
3. Der effektiven `torrc` und ihrer Quelle.
4. Notizen zum Provider, zur Adressierung, Firewall und Wiederherstellung.
5. Monitoring-Kontext, um ein wiederhergestelltes von einem anderen Relay unterscheiden zu können.

Eine Sicherung, die noch nie wiederhergestellt wurde, beruht weiterhin auf einer Annahme. Der Speicherort und die Besitzrechte der wiederhergestellten Schlüssel sind genauso wichtig wie das Archiv selbst.

## Das Ergebnis vereinheitlichen, nicht jeden Host

Linux, die BSD-Familie und SunOS haben keine einheitliche Dienstverwaltung, kein identisches Privilegienmodell, keinen identischen Paketaufbau und keine gemeinsamen Dateisystemkonventionen. Anleitungen, die vom Gegenteil ausgehen, werden schnell unzuverlässig.

Einheitliche Betriebsziele bringen mehr als identische Befehle:

- Tor läuft unter einem eigenen, unprivilegierten Konto.
- Das Datenverzeichnis ist persistent und hat die korrekten Besitzrechte.
- Die Konfiguration wird vor einem Neustart geprüft.
- Die erforderlichen Ports sind erreichbar.
- Die Zeitsynchronisierung funktioniert.
- Die Protokolle bleiben aussagekräftig, ohne Nutzeraktivitäten offenzulegen.
- Identitäts- und Familienmaterial sind gesichert.

Unter Debian betrifft das womöglich `systemd` und `/var/lib/tor`. OpenBSD verwendet `rcctl` und `/var/tor`. Bei NetBSD können sich Identitätsschlüssel in `/var/chroot/tor/keys` befinden. OmniOS nutzt SMF und kann einen Fehler als Dienstzustand `maintenance` anzeigen. Das Ziel bleibt gleich, doch die Betriebsanleitung muss das Betriebssystem berücksichtigen.

## IPv6 ist eine betriebliche Abhängigkeit

Jeder aktuelle Shinobi-Relay-Eintrag ist für IPv6 konfiguriert. Das ist nicht gleichbedeutend mit der Behauptung, jede Route sei zu jedem Zeitpunkt von außen erreichbar. Öffentliche Relays lassen sich über Onionoo und externe Prüfungen kontrollieren. Bridges benötigen ein privates Monitoring, das ihre Adressen nicht preisgibt.

Natives Provider-IPv6 und getunneltes IPv6 fallen unterschiedlich aus. Eine Route kann unmittelbar funktionieren und nach einem Neustart verschwinden. Ein Tunnel kann existieren, bevor seine Schnittstelle bereit ist. Ein Provider kann ein Präfix delegieren, aber ein bestimmtes Gateway voraussetzen. Ein Dienst kann starten, bevor seine erwartete Adresse verfügbar ist.

Die dauerhaft aussagekräftige Prüfung lautet nicht „Antwortet diese Adresse gerade?“, sondern:

- Ist die Adresse nach einem Neustart wieder vorhanden?
- Startet Tor erst, wenn das Netzwerk bereit ist?
- Ist der ORPort über beide Adressfamilien extern erreichbar?
- Enthält der veröffentlichte Deskriptor die beabsichtigte Adresse?
- Verhindert die Konfiguration, dass Tor an eine Adresse gebunden wird, die der Host gar nicht besitzen kann?

Die Fehler waren innerhalb der Flotte nicht gleich. Einige Hosts benötigten eine persistente Wiederherstellung von Tunneln und Routen. Bei NetBSD mussten Sicherungen die Identitätsschlüssel innerhalb eines chroot berücksichtigen. OmniOS zeigte Störungen über den SMF-Zustand `maintenance` statt über eine systemd-Unit an. Auf den Debian-Hosts lief Tor teils unter Verwaltung des Hosts, teils unter Containerverwaltung. Entsprechend unterschieden sich auch die Verantwortlichkeiten für Upgrades. Diese Unterschiede sind der betriebliche Preis der Vielfalt und der Grund, weshalb eine einzige kopierte Betriebsanleitung nicht ausreicht, um jeden Host sicher abzudecken.

## Monitoring braucht klare Zuständigkeiten

Zustandsdaten sind Belege, keine Fehlerbehebung. Ein Alarm ist nur dann sinnvoll, wenn er bei einer Person oder einem System ankommt, die darauf reagieren können.

Bei jedem Relay möchte ich mindestens vier Zustände unterscheiden:

1. Der Dienstprozess läuft.
2. Die Konfiguration bleibt gültig.
3. Tor hat den Bootstrap abgeschlossen und sein ORPort ist erreichbar.
4. Das Netzwerk beobachtet das öffentliche Relay weiterhin wie erwartet.

Dabei handelt es sich um unterschiedliche Ausfalldomänen. Durch den Neustart eines Containers lassen sich weder ein abgelaufenes Provider-Konto, eine fehlende Route, ein gesperrter Port noch fehlerhafte Familienmetadaten beheben.

Der dritte Zustand benötigt außerdem zwei verschiedene Belege. Tors lokales Protokoll kann über den ORPort-Selbsttest Auskunft geben, während eine externe Prüfung den öffentlichen Verbindungsweg testet. Keines der beiden Ergebnisse sollte stillschweigend an die Stelle des anderen gesetzt werden.

## Vielfalt erhöht den Aufwand und verringert gemeinsame Risiken

Ein anderes Land oder Betriebssystem zu verwenden ist nicht automatisch sinnvoll. Das neue Relay sollte eine relevante gemeinsame Abhängigkeit verringern. Ein anderer Anbietername kann immer noch auf einen Wiederverkäufer desselben Netzes verweisen. Ein anderes Land kann weiterhin über denselben Upstream angebunden sein. Ein zweites Betriebssystem kann neue Wartungsrisiken schaffen, wenn niemand es versteht.

Das Tor Project fördert die Vielfalt an Standorten und autonomen Systemen, weil Konzentration das Netzwerk weniger ausfallsicher macht.[^technical-considerations] Seine Anforderungen an Betreiber betonen zudem die Sicherheit der Nutzer, die Pflege einer funktionierenden Kontaktadresse, die Vermeidung unverhältnismäßiger Kontrolle und den transparenten Betrieb von Relays als Verantwortung gegenüber der Öffentlichkeit.[^operator-expectations]

Die Lehre daraus ist nicht, jede Vielfaltsstatistik zu maximieren. Es geht darum, gemeinsame Ausfallursachen zu verstehen und dann dort Kapazität hinzuzufügen, wo sich das Risiko tatsächlich verändert.

Die öffentliche Momentaufnahme kann Fingerabdrücke, Flags, autonome Systeme, beobachtete Verfügbarkeit und gemessene Bandbreite nachweisen. Sie kann weder die private Erreichbarkeit von Bridges und durchgeführte Wiederherstellungstests noch die Trennung von Provider-Konten oder eine gemeinsame Verwaltungsebene hinter zwei unterschiedlich benannten Diensten belegen.

## Was ich einem neuen Flottenbetreiber raten würde

Beginnt mit einem Relay und dokumentiert es gut. Lernt, wie es in Relay Search erscheint, wie lange es bis zur Vergabe von Flags dauert, wie sich Aktualisierungen verhalten, wo seine Identität liegt und wie euer Provider mit Missbrauchsmeldungen umgeht. Fügt erst ein weiteres hinzu, wenn für das erste ein Wiederherstellungsverfahren existiert, dem ihr vertraut.

Automatisierung wird wertvoll, wenn sie Belege erhält. Sie sollte zeigen, was geändert wurde, das Ergebnis prüfen und genügend Kontext hinterlassen, damit ein Mensch einen Fehler verstehen kann. Das Ziel ist keine möglichst große Zahl unbeaufsichtigter Server. Es geht um eine Infrastruktur, die ihren Nutzen behalten kann, ohne dass dabei die Sorgfalt verloren geht.

Das habe ich beim Betrieb an fünfzehn Standorten gelernt: Skalierung bemisst sich nicht an der Zahl, die das Dashboard anzeigt. Sie bemisst sich an der Zahl unabhängiger Versprechen, die ich weiterhin einhalten kann.

## Quellen

[^technical-considerations]: Tor Project, [„Technical Considerations“](https://web.archive.org/web/20260520034931/https://community.torproject.org/relay/technical-considerations/).
[^operator-expectations]: Tor Project, [„Expectations for Relay Operators“](https://web.archive.org/web/20260529215252/https://community.torproject.org/policies/relays/expectations-for-relay-operators/).
