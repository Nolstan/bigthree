# The Big Three

The cover opens on Luffy, Naruto and Ichigo. Scroll down or choose **Explore deck** to deal seven illustrated cards. Turn a card over, scroll closer, then lift an object out of its world and throw it. **View portrait** opens the matching full-screen still. **Play film** starts a separate six-shot WebGL tribute.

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
- `npm test` runs the interaction, portrait and film checks in headless Chrome. They cover drag and release, six portrait viewport sizes, swipes, keyboard controls, history, audio, reduced motion, WebGL fallback and resizing.
- `TEST_BUILD=1 npm test` repeats those checks on the static build in `dist/`.
- `node tests/touch.mjs` checks touchscreen card selection, vertical dragging in the throw area and direct access to the Gear 5 portrait.
- `node tests/play.mjs` runs a full play-through and checks the six scenes appear in order with one action per story chapter and one in the finale.
- `node tests/accents.mjs` steps the browser clock to capture the four interactive effects and the finale on desktop and phone. Screenshots go to `test-output/beat-*.jpg`. Set `SCREEN=wide` or `SCREEN=phone` to check one size.
- `npm run screens` captures desktop and mobile views of the journey and film in `test-output/`. Use `node tests/covers.mjs` to check the cover alone at seven sizes.
- `node tests/posters.mjs` rebuilds the four fallback WebPs from transparent WebGL frames. Run it after changing the models or the camera.

Tests use Playwright Core with Chrome. Set `CHROME_PATH` to point to another local Chromium executable. No browser download is needed in this workspace.

## Controls

| View | Direct link | Controls |
| --- | --- | --- |
| Cover | `/` | Explore the deck, choose a series, open the index or play the film. |
| Deck | `#deck/luffy` | Drag sideways or use Left and Right. Tap a neighboring card to select it. Click the center card or press F to flip it. |
| Close-up | `#inspect/gear-five` | Scroll to bring the card forward. Open its portrait or choose **Release relic**. |
| Throw | `#toss/zoro` | Drag from the center and release, or press F to throw again. Scroll near the edges on a touchscreen. |
| Index | `#characters` | Choose an illustrated portrait or start the 3D film. |

Use Up, Down, Page Up and Page Down to move between stages. Home returns to the cover and End jumps to the index. The three deck links accept any portrait identifier from the table below. Devices without WebGL get a two-sided printed card with button controls. Reduced motion skips the animated deal and replaces the throw with a still object selector.

Browse the posters with the three series links, the character menu, the numbered progress control, the arrows, a swipe or the mouse wheel. Each selection opens a still image. The illustration remains stationary. The credit below the dialogue opens its source in a new tab.

Sound starts off on each page load. Enable it with the sound button, then hover or tap to adjust volume. The same audio session follows you into the film and back. **Characters** in the film header returns to the page that launched it.

In the film, move the pointer to change the view slightly. Drag a 3D object horizontally to rotate the view and release to settle it. Activate a prop or its labeled control for a special effect. Vertical swipes and the mouse wheel take over from automatic playback.

Automatic playback stages each chapter’s action once when the camera reaches the object. Use the four labeled controls to replay them individually during playback or manual exploration. Reduced motion keeps the object still and provides feedback through the control. Sound remains optional. The film runs about 40 seconds in normal playback. If the browser stalls for more than 720 ms, the film advances only 240 ms for that frame to keep the next action visible. The background score continues and the impact cues follow the picture.

| Chapter | Action | What to watch for |
| --- | --- | --- |
| One Piece | Ride the storm | A crest lifts around the brim as spray arcs over the waves. |
| Gear 5 | Drums of liberation | The hat springs back on three hits. Lightning and pressure rings spread through the clouds. |
| Naruto | Release chakra | The kunai winds back and turns through three spirals of fire. |
| Bleach | Bankai | A dark crescent edged in red and blue follows the blade through its cut. |
| Finale | Enter the last shot | Three trails converge and scatter into colored sparks. |

Use the arrow keys or Page Up and Page Down to change scenes, Space outside a control to toggle playback, and Home and End for the first and last scenes. The menu previews all six shots. Escape closes it. The address fragment follows the current scene. Fullscreen is shown when the browser supports it.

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
| `#prologue` | The Big Three | Sunset title, ember field and tilt toward the sea |
| `#one-piece` | Monkey D. Luffy | Low orbit to the hat brim, modeled ship and displaced waves |
| `#gear-5` | Monkey D. Luffy | Opposite orbit, spring motion, lightning and white vapor |
| `#naruto` | Naruto Uzumaki | Forest shrine, fox in the moon, falling leaves and rotating kunai |
| `#bleach` | Ichigo Kurosaki | Tilt from the sword tip, steel reflections and levitating rubble |
| `#finale` | The three worlds | Converging props give way to a second illustrated composition, separately framed for portrait screens |

## Implementation

React owns the controls and accessible titles. `src/Journey.jsx` maps native scroll distance to a sticky 3D stage. `src/deck.js` positions each card and its 3D object in perspective and uses raycasting for taps. `src/foils.js` typesets the card fronts and shades the gold print. `src/throw.js` computes velocity, collisions and the return spring. The WebGL stage stops drawing offscreen and releases GPU resources when the visitor leaves.

`src/Gallery.jsx` preloads the next portrait when data saving is inactive. `src/portraits.js` pairs each still with its dialogue and source. The portraits stay separate from both the animated objects and the film. The film code loads on demand.

GSAP ScrollTrigger reads one native scroll position. A separate, interruptible GSAP playback timeline follows elapsed time. The fixed stage stays in place for five viewport lengths. Playback drives the same scroll position. In `src/director.js` each integer is a composed camera view. A half-integer changes the active shot. Direct jumps skip intermediate cues.

The dynamically imported `src/world.js` runs a single transparent Three.js renderer above painted backgrounds. Catmull–Rom curves describe azimuth, elevation and distance. A moving target, lens, roll, camera shift and damped pointer offset complete the rig. `src/models.js` builds the lathed straw hat, painted weave, sailboat and weapons. `src/effects.js` contains the GLSL particles, water and energy streams and instanced leaves and debris.

`src/timing.js` defines a 2.46-second action with contact at 620 ms. A GSAP label in `src/director.js` aligns the camera response, light pulse and Web Audio impact. `src/cinematics.js` draws the changing curves into one reusable indexed mesh. The blade trail follows the weapon’s rotation, including while the camera moves. A separate instanced mesh handles spray and sparks. Neither mesh draws while the action is idle. The cut streaks use the camera projection so they follow the new vanishing point when the screen rotates.

Texture memory and work per frame are bounded with adjacent-scene preloading, batched geometry, capped resolution, adaptive drawing-buffer size and one visible group at a time. The browser paints text and environment plates at native resolution. Reduced motion keeps the camera and props still and skips moving title transitions. Loss of WebGL switches the models to matching static artwork.

## Art, audio and dependencies

The backgrounds, gold koi print, dry-brush ink mask, main brush lettering and four story titles were created with image generation. The brand mark, UI icons and controls are drawn in SVG. The cover and closing shot have alternate portrait compositions. No anime footage, external character models, existing soundtrack recordings or local screencasts are bundled.

The Sound plugin generated an original 45.7-second instrumental, a 14-second ocean bed, thunder and a sword clash. The original takes are in the local, ignored `.source-audio/` folder. The browser receives MP3s from `public/audio/` only after sound is enabled. FFmpeg added fade envelopes for the loops and raised the quiet sea recording by 14 dB. Web Audio creates the continuous filtered wind, chapter-dependent ambience mix, bass envelopes, charging sweeps and transition sounds. The master gain fades into a compressor. Muting suspends the context after the fade.

The tested dependency versions are locked in `package-lock.json`. React and React DOM 19.3.1, Three.js 0.188.0, GSAP 3.15.1, Fontsource Barlow Condensed and Anton 5.3.1 are runtime dependencies. Vite 7.3.8 and Playwright Core 1.66.1 are development tools. Figtree body type comes from the local Taste playbill study. Font notices and library licenses are under `public/licenses/`. GSAP includes its own [standard license notice](https://gsap.com/standard-license/) in the package.

## Research and tools

The film effects draw inspiration from [Tova Wesström’s real-time slash study](https://www.tovawesstrom.com/worksamples) for layered light and dark trails, [Eric Soares’s stylized water breakdown](https://80.lv/articles/stylized-water-production-tips) for the relationship between spray and the surface, and [Bruno Simon’s camera movement study](https://tympanus.net/codrops/2022/01/05/crafting-scroll-based-animations-in-three-js/) for camera inertia. The motion, meshes, GLSL and Web Audio cues are built in the project.

The Awwwards and Inspo MCP servers informed the framing and title hierarchy. The [Codrops camera-path walkthrough](https://tympanus.net/codrops/2026/07/07/building-a-scroll-driven-3d-gallery-using-a-blender-camera-path-with-three-js-and-gsap/) informed the spline and damping choices. The [Trionn breakdown](https://tympanus.net/codrops/2026/07/15/the-architecture-behind-trionn-coordinating-gsap-three-js-lenis-and-web-audio/) informed the shared animation and sound cues. I also compared [a React Three Fiber camera fly-through](https://tympanus.net/codrops/2023/02/14/animate-a-camera-fly-through-on-scroll-using-theatre-js-and-react-three-fiber/) and [scroll-driven shader and camera examples](https://tympanus.net/codrops/2025/11/19/how-to-build-cinematic-3d-scroll-experiences-with-gsap/). The plain Three.js renderer keeps the UI lifecycle separate from frame updates. The available video tools covered analysis. All motion is rendered in code.

Taste's playbill, illustration, character and typography guidance informed the grouped titles, single dominant subject and phone recomposition. UI/UX Pro Max informed the contrast, focus, touch target sizing and reduced-motion checks. The installed [GSAP guides](https://github.com/greensock/gsap-skills) covered timeline timing, ScrollTrigger, performance and React cleanup.

I inspected the public documentation, activity and examples in three GitHub collections before installing four individual guides through Codex's GitHub skill installer into `~/.codex/skills/`.

- [CloudAI-X/threejs-skills](https://github.com/CloudAI-X/threejs-skills) targets the installed r188 renderer and gives working examples and common pitfalls. Installed `threejs-geometry`, `threejs-shaders` and `threejs-performance` for mesh batching, shader attributes and GPU cost.
- [emiliodominguez/threejs-skills](https://github.com/emiliodominguez/threejs-skills/tree/main/skills/threejs-scroll) includes a compact scroll-specific guide with vanilla and R3F examples. Installed `threejs-scroll` for its single playhead and progressive enhancement guidance.
- [cesartevisual/threejs-skills](https://github.com/cesartevisual/threejs-skills) also covers R3F and general scene construction. Its overlapping guides were unnecessary here. No additional GSAP package of skills or external model services was needed.
