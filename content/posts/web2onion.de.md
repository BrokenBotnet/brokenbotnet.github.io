---
title: "Web2Onion-dev/beta entwickeln: Onion-Mirrors als eigenständige Deployments betreiben"
seo_title: "Web2Onion-dev/beta: Zuverlässige statische Onion-Mirrors"
date: 2026-08-10
lastmod: 2026-08-10
description: "Warum ich Web2Onion-dev/beta entwickelt habe, was es für meine statischen Onion-Mirrors leistet, was ich als Nächstes teste und weshalb der Quellcode vorerst privat bleibt."
summary: "Eine statische Website über Tor bereitzustellen ist leicht. Ihren Onion-Mirror synchron, überprüfbar, wiederherstellbar und unter Kontrolle des Betreibers zu halten, ist das Problem, das Web2Onion-dev/beta lösen soll."
image: "images/posts/web2onion/cover.jpg"
image_alt: "Eine Miniaturpagode im Sonnenlicht erscheint unter einer Mondsichel in einem Messingspiegel"
thumbnail: "images/posts/web2onion/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "onion-service", "operations", "automation", "self-hosting", "privacy"]
toc: true
draft: false
---

Eine statische Website über Tor bereitzustellen ist einfach. Den Mirror wie Infrastruktur zu betreiben, ist es nicht.

Ein Onion-Dienst kann online sein und trotzdem den falschen Build ausliefern. Ein Deployment kann abgeschlossen sein, obwohl die generierten Dateien veraltete Clearnet-URLs enthalten. Eine Aktualisierung der Quellen kann auf der öffentlichen Website gelingen, während die Onion-Seite zurückbleibt. Ein Rollback nützt nichts, wenn das vorherige Release weder eindeutig identifiziert werden kann noch vertrauenswürdig ist.

Aus diesen Problemen entstand `Web2Onion-dev/beta`.

Das sind die privaten Werkzeuge, die ich derzeit für meine eigenen statischen Onion-Mirrors verwende. Es geht nicht einfach darum, eine Website hinter einer `.onion`-Adresse zu kopieren. Ich möchte, dass der Onion-Build aus einem bekannten Quellzustand hervorgeht, nur die von mir beabsichtigten Änderungen durchläuft, als vollständiges Release aktiviert wird und genügend Belege hinterlässt, um im Fehlerfall nachvollziehen zu können, was passiert ist.

{{< post-figure src="images/posts/web2onion/cover.jpg" alt="Eine Miniaturpagode im Sonnenlicht erscheint unter einer Mondsichel in einem Messingspiegel" class="post-figure--wide" >}}
Web2Onion-dev/beta behandelt den Onion-Mirror als eigenes, kontrolliertes Deployment: Quelle, Build, Validierung, Aktivierung und Wiederherstellung sind separate Schritte statt eines einzigen großen Kopiervorgangs.
{{< /post-figure >}}

## Der Mirror ist ein eigener Build

Die erste wichtige Unterscheidung: Ein Onion-Mirror entspricht nicht zwangsläufig dem Clearnet-Build unter einem anderen Hostnamen.

Broken Botnet enthält Links zwischen der Hauptseite, der Relay-Seite, Diensten des Tor Projects, Archiven, Schlüsseln, signierten Erklärungen, normalen Seiten und Seiten ohne JavaScript. Für einige davon sind Onion-Entsprechungen sinnvoll. Andere sollten genau in ihrer ursprünglichen, generierten Form erhalten bleiben.

Die Umwandlung in Onion-URLs braucht daher Kontext.

Eine gewöhnliche URL in generiertem Seiteninhalt kann berechtigterweise umgeschrieben werden. Dieselben Bytes innerhalb einer signierten Erklärung sind etwas anderes. Ihre Veränderung würde den Mirror nicht verbessern, sondern das Artefakt beschädigen.

`Web2Onion-dev/beta` trennt deshalb das Umschreiben während des Builds von der Darstellung bei einer Anfrage und hält die Richtlinie für diese Umwandlungen von der eigentlichen Deployment-Engine getrennt.

Diese Grenze ist mir wichtiger als das Ersetzen jeder sichtbaren Clearnet-URL.

Das Ziel ist ein Onion-Build, dessen Abweichungen beabsichtigt und nachvollziehbar sind.

## Aus einem Build sollte ein Release werden

Ich wollte auch nicht, dass die Produktivumgebung ein Verzeichnis ist, das sich unter den Füßen des Webservers nach und nach verändert.

Ein Web2Onion-Deployment erstellt ein Release, validiert es und macht es erst danach zum aktuellen Release. Das vorherige Release bleibt als Wiederherstellungspunkt nutzbar, anstatt vom neuen überschrieben zu werden.

Dadurch lassen sich einige Fragen leichter beantworten:

- Aus welchem Quellzustand entstand das, was ausgeliefert wird?
- Wurde der Onion-spezifische Build abgeschlossen?
- Welches Release ist aktiv?
- Gibt es ein älteres Release, das noch genutzt werden kann?
- Lässt sich der vorherige bekannte Zustand wiederherstellen, wenn die Validierung nach einem Deployment scheitert?

Ein Rollback bedeutet deshalb, ein bereits gebautes, geeignetes Release zu aktivieren. Es bedeutet nicht, die gestrige Version der Website neu zu bauen und zu hoffen, dass dabei dasselbe Ergebnis entsteht.

Die Onion-Identität liegt außerhalb dieses Lebenszyklus. Deployment, Bereinigung, Rollback, Aktualisierung und Wartung dürfen sie nicht unbedacht ersetzen oder löschen.

Ein Website-Release ist ersetzbar. Eine Onion-Identität nicht.

## Synchronisierung ist kein Deployment

Eine weitere Grenze ist der Unterschied zwischen dem Empfang neuer Quellen und einer Änderung in Produktion.

`Web2Onion-dev/beta` kann die von ihm verwalteten Quellrepositorys synchronisieren, sie mit dem aktiven Release abgleichen und feststellen, dass gar nichts geschehen muss.

Dieser Fall ohne Änderungen ist wichtig.

Wenn der Quellzustand der Produktivumgebung bereits entspricht, sollte eine automatische Abstimmung genau das feststellen können und dann aufhören. Bloß weil es einen geplanten Job gibt, muss nicht schon wieder ein neues Release entstehen.

Hat sich etwas geändert, ist dennoch auch eine erfolgreiche Synchronisierung kein Nachweis für einen intakten Mirror. Der daraus resultierende Build hat seine eigene Validierung, Aktivierung, Routenprüfung und sein eigenes Wiederherstellungsverfahren.

Das entspricht dem Problem, über das ich beim Relay-Monitoring geschrieben habe: Der Erfolg einer einzelnen Ebene darf nicht zum Beweis für sämtliche darüberliegenden Ebenen erklärt werden.

## Automatisierung braucht einen Punkt, an dem sie aufhört

Ich möchte, dass die Mirrors Änderungen an den Quellen folgen, ohne dass ich sie jedes Mal manuell neu bauen muss. Ich möchte nicht, dass dadurch ein GitHub-Workflow uneingeschränkte Befugnisse über den Server erhält.

Der öffentliche Deployment-Workflow von Broken Botnet zeigt einen Teil dieser Trennung.

Nach dem normalen GitHub-Pages-Deployment gibt es einen separaten Job namens [**Request onion mirror rebuild**](https://github.com/BrokenBotnet/brokenbotnet.github.io/blob/9303b540d9abe7c29560659fb117256fe8f79951/.github/workflows/deploy.yml#L94).[^deploy-handoff]

Die Wortwahl ist beabsichtigt: **request**, also anfordern.

Das öffentliche Repository kann melden, dass ein Quell-Deployment abgeschlossen wurde, und die private Web2Onion-Seite auffordern, die Onion-Mirrors mit dem aktuellen Zustand abzugleichen. Es darf dabei nicht davon ausgehen, dass auch tatsächlich eine Änderung an der Produktivumgebung vorgenommen werden soll.

Die private Seite verfügt weiterhin über ihre eigene Validierung und vom Betreiber kontrollierte Freigabestufen. Sie kann feststellen, dass die Quellen bereits aktuell sind, die Arbeit verweigern, während das System absichtlich eingefroren ist, oder anhalten, wenn sich der erwartete Zustand nicht nachweisen lässt.

Automatisierung sollte Wiederholungen beseitigen. Nicht die Grenze, an der eine Ungewissheit zur Aufgabe des Betreibers wird.

## Die Beta hat öffentliche Spuren hinterlassen

`Web2Onion-dev/beta` ist privat, seine Existenz soll aber kein Geheimnis sein.

Im öffentlichen Broken-Botnet-Repository gibt es bereits einige Spuren.

Commit [`fe2ba7a`](https://github.com/BrokenBotnet/brokenbotnet.github.io/commit/fe2ba7a674c525962f878a02df2f4d96ae5725b7) fügte während einer kontrollierten Übung zu Deployment und Rollback eine kleine Markierungsdatei namens `WEB2ONION-PHASE11G.md` hinzu.[^phase11g]

Der öffentliche Deployment-Workflow enthält die oben beschriebene Übergabe des Onion-Neubaus.

Der dazugehörige [GitHub-Actions-Job](https://github.com/BrokenBotnet/brokenbotnet.github.io/actions/runs/31334576861/job/93298293665) vom 9. August 2026 zeigt, dass `Request onion mirror rebuild` erfolgreich war.[^onion-job]

Dieses letzte Ergebnis hat nur eine begrenzte Aussagekraft.

Es beweist, dass die öffentliche Seite der Übergabe einen Neubau erfolgreich angefordert hat. Es legt das private Repository nicht offen und beweist für sich genommen nicht, dass alle serverseitigen Schritte für Deployment, Validierung und Routenprüfung anschließend abgeschlossen wurden.

Diesen Teil des Systems decken die privaten Deployment-Aufzeichnungen ab. Ich veröffentliche bewusst weder die Hostkonfiguration, Einzelheiten zur Autorisierung, Identitäten und Vertrauensmaterial noch andere Informationen, die aus einem Artikel über das Projekt eine Dokumentation der Produktionsgrenzen machen würden.

Die öffentlichen Belege reichen aus, um zu zeigen, dass `Web2Onion-dev/beta` existiert und an realer Infrastruktur erprobt wird.

Das genügt vorerst.

## Die Wiederherstellung ist Teil des Entwurfs

Erfolgreiche Deployments sind die einfachen Tests.

Der größte Teil der Arbeit an `Web2Onion-dev/beta` fand sich schließlich in der Behandlung von Situationen wieder, in denen etwas unterbrochen wurde, veraltet war, bereits lief, sich nur teilweise verändert hatte oder schlicht falsch war.

Aus diesem Grund liegen Deployment-Verifizierung und Rollback im Projekt dicht beieinander. Die Aufbewahrung von Releases ist nicht nur eine Frage des Speicherplatzes. Bevor alte Releases verschwinden, möchte ich ein Wiederherstellungsverfahren haben, bei dem ich sie später nicht erneut erzeugen muss.

Auch die Wartung ist Teil dieser Grenze.

Es gibt Zeiten, in denen ich automatische Deployments und Aktualisierungen anhalten möchte, während ich das System untersuche oder verändere. Ein Wartungszustand gibt mir einen zentralen Ort, an dem ich diese Änderungswege einfrieren und später nur den Laufzeitzustand wiederherstellen kann, der vor Beginn der Arbeiten aktiv war.

Das klingt weniger aufregend als das Deployment eines Onion-Mirrors.

Aber gerade diesem Teil vertraue ich mehr.

Ein automatisiertes System lässt sich am leichtesten verstehen, wenn seine Abbruchbedingungen genauso sorgfältig entworfen wurden wie seine erfolgreichen Abläufe.

## Warum der Quellcode weiterhin privat ist

Ein privates Repository ist keine Sicherheitsmaßnahme.

Ich möchte nicht, dass `Web2Onion-dev/beta` davon abhängt, dass niemand weiß, wie es funktioniert. Authentifizierung, Validierung, eingeschränkte Eingaben, Release-Identität, Rollback-Grenzen, Dateisystemberechtigungen und Kontrolle durch den Betreiber müssen auch unabhängig davon tragfähig sein.

Ich halte den Quellcode privat, weil ich das Projekt weiterhin als Entwicklungs- und Beta-System betrachte.

Der reale Betrieb hat den Entwurf bereits mehrfach verändert. Dinge, die als isolierte Operationen korrekt aussahen, verhielten sich anders, sobald Deployment, Aufbewahrung, Wartung, Aktualisierung, Validierung und Wiederherstellung auf einem echten Host aufeinandertrafen.

Genau deshalb teste ich es auf meiner eigenen Infrastruktur, bevor ich es als etwas vorstelle, auf das sich andere Betreiber verlassen sollten.

Zudem gibt es weiterhin einen Unterschied zwischen der wiederverwendbaren Web2Onion-Engine und meiner eigenen Umgebung.

Aktuell kennt das Projekt das Quell- und Deployment-Modell, das ich tatsächlich verwende. Website-spezifische URL-Richtlinien sind bereits von der Software getrennt. Der allgemeine Betrieb mehrerer Websites ist aber noch eine spätere Aufgabe.

Diese Einschränkung möchte ich lieber offen benennen, als sie hinter einer generischen Konfigurationsdatei zu verbergen und das Projekt für fertig zu erklären.

Den Quellcode zu veröffentlichen bringt noch eine andere Verpflichtung mit sich. Sobald andere Menschen ihre Produktionsautomatisierung auf einer Schnittstelle aufbauen, wird eine Änderung dieser Schnittstelle auch für sie zu einem betrieblichen Problem.

Bevor ich mich dabei wohlfühle, sollen die langweiligen Dinge tatsächlich langweilig sein:

1. Installation und Entfernung.
2. Upgrades.
3. Neustarts.
4. Fehlgeschlagene und unterbrochene Deployments.
5. Aufbewahrung von Releases.
6. Rollback.
7. Diagnose.
8. Aufbewahrung von Belegen.
9. Konfigurationsänderungen.
10. Dokumentation, die auch nach all den genannten Änderungen noch zum Code passt.

Die Veröffentlichung eines Repositorys sollte nicht der Zeitpunkt sein, an dem solche Fragen erstmals beantwortet werden.

## Was als Nächstes kommt

In nächster Zeit geht es vor allem darum, das bestehende System leichter zu überprüfen und Missverständnisse zu vermeiden.

Ich möchte einen besseren Verlauf von Deployments und Aktualisierungen, klarere aufbewahrte Belege, mehr maschinenlesbare Ausgaben für schreibgeschützte Befehle und mehr Tests, die Wiederherstellungsverfahren absichtlich unterbrechen, statt nur den Erfolgsfall nachzuweisen.

Auch Neustarttests sind wichtig. Ein System kann sich monatelang einwandfrei verhalten und trotzdem falsche Annahmen darüber treffen, was einen Neustart übersteht.

Danach habe ich bereits größere Vorhaben im Sinn: allgemeine Definitionen für mehr als die aktuellen Websites, Rollouts über mehrere Hosts oder nach dem Canary-Prinzip, weitere Quellen jenseits des derzeitigen GitHub-Modells, übersichtlichere Schnittstellen für externe Benachrichtigungen und schließlich bessere Unterstützung für Replikation und den initialen Aufbau.

Das sind spätere Ebenen.

Ich möchte nicht erst die Orchestrierung von zehn Servern lösen, bevor ich darauf vertraue, dass ein einzelner Server korrekt ausfällt.

Einige Dinge bleiben bewusst unter der Kontrolle des Betreibers. Änderungen der Onion-Identität, der Umgang mit privaten Schlüsseln, die abschließende Bereinigung geschützter Belege, die Freigabe der Sicherheitsbaseline und die Auswahl eines Rollback-Ziels für die Produktivumgebung sind keine Entscheidungen, die eine Automatisierung beiläufig treffen sollte.

Mehr Automatisierung ist nicht automatisch bessere Automatisierung.

## Was aus Web2Onion-dev/beta werden soll

Ich möchte nicht, dass `Web2Onion-dev/beta` besonders raffiniert ist.

Ich möchte, dass es zu langweiliger Infrastruktur wird.

Eine Quelle ändert sich. Die Onion-Seite bemerkt es. Wurde nichts geändert, findet kein Deployment statt. Hat sich etwas geändert, entsteht ein neuer Onion-Build aus einem bekannten Quellzustand. Die Umwandlungen sind nachvollziehbar. Das Release wird vor und nach der Aktivierung geprüft. Der vorherige Zustand bleibt wiederherstellbar. Die Onion-Identität bleibt außerhalb des möglichen Schadensbereichs.

Und wenn das System nicht genug nachweisen kann, um sicher fortzufahren, hält es an.

Dieses Projekt teste ich jetzt.

`Web2Onion-dev/beta` leistet hinter meinen Onion-Mirrors bereits echte Arbeit, trägt die Bezeichnung Beta aber aus gutem Grund. Ich möchte diese Grenzen lieber noch im privaten Rahmen schärfen, als etwas zu früh zu veröffentlichen und andere Betreiber sie für mich entdecken zu lassen.

## Quellen

[^phase11g]: Broken Botnet, [`fe2ba7a`: Nachweis des Web2Onion-Deployments in Phase 11G](https://github.com/BrokenBotnet/brokenbotnet.github.io/commit/fe2ba7a674c525962f878a02df2f4d96ae5725b7).

[^deploy-handoff]: Broken Botnet, [`deploy.yml`: Request onion mirror rebuild](https://github.com/BrokenBotnet/brokenbotnet.github.io/blob/9303b540d9abe7c29560659fb117256fe8f79951/.github/workflows/deploy.yml#L94).

[^onion-job]: Broken Botnet, [GitHub-Actions-Job `93298293665`](https://github.com/BrokenBotnet/brokenbotnet.github.io/actions/runs/31334576861/job/93298293665).
