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

## Sword combat and encounter cinematics
- Five light attack variations (downward overhead, horizontal right-to-left, diagonal downward, reverse horizontal left-to-right, rising diagonal) plus two heavy attacks (power overhead, spinning slash). Each has its own start pose, arm and body motion, timing, follow-through, recovery, trail tint and noise sweep sound. Consecutive light attacks do not repeat the same variation. The sword trail ribbon is sampled from the blade itself, so it follows the real swing path.
- Walk near a standing rival in the open (or press F to challenge one) and an introduction plays once: the rival notices you, walks in, faces you and draws. The camera moves to a side two-shot for about five seconds. Space, Enter, Esc or E skips it. Then the fight starts and your controls return.
- When you cut a rival down, the camera closes in and the player bows over the fallen opponent (about four seconds). When your health reaches zero, the player falls, the camera drops to the ground, the image blurs and darkens, the volume lowers, and the game fades to the shrine restart.
- Encounter states: APPROACH → INTRODUCTION → COMBAT → VICTORY / DEFEAT → RECOVERY. An introduction needs a clear line of sight, a short cooldown, and no active fight; it does not trigger through walls or repeat for the same rival.
- Wading in the stream, the pond or the sea leaves expanding ripple rings and small splashes.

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

## World immersion pass: terrain, collision, vegetation and water
- Distant scenery is real 3D geometry. The two flat horizon rings were removed. A far terrain ring (150 segments, 11 rings, 258-1380 m) with ridges, peaks and a low island chain in the south now sits behind the 18 hand-shaped mountain meshes. The old 180 m ground square was extended to 352 m, so the temple, the dojo, the riverbank and the south shore all stand on ground. The sea is one 3.6 km ocean plane.
- The sun and the shadow camera follow the player, so shadow quality is the same in every zone. Cedar and broadleaf crowns cast shadows. Exposure, ambient light and a soft contrast/vignette grade (full mode) were tuned for deeper shade. Story fog is capped so the far ranges stay visible.
- Collision: every registered tree trunk, bamboo stalk, boulder and granite rock adds a collider that matches its position and size. Bridge decks can be walked on. The player is clamped to the playable land (x +-146, z -136 to 146).
- Bamboo: a sword hit cuts a stalk about 1.15 m above the ground. The stump stays. The upper section (with its leaf clump) pivots at the cut, falls under gravity, drops with the pivot and rests on the terrain. Cut stalks stay as obstacles.
- Trees: the first, second and third hits add a wider, deeper cut on the trunk facing the blade and throw wood chips and leaves. On the third hit the tree falls as one piece (trunk and crown), lands on the terrain and leaves trunk colliders along its length. The stump stays solid.
- Bushes bend away when the player walks through them and spring back. Grass and reeds bend from a shader push around the player.
- Water: all water bodies (village stream, winding stream, three ponds, river, tide pools, ocean) share one animated water material. Beds were carved under the streams, ponds, river and shore, so depth is real. The player's feet and legs go under the surface, movement slows with depth, sprinting is off and ripples and splashes appear. Tile pools stay shallow, the river is about 1 m deep except at the stepping stones, and the sea gets deeper toward the horizon.
