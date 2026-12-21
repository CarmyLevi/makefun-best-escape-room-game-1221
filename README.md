# The Clockwork Conservatory

[![make.fun](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/CarmyLevi/makefun-best-escape-room-game-1221/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/CarmyLevi/makefun-best-escape-room-game-1221/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600)

An original one-room escape game built for the [make.fun](https://make.fun/bounty/best-escape-room-game-20261221-1600) bounty **best-escape-room-game-20261221-1600**.

You are locked inside a clockwork greenhouse-observatory. Three locks chain together:

1. **LOCK 1 - Desk keypad.** The wall clock stopped at 04:17 and the painting counts four orchids, one moon and seven stars. Code **0417** opens the drawer: a Brass Key and a gardener note.
2. **LOCK 2 - Glass cabinet.** Use the Brass Key to take the Crank Handle and the Star Map.
3. **LOCK 3 - Exit dials.** The Star Map orders the dials SUN, MOON, STAR. Install the crank, set the dials, turn the crank three times, and open the door.

## How to play

- Click hotspots (clock, painting, bookshelf, telescope, fern, carpet, desk, cabinet, door) to examine them.
- Click an inventory item to select it, then click its target to use it.
- Keypad: mouse buttons, or keyboard 0-9, Enter, Backspace.
- Dials: arrow buttons, or keyboard arrows; Space turns the crank, Enter opens the door.
- Tab switches between the keypad and dial panels; R restarts the room.
- Hints unlock only when you stall: 40 seconds without progress or 3 wrong tries in a row. Press H or the HINT button.
- Score: 1000 base + time bonus + 250 no-hint bonus - 25 per wrong try. The verdict panel shows the exact sum.

## Run locally

```bash
node serve.ts --port 8080
```

Then open the local page in desktop Chrome. Screenshots are staged with `?shot=cover`, `?shot=room`, `?shot=keypad` and `?shot=verdict`.

## Structure

- `game/src/world.js` - pure game rules and state (no DOM), driven by both the browser and the Node test.
- `game/src/clues.js` - the three-lock clue chain, items, examine text and tiered hints.
- `game/src/render.js` - canvas renderer for the room, HUD, codex, inventory and panels.
- `game/src/input.js` - mouse and keyboard handling.
- `game/src/codex.js` - solved-clue tracking shown in the codex panel.
- `game/src/shots.js` - deterministic screenshot staging through the real rules.
- `game/src/config.js` - layout, colors, fonts and hotspot rectangles.
- `game/src/main.js` - browser shell and frame loop.
