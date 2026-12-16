# Monarch Money

Kontostände, Nettovermögen und Cashflow aus Monarch Money in Gladys Assistant. Nur lesend, Cloud.

## Installation

1. Öffne in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suche **Monarch Money** und klicke auf **Installieren**.
3. Warte, bis der Container gestartet ist: Die Integration erscheint in der Liste.

## Konfiguration

- **Sitzungstoken** (Pflicht): das Token deiner Monarch-Money-Sitzung. Melde dich im Browser bei [monarchmoney.com](https://www.monarchmoney.com/) an, öffne die Entwicklertools, dann _Application_ (oder _Speicher_), _Local Storage_, und kopiere den von der App gespeicherten Wert `token`. Behandle ihn wie ein Passwort: Gladys hält ihn geheim und nutzt ihn nur zum **Lesen** deiner Daten. Läuft er ab, füge einen neuen ein.
- **Aktualisierungsintervall**: wie oft Monarch Money gelesen wird (standardmäßig 900 s, mindestens 5 Minuten).
- Die Schaltfläche **Verbindung testen** prüft das Token und zeigt die Zahl der gefundenen Konten.

## Verwendung

- Öffne den Tab **Erkennung**: Ein Gerät **Monarch Money summary** (Nettovermögen, Vermögen, Verbindlichkeiten, Einnahmen, Ausgaben und Ersparnis des laufenden Monats) und ein Gerät pro Konto (sein Kontostand) werden angeboten. Versteckte und geschlossene Konten werden übersprungen.
- Das Nettovermögen ist Vermögen minus Verbindlichkeiten, für die Konten, die Monarch Money im Nettovermögen zählt. Beträge sind in der Währung deines Monarch-Profils.

## Szenen und Dashboards

- **Auslöser**: _Kontostand geändert_ und _Nettovermögen geändert_, mit Filter Anstieg/Rückgang und den Beträgen neu, vorher und Änderung als Variablen. Sie lösen aus, wenn eine Aktualisierung einen anderen Wert sieht (nicht beim ersten Lesen).
- **Aktion**: _Monarch Money aktualisieren_ liest die Daten sofort und liefert die Zahl der Konten und das Nettovermögen.
- **Widget**: _Finanzübersicht_ zeigt Nettovermögen, Einnahmen, Ausgaben, Sparquote, den Verbindungsstatus und eine Schaltfläche zum Aktualisieren.

## Hilfe

Eine Frage oder ein Problem? Frage im [Gladys-Community-Forum](https://community.gladysassistant.com) oder öffne ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-monarch-money/issues). Diese Integration steht in keiner Verbindung zu Monarch Money.
