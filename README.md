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

## Movement, guard and world quality pass

### Controls added
- Crouch toggle: `Ctrl` (left or right), touch button `Crouch`, gamepad button 10.
- Guard hold: `K`, touch button `Guard`, gamepad button 9. `K` was free. `R` stays the rain-cycle key and `F` stays draw/duel, so no existing input is overwritten.
- Existing keys, speeds and camera framing are unchanged: walk 4.8 m/s, run 9.0 m/s (Shift, outside fights and when not tired), dodge, parry, attacks and Finisher.

### Movement states and animation
- States: IDLE, WALK, RUN, CROUCH, CROUCH WALK, ATTACK, AIR. Walk, run and crouch keep the base controller and collision path; the add-on only clamps displacement for crouch (2.35 m/s) and guard (3.05 m/s) and writes the real speed back for the animation.
- Foot planting uses a two-bone leg IK pass that runs after every other pose pass. The gait phase is driven by real travelled distance, so a planted foot does not slide. Stance, step length, hip drop, body lean, twist, roll, head counter-rotation and scabbard sway are separate for idle, walk, run and crouch. Free arms swing when the sword is sheathed.
- Crouch blends in about 0.16 s: hips drop 0.42 m, knees fold, torso leans forward 0.34 rad, knees spread for balance. The camera eye line lowers with it. Standing up is blocked when a solid `ceil` collider overlaps the standing capsule (`canStand`). The current map has no ceiling solids, so that guard is harmless.
- Footsteps are triggered by real foot-contact events from the gait phase, not by a timer. The surface is chosen by `surfAt`: dirt (the real rectangles of the rebuilt roads and paths, recorded by `fixRoads`), grass, water, wood (the bridge deck, when the player stands on it), stone (within 3.2 m of a shrine or barber station, and the dojo steps strip). Sounds use the existing `SNDX` noise/tone synth with random pitch, volume and pan, and the old timer footsteps are muted.
- Water steps add ripple rings and spray through the existing `RIP` pool and `spark`.
- Camera: a small gait bob (about 0.02 m walking, up to about 0.07 m at full running speed, 0.01 m crouched) plus a slight lateral sway; no shake.
- Drop-in GLB players keep their own rig and clips. For them footsteps, speed and the lowered crouch camera still follow real movement, but the IK gait, crouch posture and two-handed grip apply only to the procedural character. The 15 GLB slots are empty in this build, so that path was not run in the browser.

### Two-handed grip and guard
- With the blade drawn, both hands are IK-solved to the handle: right hand at the grip, left hand at the hilt end. The sword socket is oriented in body space so the blade points to the ready angle, or to the raised guard when guarding. During attacks, charges and parries the right arm belongs to the swing and the left hand follows the real hilt position.
- Guard (`K` held): draws the blade, raises a two-handed guard, caps movement at 3.05 m/s, and blocks attacks from the front cone.
  - A block within the first 0.3 s of a fresh guard press is a perfect deflect: no stamina cost, +18 spirit, foe staggered for 1.05 s, sparks, clang, and a 0.95 s riposte window. The next hit in that window deals 1.5x damage. Holding the key through a guard break, a jump or a dodge does not open a new perfect window; release and press again.
  - Later blocks cost 17 stamina, give +6 spirit, push the player back 0.22 m (the recoil is not counted as walking speed or gait) and set the foe to recover.
  - With less than 17 stamina the guard breaks: half damage, 0.9 s guard lockout and a low stamina sound.
- Guard does not replace parry or dodge. It is off during cinematics, sitting, carrying, barber and weapon wheel.

### Smarter foes
- `foeAI` replaces the enemy loop. A foe approaches to 74% of its reach, circles the player (direction flips), keeps spacing, and only one duelist winds up at a time.
- Windups vary from 0.84x to 1.16x the base time. When the player is guarding, parrying or dodging, a foe sometimes feints (bait windup, turns the blade aside, steps around) instead of swinging.
- A missed swing gives a short opening; a blocked or parried swing staggers or pauses; after four or more unbroken swings the recovery gets longer, and any clean hit on the foe resets that count. Strikes use the existing damage, reach and cooldown values.
- The base hooks are small: `let foeAI=null,mxBlock=null`, a call in the foe loop and a branch in the damage check.

### Villager routines
- Route-driven waypoints per villager: Rice Farmer, Traveling Merchant, Wandering Monk, Blacksmith, Tea House Server, Town Watchman (road patrol), Woodcutter, Shrine Caretaker, Errand Child. Other villagers walk short loops around their home.
- Waypoints that land in water, on the bridge edge or inside a solid are moved to the nearest free spot. Villagers fan around obstacles, skip a waypoint when stuck, pause and face their work, sweep while paused, keep their feet on the floor and return to their route when the player sheathes the sword or panic ends. Squatters (the fisherman and the monk) keep the base seated offset of 0.55 m below the floor.
- The base random walk is paused while the add-on routine runs.

### World fixes
- Roads: every flat road/path plane is hidden and rebuilt as a terrain-conforming grid mesh that samples the ground heightfield (offset +0.045 for roads, +0.04 for paths), with `polygonOffset` -2 on both materials. The part under the bridge is moved below the deck. This removes the flicker between road planes and ground.
- Bamboo registry: every layered village stalk is one record with stalk, ink edge, six nodes, eight leaf clusters and its own collider. A cut hides the original instances, builds a stump plus an upper section, and parents the upper stalk, upper edge, nodes above the cut and all leaf clusters to one falling pivot. Colliders switch from the full stalk to a 1.15 m stump, and ground colliders are added where the upper section lands. Grove bamboo carries its nearby leaf clusters with the falling stalk.
- Forest trees: `forestTrunks`, `canopyInk`, `canopyLeaves` and `cedarTips` are paired by x/z into tree records with all four parts. Felling reparents every part to one falling pivot and hides the instances. (This layer is hidden in `?lite=1`, so it is only visible in full quality.)
- Tree shapes: cedars use six irregular foliage whorls and a tip; pines use uneven tiers with one to three cones per tier over five tiers; broadleaf trees add two branches and three extra clusters.
- Forest floor: 12 grounded logs (with end caps, a branch, moss and colliders) and 18 fallen branches in the outer areas.
- Outer ground: the outer land seam was lowered so the far terrain meets the inner map without a visible step.

### Debug handles
- `?debug=1` exposes `window.__mv` (state, pose, teleport, lookAt, surface, foes, civs, stations) and `window.__wx` (world registry, `cutBamboo`, `envStrike`). Without `debug` in the URL they are not created and the game is unchanged.
