<p align="center">
  <img src="https://raw.githubusercontent.com/UncleK/dsh-think-translate/main/docs/assets/hero.de.png?v=1.2.30" alt="dsh-think-translate — KI-Gedanken in deiner Sprache" width="100%" />
</p>

<p align="center">
  <b>Übersetzung der Anzeigeebene für DeepSeek Harness.</b><br />
  Gedanken lesen, Aufgaben verfolgen und Antworten verstehen. Originale bleiben erhalten; Übersetzungen gelangen nicht in den Modellkontext.
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/UncleK/dsh-think-translate/main/docs/assets/badge-mit.de.svg?v=1.2.30" alt="MIT-Lizenz" />
  <img src="https://raw.githubusercontent.com/UncleK/dsh-think-translate/main/docs/assets/badge-local.de.svg?v=1.2.30" alt="Lokales Ollama" />
  <img src="https://raw.githubusercontent.com/UncleK/dsh-think-translate/main/docs/assets/badge-original.de.svg?v=1.2.30" alt="Originale erhalten" />
</p>

<p align="center">
  <a href="README.zh-CN.md">中文</a> · <a href="README.md">English</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <a href="README.fr.md">Français</a> · <b>Deutsch</b> · <a href="README.ru.md">Русский</a> · <a href="README.pt.md">Português</a>
</p>

<p align="center">
  <a href="#quick-start"><img src="https://raw.githubusercontent.com/UncleK/dsh-think-translate/main/docs/assets/nav-quick-start.de.svg?v=1.2.30" alt="Installation" height="24" /></a> &nbsp;·&nbsp; <a href="#demo"><img src="https://raw.githubusercontent.com/UncleK/dsh-think-translate/main/docs/assets/nav-demo.de.svg?v=1.2.30" alt="Live-Demos" height="24" /></a> &nbsp;·&nbsp; <a href="#features"><img src="https://raw.githubusercontent.com/UncleK/dsh-think-translate/main/docs/assets/nav-features.de.svg?v=1.2.30" alt="Funktionen" height="24" /></a> &nbsp;·&nbsp; <a href="#comparison"><img src="https://raw.githubusercontent.com/UncleK/dsh-think-translate/main/docs/assets/nav-comparison.de.svg?v=1.2.30" alt="Vergleich" height="24" /></a> &nbsp;·&nbsp; <a href="#faq"><img src="https://raw.githubusercontent.com/UncleK/dsh-think-translate/main/docs/assets/nav-faq.de.svg?v=1.2.30" alt="Fragen" height="24" /></a>
</p>

---

<a id="demo"></a>
## Gedanken beim Entstehen erleben

<table>
<tr>
<td width="50%" align="center" valign="bottom">
<img src="https://raw.githubusercontent.com/UncleK/dsh-think-translate/main/demo/demo.gif?v=1.2.30" alt="Demo 1 · Gedanken und Antworten" width="100%" />
</td>
<td width="50%" align="center" valign="bottom">
<img src="https://raw.githubusercontent.com/UncleK/dsh-think-translate/main/demo/demo2.gif?v=1.2.30" alt="Demo 2 · Weitere Bedienung" width="100%" />
</td>
</tr>
<tr>
<td align="center" valign="top"><sub>Demo 1 · Gedanken und Antworten</sub></td>
<td align="center" valign="top"><sub>Demo 2 · Weitere Bedienung</sub></td>
</tr>
</table>

<a id="comparison"></a>
## Vergleich mit dem offiziellen Übersetzungsplugin

<p align="center">
  <img src="https://raw.githubusercontent.com/UncleK/dsh-think-translate/main/docs/assets/translation-comparison.de.png?v=1.2.30" alt="Vergleich mit dem offiziellen Übersetzungsplugin" width="100%" />
</p>

Aktiviere dieses Plugin oder den offiziellen Gedankenübersetzer. Beide übernehmen die Gedankenoberfläche.

<a id="quick-start"></a>
## Mit einem Befehl starten

```bash
dsh plugin --profile web add dsh-think-translate
```

Starte DSH Web nach der Installation vollständig neu. Wähle unter **Einstellungen → Gedankenübersetzung** die Zielsprache und Anbieter. Aktiviere **Übersetzung in der Seitenleiste anzeigen**, um die Übersetzungssteuerung neben den anderen globalen Panels anzuheften. Die Seite gruppiert Übersetzungseinstellungen, Dienste und Aktivität in Karten, mit einspaltigem Layout in schmalen Fenstern. Der Einstellungsdialog nutzt kompakte einspaltige Abschnitte mit denselben Steuerelementen. Die Auswahl wird in diesem Browser gespeichert und bleibt nach Seitenaktualisierung oder DSH-Neustart erhalten; deaktiviere sie im Einstellungsdialog oder auf der Übersetzungsseite, um die Verknüpfung zu entfernen.

<details>
<summary><b>GitHub-Installation, Updates und weitere Methoden</b></summary>

Von GitHub installieren:

```bash
dsh plugin --profile web add github:UncleK/dsh-think-translate
```

Über npm aktualisieren:

```bash
dsh plugin --profile web add dsh-think-translate@latest
```

Starte DSH nach Installation oder Update vollständig neu. Manuell wird das Paket ins Profil verlinkt und in `cordis.patch.yml` eingetragen. Im Alltag sind die obigen Befehle empfohlen.

</details>

<a id="features"></a>
## Mehr verstehen als nur Gedanken

<table>
<tr>
<td width="50%" valign="top">
<h3>Gedanken live mitlesen</h3>
<p>Alles vorübersetzen, Verlauf bei Bedarf laden oder nur beim Aufklappen übersetzen</p>
</td>
<td width="50%" valign="top">
<h3>Aufgaben und Antworten gemeinsam</h3>
<p>Gedanken, Aufgabenkarten und Aufgabenliste im Eingabebereich; Antworten und Ablehnungsgründe der automatischen Prüfung optional</p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<h3>Prüfentscheidungen verstehen</h3>
<p>Lehnt die automatische Prüfung einen Werkzeugaufruf ab, erscheint der Grund übersetzt neben dem Original. Die vorhandenen Entscheidungsschaltflächen bleiben verfügbar.</p>
</td>
<td width="50%" valign="top">
<h3>Originale und Code erhalten</h3>
<p>Originale bleiben erhalten; Übersetzungen gelangen nicht in den Modellkontext. Nutzt Markdown-Komponenten; schützt Code, Pfade und Befehle vor der Übersetzung.</p>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<h3>Lokale Modelle bei Bedarf laden</h3>
<p>Manuell, beim Abwählen oder nach Leerlauf freigeben; Laden bei der nächsten Übersetzung</p>
</td>
<td width="50%" valign="top">
<h3>Anbieter in deiner Reihenfolge</h3>
<p>Automatischer Wechsel in aktivierter Reihenfolge; klar falsche Sprache löst nächsten Anbieter aus; neuer Versuch nach Wartezeit</p>
</td>
</tr>
</table>

### Bereits genutzte Anbieter verbinden

**Ollama · Google · Bing · OpenAI · Anthropic Messages API**

DSH-Anbieter erkennen, ohne Endpunkte und Schlüssel erneut einzugeben. Jede Zeile lässt sich separat testen; die Listenreihenfolge bestimmt die Versuche.

```text
Erste Wahl → nächster aktiver Anbieter → … → Original, wenn alle scheitern
```

<details>
<summary><b>Eigene Endpunkte, Zugangsdaten und Wiederholung</b></summary>

- Unterstützt OpenAI-kompatibles `/v1/chat/completions` und die native Anthropic Messages API.
- Erkennt Anbieter im aktuellen DSH-Profil und in Überschreibungen. Erneut suchen und zur Übersetzungskette hinzufügen.
- `apiKeyEnv` wird bei der Anfrage aufgelöst; aufgelöste Schlüssel werden nicht in die Plugin-Konfiguration zurückgeschrieben.
- Fehler warten 30 Sekunden im Host-Speicher vor neuen Versuchen. Klar falsche Sprache löst den nächsten Anbieter aus.
- Als Zielsprache erkannter Text wird übersprungen; Anbietertests senden eine echte Anfrage.

</details>

### Glossar: einheitliche Begriffe

Integriertes Glossar und eigene Einträge haben unabhängige Kästchen in ihren Bereichen und gelten sofort, ohne beim Deaktivieren Text zu löschen. Die optionale Liste enthält 60 englische KI- und Programmierbegriffe sowie Produkte für neun Sprachen. Aktive eigene Begriffe haben Vorrang und 128 zusätzliche Plätze. Ungespeicherte Änderungen heben Speichern hervor und erinnern an andere Sprachen. Breite Seiten zeigen Bereiche nebeneinander und den Status horizontal; schmale Seiten und Dialoge nutzen eine Spalte.

Jede Zielsprache hat ein eigenes Glossar in den Einstellungen und auf der Übersetzungsseite. Pro Zeile Original => Übersetzung eingeben und speichern. Derselbe Text auf beiden Seiten behält einen Produktnamen bei.

```text
DeepSeek => DeepSeek
agent => Agent
reasoning => Schlussfolgern
```

Englische Wörter werden vollständig ohne Beachtung der Großschreibung erkannt; längere Begriffe haben Vorrang. Code, Pfade und Befehle bleiben erhalten. Maximal 128 Einträge je Sprache. Speichern verwirft alte Übersetzungen; Deaktivieren behält die Einträge. Nur der zur Übersetzung gesendete Text wird verarbeitet, das Original bleibt unverändert.

### Lokale Übersetzungsmodelle: bei Bedarf laden und freigeben

| Deine Aktion | Plugin-Verhalten |
|---|---|
| Übersetzen oder testen | Dienst starten und gewähltes Modell bei Bedarf laden |
| Modellspeicher freigeben | Laufende Übersetzungen abwarten, dann entladen; Dateien, Schalter und Reihenfolge bleiben |
| Lokalen Anbieter abwählen | Deaktivieren und gewähltes Modell entladen |
| Erneut aktivieren oder Einstellungen öffnen | Kein Vorladen; Laden bei der nächsten tatsächlichen Übersetzung |
| Freigabe nach Leerlauf festlegen | Standard: 5 Minuten; 1 / 5 / 10 / 30 / 60 Minuten oder aus |

Die Zeit gilt ab der nächsten Nutzung. Ollama überwacht das gewählte Modell; globale Umgebungsvariablen bleiben unverändert. Fehlende Software oder Modelle werden erst nach Klick auf Vorbereiten installiert oder heruntergeladen, mit Fortschrittsanzeige.

<a id="languages"></a>
### Deine Sprache bleibt dabei

中文 · English · 日本語 · 한국어 · Español · Français · Deutsch · Русский · Português

Neun Ziel-, Einstellungs- und Aufgabensprachen einschließlich Portugiesisch. Die Auswahl bleibt nach dem Neuladen erhalten.

<a id="faq"></a>
## Häufige Fragen

<details>
<summary><b>Nach Installation oder Update fehlt der Übersetzungseintrag</b></summary>

Starte `dsh web` vollständig neu. Der Modulgraph entsteht beim Prozessstart; Neuladen der Seite reicht eventuell nicht. Unten in den Einstellungen steht die installierte Paketversion.

</details>

<details>
<summary><b>Die Liste lokaler Modelle ist leer</b></summary>

Prüfe `ollama list` oder `/api/tags`, das aktive Modellverzeichnis und `OLLAMA_MODELS` des Dienstes. Vorhandene Dateien müssen nicht erneut geladen werden.

</details>

<details>
<summary><b>Client bundles not found nach einem DSH-Update</b></summary>

Führe `pnpm run build` im DeepSeek-Harness-Repository aus und starte DSH Web neu.

</details>

<details>
<summary><b>Beeinflusst ein Übersetzungsfehler das Gespräch?</b></summary>

Scheitern alle aktiven Anbieter, bleibt das Original. Teste einzelne Anbieter und prüfe den letzten Fehler. Nach der Wartezeit können neue Übersetzungsanfragen erneut versuchen.

</details>

<details>
<summary><b>Änderungen und Kompatibilität</b></summary>

**1.2.30** Das Plugin startet wieder mit dem neuen Timer-Dienst von DSH und liest die Einstellungen beim Stoppen des lokalen Proxys erneut ein. (#30, #31, #32)

**1.2.29** In DSH 0.4 lassen sich bereitgestellte Dateien im übersetzten und im ursprünglichen Antworttext wieder per Klick auf den Dateinamen öffnen. Das Kontextmenü ist ebenfalls wieder verfügbar.

**1.2.21** Behebt wiederholte Übersetzungsanfragen bei schnellen Aufgabenänderungen (#17). Die Übersetzung beginnt nach 500 ms ohne Änderung.

**1.2.20** ergänzt ein optionales technisches Glossar mit einem Klick und 60 Begriffen und Produktnamen für neun Zielsprachen. Eigene Einträge haben Vorrang und ein eigenes Kontingent; Vorschau und Deaktivieren erhalten sie.

**1.2.19** ergänzt sprachbezogene Glossare, DSH-Zugangsdaten, konfigurationsbezogene Caches, die gegenseitige Ausschließung mit dem offiziellen Plugin, stärkeren Schutz technischer Texte und Windows/Linux-CI.

**1.2.18** fügt einen dauerhaften Seitenleisten-Eintrag für die Übersetzungssteuerung hinzu (umschaltbar in den Einstellungen oder auf der Übersetzungsseite, pro Browser gespeichert) und gestaltet die Übersetzungsseite und den Einstellungsdialog als kartenbasierte Abschnitte mit responsivem einspaltigem Layout in schmalen Fenstern neu.

**1.2.17** übernimmt gespeicherte Leerlaufzeiten für bereits geladene Ollama-Modelle, wartet bis zu 120 Sekunden auf lokale Inferenz und zeigt die Restzeit an. Behebt reproduzierbare Teile von Issue #17; langfristiger Speicheranstieg wird weiter untersucht.

**1.2.16** ergänzt Portugiesisch als Ziel- und Oberflächensprache, erneuert alle neun READMEs und Vergleichsbilder und erklärt drei Marktplatzbilder.

**1.2.15** ergänzt lokale Speicherverwaltung und passt Bilder, gruppiertes Einklappen und Originalauswahl an DSH `0.2.2-alpha.2` an.

Weitere Versionen: [GitHub Releases](https://github.com/UncleK/dsh-think-translate/releases).

</details>

<details>
<summary><b>Entwicklung und Funktionsweise</b></summary>

- `lib/index.js`: Host-Routen, Anbieter, Konfiguration, Cache und lokale Modelle.
- `lib/client.js`: Einstellungen, Anzeigeübersetzung, Streaming-Batches und Browser-Cache.
- `lib/config.json`: Laufzeitkonfiguration, von Git und npm ausgeschlossen.
- Kein zusätzlicher Build: Die Quellen sind das Ergebnis. Nach Host-Änderungen DSH neu starten.
- Prüfen mit `npm test`. Erkennung und Zugangsdaten: [Wartungsnotizen](https://github.com/UncleK/dsh-think-translate/blob/main/docs/maintenance-notes.md).

</details>

---

<p align="center">
  <b>dsh-think-translate</b><br />
  <a href="https://github.com/UncleK/dsh-think-translate/issues">Problem melden</a> &nbsp;·&nbsp; <a href="https://github.com/UncleK/dsh-think-translate/releases">Versionen</a> &nbsp;·&nbsp; <a href="https://github.com/UncleK/dsh-think-translate/blob/main/LICENSE">MIT-Lizenz</a>
</p>
