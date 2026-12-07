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
assets folder                 holds the sounds, the models, the texures and the Ui
js folder                     holds all js like the game states, menus, settings, progress tracking and all the muesume exhibts as well making them turn and etc. 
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

