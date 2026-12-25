# Build an interactive 3D collection website

You are the creative director and lead frontend engineer. Build a working, production-ready website in the current workspace. Inspect the existing project, preserve useful code, implement the experience, run it in a real browser, test it, fix defects, and deliver the finished project.

## Project brief

Replace the bracketed fields with the project brief. Preserve every specified feature when the subject changes. If fields are empty, make coherent creative decisions and proceed. If the entire brief is blank, use the example collection at the end.

Use three groups and seven items by default. If the brief gives different counts, derive the navigation, deck spacing, wraparound, roster, counters and film casting from the data. Keep the five stops and six film compositions. Choose a second angle or a detail from a key item when there are fewer groups. Use the finale to connect any additional groups.

| Input | Value |
| --- | --- |
| Project name | [Title] |
| Subject and audience | [What the visitor is exploring and who it is for] |
| Desired outcome | [Explore, purchase, book, view work, learn, visit, or other goal] |
| Three collections | [Group A, Group B, Group C] |
| Seven entries | [Assign each entry to a group] |
| Featured entry | [One subject that leads the cover and earns a second film shot] |
| Signature object for each entry | [A physical object tightly associated with that subject] |
| Art direction | [Editorial photography, illustration, technical drawing, luxury print, etc.] |
| Palette and brand | [Colors, mark, type, visual references] |
| Assets and rights | [Available photography, models, fonts, audio, licenses] |
| Destination for the main action | [Real URL or on-site action] |
| Platform | [Existing repository, framework constraints, target devices and hosting] |

## The idea to preserve

**The same object must appear attached to the selected card, come forward in perspective, and land in the visitor’s hand.** This is the defining interaction. Keep the same selection, mesh, proportions, materials and visual identity throughout. A visitor who reverses the scroll should see the object fit back onto its card.

Build one continuous collection journey with five stops, plus two secondary views. The secondary views are a full-screen editorial detail and a playable six-shot film. A visitor should be able to reach any item directly, enjoy the site with sound off, and understand how to proceed on a phone.

Use vocabulary native to the project. A gallery might offer “View work,” a travel site “Explore destination,” and a watchmaker “View timepiece.” Replace every label, motif, texture, sound, environment, object, unit and piece of copy to fit the subject.

## 1. Art direction

Create the visual identity of a collectible printed edition. Give every screen a dominant focal point, strong silhouettes and generous negative space. Use one accent color, a neutral ground and a dark ink color. Give individual chapters a secondary color for the environment, atmospheric lighting and small navigational details.

For a close match to the reference site, use warm ivory #F9F6ED, ink #171514, vermilion #E53724, gold #FFD594 and midnight #110F13. Use a bold custom title treatment, Anton for oversized display type, Barlow Condensed for tracked labels, and Figtree for body text, or licensed equivalents. Keep the visible navigation simple. Choose one recurring graphic device, such as dry brush, torn paper, contour lines or engraved borders.

Prepare a desktop and portrait cover, seven full-screen editorial images, seven coordinated card fronts, one custom card back, seven meaningful 3D objects or distinct variants, and artwork for six film shots. Reuse environments deliberately. Compose each phone crop around the subject’s focal point. Keep key text in semantic HTML. Make the card face lettering legible in perspective.

Source or generate original, permitted artwork. Track licenses and attribution. Avoid fabricated quotes, specifications, endorsements and commercial claims. If an asset service is unavailable, build the assets with appropriate local tools, SVG, procedural materials and geometry. Keep the site usable without external media APIs.

## 2. Main journey

Use normal vertical document scrolling. Place a one-viewport cover above a three-viewport sticky scene and a one-viewport index. The sticky stage is one viewport tall. The total scrollable distance is approximately four viewport heights. Measure the rendered cover height, use stable viewport units and account for safe areas and orientation changes.

| Scroll coordinate | Composition | Visitor action |
| --- | --- | --- |
| 0 | Printed cover | Enter the deck, play the film or jump to the index |
| 1 | A curved fan of seven collectible cards | Drag, select a neighbor or turn over the active card |
| 2 | Selected card close-up with a short story | Open the entry or release the object |
| 3 | Free object against oversized typography | Grab, throw, spin, bounce or switch items |
| 4 | Full-width editorial index | Open any item, play the film or return to the cover |

### Cover

Use a compact fixed header with a custom mark at left, three group links centered, and a sound toggle and menu at right. Keep the header legible over light and dark scenes. Add a very thin progress line.

On desktop, position the title around 5–7% from the left and near the vertical midpoint. Give it roughly one-third of the viewport width. Fill the right side with dramatic artwork that reaches the edge. Compose the featured subject at the largest scale, with two secondary subjects behind or beside it. Use the recurring graphic motif to join text and art. Keep the title, primary button and secondary play action completely clear of busy artwork.

Use “Explore deck” as the primary action and “Play film” as a compact secondary action. Place a small scroll cue and an index shortcut at the lower corners. On phones, place the art above the title and actions. Use a dedicated portrait source. Show a finished cover immediately while heavier modules load.

### Deck

Change to a dark, atmospheric environment. Place an enormous condensed title behind the fan. Deal the cards from one stack in about a second, showing their backs as they turn outward. Stagger them from the center. The active card is bright, forward and readable. Neighboring cards recede with depth, yaw, roll and reduced brightness. Keep partial neighbors visible on phones.

Show the selected name, group, sequence number, previous and next controls, a direct detail link, “Flip card” and “Inspect card.” Tap the active card to reveal its back. Tap any visible neighbor to select it. Drag horizontally to browse with inertia. Use a circular order that wraps through the shortest distance. Synchronize the caption, environment, accent, sound and 3D object with the selection.

### Inspection

As the visitor scrolls, move the neighbors apart and out of frame. Tilt and enlarge the selected card as the camera moves closer. Place the card’s center at 68% of the desktop viewport width, with the title and a 25–45 word story on the left. On phones put the card above the story. Maintain clear actions to open the full-screen entry and release its object.

### Release and throw

Move the card toward the lens. Lift its featured mesh off the face. Transfer its position and orientation into world space continuously. Clear the printed card as the object takes center stage. Reveal a bright paper background, a single oversized expressive word unique to the entry, and a few fine graphic marks. Add a brief spin and a slight overshoot before the object settles.

Let the visitor grab the object, move it freely, release it with momentum, see it rebound from screen bounds, and watch it return gently to center. A tap or “Throw again” button should launch a satisfying throw without dragging. Keep the object visible, readable and catchable during motion. Reserve a central touch region for free dragging. Preserve vertical scrolling in the margins.

### Index

Return to an editorial layout with seven full-width rows separated by fine rules. Each row contains an index number, a large title, a narrow image crop, a group label and a directional arrow. Make the whole row actionable. Use fewer columns on small screens. Provide clear links back to the cover and deck, plus the film and any relevant business action.

## 3. Rendering and motion engineering

Use React and JavaScript with Vite, Three.js, custom GLSL shaders, GSAP and ScrollTrigger, and custom CSS. Use an existing compatible framework if the project already has one. The reference architecture used React 19, Three.js r188, GSAP 3 and Vite 7. Lock compatible dependencies. Keep one active renderer per experience and dispose of it when leaving that view.

Keep React responsible for semantic UI, selection, dialogs, navigation and sound preferences. Hold rapidly changing poses, velocities, pointer state and scroll progress in refs or engine objects. Avoid React state updates on every frame. Use one authoritative scroll coordinate for both directions of travel.

Use these starting values. Tune for each object’s silhouette and verify the actual result in the browser.

- Perspective camera with a 40° vertical field of view, near and far planes of 0.1 and 90, and camera Z of 8.
- Card geometry of 2 × 3 × 0.038 world units. Give it a visible edge, separate front and back, decorative corners, a serial mark and a fine foil border.
- Rasterize each unique card front once at 640 × 960 or higher after fonts and images are ready. Keep front and back UVs correctly oriented. Use a shader with view-dependent reflection, a narrow traveling highlight, restrained iridescence and stronger response on metallic ink. Keep text clear of glare.
- Fit the deck card to about 48% of viewport height on desktop. On phones start with the smaller of 44% of viewport height and 81% of viewport width. Use real perspective. Adjust inspection framing independently.
- Wrap the signed difference between each item index and the floating selection cursor into the shortest range around zero. Let d be that offset and s its absolute value. Start with depth −0.79s − 0.25s², yaw −0.26d radians and roll −0.094d radians. The result should read as a physical fan.
- Dampen the selection cursor with rates of 21 while dragging and 9.2 after release. Use approximately 5 for pointer drift and 8.5 for card flips. Use time-based damping so behavior is stable across refresh rates.

Use this pseudocode to keep the camera, card layout and object transfer coordinated. Smoothstep takes lower edge, upper edge and value in that order.

```js
page = clamp(scrollY / measuredCoverHeight, 0, 4)
focus = smoothstep(1, 2, page)
release = smoothstep(2, 2.9, page)
reveal = smoothstep(2.06, 2.51, page)
detached = smoothstep(0, 0.66, release)

camera.fov = 40 - 6 * sin(PI * focus) - 9 * sin(PI * release)
camera.rotation.z = dragRoll - 0.082 * sin(PI * focus) + 0.13 * sin(PI * release)
camera.updateProjectionMatrix()

mountedPose = cardWorldTransform * objectLocalTransform
object.position = lerp(mountedPose.position, freePose.position, detached)
object.quaternion = slerp(mountedPose.quaternion, freePose.quaternion, detached)
object.position.z += 0.74 * sin(PI * detached)
```

Hide the mounted object when its card faces away. Compute the card’s world matrix after updating its pose. Decompose the mounted and free transforms in a common coordinate system, interpolate scale along with position, and use quaternion interpolation for orientation. In Three.js use the vector and quaternion methods to update the mesh in place. Preserve continuity when reversing direction, changing selection, resizing or opening a deep link. Make the active card and thrown object the same mesh. Use real geometry, material shading and directional, hemisphere and rim lights.

### Pointer and physics details

Use Pointer Events, pointer capture and Three.js raycasting. Treat movement under 9 CSS pixels as a tap. Accept a horizontal swipe above 28 pixels when horizontal movement dominates. Use distance and velocity to advance one to three cards. Handle pointer cancellation, lost capture and multiple touches. Avoid blocking vertical scroll and browser zoom.

For throws, measure both axes in viewport heights, with positive Y pointing up. Use seconds, radians and a clamped frame delta. Estimate release velocity from recent pointer samples, smoothing roughly 33% old velocity with 67% new velocity. Clamp the X and Y speeds to ±3.1 and ±2.4. Set angular speed to clamp(−7vx + 3vy, −23, 23).

Use three physics substeps per frame. For each substep, set dt to one third of the clamped frame duration in seconds. Integrate the velocities first, then positions. Start with these forces.

```js
ax = -22 * x - 2.85 * vx
ay = -26 * y - 3.15 * vy
vx += ax * dt
vy += ay * dt
x += vx * dt
y += vy * dt
angle += spin * dt
spin *= exp(-1.68 * dt)
```

Compute bounds from the projected object size, aspect ratio and controls. Clamp at contact, reverse the relevant velocity and keep about 73% of horizontal speed and 69% of vertical speed. Multiply spin by −0.85 on side collisions. Add 1.5 × vx to spin on top or bottom collisions. Below 2 radians per second of spin, damp toward the nearest full turn. Stop integrating when position and velocities are negligible. For a button-triggered throw use vx of ±1.5 toward the opposite side, vy of 1.2 and spin of −12 × vx.

## 4. Editorial detail and film

**Editorial detail.** Each item gets a dedicated full-screen image, an oversized name, a secondary label, a short verified quote or an original factual caption, a source link when applicable, and one meaningful action. Keep the image still and give visitors time to read. Support previous and next, swipe, arrow keys, group navigation and an explicit return to the selected card. Keep names, image descriptions and controls accessible outside WebGL.

**Film.** Build a separate scroll-directed experience lasting about 40 seconds when played automatically. Use six composed shots connected by five timed camera moves. Map automatic playback and manual scrolling to the same playhead. Include Play, Pause, Replay, chapter selection, previous and next, sound, supported fullscreen controls and return to the collection.

| Time to reach next shot | Art direction |
| --- | --- |
| 2.65 s | A wide establishing view and title lead into the featured subject |
| 10 s | Low-angle orbit, then a material or mechanism close-up |
| 9.4 s | A surprising second look at the featured subject, with a change of scale or light |
| 9 s | A second collection with a new atmosphere, movement and sound |
| 9.4 s | A contrasting third collection leads into the final composition |
| Hold | A wide finale brings all three collections together and offers replay or the main action |

Use Catmull–Rom paths for camera position or spherical coordinates, an independent look target, subtle lens changes, and a foreground passage to conceal major cuts. Use GSAP for precisely timed type, camera and light cues. Drive playback by elapsed time. A slow renderer must not slow down the soundtrack. Wheel and touch input take over immediately. Pause when the tab is hidden. Direct chapter jumps should skip intermediate cues.

Build each shot from a full-bleed background, a lit 3D subject and a small amount of foreground detail. Let the pointer drift the camera slightly. Dragging horizontally rotates the subject’s view and releasing eases it back. Give each featured object a specific interaction with a matching labeled button. A camera can fire its shutter, a light can illuminate the street and a mechanical watch can reveal its movement. Tie this effect to a short visual event and the appropriate sound cue. Preserve the vertical swipe for film navigation.

## 5. Content and application structure

Define one collection manifest. Share the same IDs across the deck, detail, film references, audio cues and index. Keep content, renderers, animation direction, physics, audio and navigation in separate modules. Example item schema follows.

```json
{
  "id": "rangefinder",
  "group": "Optics",
  "name": "35 mm Rangefinder",
  "shortName": "Rangefinder",
  "word": "Focus",
  "accent": "#E53724",
  "cover": "/art/roofline.webp",
  "portrait": "/art/rangefinder.webp",
  "portraitMobile": "/art/rangefinder-portrait.webp",
  "focalPoint": [0.68, 0.4],
  "alt": "A black rangefinder on a rain-dark rooftop beside a strip of film.",
  "model": "rangefinder",
  "story": "From the roof, the last train is a thread of yellow light. The photographer sets the distance by hand and waits for the train to clear the bridge.",
  "caption": "The last train, photographed from the roof.",
  "sourceUrl": null,
  "soundCue": "shutter",
  "action": { "label": "View the photograph", "href": "#photos/last-train" }
}
```

Use shareable routes such as /, #deck/rangefinder, #inspect/rangefinder, #toss/rangefinder, #detail/rangefinder, #index and #film/opening. Replace the URL while scrubbing and push history for deliberate view changes. Restore the selected item and prior stage on Back. Prevent pending scroll callbacks from rewriting the incoming route during unmount. Test refresh, Back twice, forward navigation and direct entry.

Implement every destination used in the manifest. For the sample item, #photos/last-train opens the corresponding photograph inside the photo collection. Validate IDs, group membership, model keys, image paths, action targets and cue names before shipping.

## 6. Sound

Create original music and effects or use licensed audio. Never assume a reference recording or attachment is available. Start silent. Create or resume the AudioContext only through explicit user activation. Offer a visible on/off control and a keyboard-accessible volume slider. Preserve these settings across views for the current session.

Mix an original instrumental bed, ambient loops, card clicks, a paper turn, a rising transition sweep, a low reveal impact and subject-specific sounds. Tie events to actual motion. Play the flip accent around the edge-on point, the release impact as the object clears the card, and a quieter contact sound on sufficiently fast bounces. Rate-limit repeating cues. Use gain ramps and a master compressor, suspend audio when hidden and handle unavailable audio gracefully.

## 7. Performance, accessibility and delivery

- Load the correctly sized cover and local fonts first. Dynamically import the deck renderer near the viewport and the film on entry. Decode adjacent images ahead of selection. Respect data saving.
- Cap the deck pixel ratio near 1.7. Start with a two-million-pixel drawing budget on capable hardware and approximately half a million pixels on software rendering. Target 60 fps on normal desktop hardware and reduce resolution, particles and idle updates on slower devices. Measure real performance before claiming results.
- Pause work offscreen or when a dialog covers the scene. Reuse vectors, geometry, materials and textures. Dispose of render loops, input listeners, observers, GSAP timelines, ScrollTriggers and GPU resources when leaving a view.
- Provide a two-sided printed card, working item buttons, a full index and static scene alternatives when WebGL is unavailable or the context is lost. Honor reduced motion by removing automatic rotation, parallax, camera rolls and throws. Keep all content reachable.
- Support left and right for items, up and down or Page Up and Page Down for stages, F for flip or throw, Home and End for the sequence, Space for film playback outside controls, and Escape for dialogs. Use real buttons, visible focus, accessible labels, modal focus management, 44-pixel touch targets and sufficient contrast. Never capture typing or slider shortcuts.

### Definition of done

1. Run the app and its production build. Use Playwright or equivalent browser automation. Capture and inspect desktop and phone screenshots of all five stops, flipped card, detail and film. Check 1440×900, 1366×768, 820×1024, 390×844, 320×568 and 844×390.
2. Verify the full path from cover to deck, side selection, flip, inspection, release, throw, return to center, detail, Back and index. Reverse-scroll the entire sequence. Select the first item from the last. Confirm every item retains its correct model, story and audio cue.
3. Test with mouse, touch and keyboard. A vertical throw starting over the object must keep the page in place. A vertical swipe near the edge must still scroll. Test orientation changes, reduced motion, disabled WebGL, slow loading, hidden tabs, muted startup, volume and browser history.
4. Play the entire film in order. Interrupt and resume it. Check for missing assets, console errors, clipped names, unreadable contrast, dead controls and duplicated audio. Correct defects and rerun the affected checks.
5. Deliver a runnable source project, dependency lockfile, production build, local preview instructions, a README explaining how to replace content, an asset and license inventory, screenshots and a short verification report. Report any untested limitations precisely. Do not publish externally without authorization.

## Example if no subject was supplied

Build **After Dark**, an interactive night photographer’s field kit. Give the cover a black rangefinder, a strip of exposed film, wet street reflections and a bright sign. Use ivory paper, ink, signal red, warm brass and blue-black night skies. Make the primary action “Explore the kit.” End with “View the photographs.” Create an actual on-site photo collection for that action.

| Collection | Entry and object | Environment | Oversized word | Sound |
| --- | --- | --- | --- | --- |
| Optics | 35 mm rangefinder | Rooftop above a train line | Focus | Mechanical shutter |
| Optics | 50 mm lens | Neon reflected in a window | Clarity | Focus ring |
| Optics | Film canister | Red-lit darkroom | Grain | Film advance |
| Light | Flash unit | Rainy crosswalk | Instant | Capacitor charge |
| Light | Pocket lantern | Empty train platform | Glow | Switch click |
| Field tools | Brass compass | Harbor at midnight | North | Metallic tick |
| Field tools | Light meter | City before dawn | Exposure | Needle tap |

For a different brief, preserve the interaction sequence and replace the content with an equally specific collection. A museum can use artifacts and provenance, a fashion house can use garments and fabric details, a car brand can use models and mechanical parts, and a design studio can use projects and signature prototypes.

Start by inspecting the workspace. Write a short art direction and interaction plan, then implement and test the entire experience in this session.
