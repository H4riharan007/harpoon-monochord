# Harpoon Monochord

Harpoon Monochord is a browser-based Canvas platform puzzler set among floating islands, cloud docks, and sky-whale routes. Cross the platforms, work the winch, and tune each monochord to its displayed string ratio.

## Run the game

Open `index.html` in a modern desktop browser. The game uses vanilla JavaScript and the Canvas API; there is no build step or external dependency.

## Controls

| Input | Action |
|---|---|
| A / Left Arrow | Move left |
| D / Right Arrow | Move right |
| W / Up Arrow / Space | Jump |
| E | Activate a nearby winch or lock a tuned string |
| R | Restart the current phase |
| Esc | Pause or resume |
| Mouse | Use menus and settings |

Movement includes acceleration, jump buffering, and coyote time. Checkpoints and phase progress are saved in the browser.

## Campaign

The campaign has 20 sequentially unlocked phases:

1. **Level 1 — Beginner's Cloud Dock:** First Flight; Bridge Introduction; The Monochord; First Ratio Challenge.
2. **Level 2 — Bridge and Balance:** Moving Bridges; Twin Monochords; Balance Mechanism; Bridge Master.
3. **Level 3 — Rotating Spotlight:** The Watchtower; Shadow Crossing; Hidden Mechanisms; Light and Sound.
4. **Level 4 — Breaking Winch Cables:** Unstable Winch; Cable Failure; Emergency Bridge; The Final Mechanism.
5. **Level 5 — Sky Whale Master Challenge:** The Sky Whale Dock; Three-String Challenge; The Mechanical Storm; The Master Monochord.

Later phases combine movable bridge carriages, multi-string ratio puzzles, rotating spotlights, and winch cable hazards. Complete each phase's objectives to unlock the next; completed phases can be replayed from the phase-selection menu. The final phase has a dedicated game-completion screen.

## Gameplay mechanics

Phase 2 introduces a moving bridge shuttle: jump aboard, ride it across the gap, then jump onto the far dock. A safe checkpoint is saved after reaching that dock. In Phase 5, tune the 3:4 ratio, land on the far dock, then jump back onto the aligned carriage. Reach a winch and press **E** to begin tuning. Hold **A** or **D** to move the string's division point toward the visible target, then press **E** to lock the ratio; multi-string phases require solving each string. The HUD shows the target, live ratio, and guided sweet spot. Phase 7 also requires stepping on both balance plates. In spotlight phases, avoid lingering in a beam; in cable phases, heed the tension warning and wait for a dropped bridge carriage to recover before crossing. The final storm phases add stronger changing wind.

Existing saves derive the next unlocked phase from recorded phase completions, so prior progress remains usable as the campaign expands.

## Menus and audio

The main menu offers phase selection, controls, settings, and credits. Pause with Esc to resume, restart the phase, open settings, or return to the menu. Synthesized audio plays after browser interaction; master, effects, and music volume and mute preferences are saved locally.

## Save data

Progress (unlocked and completed phases, best times, current phase, and checkpoints) and audio preferences are stored in this browser's `localStorage`. Clearing site data removes those saves.

## Project files

- `index.html` — game interface and overlays
- `style.css` — responsive layout and visual styling
- `script.js` — Canvas rendering, physics, puzzles, progression, and audio

## Developer

**Hariharan S** · [@H4riharan007](https://github.com/H4riharan007)

## License

This project is developed for educational and game-development purposes.
