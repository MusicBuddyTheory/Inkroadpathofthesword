# Ink Road
Run: `npx serve .` in this folder (or VS Code Live Server), then open the address shown.
Needs internet for Three.js (CDN). Keep the folder layout.

- index.html: markup, HUD and the loader
- styles.css: HUD, bars, labels, weapon wheel, armory
- js/world.js: scene, lights, village
- js/rig.js: character skeleton and sockets
- js/gameplay.js: movement, combat, camera, zoom, focus, items, villagers
- js/characterBuilder.js: anatomy, clothing, materials, animation
- js/swordEraSystem.js: sword and era pairs, armory, label culling
- js/main.js: final post-processing and the game loop
- assets/: optional player.glb and npc_<name>.glb

Files load in that order and share one global scope (they are not ES modules).

## Check
1. Bodies are rounded and smoothly lit.
2. Walk up the road: names never overlap.
3. B opens the armory; L previews all four; 1-4 switch.
4. Mouse wheel zooms to first person; G opens the weapon wheel.
