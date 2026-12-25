# The Big Three

The cover opens on Luffy, Naruto and Ichigo. Scroll down or choose **Explore deck** to deal seven illustrated cards. Turn a card over, scroll closer, then lift an object out of its world and throw it. **View portrait** opens the matching full-screen still. **Enter film** opens the silent scroll-controlled film. Open `/#summoning` to go directly to the closing sequence.

## The three silent references

I reviewed the three silent recordings as design references. Their footage stays out of the website and the project archives.

| Recording | Moment studied | How it shaped the site |
| --- | --- | --- |
| `1_silent.mp4` | The illustrated table leads to a turning card around 6–10 seconds. | The deck spreads from a stack. Each card turns over to a red and gold koi print. |
| `2_silent.mp4` | A row of floating cans parts for a single close-up around 8–14 seconds. | Neighboring cards peel away. The selected print tilts toward the camera, then releases its 3D object. |
| `3_silent.mp4` | A figure tumbles against a red and white page around 13–20 seconds. | The cover and index borrow the two-color layout. Dragging and releasing an object gives it momentum, spin and a spring return. |

The [skill and MCP inventory](INVENTORY.md) lists the available design guides, servers and tool groups. See [Research and tools](#research-and-tools) for the new installations.

## Running locally

Use Node 20.19 or newer in the 20.x line, or 22.12 and above. The workspace has installed dependencies. For a fresh checkout, use `npm ci`.

- `npm run dev` starts Vite.
- `npm run build` produces the static site in `dist/`. Serve that directory at the root of an HTTP origin.
- `npm run preview` serves the built version locally.
- `npm test` runs the interaction, portrait and film checks in headless Chrome. They cover drag and release, six portrait viewport sizes, swipes, keyboard controls, history, silent navigation, the prologue’s depth and hat tip in both scroll directions, reduced motion, WebGL fallback and resizing.
- `TEST_BUILD=1 npm test` repeats those checks on the static build in `dist/`.
- `node tests/touch.mjs` checks touchscreen card selection, vertical dragging in the throw area and direct access to the Gear 5 portrait.
- `node tests/play.mjs` checks desktop and phone renders at fixed scroll positions, including the Gear Second hold, pupil alignment across the cut, dialogue timing, reverse navigation, silence and reduced motion.
- `node tests/geometry.mjs` checks the weapon meshes, moving blade tip, rock contacts, Haki discharges and spray in both scroll directions.
- `node tests/accents.mjs` scrubs the four object effects and the reunion on desktop and phone. Screenshots go to `test-output/beat-*.jpg`. Set `SCREEN=wide` or `SCREEN=phone` to check one size.
- `npm run screens` captures desktop and mobile views of the journey and film in `test-output/`. Use `node tests/covers.mjs` to check the cover alone at seven sizes.
- `node tests/posters.mjs` rebuilds the four fallback WebPs from transparent WebGL frames. Run it after changing the models or the camera.

Tests use Playwright Core with Chrome. Set `CHROME_PATH` to point to another local Chromium executable. No browser download is needed in this workspace.

## Controls

| View | Direct link | Controls |
| --- | --- | --- |
| Cover | `/` | Explore the deck, choose a series, open the index or enter the film. |
| Deck | `#deck/luffy` | Drag sideways or use Left and Right. Tap a neighboring card to select it. Click the center card or press F to flip it. |
| Close-up | `#inspect/gear-five` | Scroll to bring the card forward. Open its portrait or choose **Release relic**. |
| Throw | `#toss/zoro` | Drag from the center and release, or press F to throw again. Scroll near the edges on a touchscreen. |
| Index | `#characters` | Choose an illustrated portrait or open the film. |

Use Up, Down, Page Up and Page Down to move between stages. Home returns to the cover and End jumps to the index. The three deck links accept any portrait identifier from the table below. Devices without WebGL get a two-sided printed card with button controls. Reduced motion skips the animated deal and replaces the throw with a still object selector.

Browse the posters with the three series links, the character menu, the numbered progress control, the arrows, a swipe or the mouse wheel. Each selection opens a still image. The illustration remains stationary. The credit below the dialogue opens its source in a new tab.

The entire site is silent. **Characters** in the film header returns to the view that launched it. Scroll or swipe vertically to move forward and backward. The film waits for input at the prologue. Use the arrow keys, Page Up, Page Down or Space outside controls to step between chapters. Home and End take you to the first and last scenes. Open the menu to jump to a chapter and press Escape to dismiss it.

Move the pointer to look around the original 3D environments. Drag the objects horizontally to orbit. Each action has a dedicated range in the scroll path. The object and its button are shortcuts that scroll through the corresponding effect. Scroll input cancels these shortcuts. The ending uses the same scroll position for every layer, so scrolling back retraces the camera movement and restores Luffy’s gaze.

| Chapter | Action | What to watch for |
| --- | --- | --- |
| One Piece | Ride the storm | A wave breaks around the dipping brim. Spray and red-black Haki flare as the hat rises. |
| Gear 5 | Drums of liberation | Three pulses of Conqueror’s Haki fork through the white vapor around the hat. |
| Naruto | Release chakra | The kunai winds back and turns through three spirals of fire. |
| Bleach | Bankai | The polished edge splits floating stone. A narrow red and silver arc traces the tip. |
| Three worlds | Approach the reunion | Three trails converge and scatter into colored sparks. |

The closing sequence adapts three supplied images. Naruto’s scene follows the five hand signs and palm strike in the diagram. Luffy holds his Gear Second stance with one fist planted on the ground. Ichigo faces the viewer between two blades in red light. Scroll back to reverse the sequence. No anime footage is embedded.

## Character artwork and dialogue

These are newly generated fan illustrations. No official character renders, anime clips or third-party fan art are included. The site is an unofficial tribute. The character designs and series belong to their respective owners. References included the [One Piece character guide](https://one-piece.com/character/luffy/), the [awakening episode](https://one-piece.com/anime/62948/index.html) and the [Bleach cast guide](https://bleach-anime.com/en/character/).

| Poster | Address | Dialogue source |
| --- | --- | --- |
| Monkey D. Luffy | `#cast/luffy` | [One Piece bilingual character lines](https://one-piece.com/news/o20220411_13783/index.html) |
| Luffy in Gear 5 | `#cast/gear-five` | [Crunchyroll, Japanese performance spotlight](https://www.crunchyroll.com/news/features/2024/2/26/anime-awards-2024-category-spotlight-best-voice-artist-performance-japanese) |
| Roronoa Zoro | `#cast/zoro` | [One Piece bilingual character lines](https://one-piece.com/news/o20220411_13783/index.html) |
| Naruto Uzumaki | `#cast/naruto` | [Official English anniversary column](https://naruto-official.com/en/news/01_1296) |
| Sasuke Uchiha | `#cast/sasuke` | [Official English column quoting chapter 219](https://naruto-official.com/en/news/01_1856) |
| Ichigo Kurosaki | `#cast/ichigo` | [Bleach episode 3 English dialogue](https://www.imdb.com/title/tt0856445/quotes/) and [transcript](https://transcripts.foreverdreaming.org/viewtopic.php?t=77913) |
| Rukia Kuchiki | `#cast/rukia` | [Bleach episode 1 opening narration](https://www.imdb.com/title/tt0856437/quotes/?item=qt0161338) |

The English lines follow the linked editions, with capitalization adjusted for readability. Rukia's ellipsis marks an excerpt. Each Japanese heading identifies the character or form. The short descriptions in the film are original narration.

## Shot list

| Address | Hero or theme | Direction |
| --- | --- | --- |
| `#prologue` | The Big Three | Ichigo’s sword catches the light, Naruto’s headband flutters and Luffy dips his straw hat against the sunset |
| `#one-piece` | Monkey D. Luffy | Low orbit to the hat brim, breaking waves and a ship on the painted horizon |
| `#gear-5` | Monkey D. Luffy | Opposite orbit, spring motion, lightning and white vapor |
| `#naruto` | Naruto Uzumaki | Forest shrine, fox in the moon, falling leaves and rotating kunai |
| `#bleach` | Ichigo Kurosaki | Tilt from the sword tip, steel reflections and levitating rubble |
| `#united` | The three worlds | Converging props give way to a second illustrated composition, separately framed for portrait screens |
| `#summoning` | Naruto Uzumaki | Five hand signs lead to a palm strike, a black ink seal and smoke |
| `#gear-second` | Monkey D. Luffy | Steam rises as Luffy crouches. He holds the pose before looking up. |
| `#pressure` | Spiritual Pressure | Luffy’s stare drains to black. A thin red line crosses the screen and Ichigo’s eyes appear in exactly the same positions. |
| `#finale` | Ichigo Kurosaki | Ichigo says “Ban… Kai.” in a hand-lettered speech balloon. Start again or exit the film. |

## Implementation

React owns the controls and accessible titles. `src/Journey.jsx` maps native scroll distance to a sticky 3D stage. `src/deck.js` positions each card and its 3D object in perspective and uses raycasting for taps. `src/foils.js` typesets the card fronts and shades the gold print. `src/throw.js` computes velocity, collisions and the return spring. The WebGL stage stops drawing offscreen and releases GPU resources when the visitor leaves.

`src/Gallery.jsx` preloads the next portrait when data saving is inactive. `src/portraits.js` pairs each still with its dialogue and source. The portraits stay separate from both the animated objects and the film. The film code loads on demand.

GSAP ScrollTrigger maps the native scroll position to a continuous camera coordinate in `src/director.js`. The first five intervals take one viewport height each. Each of the last four intervals takes 1.75 viewport heights. Only explicit navigation initiates a scroll tween, which the visitor can interrupt. The stage preserves its position through resizes.

`src/Prologue.jsx` places three transparent illustrations above the sunset. Scroll from 0 to 0.5 to move through the scene, or move the pointer to look across the layers. The camera in `src/prologue.css` uses CSS 3D perspective. SVG clips let Luffy’s forearm and hat pivot together and Naruto’s headband ties move separately. The Three.js ember field passes in front. The illustrations and gestures work without WebGL, and reduced motion keeps the complete opening pose. The cut lines and reflections use the drawings’ 1122 × 1402 coordinate system. See [the artwork prompts](ART_PROMPTS.md) when replacing these images.

`src/ending.js` draws five hand signs between 5.53 and 6.09. The palm lands at 6.09 and smoke clears to show Luffy. His pose and the steam hold between 7.00 and 7.30. The close-up takes over at 7.30.

`src/eyeCut.js` uses the pupil positions in the three close-up illustrations to match the eyes on desktop and phone. The camera pushes in, the color drains away and a red line crosses the shared eyeline. A mask reveals Ichigo’s eyes first. The camera pulls back from 8.13 to 8.69. The ending works without WebGL. Old `#impact` links open the new Spiritual Pressure chapter.

Start at `#pressure` and scroll down to read the last line. `src/Bankai.jsx` draws the speech balloon and lettering as SVG. In `src/timing.js`, `bankaiBeat` coordinates the two lip movements, the three dots of the pause and the heavier second syllable. The first letters appear at 8.625, “Kai.” starts at 8.836 and the replay control appears at 8.92. Reduced motion and the direct `#finale` link show the completed line.

The dynamically imported `src/world.js` runs a single transparent Three.js renderer above painted backgrounds. Catmull–Rom curves describe azimuth, elevation and distance. A moving target, lens, roll, camera shift and damped pointer offset complete the rig. `src/models.js` builds the woven hats and the weapons. The kunai, broad sword and curved katanas have distinct cross sections, polished bevels and cloth grips. The deck shares these models with the film.

`src/ocean.js` combines five directional Gerstner waves with a tiled ripple field. Wave slopes control reflected light and compression drives whitecaps. The splash and spray sample the same moving crest. `src/haki.js` draws branching black lightning with crimson edges. Each of the three Gear 5 discharges uses a repeatable seed and the drum timings from `src/timing.js`.

`src/sword.js` evaluates the grip and tip at multiple positions along the scroll track to form a continuous cut. The split stones sample the cutting edge at their respective contact times. Scrolling backward closes each fracture. `src/cinematics.js` handles the chakra spirals, reunion, sparks and camera streaks. `src/effects.js` supplies airborne particles, vapor, leaves and rubble.

Texture memory and work per frame are bounded with adjacent-scene preloading, batched geometry, capped resolution, adaptive drawing-buffer size and one visible group at a time. The browser paints text and environment plates at native resolution. Reduced motion keeps the camera and props still and skips moving title transitions. Loss of WebGL switches the models to matching static artwork.

## Art and dependencies

The backgrounds, gold koi print, dry-brush ink mask, main brush lettering and four story titles were created with image generation. The brand mark, UI icons and controls are drawn in SVG. The cover and closing shot have alternate portrait compositions. No anime footage, external character models, existing soundtrack recordings or local screencasts are bundled.

The [film artwork prompts](ART_PROMPTS.md) document the reference adaptations for the prologue and finale. Gear Second and Bankai have separate portrait compositions. The site has no audio assets, playback engine or external media dependency.

The tested dependency versions are locked in `package-lock.json`. React and React DOM 19.3.1, Three.js 0.188.0, GSAP 3.15.1, Fontsource Barlow Condensed and Anton 5.3.1 are runtime dependencies. Vite 7.3.8 and Playwright Core 1.66.1 are development tools. Figtree body type comes from the local Taste playbill study. Font notices and library licenses are under `public/licenses/`. GSAP includes its own [standard license notice](https://gsap.com/standard-license/) in the package.

## Research and tools

The film effects draw inspiration from [Tova Wesström’s real-time slash study](https://www.tovawesstrom.com/worksamples) for layered light and dark trails, [Eric Soares’s stylized water breakdown](https://80.lv/articles/stylized-water-production-tips) for the relationship between spray and the surface, and [Bruno Simon’s camera movement study](https://tympanus.net/codrops/2022/01/05/crafting-scroll-based-animations-in-three-js/) for camera inertia. The motion, meshes and GLSL are built in the project.

The Awwwards and Inspo MCP servers informed the framing and title hierarchy. The [Codrops camera-path walkthrough](https://tympanus.net/codrops/2026/07/07/building-a-scroll-driven-3d-gallery-using-a-blender-camera-path-with-three-js-and-gsap/) informed the spline and damping choices. The [Trionn breakdown](https://tympanus.net/codrops/2026/07/15/the-architecture-behind-trionn-coordinating-gsap-three-js-lenis-and-web-audio/) informed the shared animation and sound cues. I also compared [a React Three Fiber camera fly-through](https://tympanus.net/codrops/2023/02/14/animate-a-camera-fly-through-on-scroll-using-theatre-js-and-react-three-fiber/) and [scroll-driven shader and camera examples](https://tympanus.net/codrops/2025/11/19/how-to-build-cinematic-3d-scroll-experiences-with-gsap/). The plain Three.js renderer keeps the UI lifecycle separate from frame updates. The available video tools covered analysis. All motion is rendered in code.

Taste's playbill, illustration, character and typography guidance informed the grouped titles, single dominant subject and phone recomposition. UI/UX Pro Max informed the contrast, focus, touch target sizing and reduced-motion checks. The installed [GSAP guides](https://github.com/greensock/gsap-skills) covered timeline timing, ScrollTrigger, performance and React cleanup.

I inspected the public documentation, activity and examples in three GitHub collections before installing four individual guides through Codex's GitHub skill installer into `~/.codex/skills/`.

- [CloudAI-X/threejs-skills](https://github.com/CloudAI-X/threejs-skills) targets the installed r188 renderer and gives working examples and common pitfalls. Installed `threejs-geometry`, `threejs-shaders` and `threejs-performance` for mesh batching, shader attributes and GPU cost.
- [emiliodominguez/threejs-skills](https://github.com/emiliodominguez/threejs-skills/tree/main/skills/threejs-scroll) includes a compact scroll-specific guide with vanilla and R3F examples. Installed `threejs-scroll` for its single playhead and progressive enhancement guidance.
- [cesartevisual/threejs-skills](https://github.com/cesartevisual/threejs-skills) also covers R3F and general scene construction. Its overlapping guides were unnecessary here. No additional GSAP package of skills or external model services was needed.
