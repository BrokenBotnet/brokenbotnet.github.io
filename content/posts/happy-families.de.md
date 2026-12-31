---
title: "Von MyFamily zu Happy Families wechseln"
seo_title: "Tor-Relays von MyFamily zu Happy Families migrieren"
date: 2026-03-02
lastmod: 2026-10-30
description: "Wie Tors schlüsselbasiertes Happy-Families-Konzept fehleranfällige Fingerabdrucklisten ersetzt und wie sich die Umstellung vornehmen lässt, ohne die Integrität der Relay-Familie zu gefährden."
summary: "Bei MyFamily musste jedes Relay dieselbe ständig wachsende Fingerabdruckliste wiederholen. Happy Families ersetzt diese Verwaltungsarbeit durch eine gemeinsame kryptografische Familienidentität."
image: "images/posts/happy-families/cover.jpg"
image_alt: "Drei Aufziehcomputer versammeln sich um einen Messingschlüssel mit einer violetten Zwiebel als Griff"
thumbnail: "images/posts/happy-families/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "happy-families", "operations", "cryptography"]
toc: true
draft: false
---

{{< release-update page="posts/v2.2.1" label="Tor Guard Relay v2.2.1 ist erschienen" >}}mit Tor 0.4.9.15+. Die Upgrade-Prüfungen decken das Relay, seine Familie und seine Transportidentität ab. Offline-Master-Schlüssel sichere ich weiterhin getrennt vom Datenverzeichnis und der Konfiguration.{{< /release-update >}}

Wer nur ein Tor-Relay betreibt, benötigt keine Familienmetadaten. Sobald derselbe Betreiber mehrere Relays betreibt, sind sie erforderlich.

Tor-Clients müssen vermeiden, Relays unter der Kontrolle desselben Betreibers für mehrere Positionen in einem Circuit auszuwählen. Die Familienangaben liefern dem Netzwerk die Informationen, die es für diese Entscheidung braucht.

Jahrelang drückten Betreiber diese Beziehung mit `MyFamily` aus. Jedes Relay führte die Fingerabdrücke der anderen Relays auf, mit denen es zusammengehörte. Das funktionierte, aber der betriebliche Aufwand wuchs mit der Flotte.

{{< post-figure src="images/posts/happy-families/cover.jpg" alt="Drei Aufziehcomputer versammeln sich um einen Messingschlüssel mit einer violetten Zwiebel als Griff" class="post-figure--wide" >}}
Happy Families ersetzt die wiederholte Pflege von Fingerabdrucklisten durch eine gemeinsame, kryptografisch überprüfbare Familienidentität.
{{< /post-figure >}}

## Warum MyFamily so fehleranfällig wurde

Wenn ein Relay hinzukam, musste jedes andere Relay aktualisiert werden. Beim Entfernen eines Relays fiel dieselbe Arbeit erneut an. Ein fehlender Fingerabdruck oder eine veraltete Konfiguration konnte dazu führen, dass die Familie nur teilweise deklariert war.

Dieses Skalierungsproblem betraf auch die Verzeichnisdaten. Tor-Vorschlag 321 beschreibt, wie Fingerabdrucklisten quadratisch wachsen und einen erheblichen Teil der Relay-Deskriptoren beanspruchen.[^proposal-321]

Das betriebliche Problem war einfacher: Eine Familie sollte eine Identität sein, nicht zahlreiche Kopien einer Liste, die alle identisch bleiben müssen.

## Was Happy Families ändert

Happy Families führt einen kryptografischen Familienschlüssel ein. Jedes teilnehmende Relay weist seine Mitgliedschaft anhand dieser Familienidentität nach. Die Konfiguration enthält eine aus dem Schlüssel abgeleitete `FamilyId`.

Für Betreiber setzt dies Tor 0.4.9.2-alpha oder neuer voraus. Die erzeugte `FamilyId` ist Base64, kein Base32-Fingerabdruck in Großbuchstaben. Kleinbuchstaben und Zeichen wie `/` können gültige Bestandteile des Werts sein.[^family-id-guide]

Die Beziehung lautet nicht mehr „Hier sind sämtliche Fingerabdrücke, die ich nicht vergessen habe aufzulisten“, sondern „Dieses Relay verfügt über das Schlüsselmaterial dieser Familie und veröffentlicht ein überprüfbares Zertifikat.“

So entfällt der größte Teil der Verwaltung von Fingerabdrücken. Dafür kommt ein Geheimnis hinzu, das angemessen geschützt werden muss.

## Den Familienschlüssel wie Identitätsmaterial behandeln

Die Datei `.secret_family_key` gehört zu den Sicherungen der Relay-Identität, nicht in ein öffentliches Repository oder eine gewöhnliche Variable der Konfigurationsverwaltung.

Jedes teilnehmende Relay benötigt denselben Familienschlüssel und die dazugehörige `FamilyId`. Geht der Schlüssel verloren, muss eine neue Familienidentität erzeugt und der Austausch über die Flotte hinweg koordiniert werden. Wird der Schlüssel offengelegt, entsteht ein anderes Problem: Jemand mit diesem Schlüssel kann möglicherweise die Mitgliedschaft in der Familie geltend machen.

Meine Regeln lauten:

1. Den Schlüssel einmal erzeugen.
2. Eine Offline-Sicherung aufbewahren.
3. Den Schlüssel über einen geschützten Kanal übertragen.
4. Den Schlüssel mit restriktiven Besitz- und Zugriffsrechten speichern.
5. Dokumentieren, welche Relays ihn erhalten haben.
6. Nach der Verteilung den veröffentlichten Familienzustand prüfen.

## Den Schlüssel in tor-guard-relay erzeugen

Der Container enthält das Hilfswerkzeug `gen-family`, das Tors Befehl zur Schlüsselerzeugung aufruft:

```sh
docker exec tor-relay gen-family MyRelays
```

Das Werkzeug gibt die `FamilyId`-Zeile und den Pfad zum erzeugten Schlüssel aus. Der persistente Schlüssel liegt im Tor-Datenverzeichnis:

```text
/var/lib/tor/keys/MyRelays.secret_family_key
```

Um ihn an ein weiteres Relay zu verteilen, extrahiert man ihn in ein geschütztes temporäres Verzeichnis und verwendet einen sicheren Übertragungsweg:

```sh
umask 077
family_transfer_dir=$(mktemp -d)
docker cp tor-relay:/var/lib/tor/keys/MyRelays.secret_family_key "$family_transfer_dir/MyRelays.secret_family_key"
chmod 600 "$family_transfer_dir/MyRelays.secret_family_key"
```

Auf dem Ziel-Relay muss der Schlüssel im eigenen persistenten Tor-Daten-Volume liegen. Die Besitzrechte müssen mit dem Tor-Benutzer im Container übereinstimmen.

Diese Übertragungskopie ist unverschlüsseltes Schlüsselmaterial, keine verschlüsselte Sicherung. Nach erfolgreicher, überprüfter Übertragung sollte die temporäre Kopie entfernt werden. Zur Wiederherstellung sollte man das vollständige Verfahren zur verschlüsselten Erstellung, Prüfung und Wiederherstellung aus dem [Artikel zu v2.2.0](/2026/10/10/v2.2.0/#encrypted-recovery-belongs-beside-deployment) verwenden und die Entschlüsselungsidentität des Archivs separat aufbewahren. Nur um einen gemeinsamen Familienschlüssel zu verteilen, sollte man nicht die vollständige Identität eines anderen Relays wiederherstellen.

`gen-family --show` zeigt die lokalen Schlüsseldateien und die konfigurierte `FamilyId` an. Das dient der Kontrolle, ist aber kein unabhängiger kryptografischer Beweis, dass ein manuell eingetragener Wert vom angezeigten geheimen Schlüssel abgeleitet wurde.

## Eine schrittweise Migration

Ich bevorzuge eine schrittweise Umstellung gegenüber dem Austausch der gesamten Flotte auf einmal.

### 1. Die bestehende Familie erfassen

Jeden öffentlichen Relay-Fingerabdruck erfassen und bestätigen, dass die aktuellen `MyFamily`-Deklarationen übereinstimmen. Bei der Migration sollte keine bereits fehlerhafte Familienkonfiguration übernommen werden.

### 2. Identitäten und Konfiguration sichern

Die Identitätsschlüssel jedes Relays, seine effektive `torrc` und den neu erzeugten Familienschlüssel sichern. Bevor Änderungen vorgenommen werden, überprüfen, ob die Archive die erwarteten Dateien enthalten.

### 3. Den Familienschlüssel verteilen

Auf jedem teilnehmenden Relay denselben Schlüssel mit korrektem Pfad, Besitzer, Gruppe und Zugriffsmodus ablegen. Außerhalb des Containers unterscheiden sich die Dateisystemkonventionen, insbesondere zwischen Linux-, BSD- und SunOS-Hosts.

### 4. Die FamilyId hinzufügen

Auf jedem teilnehmenden Relay die exakt erzeugte Zeile eintragen:

```torrc
FamilyId <generated-family-id>
```

Der Name der Schlüsseldatei und die `FamilyId` müssen dieselbe Familie beschreiben.

### 5. MyFamily während des Übergangs beibehalten

tor-guard-relay kann beide Deklarationen in einer eingebundenen `torrc` beibehalten oder sie aus `TOR_FAMILY_ID` und `TOR_MY_FAMILY` erzeugen. `TOR_FAMILY_ID` akzeptiert exakt Tors 43 Zeichen langen Base64-Wert ohne Padding. Die alte Deklaration zu früh zu entfernen ist weniger sinnvoll, als beide für die vom Tor Project empfohlene Übergangszeit zu behalten.

### 6. Vor dem Fortfahren überprüfen

Ein Relay neu starten, seine Protokolle durchsehen und den lokalen Zustand prüfen:

```sh
docker exec tor-relay gen-family --show
docker exec tor-relay status
```

Danach überprüfen, was das Netzwerk veröffentlicht, bevor man zum nächsten Relay übergeht. Der Server-Deskriptor sollte `family-cert` enthalten, und Onionoo- oder Microdescriptor-Daten sollten die erwarteten `family_ids` ausweisen. Ein erfolgreicher Prozessneustart ist kein Beweis dafür, dass das Familienzertifikat korrekt im Netzwerk angekommen ist.

### 7. Schlüssel wechseln, ohne die Familie zu spalten

Auch der Wechsel des Familienschlüssels erfolgt schrittweise:

1. Den Ersatzschlüssel erzeugen.
2. Auf jedem beteiligten Relay die neue `FamilyId` neben der alten hinzufügen.
3. Mehrere Tage warten, damit sich Deskriptoren und Verzeichnisdaten im Netzwerk verbreiten können.
4. Bestätigen, dass beide Identitäten in der gesamten Flotte wie erwartet erscheinen.
5. Die alte Identität erst nach Abschluss der Verbreitung und Überprüfung entfernen.

Mehrere `FamilyId`-Zeilen während dieser Überschneidungsphase sind beabsichtigt. Würde man die alte Identität überall gleichzeitig ersetzen, entstünde eine vermeidbare Phase, in der sich die Relays über die Familienmitgliedschaft uneinig wären.[^family-id-guide]

## Fehlerfälle, auf die man vorbereitet sein sollte

- **Ein anderer Schlüssel auf einem Relay:** Die `FamilyId` kann gültig aussehen, während das Relay einer anderen kryptografischen Familie angehört.
- **Falsche Besitzrechte:** Tor kann den Schlüssel nicht lesen, obwohl er am vorgesehenen Pfad vorhanden ist.
- **Ein nicht persistenter Containerpfad:** Der Schlüssel geht beim Ersetzen des Containers verloren, weil er nie im persistenten Volume gespeichert wurde.
- **Erzwungenes Überschreiben:** Ein Ersatz des Familienschlüssels erfordert seine koordinierte Neuverteilung an sämtliche Relays.
- **Teilweise Umstellung:** In der Flotte gibt es vorübergehend Relays, die nur das alte Verfahren verwenden, und Mitglieder von Happy Families. Eine sorgfältige Überprüfung ist daher wichtig.
- **Nicht verifizierte lokale Anzeige:** `gen-family --show` kann bestätigen, was auf der Festplatte vorhanden ist, ohne nachzuweisen, dass jedes veröffentlichte Zertifikat dazu passt.

## Mehr als nur eine kürzere Konfiguration

Der wichtigste Vorteil besteht nicht darin, dass `FamilyId` kürzer als eine Fingerabdruckliste ist. Familienmitgliedschaft wird hier von einer wiederholt zu erledigenden Verwaltungsaufgabe des Betreibers zu einer überprüfbaren Identität.

Das begrenzt das Wachstum der Deskriptoren und verhindert eine ganze Klasse voneinander abweichender Konfigurationen. Gleichzeitig gewinnt der Umgang mit Schlüsseln an Bedeutung. Happy Families ist nur dann leichter zu pflegen, wenn der Familienschlüssel genauso sorgfältig behandelt wird wie die von ihm verknüpften Relay-Identitäten.

## Quellen

[^proposal-321]: Tor Project, [„Proposal 321: Better Performance and Usability for the MyFamily Option“](https://web.archive.org/web/20260623145223/https://spec.torproject.org/proposals/321-happy-families.html).
[^family-id-guide]: Tor Project, [„Relay Family IDs“](https://web.archive.org/web/20260515152914/https://community.torproject.org/relay/setup/post-install/family-ids/).
