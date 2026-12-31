# Ink Road
Run: `npx serve .` in this folder (or VS Code Live Server), then open the address shown.
Needs internet for Three.js (CDN). Keep the folder layout.

- index.html: the whole game (markup, HUD, loader, world, characters, systems, audio)
- models/: optional drop-in `.glb` characters
- textures/: drop-in PBR textures (5 files, shipped)
- assets/fab/: five CC0 environment `.glb` models with `CREDITS.md`

The zip `vagabond-inkroad-files.zip` holds `index.html`, this README, `models/README.md`, `textures/` (README and five PNGs), `assets/fab/` and `previews/`. The older multi-file sources (`world.js`, `rig.js`, `gameplay.js`, `characterBuilder.js`, `swordEraSystem.js`, `main.js`, `touchControls.js`, `styles.css`) stay in the repository working folder; `index.html` does not load them.

## Drop-in assets (index.html)
The single-file build `index.html` loads optional `.glb` models from `./models/` and PBR textures from `./textures/`.
- `models/README.md`: the 15 drop-in file names, fitting, sockets, animation clips.
- `textures/README.md`: the 5 drop-in texture files and what the loader does.
- Missing `.glb` files fall back to the procedural characters. The badge in the top-right corner shows `GLB n/15 · TEX n/5`; click it to list every slot and texture.
- `window.AssetManager` exposes the runtime state: `slots`, `chars`, `textures`.
- `?lite=1` starts the fast preview quality, `?lite=0` forces full quality (ink outlines, post-processing, planar water reflections).

## Textured surfaces
The five textures in `./textures/` are shipped and applied at load: ground, far plain, road, riverbank sand, wood walls and roof tiles. Each surface is upgraded to a `MeshStandardMaterial` with a normal map and a roughness map (see `textures/README.md`).

## Living village
- Villagers have their own routines: the caretaker sweeps, the fisherman fishes, the tea server carries a tray, the blacksmith hammers (sparks and a quiet clang near him), the child skips.
- Two village cats (one dozing by the road, one strolling the street), three hens that peck and shuffle, ten butterflies drifting among the flowers (they rest when it rains), and soft chimney smoke over five houses.
- Weather and time of day reach the world: mist fades out near the camera, butterflies hide in rain, surface footsteps and ambience follow the weather and the clock.

## Audio (no audio files)
The game synthesizes its sound with Web Audio after you press START JOURNEY:
- wind (stronger in bamboo and at the map edges), flowing water (stream, pond, river, sea shore), day birds, night crickets, a distant temple bell, rain when rain falls.
- footsteps change with the surface: road gravel, earth and grass, sand, and a hollow knock on the wooden bridge.
- All ambience and footsteps follow the Master, SFX and Mute settings.

## Debug and HUD
- Settings → Show FPS, or F3, shows the telemetry strip: FPS, frame time, draw calls, triangles, geometries, textures, live particle count, nearby NPC count, pixel ratio, audio state and GLB load state. All values are read from the renderer and the game every half second.
- H toggles the control hints. They fade out on their own after 28 seconds of play.

## Check
1. Bodies are rounded and smoothly lit.
2. Walk up the road: names never overlap.
3. B opens the armory; L previews all four; 1-4 switch.
4. Mouse wheel zooms to first person; G opens the weapon wheel.
