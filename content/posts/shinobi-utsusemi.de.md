---
title: "ShinobiUtsusemi und die Zikade am Ahornbaum"
seo_title: "ShinobiUtsusemi, eine Zikadenhülle und ein Tor-Relay"
date: 2026-12-18T17:35:00+09:00
lastmod: 2026-12-19T09:49:23+09:00
description: "Die Geschichte hinter ShinobiUtsusemi, von einem Sommergewand in der Geschichte vom Prinzen Genji bis zu einer kleinen goldenen Zikade auf ShinobiKaedes Relay-Karte."
summary: "Vor tausend Jahren ließ Utsusemi ein Sommergewand zurück. Am Freitagmorgen tauchte ihr Name in einem Tor-Deskriptor auf."
image: "images/posts/shinobi-platforms/cover.png"
image_alt: "Eine goldene Zikade neben ihrer verlassenen Hülle auf einem Röhrenmonitor, der eine leuchtende Zwiebel zeigt, umrahmt von roten Ahornblättern"
thumbnail: "images/posts/shinobi-platforms/cover.png"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "Shinobi", "operations"]
toc: true
draft: false
---

Das kleinste Detail auf [ShinobiKaedes Relay-Karte](https://relays.brokenbotnet.com/#B05A4E4A) verdient wohl die längste Erklärung. Es ist die kleine goldene Zikade neben **ShinobiUtsusemi**.

Kaede (楓) bedeutet Ahorn. Wer im Sommer einmal genauer auf einen Baumstamm schaut, entdeckt dort vielleicht eine trockene braune Hülle, die sich noch immer an der Rinde festklammert und am Rücken aufgeplatzt ist. Die Zikade, die ihr entstiegen ist, macht womöglich drei Bäume weiter einen unglaublichen Lärm.

Ein japanisches Wort für diese leere Hülle ist [*utsusemi* (空蝉)](https://kotobank.jp/word/%E7%A9%BA%E8%9D%89-440813).

{{< post-figure src="images/posts/shinobi-platforms/cover.png" alt="Eine goldene Zikade und ihre leere Hülle auf einem alten Monitor inmitten von Ahornblättern" class="post-figure--wide" >}}
Ein Ahorn für Kaede. Eine Hülle für Utsusemi.
{{< /post-figure >}}

## Das Sommergewand

Anfang des elften Jahrhunderts schrieb Murasaki Shikibu am japanischen Kaiserhof die [*Geschichte vom Prinzen Genji*](https://afe.easia.columbia.edu/special/japan_600ce_genji.htm). Das dritte Kapitel heißt *Utsusemi*.

In einer Szene betritt Genji nachts das Zimmer einer Frau. Sie schlüpft davon und lässt ein dünnes Sommergewand zurück. Später schreibt Genji ein Gedicht, in dem er das Gewand mit der Hülle vergleicht, die eine Zikade nach der Häutung zurücklässt.

Mir gefällt, dass wir sie bis heute unter dem Namen dessen kennen, was sie damals zurückgelassen hat.

Wenn ihr eine Minute habt, schaut euch [Ebina Masaos Farbholzschnitt zu diesem Kapitel](https://allenartcollection.oberlin.edu/objects/37750/the-shell-of-the-locust-utsusemi-from-the-tale-of-genji) an. Er hat sich für eine frühere Szene entschieden, in der Utsusemi gerade Go spielt und Genji das Spiel heimlich beobachtet.

## Ein kleines eigenes BSD

**ShinobiUtsusemi ist meine eigene Vorstellung einer schlanken, auf Sicherheit ausgerichteten BSD-Distribution für Tor-Relays.** Bei der Konzeption orientierte ich mich an den kleinsten VPSen, die ich miete. Ich wollte private Builds, eigene, nicht quelloffene Verwaltungswerkzeuge und die Freiheit, Tor weiterhin direkt aus dem Upstream-Quellcode zu kompilieren.

*Wenn jemand Zugriff auf das Konto bekommt, unter dem Tor läuft, was kann diese Person dann ändern, bevor ich es bemerke?*

Diese Frage bestimmte die Standardeinstellungen. In meinem Entwurf darf Tor in sein Datenverzeichnis schreiben. Es kann seine Konfiguration lesen und die Tor-Binärdatei ausführen, sollte aber keines von beiden bearbeiten dürfen. Das Konto erhält keine Login-Shell und auch kein Mitspracherecht darüber, welches System beim nächsten Start geladen wird.

<figure class="post-figure">
  <div class="boot-sketch">
    <div class="boot-sketch__title">ShinobiUtsusemi <span>Boot-Konzept</span></div>
    <div class="boot-sketch__slots">
      <div><b>A</b><strong>Letztes funktionierendes Image</strong>Schreibgeschützt: BSD + Tor</div>
      <div><b>B</b><strong>Signiertes Update</strong>Schreibgeschützt: BSD + Tor</div>
    </div>
    <div class="boot-sketch__check">
      <strong>Vor dem Start von Tor</strong>
      Image-Signatur überprüfen, dann Daten-Volume und Relay-Identität prüfen.
      <span>Bei Fehlern abbrechen</span>
    </div>
    <div class="boot-sketch__account">
      <strong>Tor · eigenes Benutzerkonto</strong>
      <div><b>Nur lesen</b>Binärdatei und Konfiguration</div>
      <div><b>Lesen und schreiben</b>Relay-Schlüssel und Zustandsdaten</div>
    </div>
  </div>
  <figcaption>Beide Images können das Relay starten. Die Schlüssel liegen auf einem separaten Volume und bleiben beim Image-Wechsel unverändert.</figcaption>
</figure>

Das Image würde ich außerhalb des Relays bauen und signieren, sodass der Compiler und der Signaturschlüssel nicht auf dem VPS liegen müssen. Während A läuft, beschreibt ein separater Updater B. Der Bootloader versucht einmal, B zu starten. Bestätigt das neue System keinen erfolgreichen Start, greift der nächste Start wieder auf A zurück.

Knifflig wird es, wenn der Rechner einwandfrei startet, das Daten-Volume aber fehlt. Genau diesen Fall würde ich als Erstes testen. Ich möchte mich anmelden und das Einhängen des Volumes korrigieren können, während Tor gestoppt bleibt. Das Letzte, was ich um drei Uhr morgens sehen möchte, ist ein schönes grünes „Running“ neben dem falschen Fingerabdruck.

Auch dieser Aufbau hat seine Grenzen. Tor benötigt weiterhin Zugriff auf seine im Betrieb verwendeten Schlüssel. Ein erneuter Start von A macht einen kopierten Schlüssel nicht wieder geheim.

## Freitagmorgen auf Kaede

Am Freitag erschien der Name Utsusemi in Kaedes Tor-Deskriptor. Der Ahorn hatte der Zikade einen Platz zum Sitzen gegeben.

Am 18. Dezember bestand [ShinobiKaede](https://metrics.1aeo.com/relay/B05A4E4AEB2E5AD92CF882D57162F9EDAAA51815/) sowohl seine IPv4- als auch seine IPv6-Erreichbarkeitsprüfung. Eine Sekunde später schloss Tor den Bootstrap ab. Um 05:15 Uhr UTC enthielt der [Server-Deskriptor](https://spec.torproject.org/dir-spec/server-descriptor-format.html) die Zeile, auf die ich gewartet hatte.

`platform Tor 0.4.9.18 on ShinobiUtsusemi`

In [Onionoo](https://metrics.torproject.org/onionoo.html) suchte ich nach demselben Fingerabdruck. Hier ist die Kurzfassung der Abfrage.

```bash
fp=B05A4E4AEB2E5AD92CF882D57162F9EDAAA51815
curl -fsS "https://onionoo.torproject.org/details?lookup=$fp" |
  jq '{relays_published, platform: .relays[0].platform}'
```

```json
{
  "relays_published": "2026-12-18 04:00:00",
  "platform": "Tor 0.4.9.18 on Linux"
}
```

Keine Zikade. Dann fiel mir die Uhrzeit auf. Die Momentaufnahme von 04:00 Uhr UTC war schon über eine Stunde alt, als Kaede seinen Deskriptor veröffentlichte. So sah es in der Momentaufnahme um 06:00 Uhr UTC aus.

```json
{
  "relays_published": "2026-12-18 06:00:00",
  "platform": "Tor 0.4.9.18 on ShinobiUtsusemi"
}
```

Beim nächsten Mal schaue ich zuerst auf die vier Ziffern der Uhrzeit und erst dann auf die vierzig des Fingerabdrucks xD

## Die anderen vier Symbole {#the-other-four-icons}

Kaede behielt seinen Nickname und seinen Fingerabdruck. Die ersten acht Zeichen dieses Fingerabdrucks führen nun direkt zu seiner Karte. Zusammen mit der Zikade kamen vier weitere Symbole hinzu.

[Busouge](https://relays.brokenbotnet.com/#CA7E23C4) und [Houou](https://relays.brokenbotnet.com/#7E87EC2F) bilden ein interessantes Paar. [QNX](https://qnx.software/en) und [Redox](https://www.redox-os.org/) verwenden beide einen Mikrokernel. Das eine kommt aus der Welt der Echtzeitsysteme. Das andere ist ein in Rust geschriebenes Unix-ähnliches Betriebssystem.

Die Raute auf [Hasus Karte](https://relays.brokenbotnet.com/#586AD06C) steht für [Apache NuttX](https://nuttx.apache.org/), ein Echtzeitbetriebssystem für eingebettete Geräte. Und die Katze auf [Washis Karte](https://relays.brokenbotnet.com/#9F085BE2) steht für [Sortix](https://sortix.org/). Mein Lieblingsdetail bei Sortix ist, dass die Website des Projekts auf Sortix selbst läuft.

## Kaede ohne Root starten

Unter [FreeBSD]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}}#freebsd--check-as-the-right-user) führte ich einmal Tors Konfigurationsprüfung als Root aus und erhielt eine Fehlermeldung zum Datenverzeichnis. Es gehörte `_tor`, genauso wie es sollte. Für die Prüfung hatte ich das falsche Konto verwendet.

Auf Kaede führt dieselbe unprivilegierte Benutzerkennung sowohl `tor --verify-config` als auch das Relay selbst aus. Ich prüfte außerdem, ob [no new privileges](https://www.kernel.org/doc/html/latest/userspace-api/no_new_privs.html) aktiviert war. Wenn Tor ein anderes Programm startet, können ein setuid-Bit oder File Capabilities ihm dadurch keine zusätzlichen Privilegien verschaffen.

Ich verglich die Prüfsummen der Tor-Binärdatei, der Konfiguration und der Fingerabdruckdatei vor und nach dem Neustart am Freitag. Alle drei stimmten überein. Beide ORPorts bestanden um 05:15:34 Uhr UTC ihre Selbsttests.

## Wo die Zikade als Nächstes auftauchte {#where-the-cicada-turned-up-next}

Am 18. Dezember erfasste [1AEO](https://metrics.1aeo.com/relays.brokenbotnet.com/) alle fünf Namen. Dieselben 17 öffentlichen Relays kamen jetzt auf 15 unterschiedliche von Tor gemeldete Plattformnamen. Die Flotte umfasste nach wie vor zehn Host-Betriebssysteme.

{{< post-figure src="images/posts/shinobi-platforms/os-polyglots-top-three-2026-12-18.png" alt="1AEO OS Polyglots, 18. Dezember 2026. Shinobi Relays belegt mit 15 gemeldeten Plattformnamen den ersten Rang." class="post-figure--terminal" >}}
1AEOs Tabelle *Polyglot Legend* am 18. Dezember 2026. Die [vollständigen Ranglisten]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}}#how-the-fleet-has-changed) enthalten auch die Bandbreitenangaben.
{{< /post-figure >}}

{{< post-figure src="images/posts/shinobi-platforms/champion-rankings-2026-12-18.png" alt="Acht Ranglisten von 1AEO vom 18. Dezember 2026, darunter der erste Rang bei Diversity All-Rounder und OS Polyglot sowie der dritte bei Non-Linux Powerhouse." class="post-figure--terminal" >}}
Die [Betreiberseite](https://metrics.1aeo.com/relays.brokenbotnet.com/) führte uns weiterhin auf dem zweiten Platz für Jurisdiction Globetrotter und Frontier Builder. Bei Non-Linux Powerhouse ging es fünf Tage nach dem 13. Dezember vom siebten auf den dritten Platz.
{{< /post-figure >}}
