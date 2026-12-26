# Gwidge by Adam

Gwidge is a static 3D browser game. It runs from the repository root without a build step, package installation or CDN.

## Run locally

From the repository root, run `python3 -m http.server 8743 --bind 127.0.0.1` and open [Gwidge](http://127.0.0.1:8743/). Use HTTP so that the browser can load the separate audio file and fonts.

## GitHub Pages

Publish the repository root, keeping `index.html`, `.nojekyll`, `assets/`, `src/`, `styles/` and `vendor/` together. All game resources use relative URLs so the same files work at a project path such as `https://OWNER.github.io/Gwidge/`. Use the trailing slash for the directory URL.

Progress is saved in browser storage on the current origin. A local preview and the published site have separate saves.

## Source layout

- `index.html` loads the styles and deferred scripts. Scripts share a global scope and execute in document order. Keep `src/main.js` last.
- `src/viewport.js` handles browser gestures and visual viewport changes. `src/input.js` handles separate camera and joystick pointers.
- `src/world.js`, `src/islands.js`, `src/scenic.js` and `src/climate.js` generate the landscape. `src/actors.js` and `src/guardians.js` generate the models.
- `src/game.js` runs the game loop, camera, encounters and building rules. The other scripts group features such as gliding, quests, the map and collections.
- `styles/` holds layout and interface styles. Font URLs resolve relative to the stylesheet.
- `assets/` holds the soundtrack, fonts and font licences. `vendor/` contains Three.js and its licence.

## Tablet regression check

1. Start the game in landscape. Pinch and double-tap the scene. The full HUD should stay visible.
2. Hold the movement stick while dragging the camera with another finger. Lift both fingers and check that movement stops.
3. Open the map and scroll the goals, then rotate the device and close the map.
4. In build mode, tap the ground and confirm the preview follows the tapped spot. Cancel placement.
5. Switch away and return. Resume play and check that no pointer is stuck.
