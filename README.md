# The Clockwork Conservatory

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/CarmyLevi/makefun-best-escape-room-game-1221/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/CarmyLevi/makefun-best-escape-room-game-1221/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

An original one-room escape game built for the [make.fun](https://make.fun/bounty/best-escape-room-game-20261221-1600) bounty **best-escape-room-game-20261221-1600**.

You are locked inside a moonlit clockwork greenhouse-observatory. Five locks chain together, each one handing you the tool for the next:

1. **LOCK 1 - Desk keypad.** The wall clock stopped at 04:17 and the painting counts four orchids, one moon and seven stars. Code **0417** opens the drawer: a Brass Key and a gardener note.
2. **LOCK 2 - Glass cabinet.** Use the Brass Key to take the Watering Can and the Star Map (SUN, then MOON, then STAR).
3. **LOCK 3 - Moon ferns.** Fill the can at the rain barrel under the window, then water the SUN, MOON and STAR fern planters in sky order. Wrong order resets the beds. The moon orchid blooms and drops a Crystal Lens.
4. **LOCK 4 - Telescope.** Fit the Crystal Lens in the cloudy telescope and count the stars: three bright ones spring a base compartment holding the Crank Handle.
5. **LOCK 5 - Exit dials.** Install the crank, set the dials SUN - MOON - STAR, turn the crank three times, and open the door.

The SUN-MOON-STAR order is corroborated four ways - star map, carpet, telescope ring and fern planters - so every step is deducible from the room itself. A five-clue codex tracks SOLVED/LOCKED progress and always names the next step.

## How to play

- Click hotspots (clock, painting, bookshelf, telescope, rain barrel, fern planters, carpet, desk, cabinet, door) to examine them.
- Click an inventory item to select it, then click its target to use it.
- Keypad: mouse buttons, or keyboard 0-9, Enter, Backspace.
- Telescope: FIT CRYSTAL LENS, then COUNT STARS (or Enter).
- Dials: arrow buttons, or keyboard arrows; Space turns the crank, Enter opens the door.
- Keys 1/2/3 open the keypad, telescope and dial panels; Tab switches panels; R restarts the room.
- Hints unlock only when you stall: 40 seconds without progress or 3 wrong tries in a row. Press H or the HINT button.
- Score: 500 base + 300 per lock opened + time bonus + 250 no-hint bonus - 25 per wrong try. The verdict panel shows the exact sum.

## Run locally

```bash
node serve.ts --port 8080
```

Then open the local page in desktop Chrome. Screenshots are staged with `?shot=cover`, `?shot=room`, `?shot=keypad` and `?shot=verdict`.

## Structure

- `game/src/world.js` - pure game rules and state (no DOM), driven by both the browser and the Node test.
- `game/src/clues.js` - the five-lock clue chain, items, examine text and tiered hints.
- `game/src/render.js` - canvas renderer for the moonlit room, HUD, codex, inventory and panels.
- `game/src/input.js` - mouse and keyboard handling.
- `game/src/codex.js` - solved-clue tracking shown in the codex panel.
- `game/src/shots.js` - deterministic screenshot staging through the real rules.
- `game/src/config.js` - layout, colors, fonts and hotspot rectangles.
- `game/src/main.js` - browser shell and frame loop.
