# Finishing corrections · V10 · 2026-11-30

This revision prioritizes clear scenery and intact anatomy. Existing exterior cameras and driving foreground artwork remain in use.

Changes:

- Qing: the right clear-weather sunset uses a newly drawn mountain view with peach/orange clouds and violet mountain shadows matching the existing left sunset. Only scenery through the original glazing is replaced; the real frames, curtains, lamp, person and hands remain in front. Other periods and weather retain their existing fixed picture.
- Minato right: new 724-pixel-wide sea drawings provide daylight, dusk and night in three weather versions. Their wave spacing changes with distance. The sea is static in solo scenes. Snow adds glass stains without indoor falling snow.
- The former broad warm-cloud test incorrectly admitted parts of Minato's raised sleeve. Window classification now excludes warm garment colors, protects the headphones, and uses each existing pose's actual visibility inside the movement envelope. The room picture and ocean coordinates stay fixed. The ocean horizon uses an integer pixel boundary to prevent partially transparent seams.
- Minato left interior: removed the projected replacement sea that flattened the view. The original complete coastal drawing, perspective and lighthouse remain intact, with static marks clipped to the real glass. The exterior is unchanged.
- Jennifer: the complete hand, paper and contact area update together. The tapping reminder uses the two existing complete pointing poses, avoiding a mixture of pen/book and pointing poses. No replacement person or hand artwork is introduced.
- Driving: a clearer clear-weather sea texture slowly moves horizontally with depth-dependent speed, behind the existing occupants. The sky and horizon stay locked. Existing glints remain. No driving character, face, hair or cabin assets are edited.
- The previous focus-session anger suppression, fixed scenery, todo state, timer behavior and lightweight local loader are retained.

Verification:

- 72 contact checks compare Minato sleeve pixels and Jennifer hand/table contact pixels against their original source poses across all weather/time states. All match.
- 36 old/new driving comparisons cover three activities, three periods and four animation phases. Fully opaque character/cabin pixels and the entire left driving camera remain pixel-identical. Only the exposed right sea changes.
- 48 near-state checks preserve the fixed ocean/glass picture wherever it remains visible across the poses, while the characters still animate.
- 87 native Canvas compositions use the shipped renderer and state engine. Eight-second, 24 fps driving excerpts use the same renderer.
- Focus/timer/todo, shared phase and static-indoor/animated-outdoor weather tests pass.
- Entry scripts, every packed PNG and the completed archive are checked. The game HTML remains about 7.3 KB with separately loaded resources. No new character or hair sequence frames are added.

Browser limitation: this revision was checked with the shipped rendering modules using native Canvas, not freshly observed in a browser. The earlier localhost preview was unavailable and the environment denied starting a replacement listener. The user previously confirmed local opening; this revision preserves that local loading design.

Open Study-with-me.html with the dist folder beside it. Extract the entire ZIP before opening. Scene-drafts.html and Animation-frames.html use the current V10 rendering path. Artwork prompts and runtime asset paths are in ASSET-NOTES.md.
