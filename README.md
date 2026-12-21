# Jaarlijn

Muziekquiz: luister naar een fragment, raad artiest, titel en jaar.

- **Spel**: puntenspel (om de beurt of samen raden, teams, themarondes, finale, hints) of tijdlijnspel.
- **Oefenarena**: oefenen met statistieken, herhaalstapel en moeilijkheidsniveaus.
- **Minispellen**: snelheidsronde, Wie is het?, Ouder of jonger, Reeks.

Ruim 2.300 nummers, waaronder de hele Top 2000 (editie 2026) en thema-stapels (film, kerst, zomer, one-hit wonders, Eurovisie).
Fragmenten van 30 seconden komen van iTunes, met Deezer als reserve. Te installeren als app op je beginscherm.

## Soortenjager (map `vogelen/`)

Een los 3D-spel over vogels kijken in een open wereld die op Nederland lijkt: kust, haven, waddeneiland, polder, meren, bos, heide, dorp en stad (4,8 × 4,8 km). Er zijn 417 soorten, met dezelfde maanden, zeldzaamheid en kansberekening als Calvins Vogeltelling en de quiz Welke vogel? Je loopt, fietst, rijdt en vaart, volgt meldingen, doet klussen en ontloopt de boswachter. Geen bouwstap nodig: start een webserver (`python3 -m http.server`) en open `/vogelen/`.

- `js/species.js`: alle soorten (verenkleed, leefgebied, seizoen, geluid). Een soort toevoegen is één regel.
- `js/birdmodel.js`: maakt van die gegevens een 3D-vogel. `js/world.js`: landschap. `js/audio.js`: vogelzang.
- `js/data.js`: maanden, zeldzaamheid, kenmerken en bronvermelding per soort. `js/soorten2.js`: uiterlijk van de extra soorten en verenkleden.
- `js/leven.js`: voertuigen, verkeer, mensen, klussen, winkel en boswachter. `js/modellen.js`: hun 3D-vormen.
- `js/game.js`: spelregels, gedrag en licht. `js/ui.js`: schermen en bediening.
- `media/`: foto's en geluiden van iNaturalist-waarnemers, met maker en licentie in de gids (CC0, CC BY, CC BY-SA, CC BY-NC, CC BY-NC-SA).
- `vendor/`: three.js 0.169 (MIT).
