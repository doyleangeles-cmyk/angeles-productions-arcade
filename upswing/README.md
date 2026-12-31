# Upswing: handoff

A one-button swinging game with a live big-band score. You play a random KM crew guard, swinging on a red silk ribbon from lamp to lamp through a city built from giant instruments. Plain JavaScript and three.js r128, with no build step. Everything it needs is in this folder.

## Run it

Browsers block the music files if you open `index.html` directly, so serve the folder:

```
cd upswing
python3 -m http.server 8000
```

Then open http://localhost:8000. Any static host works too.

## Controls

- Hold space, the mouse or the screen to grab a lamp. Let go to fly.
- P or Esc pauses. M mutes.

## Files

| File | What it does |
| --- | --- |
| `index.html` | Page, styles, menus and in-game display |
| `js/sim.js` | Flying, course layout, scoring. Has no drawing code, so it can be tested in Node |
| `js/world.js` | 3D city, sky, camera, particles, glow and the player's poses |
| `js/crew.js` | The 32 guards: looks, quotes and the code that models them |
| `js/music.js` | Mixes the band live and plays the notes you trigger |
| `js/score.js` | Generated: tempo, chords and sample positions |
| `js/main.js` | Input, menus and the game loop |
| `audio/` | Five stems per tune (rhythm, reeds, brass, strings, lead), an ending, and one-shot sounds |
| `vendor/` | three.js r128 and the two fonts |
| `music-source/` | Python that composes and renders all the music |

## How it plays

- Four tunes: Blue Hour, Scarlet Mambo, Glass Moon Waltz, Shout the Sun Up. Reaching a tune unlocks it.
- Grabbing on the beat, clean releases and notes fill the meter. At 18, 42 and 68 the saxes, brass and strings join, and their buildings rise. At 100 you take a solo.
- You have three falls. Each new tune gives one back.

## Easy things to change

- Difficulty: `MOVES` at the top of `js/sim.js` (length, lamp gaps, hazards).
- When sections join: `TIERS` in `js/sim.js`.
- Colours of each tune: `SKIES` in `js/world.js`.
- Guards: `CREW` in `js/crew.js`.
- Section volumes: the `band.mix(...)` line in `js/main.js`.

## Crew rules (from the KM Crew Database)

- Everyone wears the black uniform and gold badge.
- Keep quotes word for word, and keep each guard's size, hair, beard, glasses and skin.
- Monteztrum and Ballstrum always appear together, with Ballstrum on his shoulders.
- Bish-up's cornrows go straight back with nothing hanging down.
- Crackers the cat is always touching Garcia.

## Not done yet

- The guards only look different. The database's speed, power and size numbers are not used in the flying.
- The music was checked for timing and balance by measurement, not by ear.
- The game has not been tested on a real graphics card or a real phone. It lowers its picture quality by itself when it runs slowly.

## Re-rendering the music

Only needed if you change the tunes. Requires FluidSynth, ffmpeg, and `pip install numpy scipy mido pedalboard`. Two SoundFonts are not included because of their size:

- GeneralUser GS: https://github.com/mrbumpy409/GeneralUser-GS. Put `GeneralUser-GS.sf2` in `music-source/`, or set `GU_SF2`.
- FluidR3 GM: the `fluid-soundfont-gm` package on Debian and Ubuntu, or set `FLUID_SF2`.

Then run `python3 music-source/tunes.py`. It overwrites `audio/` and `js/score.js`.

## Credits

- Tunes written for this game. Instruments from GeneralUser GS and FluidR3 GM.
- three.js: MIT licence, in `vendor/three-LICENSE.txt`.
- Fonts: Limelight and Josefin Sans, SIL Open Font License.
