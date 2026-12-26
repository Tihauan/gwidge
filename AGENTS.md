# Working on Gwidge

These instructions apply to the whole repository. Read [README.md](README.md) for the project layout, local server and GitHub Pages setup.

## Preserve the adventure

- Keep exploration and friendship central. Players can finish all three islands without combat. Check both peaceful and battle routes when changing progression.
- Write short, concrete prompts for an eight-year-old. Keep puzzles untimed, give useful hints and allow retries without losing progress.
- Support keyboard, mouse and tablet touch. Keep camera movement independent of the joystick and respect reduced motion and audio settings.

## Make changes in the source

- Edit the tracked files directly. The repository is the deployable site. Keep asset paths relative so the game works under `/Gwidge/`. Keep third-party code and licences in place.
- Scripts in `index.html` use `defer` and share global scope. Check for name collisions and load dependencies before top-level code uses them. Keep `src/main.js` last.
- Route UI actions through `action()` and screen transitions through `switchMode()` in `src/ui.js`. For pointer input, use `gamePoint()` in `src/viewport.js` to account for browser zoom. Check pointer cancellation and release in `src/input.js`.
- Keep terrain, collision, map markers and guided walking consistent. Preserve the random seed around decorative generation so adding scenery does not move gameplay objects.

## Protect saved games

Use an isolated browser profile for testing. Never clear a player's saves to fix a bug.

- Review `src/game.js`, `src/islands.js` and `src/recovery.js` together when changing persistence. Support older `gwidge.adam.v1` saves and preserve backup recovery and stale-tab protection.
- Array positions identify buildings, creatures, islands and collectibles in saves. Preserve existing IDs and bit positions. If they must change, migrate old data and update validation.

## Verify the affected behaviour

1. Run `python3 -m http.server 8743 --bind 127.0.0.1` from the repository root. Open [the game](http://127.0.0.1:8743/) and check the browser console and network requests.
2. Play the changed flow, including cancellation or retry where relevant. Reload and verify persisted state. For input or layout work, run the [tablet regression check](README.md#tablet-regression-check) in both orientations.
3. For visual or performance changes, compare the same scene before and after. For asset or loading changes, also test from a project subpath.
4. Run `git diff --check` and review `git status --short`. Report what you tested, what remains unverified and whether tablet checks used emulation or hardware.
