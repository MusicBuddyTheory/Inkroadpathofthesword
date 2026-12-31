# Drop-in models (`./models/`)

Put `.glb` files in this folder with the exact names below. The game checks this folder on every load. If a file is missing, the original procedural mesh stays. The badge in the top-right corner (click it to open the list) and the DevTools console (`[ASSET] ...`) show which slots loaded and which use the fallback. `window.AssetManager` exposes the same state at runtime.

| File | Replaces | Notes |
|---|---|---|
| `musashi.glb` | Player (Musashi), title vista, Focus ghosts, barber head | One `AnimationMixer`; clips drive Idle/Walk/Run/Slash/Parry/Dodge/Hit/Jump/Death/Sit |
| `takuan.glb` | Takuan | |
| `otsu.glb` | Otsu: Sayo, Hana, Rin, tea-house waitress | |
| `matahachi.glb` | Matahachi (Genpachi) | |
| `osugi.glb` | Osugi (Widow Toku) | |
| `kojiro.glb` | Sasaki Kojirō | |
| `jotaro.glb` | Jotaro (Kota, errand child) | |
| `villager.glb` | All other villagers, merchants, monks, children | |
| `ronin.glb` | Rōnin, bandits, dōjō students, rivals | |
| `machiya_house.glb` | Town houses and shops (machiya) | Replaces houses higher than 2 m |
| `teahouse.glb` | Tea houses (noren 茶) | Takes priority over `machiya_house.glb` for tea houses |
| `tree_of_shame.glb` | Binding Cedar (Tree of Shame); crows stay | |
| `torii_gate.glb` | Every torii gate | |
| `bamboo_cluster.glb` | Bamboo groves | Instanced over every clump |
| `boulder.glb` | Single land boulders and rocks | |

## How models are fitted

- Any scale, origin or Y-up orientation works; use metres and Y-up for best results.
- Characters: auto-scaled to 1.86 m (player) or 1.84 m (NPCs). `Box3` min-Y is snapped to the feet and the model is re-centred on x/z, so it stands on the terrain. The original per-character build scale (0.92–0.96 for adults, 0.64 for children) and body width factor still apply on top.
- Sockets: the skeleton bone `RightHand` / `HandR` (or a node named `weapon`, `sword` or `katana`) carries the katana, the slash ribbon, hit decals and blood effects. `Head` carries the barber hair. Upper `Chest` / `Spine` carries the back socket. `Hips` carries the scabbard socket. If a bone is missing, a fixed socket near the body is used.
- Environment: each model is auto-scaled to the footprint and height of the object it replaces and snapped to the ground. `bamboo_cluster.glb` is instanced across the groves. `boulder.glb` replaces individual rocks.
- Materials: PBR maps from the file (base colour, normal, roughness, metalness, AO, emissive) are kept with the file's own factors. Other material types are converted to `MeshStandardMaterial` without losing their maps (roughness 0.82 / metalness 0.02 unless the file defines them).
- Ink outline: in full quality (`?lite=0`; the default on desktop, while touch devices start in fast quality) loaded characters and the Binding Cedar get an inverted-hull outline via `addInkOutline(object, thickness)`; hulls of `SkinnedMesh` parts are skinned and follow the bones. In fast quality (`?lite=1`) the outline is off.

## Animation clips

Each loaded character gets one `THREE.AnimationMixer`. State changes cross-fade (0.16 s `fadeIn` / `fadeOut`). Clip names are matched loosely, Mixamo style. Recognised names include:

`Idle`, `Walk`, `Run`, `Jump`, `Slash_Light` (or `slash_light`, `Light Slash`, `Attack_Light`), `Slash_Heavy` (or `heavy slash`, `overhead slash`), `Parry` (or Block / Guard / Defend), `Dodge` (or Roll / Evade / Dash), `Hit` (or Hurt / Damage / Flinch), `Death` (or Die / Dead), `Sit` (or Sitting).

- Slash, parry, dodge, hit, jump and death play once and clamp at the last frame; idle, walk and run loop. Walk/run speed follows the move speed.
- A missing clip is skipped: the state uses the nearest available clip, or the bind pose if the file has no clips.
- `Parry`, `Dodge`, `Hit` and `Sit` only appear on the player when the file contains them; enemies use `Slash_*` for windups and `Hit` for staggers.

## Notes and limits

- Environment models are applied before the static world is merged. The game waits up to 22 s after start-up for the six environment slots. A model that arrives later is not applied; the badge shows it as fallback and the console prints a warning. Reload the page to apply it.
- One armature / skeleton per character file. Extra non-skinned props in a character file are still drawn.
- Dismemberment cannot slice a skinned mesh. A killed `.glb` enemy gets the blood burst, blood pools and its Death clip (or falls over if the file has no Death clip) instead of flying body parts. Directional slash cuts on the ground, walls and fallen bodies still work.
- Legacy names in `./assets/characters/` (for example `player_ronin.glb`, `npc_kojiro.glb`) are tried when the matching `./models/` file is missing.
- Delete a file to return that slot to the procedural fallback.
