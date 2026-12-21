# Jaarlijn

Muziekquiz: luister naar een fragment, raad artiest, titel en jaar.

- **Spel**: puntenspel (om de beurt of samen raden, teams, themarondes, finale, hints) of tijdlijnspel.
- **Oefenarena**: oefenen met statistieken, herhaalstapel en moeilijkheidsniveaus.
- **Minispellen**: snelheidsronde, Wie is het?, Ouder of jonger, Reeks.

Ruim 2.300 nummers, waaronder de hele Top 2000 (editie 2026) en thema-stapels (film, kerst, zomer, one-hit wonders, Eurovisie).
Fragmenten van 30 seconden komen van iTunes, met Deezer als reserve. Te installeren als app op je beginscherm.

## Soortenjager (map `vogelen/`)

Een los 3D-vogelspel: een open landschap dat op Nederland lijkt, met 132 soorten om te zoeken en op naam te brengen. Geen bouwstap nodig: start een webserver (`python3 -m http.server`) en open `/vogelen/`.

- `js/species.js`: alle soorten (verenkleed, leefgebied, seizoen, geluid). Een soort toevoegen is één regel.
- `js/birdmodel.js`: maakt van die gegevens een 3D-vogel. `js/world.js`: landschap. `js/audio.js`: vogelzang.
- `js/game.js`: spelregels, gedrag en licht. `js/ui.js`: schermen en bediening.
- `vendor/`: three.js 0.169 (MIT).
