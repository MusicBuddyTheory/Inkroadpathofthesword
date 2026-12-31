# Drop-in PBR textures (`./textures/`)

The five `.png` files below are shipped in this folder and load with the game. You can replace any file with your own version (same name). A file that is missing keeps the painted procedural texture for that surface. The badge (click it) and the console show `TEX n/5`.

| File | Surface | Role | Notes |
|---|---|---|---|
| `dirt_albedo.png` | Terrain (`ground`) and far plain (`plain`) | base colour | Hand-painted ink-wash earth with pebbles and grass tufts. Repeat and anisotropy are copied from the mesh UVs (about 11 m per tile on the terrain, 7.4 m on the far plain) |
| `dirt_normal.png` | Terrain (`ground`) | tangent-space normal map | Optional. Without it, a normal map is derived from `dirt_albedo.png` |
| `sand_albedo.png` | Road (`road`) and riverbank sand strips (`sandbank`) | base colour | Pale sand with wind ruts. Normal and roughness maps are derived from the albedo |
| `wood_albedo.png` | Wooden walls, planks and posts (the `wood` material) | base colour | Dark ink-wash planks. Normal and roughness maps are derived from the albedo |
| `roof_tiles_albedo.png` | Roof tiles (the `roofT` material) | base colour | Blue-grey kawara tiles. Normal and roughness maps are derived from the albedo |

## What the loader does

- **Tiling:** the texture repeat of the painted procedural texture is copied (`RepeatWrapping`), so the tile scale stays the same on every mesh that uses the surface.
- **Filtering:** anisotropic filtering at the renderer maximum, up to 8x.
- **Roughness variation:** a subtle roughness map is generated from the albedo (luminance-driven) where the surface has none. `dirt` is matte (about 0.92), `sand` 0.9, `wood` 0.82, roof tiles 0.6 with a small metalness (0.08).
- **Normals:** `dirt_normal.png` is used directly for the ground. Other surfaces get a generated normal map (Sobel-style, wrapped so it tiles).
- **Colour space:** albedo textures are read as sRGB. Normal and roughness maps stay linear.
- **Material upgrade:** the painted `MeshToonMaterial` is replaced by a `MeshStandardMaterial` with the same UVs, so the golden-hour sun, shadows, fog and bloom act on it.
- **Loaded `.glb` models are not touched:** they keep their own embedded PBR maps.
- Reload the page after you add or change a texture file. The generated maps are rebuilt on each load; there is no cache.

## Source and credits

The four albedo tiles were generated for this project (ink-wash painting style) and processed for seamless tiling; `dirt_normal.png` was derived from `dirt_albedo.png`. They are original to this project.

## Suggested inputs for your own files

- 1024 px or 2048 px, seamless / tileable, PNG.
- Albedo: full colour, no baked lighting if possible. Normal: OpenGL convention (+Y up), tangent-space RGB.
- The player's outfit and characters use the maps inside their `.glb` files, not these five files.
