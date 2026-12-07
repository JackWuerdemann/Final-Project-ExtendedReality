# Hall of the Pharaohs – A VR Egyptian Museum

COSC1056 Introduction to XR – Final Project. Built with A-Frame 1.6 (WebXR) for the Meta Quest 3.

Visitors explore a gallery of five ancient Egyptian artifacts: the Pyramid of Menkaure, the Sphinx, Ramses II, Anubis, and the winged goddess Isis. Clicking an artifact opens an information panel and spins the artifact, and finding all five completes the tour.

## Running it

**On a computer:** open the folder in VS Code, right-click `index.html`, and choose **Open with Live Server**. Alternatively, run `npx http-server` in the folder and open http://localhost:8080.

**On the Quest 3:** open the GitHub Pages link (`https://jackwuerdemann.github.io/Final-Project-ExtendedReality/.`) in the Quest Browser, then press the **VR** button in the bottom-right corner.

## Controls

| Action | Quest 3 | Desktop |
|---|---|---|
| Click buttons / artifacts | Point, then pull the trigger | Mouse click |
| Teleport | Point at the floor, then pull the trigger | Click the floor |
| Snap turn 45° | Right thumbstick left/right | Q / E |
| Settings menu | X or Y (left controller) | M |
| Walk | Room-scale (walk around) | WASD |

## File structure

```
index.html                    the scene: gallery, exhibits, UI panels, player rig
js/lib/aframe.min.js          A-Frame 1.6 (local copy, works offline)
js/utils.js                   shared helpers (show/hide panels, play sounds)
js/components/
  museum-manager.js           game state, menus, settings, progress tracking
  exhibit.js                  clickable artifact: info panel, positional sound, spin, discovery
  ui-button.js                reusable VR button (text, icon or image) with hover + click feedback
  teleport-floor.js           teleport with target ring + fade to black
  snap-turn.js                comfortable 45 degree snap turning
  a11y.js                     high contrast + large text for panels and text
assets/models/                optimized .glb models
assets/textures/              skybox + floor textures
assets/audio/                 ambient, positional and UI sounds
assets/ui/                    button icons
tools/make-placeholder-audio.js   generates the synthesized wind, water, chime, teleport and success sounds
_originals/                   full-size source assets (NOT uploaded – see .gitignore)
```

## Requirement checklist

- **Environment:**
  - 360° museum skybox.
  - Textured wooden floor with a normal map.
  - Ambient, directional and 5 spot lights.
  - 5 imported glTF models.
- **UI:**
  - Welcome screen with logo and image buttons.
  - Instructions screen.
  - Settings menu.
  - Information panels.
  - Progress HUD.
  - Hover and click feedback.
- **Interaction (JavaScript):**
  1. Click an artifact to open its info panel, play a positional chime and spin the model.
  2. Discovery tracking, with a completion reward.
  3. A settings menu with toggles.
  4. Gallery lights on/off.
  5. Teleport.
- **Navigation:** teleport with a fade, 45° snap turn, room-scale.
- **Spatial audio:**
  - Ambient museum hall loop.
  - 3 positional loops: temple music at the pyramid, desert wind by the sphinx, Nile water.
  - Positional chime from each artifact.
  - Click, teleport and success sounds.
- **Accessibility:**
  - High-contrast mode.
  - Large-text mode (scales all panels).
  - Both visual and audio feedback on every action.
  - Comfortable locomotion (teleport, fade and snap turn).
  - Sound on/off.

## Performance optimization

The raw assets were about 230 MB, and one statue alone had 500,000 triangles. That is far too heavy for a standalone headset, so the assets were reduced to about 22 MB:

- **Models:**
  - Converted from OBJ to binary glTF (`.glb`) with `obj2gltf`.
  - Simplified to about 60k triangles each with `gltf-transform` and meshoptimizer.
  - Vertex data quantized.
  - Textures resized to 2048 px and converted to WebP.
- **Textures:**
  - The floor went from 4K PNGs (about 40 MB) to 1K JPGs (about 150 KB).
  - The skybox went from a 24 MB HDR `.exr` to a tone-mapped 4K JPG (1.7 MB).
- **Rendering:**
  - No real-time shadows.
  - Fixed foveated rendering is on (`foveationLevel: 1`).
  - Hidden panels are removed from laser raycasting.

## Credits

- A-Frame (MIT License): https://aframe.io
- **Skybox:** "Museum of Ethnography" HDRI. *TODO: add the source, e.g. Poly Haven (CC0).*
- **Floor:** Excelsior Flooring, "Excelsior Planks Gold Coast" texture. Used under the Terms and Conditions included in `_originals/`.
- **Pyramid of Menkaure:** Sketchfab. *TODO: add the author, link and licence.*
- **Sounds:** "Museum hall big echo group" and "Shadow King Temple" by freesound_community (Pixabay). *TODO: add links.*
- **Button icons:** *TODO: add the source, e.g. Flaticon / Freepik.*
- *TODO: add the author, link and licence for Isis, Ramses II (Scaniverse scan), Anubis and the Sphinx.*
- The wind, water, chime, teleport and success sounds were synthesized by `tools/make-placeholder-audio.js`.
- *TODO: acknowledge generative AI use, as the course requires.*
