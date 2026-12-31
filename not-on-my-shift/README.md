# Not On My Shift

3D side-view beat 'em up at a hospital ER door. Plain HTML and JavaScript, no build step. Three.js r128 is included.

## Run it
Double-click `index.html` to play. Browsers block music files when a page is opened that way, so for music serve the folder:

    python3 -m http.server 8000

then open http://localhost:8000. Fonts load from Google Fonts and fall back if offline.

## Controls
- Touch: joystick on the left, PUNCH and KICK on the right, tap the backup card when it lights up
- Keyboard: arrows or WASD move, J or Z punch, K or X kick, L or C backup, Esc pause
- Combos: any order of punch and kick, up to three hits. Both buttons at once is its own move.

## Files
- `data.js`: characters, combos (`MV`), enemies (`FOE`), enemy combos (`FOEC`), power-ups, waves (`SHIFT`), all the jokes
- `sim.js`: rules, movement, hits, enemy behavior, new sound effects. 60 steps a second
- `view.js`: 3D scene, animation, effects, speech bubbles
- `main.js`: menus, input, top-of-screen display, music choice
- `poses.js`: body poses for every attack
- `shared/`: 3D guard builder (`crew.js`), engine, props, guard stats (`roster.js`), base styles
- `music/`: two looping fight songs
- `faces.webp`: guard portraits, 8 across, in roster order

x runs left (hallway) to right (ambulance bay), the door is x = 0, z is depth.
