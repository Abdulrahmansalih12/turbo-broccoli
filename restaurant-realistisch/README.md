# Restaurant Websites

Acht Designs für Restaurants, jedes mit eigenem 3D-Modell, eigener Scroll-Szene und eigener Speisekarte. Reines HTML, CSS und JavaScript ohne Build-Schritt. Ordner auf einen Webserver legen, fertig.

| Nr. | Design | Beispielname | Reservieren |
|---|---|---|---|
| 1 | Pizzeria | Teig & Glut | Tischplan |
| 2 | Döner | Drehmoment | Schritt für Schritt |
| 3 | Burger | Stapelweise | Schritt für Schritt |
| 4 | Sushi | Erste Rolle | Wochentafel |
| 5 | Café | Zweite Tasse | Satz |
| 6 | Orient | Sufra | Tischplan |
| 7 | Fine Dining | Siebter Gang | Satz |
| 8 | Eisdiele | Drei Kugeln | Schritt für Schritt |

## Links
- `#design-1` bis `#design-8` öffnet ein Design direkt.
- `?laden=Bella+Mia#design-1` zeigt es mit dem Namen des Restaurants.
- `?tisch=4#design-1` ist der Link hinter dem QR-Code auf Tisch 4.

## Dateien
- `js/inhalt.js` Texte, Speisekarten, Pakete, Preise, eigene WhatsApp-Nummer (`KONTAKT.wa`)
- `js/daten.js` Speicherschicht, `js/beispiele.js` gerechnete Beispieldaten
- `js/kern.js` Zeiten und freie Tische, `js/buchen.js` Reservieren und Bestellen
- `js/seite.js` Aufbau der Seiten, `js/szenen.js` Scroll-Szenen, `js/drei.js` 3D-Modelle
- `js/tafel.js` Verwaltung, `js/verkauf.js` Verkaufsseite

## Was funktioniert
Reservieren ohne Doppelbelegung, Tischplan, Vorbestellen mit Korb, Küchenboard, Speisekarte ändern, ausverkauft, Tagesangebot, QR-Codes, Zeiten und Tische, Stempel, Gutscheine, Warteliste, Deutsch und Arabisch. Alles wird im Browser des Geräts gespeichert.

## Was nur gezeigt wird
Gäste, Umsatz und Bestellungen mit dem Zeichen „Beispiel“, der Stadtplan und die Bilder (3D-Beispiele, keine Fotos). Allergene sind Beispiele und müssen vom Restaurant geprüft werden.

## Was für den echten Betrieb fehlt
Datenbank auf einem Server, Anmeldung für das Restaurant, automatische Nachrichten, Online-Zahlung, Impressum und Datenschutztext, eigene Domain.
