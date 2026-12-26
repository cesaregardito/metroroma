# Roma in Metro

[Play Roma in Metro](https://cesaregardito.github.io/metroroma/)

A browser-based 3D simulator of Rome’s Metro A, B and B1. Start at any station and drive the train or board as a passenger. The station guide pairs 53 platform environments with photographs, including separate entries for the two lines at Termini.

| Service | Route | Stops |
| --- | --- | ---: |
| A | Battistini – Anagnina | 27 |
| B | Rebibbia – Laurentina | 22 |
| B1 | Jonio – Laurentina via Bologna | 19 |

## Run locally

Serve the repository root with a static web server. With Python installed, run

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://localhost:8000/). The simulator uses JavaScript modules and fetches route data over HTTP. All game assets are included. No build step or package installation is required.

## Play

Choose a line and tap the departure station to set the starting point and direction. In Passenger mode, walk through an open door or tap **Board train** to start automatic service. You can step off at any stop. In Driver mode, close the doors and increase power. Bring the train to rest within 5 m of the marker on A or 10 m on B and B1 to open the doors.

| Control | Action |
| --- | --- |
| Drag | Look around |
| Right-click the 3D view | Toggle free look. Move the mouse without holding a button, then right-click again to return to dragging. |
| Left joystick or W / A / S / D | Walk in the direction you choose on the platform or in a carriage |
| Left and right arrow keys | Turn |
| W / S in Driver mode | Adjust power and braking |
| Space | Jump on foot. In driver mode, operate the doors |
| Hold either Shift key | Run while moving on foot |
| X / H | Coast or sound the horn |
| C / R | Cycle cameras or reset the view |
| N | Skip to the next station approach once aboard |
| M / G | Open the map or station guide |
| Esc | Pause |

In the [driver’s cab at Colosseo](https://cesaregardito.github.io/metroroma/?v=pulizia&station=B13&mode=driver), drag to look out either side window, inspect the instruments or turn towards the cab door. The instrument panel, windscreen and wiper stay with the train. Double-tap the scene, select **Camera → Reset view** or press **R** to face forward again.

On a phone, drag the stick at bottom left with one thumb and use the other to look around. Push the stick farther to walk faster. Release it to stop. Station names use the device’s speech synthesiser when available. The occasional “Attenzione ai borseggiatori” message includes its own Italian audio and a short caption. Turn off Italian announcements in Settings to silence both types of announcement.

Each new journey has an independent 70% chance of a guitarist on board. In the third carriage he sings six stornelli in a continuous loop lasting 4 minutes and 28 seconds. Each song has an equal chance to open the concert, so consecutive journeys may start with the same song. Lyrics appear beside the station name. Station announcements and the pickpocket warning play at full volume while the music continues at its usual level. The music fades as you move to another carriage or step onto the platform.

Choose a song below for a preview at EUR Palasport. Tap **Start journey** and **Board train** to join the guitarist. Walking through a doorway always puts you in the carriage you choose. These links guarantee a singer on the first journey. [Surprise me](https://cesaregardito.github.io/metroroma/?v=pulizia&station=B20&concerto=1) picks a random opener.

| Opening song | Length | Audio |
| --- | --- | --- |
| [Le osterie](https://cesaregardito.github.io/metroroma/?v=pulizia&station=B20&concerto=1&brano=osterie) | 64 s | [Listen](https://cesaregardito.github.io/metroroma/osterie.mp3?v=cammino) |
| [Er Giubileo](https://cesaregardito.github.io/metroroma/?v=pulizia&station=B20&concerto=1&brano=giubileo) | 36 s | [Listen](https://cesaregardito.github.io/metroroma/giubileo.mp3?v=tris) |
| [Fior de limone](https://cesaregardito.github.io/metroroma/?v=pulizia&station=B20&concerto=1&brano=limone) | 32 s | [Listen](https://cesaregardito.github.io/metroroma/canto.mp3?v=dieci) |
| [Destra e sinistra](https://cesaregardito.github.io/metroroma/?v=pulizia&station=B20&concerto=1&brano=destra) | 32 s | [Listen](https://cesaregardito.github.io/metroroma/destra.mp3?v=sette) |
| [L’urtima corsa](https://cesaregardito.github.io/metroroma/?v=pulizia&station=B20&concerto=1&brano=urtima) | 40 s | [Listen](https://cesaregardito.github.io/metroroma/urtima.mp3?v=osterie) |
| [Roma, nun fa’ la stupida stamattina](https://cesaregardito.github.io/metroroma/?v=pulizia&station=B20&concerto=1&brano=stamattina) | 64 s | [Listen](https://cesaregardito.github.io/metroroma/stamattina.mp3?v=sette) |

At [Ottaviano](https://cesaregardito.github.io/metroroma/?v=pulizia&station=A06&view=scale) and Lepanto, turn at the recessed landing to face the staircase running along the tracks. Walking stops at the first step. The stairs and finishes were reconstructed from photographs, so dimensions and placement are approximate. Cipro and Spagna also have distinct platform fittings and ceiling designs.

About one in five people on each platform paces along it, turning at the ends of a short walk and yielding to you. On board, passengers stay in their places while the rose seller walks the aisle. At the start of each journey, *Er Binario* draws three illustrated articles at random from eight stories, excluding the previous journey’s three. All readers share that edition, with a fixed forecast and the date in Rome at departure. The browser remembers the last three story IDs across reloads when local storage is available.

Look for cats on the outdoor platforms at Ponte Mammolo, Piramide, Garbatella, Basilica San Paolo, Marconi and EUR Magliana. Each journey has a 50% chance of a rose seller. He stays in one randomly chosen carriage (1, 2, 4, 5 or 6), walking along the aisle and offering roses to seated passengers. If you’re in his way, he waits for you to pass.

When the seller travels alone, **Board train** takes you straight to him. If the guitarist or the rare passenger is also aboard, you’ll start in carriage 3. Tap **Step off** and then **Board train** to switch between the two carriages while the doors are open. Walking through a door always takes you to that carriage.

[Try it on the B towards Rebibbia](https://cesaregardito.github.io/metroroma/?v=vagoni&station=B20&dir=reverse&rose=1). This link guarantees a seller and takes you to his carriage first on the opening journey.

Open **Achievements** from the home screen or pause menu to see all 15 goals, filter by completion and expand station and song checklists. Sightings count when you look at a cat up close on your platform, or at the rose seller or a rare passenger in your carriage. Listen to at least five seconds of each song in the guitarist’s carriage with audio enabled. For driving records, make stops manually without Skip or Assist. Progress stays in this browser’s local storage and is lost if you clear site data. Where storage is blocked, the current page keeps progress until it closes or reloads.

Around one in five adult passengers travels with a child. They wait or sit together and walk side by side, with the child taking shorter steps. Both stop when you stand in their way. On board, they sit in adjacent seats or stand together by the end windows.

The 1,024 adult passenger profiles combine ten heights from 1.50 to 1.95 m, six builds with both feminine and masculine proportions, six face shapes, five nose shapes and four eye shapes. Every height and build can have short hair or one of three longer cuts. The game reshapes existing polygons and keeps each rider's appearance across poses and viewing distances.

Look out for readers with books or newspapers, couples holding hands, sleeping commuters and neighbours chatting. Other passengers listen through headphones, check a watch, use a fan, look in a tote bag for a metro pass or sip a beer. Once you get close, the passenger with the tote bag searches for 20 seconds, takes the pass out and keeps it in hand. About 40% of adults wear one of ten illustrated Roman joke T-shirts.

Each new journey has an independent 1% chance of featuring Francesco Totti in the third carriage. The game draws once at departure and keeps the same passenger list for all stops. The supplied 1996–97 Roma photograph guided the shape of the low-poly face, the centre-parted hair and the burgundy and gold number 10 shirt. The head uses the same solid-colour geometry as the other passengers.

The train waits while you are on the platform or in a doorway. Camera views from the platform are previews. Tap **Back to platform** to resume walking from the same spot. Once aboard, **Wait** stays on across camera changes until you resume or request departure.

At [Spagna](https://cesaregardito.github.io/metroroma/?v=pulizia&station=A09&view=scale), [Policlinico](https://cesaregardito.github.io/metroroma/?v=pulizia&station=B09&view=scale) and [Castro Pretorio](https://cesaregardito.github.io/metroroma/?v=pulizia&station=B10&view=scale), tap **Start journey** to start beside the stairs. Walk across the landing and through either arch back to your platform. You can watch the opposite train arrive, open its doors and depart. The cones at the far arch and the first stair mark the walking limits. The train cycle and the positions of the openings are illustrative. This view also works at Cornelia, Baldo degli Ubaldi and every A stop from Flaminio through Furio Camillo.

On the platform, tap **Exits** and pick a destination. The yellow arrow tracks the direction to push the stick as you turn. Follow the platform signs through the passages and halls, then retrace your steps or tap **Platform** to return. Approaching a carriage, crossing the threshold and looking out through a window use the same six-car model.

Try EUR Palasport [towards Laurentina](https://cesaregardito.github.io/metroroma/?station=B20) for the blue arcade, ticket gates and two flights towards Viale America, or [towards Rebibbia](https://cesaregardito.github.io/metroroma/?station=B20&dir=reverse) for the hall facing the lake. Any station can be preselected with its code from [access.json](access.json) in the station query parameter.

The walkable area includes the platform, level passages, ticket halls and lift lobbies. You can look along stairways and escalators. Movement stops at the first step, with no change of scene. The streets beyond, lifts and onward connections are scenery.

On the platform, look for the red marker on the route strip to find your station. [Line A at Barberini](https://cesaregardito.github.io/metroroma/?v=pulizia&station=A10&view=schema) runs straight from Battistini to Anagnina. The [B and B1 maps at Bologna](https://cesaregardito.github.io/metroroma/?v=pulizia&station=B08&view=schema) show both routes from Laurentina, with the fork towards Rebibbia and Jonio. The strips above the train doors show the whole line without a fixed location marker.

Open **Station guide → Photos and plans** to inspect the references for each platform environment. The guide distinguishes drawings of platforms or sections, concourse plans, street-level drawings and locations where only photographic or descriptive evidence was verified. The models combine references from different years. Street entrances are grouped by destination and their underground connections, spacing and dimensions are approximate. These models are for exploration in the game and should not be used to plan real travel.

The [Italian atlas](https://cesaregardito.github.io/metroroma/stazioni.html?v=pulizia#B20) pairs each photograph with the same 3D geometry used in the simulator. Drag the scene, switch platforms, inspect an entrance or start a journey from the selected stop. Each [station record](riscontri.json) describes the evidence, changes and uncertainties. Twelve entries include a platform plan, schematic or section, fourteen have concourse or access drawings and two have site plans. The other twenty-five rely on imagery and descriptions.

The [poster gallery](https://cesaregardito.github.io/metroroma/stazioni.html?v=pulizia#manifesti) features 49 original Roman parody ads. The poster numbers follow the original catalogue. Look for the [kittens of Largo Argentina](https://cesaregardito.github.io/metroroma/stazioni.html?v=pulizia#manifesto-81) and the [cat on the Colosseum](https://cesaregardito.github.io/metroroma/stazioni.html?v=pulizia#manifesto-82). The businesses are fictional. Posters are assigned by platform and wall position so they stay in place as you move.

## Testing

Run `node --test test*.mjs` with Node.js 24 to run all checks. The module test follows imports from the game and atlas, checks that each script loads from a single URL and verifies cache eviction.

### Routes and controls

Run `node test.mjs` to check a complete journey. The tests cover automatic service in both directions on each route, stop accuracy, speed limits, manual departure, a missed stop, recovery, gallery file coverage and walking through open doors in both directions.

Run `node test-boarding.mjs` to check camera previews, departure interlocks, walking off just before closing and exterior camera clearance at station portals.

Run `node test-cab.mjs` to check the cab pose and instrument updates while looking around on all three routes.

Run `node test-movement.mjs` to check jumping near doors, running and speed changes.

Run `node test-crossings.mjs` for alignment in both directions, the cone barriers at all 15 twin-bore stations and the independent return trains.

Run `node test-colli.mjs` to check return rails, tunnel clearance and passing trains in both directions at all 33 stations with side or island platforms. It also checks the buffer walls at covered termini and the open tracks beyond Laurentina.

Run `node test-access.mjs` to check guidance, approaches to the first step of each stair or escalator, return walks, the twin exits at EUR Palasport and EUR Fermi, the island at Colli Albani and the connected halls at Cipro and Numidio Quadrato.

Run `node test-atmosphere.mjs` for the 70% appearance probability, music and announcement timing, passenger placement, and clear aisles in both directions.

Run `node test-passeggio.mjs` for platform walks, turns, clearance, stopping for the player, and fixed positions on board.

Run `node test-traguardi.mjs` to check all 15 achievements, saved progress, shared stations, driving streaks and audio conditions.

Run `node test-gatti.mjs` and `node test-rose.mjs` to check outdoor-only locations, clear paths, the 50% draw, boarding in the seller’s carriage, walking and offering roses, yielding to the player, visibility and mesh budgets.

Run `node test-giornale.mjs` to check the eight covers, story selection across journeys, Rome dates, storage and reuse of the four page textures.

Run `node test-bimbi.mjs` to check family counts, walking in both directions, seat assignments and clearance from the doors.

Run `node test-crowd.mjs` to check profile variety, crown heights, polygon counts, the ten activities, metro pass timing, rare passenger draw, paired seats, shirt distribution and musical cues at the loop boundary.

Run `node test-stazioni.mjs` to check the station records, route diagrams in both directions, reference metadata, photographs, interchange at Colosseo and poster selection.

## Sources and credits

The [station atlas](https://cesaregardito.github.io/metroroma/stazioni.html?v=pulizia&view=scale#A09) records the available evidence for the stairs and passages at each station. The [AICAP cross-sections](https://www.associazioneaicap.com/wp-content/uploads/2019/09/PISA-1993-parte2-13Mb.pdf#page=125) show the typical central gallery. [ACOS tables 4 and 5](https://www.agenzia.roma.it/documenti/schede/relazione_monitoraggio_tpl_2022_finale.pdf#page=9) count equipment across all floors. Exact doorway spacing, travel directions and stair lengths are estimates where drawings do not show them.

Inspired by [Joel Warren’s London by Rail](https://joelwarren.co.uk/london-tube-sim/). The train, cab, stations and controls are original interpretations. Architecture, scenery, signals, service patterns and timings are approximate. This is an independent simulation.

- The six stornelli have original arrangements for the game. “Le osterie” uses the [traditional melody](https://www.midi-miti-mici.it/musica-midi/midi-e-canti-popolari-italiani_04.asp?canzone=Le_osterie) transposed to F major. Four new Roman verses alternate with instrumental breaks at 120 beats per minute. The vocal rhythm of “Roma, nun fa’ la stupida stamattina” follows the [2/4 choral score of “Roma, nun fa’ la stupida stasera”](https://www.acrchorus.it/Coro/pdf/Roma%2C%20nun%20fa%20la%20stupida%20stasera.pdf), with syllable changes for the parody. “Er Giubileo” takes inspiration from the Roman ballad “Roma capoccia”. The fictional singer’s performances were synthesised locally using [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (im_nicola) for the guide vocals and ACE-Step 1.5 Turbo for the singing. Each song has its own guitar chords, lyric cues and mouth movements.
- The Italian pickpocket warning was synthesised with [Piper](https://github.com/OHF-Voice/piper1-gpl) using the [it_IT-paola-medium voice](https://huggingface.co/rhasspy/piper-voices/blob/main/it/it_IT/paola/medium/MODEL_CARD) (CC0 dataset).
- Route positions and distances were adapted from [Roma Servizi per la Mobilità GTFS](https://romamobilita.it/sites/default/files/rome_static_gtfs.zip), 21 December 2026, under [CC BY 3.0 Italia](https://creativecommons.org/licenses/by/3.0/it/). Track geometry was simplified for the simulation. See [track.json](track.json) for the track diagrams.
- The [station gallery](gallery/index.json) credits each Wikimedia Commons photo with its author, source and licence. Images were resized and converted to WebP. [Station references](styles.json) include photographs and videos used for modelling.
- The [access layouts and notes](access.json) link to station-specific sources, including the [ATAC plan for EUR Palasport, page 3](https://www.atac.roma.it/docs/default-source/locazioni/b16---eur-palasport.pdf#page=3). Equipment inventories can describe a whole station without locating individual flights. The coordinates in this file are simulation placements.
- Entrance mapping © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) under the Open Database License (ODbL), via [Geofabrik’s central Italy extract](https://download.geofabrik.de/europe/italy/centro.html).
- The menu and social preview share a screenshot from the cab at Colosseo. Earlier versions used photographs of [Battistini](https://commons.wikimedia.org/wiki/File:ATAC_CAF_Line_A_305.jpg) and [Cavour](https://commons.wikimedia.org/wiki/File:ATAC_CAF_403_(B).jpg) by Valerio171006, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). They were resized and converted to WebP.
- Barlow and Barlow Condensed are distributed under the [SIL Open Font License](OFL.txt).

See **Guide → About the reconstruction** in the simulator for additional references.
