# Fab asset credits and licences

Source collections (Fab, Quixel sellers):
- https://www.fab.com/search?sellers=o-cbf5bbfdb340d6a839b5520cb31328
- https://www.fab.com/search?sellers=o-ka9q9jay7xxv6ats7x2j89t7gskfk9

All assets below were checked on Fab: price Free (USD $0.00), Fab Standard Licence
(Personal and Professional tiers both $0.00), AI usage allowed, modification and
commercial use permitted under the Fab Standard Licence. None were purchased.

| File in project | Fab listing | Original format | Changes made for the web |
| --- | --- | --- | --- |
| `granite_rock_oicpn.glb` | Quixel Megascans — Granite Rock oicpN (`01d40602-eb64-448b-af63-a7896924280a`) | GLB, High | Base-colour texture resized to 512 px; normal/AO/metalness maps removed; repacked GLB. |
| `forest_rocky_ground.glb` | Quixel Megascans — Forest Rocky Ground (`976486ee-3be9-4c78-8599-e6a5104423f6`) | GLB, High | Base-colour texture resized; extra maps removed; repacked GLB. |
| `forest_terrain.glb` | Quixel Megascans — Forest Terrain (`8a8981c4-bb94-4184-84b7-6c70d7c75ef1`) | GLB, High | Base-colour texture resized; extra maps removed; repacked GLB. |
| `japanese_medlar.glb` | Quixel Megaplants — Japanese Medlar (`cda29265-b74d-4210-82e0-b5e9ed28809d`) | USD | Geo mesh extracted, bark/leaf vertices classified from the point instancer, vertex-coloured, decimated to a real-time GLB. |
| `japanese_medlar_lod.glb` | Same listing | USD | Low-detail decimation of the same tree for distant instancing. |

All five models are loaded with `GLTFLoader` in `index.html` and rendered as instanced
meshes in the world (groves, pond banks, hillsides, forest floor and meadows).
