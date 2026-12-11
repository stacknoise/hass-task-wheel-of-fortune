# Änderungsprotokoll

Angelehnt an [Keep a Changelog](https://keepachangelog.com/de/1.1.0/) (ohne Kategorien), Versionierung nach [SemVer](https://semver.org/lang/de/).
Die Release-Notizen auf GitHub werden zusätzlich aus den Pull Requests erzeugt (`.github/release.yml`).

## [Unveröffentlicht]

## [0.10.1] – 2026-12-11

- **Geändert:** Ausnahme-Tage erscheinen in der Wochenvorschau mit grün gestricheltem Rahmen und leicht grün getöntem Hintergrund statt als durchgehend grüne Fläche
- Intern: Wire-Typen des Frontends liegen in einer eigenen Schicht, zwei ungenutzte Symbole sind entfernt, und die Fabriken für Gewichtung und Benachrichtigung sind wie die übrigen Instanzen mit austauschbarer Registry aufgebaut (unbekannte Benachrichtigungsart wirft einen sauberen Fehler). Keine Verhaltensänderung bei gültigen Eingaben

## [0.10.0] – 2026-12-11

- **Neu:** Ausnahme-Anwesenheit. Im Dialog „Person bearbeiten“ gibt es unter den Abwesenheiten den Bereich „Ausnahmen“: ein einzelner Tag oder ein Zeitraum, an dem die Person trotz jeder Abwesenheit (auch wiederkehrender) anwesend ist. Schnellster Weg: einen schraffierten Tag in der Wochenvorschau antippen, nochmal antippen nimmt es zurück. Die Auslosung (Tag der Auslosung), die Machbarkeitsprüfung, der Tausch und die Statistik nutzen dieselbe Anwesenheit. Vergangene Ausnahmen verschwinden von selbst (beim Speichern der Person entfernt). Gespeichert wird sie als Eintrag der Art `present_once` in der Liste der Abwesenheiten; bestehende Daten laden unverändert

## [0.9.4] – 2026-12-01

- Behoben: Die Statistik „Dieser Monat“ zeigte am Monatsersten (noch ohne Zuteilungen) nur den Kasten „Soll/Ist“ und sonst nichts. Die Ansicht ist jetzt immer vollständig (Kennzahlen, Punkte, Wochenverlauf, Matrix, Auszeichnungen); der Hinweis „Noch keine Zuteilungen“ steht oben
- Behoben: In der Auslosung standen deutsche Anführungszeichen um den Zeitplan-Namen auch in der englischen Oberfläche. Die Überschrift und die Ergebnissätze sind jetzt ganze Texte je Sprache

## [0.9.3] – 2026-11-30

- Behoben: Der Sensor „Nächste Auslosung“ eines manuellen Zeitplans mit überfälligem Termin plante seinen Zeitgeber immer wieder sofort neu und schrieb dabei ununterbrochen den Zustand (Tausende Schreibvorgänge pro Sekunde, Verlauf und Logbuch in Home Assistant wurden extrem langsam). Der Zeitgeber wird jetzt nur für Zeitpunkte in der Zukunft geplant, und der Zustand wird nur bei geänderter Zeit geschrieben

## [0.9.2] – 2026-11-25

- **Geändert:** Das Entscheidungslog zeigt keine Aufgaben mehr, die in einer Auslosung nicht vorkamen (noch nicht fällig oder zurückgestellt). Der Vermerk „zufällig nachgezogen“ beim Gewinner bleibt. Alte Einträge laden weiter, das Feld wird beim Laden verworfen

## [0.9.1] – 2026-11-24

- Behoben: Eine Auslosung von Hand gilt immer für den Tag der Auslosung. Liefen die Perioden eines manuellen Zeitplans der Zeit voraus (mehrere Auslosungen am Tag, oder alte Runden, die bei der Umstellung auf Perioden fortlaufend nummeriert wurden und vor „Gültig ab“ liegen), prüfte die Auslosung die Anwesenheit am Tag der späteren Periode, sodass Abwesende im Rad erschienen. Alte Runden vor „Gültig ab“ werden beim Start der ersten Periode zugeordnet

## [0.9.0] – 2026-11-24

- **Neu:** Option „Jede anwesende Person bekommt eine Aufgabe“ am Zeitplan (Standard: an). Gibt es weniger fällige Aufgaben als anwesende Personen, füllt die Auslosung die Runde mit noch nicht fälligen Aufgaben des Zeitplans auf, solange sich alle vergeben lassen. Gibt es insgesamt weniger Aufgaben als Personen, bleiben einzelne Personen wie bisher ohne Aufgabe
- Behoben: Wer am Tag der Auslosung abwesend ist, erscheint nicht mehr in „Wer ist dabei“ und im Rad und bekommt keine Aufgabe, auch wenn die Person später im Zeitraum des Zeitplans zurückkommt

## [0.8.0] – 2026-11-20

- **Geändert:** Der Zeitplan-Editor ist übersichtlicher und gliedert sich in vier Reiter: Ablauf, Aufgaben, Auswertung und Optionen. Die Reiter zeigen die Zahl der gewählten Aufgaben und der Hinweise; in der Fußzeile steht immer, ob der Plan passt, und ein Klick führt zu den Hinweisen. Die Aufgabenliste hat Suche, Filter (alle, gewählt, offen) und Raumfilter, ihre Zeilen sind kompakt und nennen den ungefähren Abstand links vor dem Zähler, sodass Zähler und „Jede“ in allen Zeilen untereinander stehen. Die Auswertung nennt die Hinweise zuerst (mit Sprung zur Aufgabe), zeigt die Personen als Balken und zunächst nur die auffälligen Abstände. Das Automations-Beispiel ist eingeklappt. Eigene Scrollkästen im Editor entfallen

## [0.7.2] – 2026-11-20

- **Geändert:** Räume erscheinen überall als Chip (Kontur mit farbigem Punkt, eine Farbe je Raum, ohne Umbruch), auch in der Planvorschau „Abstände je Aufgabe“ unter dem Aufgabennamen; gelöschte Räume erscheinen grau

## [0.7.1] – 2026-11-20

- **Geändert:** Der Zeitplan-Editor zeigt bei jeder Aufgabe die zugeordneten Räume, wie die Aufgabenliste und der Dialog „Aufgabe austauschen“

## [0.7.0] – 2026-11-20

- **Geändert:** Die Häufigkeit gehört jetzt dem Zeitplan statt der Aufgabe. Ein Zeitplan hat „Gültig ab“, ein Intervall (Stunden, Tage, Wochen), ist automatisch oder manuell und hat einen Lauf (Standard 30 Tage); je Aufgabe gilt „mindestens n× je Lauf“ oder „jede Auslosung“. Die Auslosung gleicht die Abstände zwischen den Zuteilungen einer Aufgabe aus, auch über Lauf-Grenzen; Überlast und Lücken sind nur Warnungen. Manuell wird immer die nächste offene Periode ausgelost, gelöscht werden darf nur die jüngste unerledigte Auslosung. Der Zeitplan-Editor zeigt eine Live-Vorschau (`schedule/plan_preview`), Soll/Ist in der Statistik gilt je Lauf. Häufigkeit, Frist, Auslöser und Zeitstrahl der alten Fassung sind samt ungenutztem Code entfernt; vorhandene Daten werden beim Laden migriert (1.5 → 1.6)
- **Geändert:** Das Entscheidungslog nennt, warum eine Aufgabe nicht oder nur als Füllung vorkam: „noch nicht fällig“, „zufällig zurückgestellt“ (mehr fällige Aufgaben als Personen) und beim Gewinner „zufällig nachgezogen“. Alte Einträge laden unverändert
- **Geändert:** Einheitliche Abstände im Zeitplan-Editor (Beschriftungen und Hinweise klebten am Inhalt)
- Behoben: Gelöschte Aufgaben erscheinen nicht mehr in der Statistik (Matrix, Kennzahlen, Wochenquote); Historie und Übersicht nennen sie weiterhin
- Abhängigkeiten aktualisiert: ruff 0.17.5, @playwright/test 1.65.1

## [0.6.4] – 2026-11-16

- Behoben: In der Oscar-Animation verschwanden bei vielen Personen die Namen unter den Vorhängen. Die Namensleiste scrollt jetzt sanft mit, sodass die hervorgehobene Person immer mittig sichtbar ist

## [0.6.3] – 2026-11-15

- Behoben: Die Reihenfolge, in der die Personen ihre Aufgabe bekommen, ist jetzt zufällig. Die Fairness-Gewichtung bevorzugte bisher Personen mit viel Anwesenheit und hoher Belastbarkeit so stark, dass sie fast immer zuerst gezogen wurden. Die Kapazität zählt nur noch über die Abweichung vom fairen Anteil; ohne Punkte im Fenster haben alle dieselbe Chance. Die Auslosungsregeln bleiben unverändert
- Behoben: Die Reihenfolge der Auslosung ist jetzt zufällig. Bisher wurden die Aufgaben einer Runde immer in der Reihenfolge des Zeitplans gezogen; waren Aufgaben auf bestimmte Personen beschränkt, ging die erste Aufgabe deshalb immer an dieselbe Person, die zweite an dieselbe usw. Die Auslosungsregeln bleiben unverändert

## [0.6.2] – 2026-11-09

- Behoben: Abwesende Personen erscheinen nicht mehr in der Auslosung. Rad, Animationen und „Wer ist dabei?“ zeigen nur noch Personen, die im Fristfenster anwesend, belastbar genug und für eine Aufgabe der Runde erlaubt sind. Die Panel-Runde liefert dafür `participant_ids`

## [0.6.1] – 2026-11-05

- Behoben: Das Rad zeigte in seinen Segmenten noch Prozentzahlen; sie sind entfernt (samt ungenutzter Chance-Stile in den übrigen Animationen). Keine Animation zeigt mehr Chancen an
- **Geändert:** Der Dialog „Aufgabe austauschen“ zeigt bei der Aufgabe, die ersetzt wird, und bei jeder Ersatzaufgabe die Räume (⌂ Küche ⌂ Wohnzimmer), wie in der Rundenliste

## [0.6.0] – 2026-11-05

- **Geändert:** Beim Anlegen und Ändern eines Zeitplans wird geprüft, ob sich die Aufgaben „in jeder Runde“ an verschiedene Personen vergeben lassen (erlaubte Personen und Belastbarkeit, je Person höchstens eine Aufgabe; Abwesenheit zählt nicht). Gibt es weniger passende Personen als solche Aufgaben, wird der Zeitplan nicht gespeichert (`schedule_tasks_unassignable`, mit Nennung der Aufgaben). Fehlen bei der Auslosung wegen Abwesenheit Personen, ist das in Ordnung: Aufgaben „in jeder Runde“ und tägliche gehen zuerst in die Runde, unter ihnen entscheidet der Zufall; der Admin kann sie vor dem Start wie bisher austauschen
- **Geändert:** Die Aufgabenauswahl der Runde berücksichtigt die Machbarkeit: Gewählt wird eine größtmögliche Menge, die sich vollständig an verschiedene Personen vergeben lässt (tägliche Aufgaben zuerst, Rest zufällig). Zwei Aufgaben, die nur dieselbe Person darf (z. B. „Test 1“ und „Test 2“ nur für Andrea), landen nicht mehr zusammen in einer Runde; Aufgaben, die niemand übernehmen kann, bleiben draußen (kein „Niemand verfügbar“ mehr mitten in der Runde)
- **Geändert:** Vor dem Start einer Auslosung im Panel prüft das Backend, ob sich alle Aufgaben der Runde vergeben lassen (je Person höchstens eine; erlaubt, belastbar, im Fristfenster anwesend). Wenn nicht, nennt eine Warnung die betroffenen Aufgaben, und der Benutzer entscheidet: „Trotzdem auslosen“ oder „Abbrechen“ (Admins können vorher Aufgaben austauschen). Das gilt auch ohne Animation. Die Panel-Runde liefert dafür `unplaceable_task_ids`; Auslosungen per Dienst, Button und Zeitplan laufen wie bisher
- **Geändert:** Der Admin-Austausch wahrt die Vergebbarkeit der Runde: Eine Aufgabe ersetzt eine andere nur, wenn die Runde danach mindestens so viele Aufgaben an verschiedene Personen vergeben kann wie vorher (sind „Test 1“ und „Test 2“ nur Andrea erlaubt, lassen sie sich nur gegeneinander tauschen). `draw/replacements` braucht dafür die `task_id` der Aufgabe, die ersetzt wird
- **Geändert:** „Gilt ab“ beim manuellen Auslösen bietet „morgen um 10:00“ nicht mehr an
- **Geändert:** Nach einer abgeschlossenen Auslosung beginnt „Neue Auslosung starten“ (vorher „Nochmal von vorn“) eine neue; der Knopf links verschwindet dann. Während der Runde heißt er „Runde abbrechen“ (vorher „Runde neu starten“), weil er die offene Runde verwirft
- **Geändert:** „Wer ist dabei?“ zeigt alle Personen der Runde, die noch keine Aufgabe haben, alle gleich aktiv (kein „Nicht erlaubt“, kein Ausgrauen, keine Gründe); in den Animationen stehen genau diese Personen in gleich großen Segmenten. Wer die Aufgabe bekommen darf, bleibt für die Zuseher verdeckt, das Backend lässt weiterhin nur eine dafür mögliche Person gewinnen. Wer schon eine Aufgabe hat, verschwindet aus der Liste. Die Gründe stehen weiter im Entscheidungslog
- **Geändert:** Die Auslosung zeigt keine Prozentzahlen mehr (weder in den Animationen noch unter „Wer ist dabei?“ noch im Ergebnis); sie verrieten bei Aufgaben mit nur einer möglichen Person den Gewinner schon vorher
- Behoben: Das Panel übersprang die Animation bei jeder Aufgabe, für die nur eine Person möglich war. Jetzt läuft sie bei jeder Aufgabe; nur die allerletzte der Runde wird bei einer möglichen Person direkt zugewiesen (die automatische Ziehung ohne Klick gilt nur noch für diese)
- Behoben: Nach dem Austausch einer Aufgabe startete die Auslosung von allein (die erste Aufgabe war sofort vergeben); die erste Aufgabe startet nur per Klick auf den Button, nie automatisch
- Behoben: Aufgabenzeilen in der Auslosung (Name, Status, „Austauschen“) sind einheitlich ausgerichtet und brechen auf Tablet und Smartphone sauber um
- **Geändert:** Ist bei einer Auslosung keine Aufgabe fällig (alle haben ihr Maximum aus „höchstens n× in x Tagen/Wochen/Monaten“ erreicht, gezählt wird verlost, nicht erledigt) oder kann niemand mitmachen, entsteht keine leere Runde mehr: Das Panel und der Dienst zeigen „Keine Aufgabe fällig“, die automatische Auslosung überspringt den Lauf mit einem Log-Eintrag (ein einmaliger Plan bleibt offen)
- **Geändert:** Die Frist kommt vom Zeitplan statt von der Aufgabe: Dauer in Stunden, Tagen, Wochen oder Monaten und Beginn (sofort, nach einem Versatz, am Folgetag oder am nächsten Wochentag zu einer Uhrzeit). Das Feld „Frist in Tagen“ der Aufgabe entfällt (keine Migration, die App ist unveröffentlicht)
- **Geändert:** Machbarkeit: Eine Person ist Kandidat, wenn sie irgendwann im Fristfenster (von „gilt ab“ bis zur Frist) anwesend ist, nicht mehr nur am Tag der Auslosung; dazu gelten erlaubte Personen und Belastbarkeit wie bisher. Die Prüfung steht als wiederverwendbare Funktion bereit
- **Geändert:** Manuelles Auslösen fragt „gilt ab“ und Frist ab (Pflicht); bei eingeplanten Zeitplänen muss bestätigt werden, dass die Auslosung den nächsten regulären Lauf vorzieht (er entfällt)
- **Neu:** Entscheidungslog als Tab nach der Statistik, für alle sichtbar: Je Auslosung und Aufgabe steht, wer im Rad war (mit Chance), wer warum nicht (abwesend, nicht erlaubt, Belastbarkeit, schon versorgt …) und wer gezogen wurde; Tausch und Admin-Austausch stehen mit Vermerk darin. Die Aufbewahrung (Standard 7 Tage) stellt man in den Optionen der Integration ein, eine tägliche Bereinigung löscht ältere Einträge.
- **Geändert:** Bei Zeitplänen ohne Animation zeigt das Panel Administratoren vor dem Ziehen eine kurze Vorbereitung mit „Austauschen“ je Aufgabe; erst „Aufgaben direkt verteilen“ lost. Andere Benutzer bekommen wie bisher sofort das Ergebnis
- **Neu:** Der Admin kann in der vorbereiteten Auslosung (Panel) vor dem Start eine Aufgabe der Runde gegen eine andere Aufgabe desselben Zeitplans tauschen. Zur Wahl stehen nur Aufgaben, die nicht in der Runde sind; Aufgaben, die mit den heute anwesenden Personen nicht machbar sind (niemand erlaubt, anwesend und belastbar genug), sind nicht wählbar. Mit dem ersten Dreh ist der Tausch gesperrt. Neue Befehle `draw/replacements` und `draw/replace_task` (nur Administratoren); das ist etwas anderes als der Tausch zwischen Personen
- **Geändert:** Die Statistik „Verlosungen je Aufgabe: Soll und Ist“ wird je Zeitplan berechnet und gruppiert: Es zählen nur die Auslosungen des jeweiligen Zeitplans, eine Aufgabe in mehreren Zeitplänen erscheint in jedem davon. Die Box scrollt, die Zeitpläne lassen sich auf- und zuklappen
- **Geändert:** Aufgaben, die täglich anfallen (Häufigkeit „höchstens n× in 1 Tag“), sind in jeder Auslosung dabei; bei mehr Aufgaben als mitmachenden Personen füllt der Zufall nur die übrigen Plätze. Gibt es mehr tägliche Aufgaben als Personen, wird unter den täglichen zufällig gewählt
- Behoben: Wird eine Auslosung gelöscht (auch eine nicht zu Ende geführte), verschwinden auch ihre Einträge aus dem Entscheidungslog; Einträge anderer Auslosungen bleiben
- Behoben: Wer im ganzen Fristfenster abwesend ist, nimmt nicht an der Auslosung teil (auch bei wiederkehrenden Abwesenheiten); die Zahl der Aufgaben je Runde richtet sich nach den Personen, die im Fenster anwesend sind

## [0.5.0] – 2026-11-04

- **Geändert:** Der Tausch ist ein echter Tausch Aufgabe gegen Aufgabe innerhalb einer Auslosung: Ana (Bad) und Ben (Küche) haben danach Küche und Bad, jede Person behält genau eine Aufgabe (bisher bekam Ben Anas Aufgabe zusätzlich). Das Panel zeigt je Zielperson auch deren Aufgabe („Ben (Küche)“); ohne offene Gegenaufgabe lehnt der Dienst mit `swap_person_has_no_open_assignment` ab. Die Regeln (Aufgabe tauschbar, erlaubt, nicht pausiert, Belastbarkeit, Anwesenheit) gelten für beide Richtungen, beide Zuteilungen werden gemeinsam gespeichert und lösen je ein Event `task_wheel_swapped` aus; jede Person bekommt eine Benachrichtigung
- **Entfernt:** Der Tausch hat nichts mehr mit Jokern zu tun (keine Jokerprüfung `no_jokers_left`, kein Zähler, kein `jokers_left` in Snapshot und Panel); die Einstellung `jokers_per_month` bleibt für später reserviert und ohne Wirkung. Das Feld `person_ids` der Runden im Snapshot entfällt
- Geändert: Eine Auslosung im Panel dürfen nach dem ersten Ergebnis nur noch Administratoren abbrechen oder durch einen Neustart ersetzen; vor dem ersten Ergebnis kann sie jeder schließen
- Geändert: Der Dienst `complete` ohne eindeutiges Ziel meldet einen übersetzten Dienstfehler statt einer Schema-Ausnahme
- Behoben: Ein monatlicher Zeitplan mit mehreren Wochentagen (z. B. Montag und Donnerstag) löst nur noch einmal im Monat aus, am ersten gewählten Wochentag; bisher löste er an jedem gewählten Wochentag der ersten sieben Tage aus
- Behoben: Beim Wechsel des Home-Assistant-Panels oder bei einem Verbindungsabbruch während des Ladens blieben serverseitige Abonnements zurück
- Behoben: Die Auslosung hing in „Dreht“, wenn die Animation abgebrochen wurde (z. B. durch ein Live-Update); „Neu starten“ während einer laufenden Anfrage ist gesperrt und verwirft verspätete Antworten
- Behoben: Eine laufende Auslosung geht beim Wechsel des Tabs nicht mehr verloren
- Behoben: „Weitere laden“ in der Historie springt bei Live-Änderungen und nach dem Löschen einer Runde nicht mehr zurück
- Panel zeigt Ladefehler einer Ansicht und einen Hinweis „Daten womöglich veraltet“ mit „Erneut versuchen“ statt einer leeren Seite
- Tastatur und Screenreader: Dialoge nutzen das native `<dialog>` (Fokusfalle, Escape, Fokusrückgabe), das Aktionsmenü lässt sich mit Pfeiltasten bedienen, Tabellen haben Überschriften mit Bezug, Karten sind als Knöpfe benannt, Strg-/Cmd-Klick auf Tabs öffnet einen neuen Tab
- Sicherheit: Personenfarben werden vor der Verwendung auf `#rrggbb` geprüft; Farben gelangen nicht mehr als Text in Stilangaben
- Leistung: Das Panel zeichnet nicht mehr bei jeder Zustandsänderung von Home Assistant neu; Formatierer, Raum- und Benachrichtigungslisten werden zwischengespeichert; die Übersicht fragt nach einer Aktion nur einmal neu
- Der Anfangsbuchstabe einer Person zerschneidet keine Emoji mehr, Prozentangaben und Daten folgen der Sprache; einheitliche Avatar-Marke
- Download der CSV-Datei funktioniert auch in Safari, Firefox und der Companion-App
- Die Statistik zeigt beim Wechsel des Zeitraums „in Arbeit“ (`aria-busy`), das Glücksrad teilt Abbruch und Reduced-Motion mit den übrigen Animationen
- Intern: Farbwerte nur noch in `constants/` (neue ESLint-Regel), Totcode und 15 ungenutzte Übersetzungsschlüssel entfernt, Test für Parität und Nutzung der Schlüssel
- Intern: Schlüssel-Literal in der Panel-Rundenansicht durch Konstante ersetzt.
- Behoben: ein einmaliger Zeitplan, dessen Termin während eines Ausfalls verstrichen ist, wird beim Start nachgeholt.
- Performance: der tägliche Verpasst-Lauf speichert und rechnet die Statistik je Runde einmal statt je Zuteilung.
- Performance: Speichern des Verlaufs kodiert nur noch geänderte Runden neu; Feldnamen der Datenklassen werden zwischengespeichert.
- Intern: Auslosung rechnet Kapazitäten und Erreichbarkeit nur einmal je Runde (spürbar bei langem Fairness-Fenster und vielen Abwesenheitsregeln); nur von Tests genutzte Funktionen entfernt
- Je Panel-Verbindung gibt es höchstens zwei Live-Abonnements (ein neues ersetzt das älteste)
- Dienste lehnen einen mehrdeutigen Aufgabennamen ab (`ambiguous_reference`) statt still die erste Aufgabe zu nehmen; Fehler eines Benachrichtigungsdienstes werden protokolliert und stören die übrigen Ziele nicht
- „Panel nur für Administratoren“ gilt jetzt auch für die Dienste, den Button „Auslosen“ und das Abhaken in der To-do-Liste; beim Aktivieren werden bestehende Panel-Verbindungen abgemeldet, und die Seitenleiste folgt der Einstellung sofort
- Behoben: Das Panel wird beim erneuten Einrichten nach einem abgebrochenen Setup nicht mehr doppelt registriert
- Beschädigter oder zu neuer Speicher zeigt beim Einrichten eine verständliche Fehlermeldung statt „Fehler beim Einrichten“
- Eine Auslosung im Panel schlägt fehl (und entfällt), wenn die gezogene Person, Aufgabe oder der Zeitplan inzwischen gelöscht wurde, statt unsichtbare Zuteilungen zu erzeugen
- Von Hand oder per Dienst ausgelöste Runden desselben Zeitplans brauchen 30 Sekunden Abstand; ist die Obergrenze gespeicherter Runden erreicht, entfällt die älteste abgeschlossene Runde statt alle weiteren Auslosungen zu blockieren
- Intern: doppelte Konstanten und doppelter Code zusammengeführt (Ressourcennamen, Statusmengen, Zeitspannen, Wochenanfang, offene Zuteilungen im Snapshot)
- Behoben: Ein einmaliger Zeitplan wird nicht mehr archiviert oder gelöscht, wenn seine Auslosung fehlgeschlagen ist
- Behoben: Zeitplan-, Erinnerungs- und Wartungs-Zeitgeber werden auch nach einem unerwarteten Fehler im Rückruf neu gesetzt
- Die Aufbewahrung des Verlaufs beträgt mindestens 373 Tage (Standard 373): Häufigkeitsregeln, Fairness-Fenster und offene Zuteilungen brauchen diesen Verlauf. Zu kurze gespeicherte Werte werden beim Start angehoben; Runden mit offenen Zuteilungen werden nie aufgeräumt
- Behoben: Eine Zuteilung mit längster Frist plus Kulanzzeit wurde bei Sommerzeit-Wechsel nie als verpasst markiert

## [0.4.0] – 2026-11-04

- Abwesenheiten können wiederkehren: neue Art „Wiederkehrend“ mit Wochentagen, Abstand in Wochen (z. B. jeden Mittwoch alle zwei Wochen), Beginn und optionalem Ende. Die Auslosung, die Fristfenster, die Kapazität und die Vorschau werten sie wie die übrigen Abwesenheiten aus; gespeicherte Abwesenheiten bleiben unverändert gültig, eine Migration ist nicht nötig
- Die Statistik (inklusive „Verlosungen je Aufgabe: Soll und Ist“) aktualisiert sich nach jeder Aktion (neue Auslosung, Erledigen, Tauschen, „Bleibt unerledigt“, Löschen) und nicht nur beim Öffnen

## [0.3.1] – 2026-11-04

- „Verlosungen je Aufgabe: Soll und Ist“ zeigt die Räume der Aufgaben
- Behoben: Das Panel (vor allem die lange Statistik) sprang beim Scrollen immer wieder an den Seitenanfang; die Tab-Leiste hat die Seite bei jedem Neuzeichnen zu sich zurückgeholt. Sie verschiebt jetzt nur noch sich selbst und nur beim Tabwechsel

## [0.3.0] – 2026-11-04

- Statistik: eigene Box „Verlosungen je Aufgabe: Soll und Ist“; für Aufgaben mit „höchstens n× in x Zeiträumen“ zeigt sie, wie oft die Aufgabe im laufenden und in den drei vorherigen Fenstern verlost wurde (z. B. 2 / 3 in den letzten 2 Monaten), sodass der Admin die Häufigkeit nachprüfen kann
- Die Auslosungsliste zeigt nur die Aufgaben, die in dieser Runde vergeben werden können: Es gibt höchstens so viele Aufgaben wie mitmachende Personen (je Person eine Aufgabe pro Runde). Bei mehr Aufgaben werden die Aufgaben zufällig gewählt, damit die Runde nicht vorhersehbar ist
- Aufgaben lassen sich mit „höchstens n× in x Tagen/Wochen/Monaten“ einplanen (z. B. 5× in 2 Monaten, 1× in 2 Wochen); das Fenster umfasst die laufende und die vorherigen Kalenderperioden. Bestehende Aufgaben behalten ihr Verhalten (x = 1)
- Personen, Aufgaben und Zeitpläne erscheinen im Panel alphabetisch, ohne Beachtung der Groß-/Kleinschreibung und nach der Sprache von Home Assistant (Umlaute, Zahlen nach ihrem Wert); ebenso die Räume in der Auswahl
- Eine Aufgabe kann mehrere Räume haben (Mehrfachauswahl im Aufgaben-Popup); alle Räume erscheinen in Übersicht, Auslosung, Aufgabenkarte, Historie (auch im CSV, durch Komma getrennt) und Statistik. Bereits gespeicherte einzelne Räume werden beim Start automatisch übernommen (Speicherstand 1.3)

## [0.2.0] – 2026-11-04

- Hinzufügen und Bearbeiten von Personen, Aufgaben und Zeitplänen öffnen in Popups (auf dem Smartphone Vollbild); Zahlenfelder (+/−) stehen paarweise nebeneinander, die Abwesenheiten scrollen ab zwei Einträgen
- Aufgaben haben eine Mindest-Belastbarkeit (egal, halb, voll); wer darunter liegt, kommt für die Aufgabe nicht ins Rad und kann sie auch nicht per Tausch übernehmen
- 16 Personenfarben (nach Farbton sortiert, zwei Reihen à 8) statt 8
- Hat ein Zeitplan keine Animation gewählt, wird die Runde sofort ausgelost und die Aufgabenliste erscheint direkt
- Der Name ist überall englisch: „Task Wheel of Fortune“ in HACS und in der Integrationsliste (Version 0.1.1 wurde nicht veröffentlicht, ihre Änderungen sind hier enthalten)
- Drei neue Auslosungs-Animationen: Rubbellose (selbst rubbeln oder per Münze, beim Gewinnerlos ist die Runde fertig), Eilmeldung (Zeitung mit Gerüchten und Stempel) und Oscar-Verleihung („Und die Aufgabe geht an …“)
- Die neuen Animationen zeigen keine Gewinnchancen; Oscar-Kuvert (der Zettel ragt nicht mehr heraus) und Zentrierung von Eilmeldung und Rubbellosen nachgebessert
- Aufgaben lassen sich einem Home-Assistant-Raum (Bereich) zuweisen; der Raum erscheint auf der Aufgabenkarte, in Übersicht, Auslosung, Historie (auch im CSV) und Statistik
- Titel auf Deutsch und Englisch: Seitenleiste und Panel-Überschrift heißen bei deutscher Systemsprache „Aufgaben-Glücksrad“, sonst „Task Wheel of Fortune“; HACS und Integrationsname bleiben englisch
- Panel für Tablet und Smartphone optimiert, vor allem die Auslosung (Bühne oben, kompaktes Layout, Menü-Knopf, Touch-Größen)
- README erklärt Fairness und fairen Anteil (Belastbarkeit, Anwesenheitstage, Punktefaktoren) mit Beispielen
- README komplett auf Englisch, die HACS-Installationsanleitung steht ganz oben

## [0.1.0] – 2026-11-03

Erste Veröffentlichung über HACS als benutzerdefiniertes Repository.

- Personen, Aufgaben, Zeitpläne und Auslosung mit Animation im Panel
- Fairness-Gewichtung, Tausch mit Joker, „Bleibt unerledigt“, Historie mit CSV-Export und Statistiken
- Home-Assistant-Anbindung: Dienste, Events, Sensoren, To-do-Listen, Buttons, Benachrichtigungen

[Unveröffentlicht]: https://github.com/stacknoise/hass-task-wheel-of-fortune/compare/v0.10.1...HEAD
[0.10.1]: https://github.com/stacknoise/hass-task-wheel-of-fortune/compare/v0.10.0...v0.10.1
[0.10.0]: https://github.com/stacknoise/hass-task-wheel-of-fortune/compare/v0.9.4...v0.10.0
[0.9.4]: https://github.com/stacknoise/hass-task-wheel-of-fortune/compare/v0.9.3...v0.9.4
[0.9.3]: https://github.com/stacknoise/hass-task-wheel-of-fortune/compare/v0.9.2...v0.9.3
[0.9.2]: https://github.com/stacknoise/hass-task-wheel-of-fortune/compare/v0.9.1...v0.9.2
[0.9.1]: https://github.com/stacknoise/hass-task-wheel-of-fortune/compare/v0.9.0...v0.9.1
[0.9.0]: https://github.com/stacknoise/hass-task-wheel-of-fortune/compare/v0.8.0...v0.9.0
[0.8.0]: https://github.com/stacknoise/hass-task-wheel-of-fortune/compare/v0.7.2...v0.8.0
[0.7.2]: https://github.com/stacknoise/hass-task-wheel-of-fortune/compare/v0.7.1...v0.7.2
[0.7.1]: https://github.com/stacknoise/hass-task-wheel-of-fortune/compare/v0.7.0...v0.7.1
[0.7.0]: https://github.com/stacknoise/hass-task-wheel-of-fortune/compare/v0.6.3...v0.7.0
[0.6.4]: https://github.com/stacknoise/hass-task-wheel-of-fortune/compare/v0.6.3...2cfd224
[0.6.3]: https://github.com/stacknoise/hass-task-wheel-of-fortune/compare/v0.6.2...v0.6.3
[0.6.2]: https://github.com/stacknoise/hass-task-wheel-of-fortune/compare/v0.6.1...v0.6.2
[0.6.1]: https://github.com/stacknoise/hass-task-wheel-of-fortune/compare/v0.6.0...v0.6.1
[0.6.0]: https://github.com/stacknoise/hass-task-wheel-of-fortune/compare/v0.5.0...v0.6.0
[0.5.0]: https://github.com/stacknoise/hass-task-wheel-of-fortune/compare/v0.4.0...v0.5.0
[0.4.0]: https://github.com/stacknoise/hass-task-wheel-of-fortune/compare/v0.3.1...v0.4.0
[0.3.1]: https://github.com/stacknoise/hass-task-wheel-of-fortune/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/stacknoise/hass-task-wheel-of-fortune/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/stacknoise/hass-task-wheel-of-fortune/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/stacknoise/hass-task-wheel-of-fortune/releases/tag/v0.1.0
