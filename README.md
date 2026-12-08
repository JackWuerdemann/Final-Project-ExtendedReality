# Hall of the Pharaohs

### Course Project: Designing a Complete Virtual Reality Experience
COSC1056 Introduction to Extended Reality (XR) – Team Project

A virtual museum experience where visitors explore a gallery of ancient Egypt and discover five ancient artifacts: the Pyramid of Menkaure, the Sphinx, Ramses II, Anubis and the winged goddess Isis. Clicking an artifact opens an info panel and spins the artifact 360°. Visiting all five completes the tour.

## Roles

| Name | What they did in the project |
|---|---|
| Jack Wuerdemann | Made the VR experience, coded it, and did the presentation by myself |
| Faizan Sharif | Found the assets and sounds |
| Jasbir Singh | Made the slideshow presentation |
| Sanjana Sharma | Made the report |

## How to run it

I don't have a Meta Quest 3, but you can still run it on one.

**On a Meta Quest 3:** open this link in the Quest Browser and click the VR button:
https://jackwuerdemann.github.io/Final-Project-ExtendedReality/

**On a computer (in a web browser):** download the project, open it in VS Code, install the Live Server extension, then right-click `index.html` and choose **Open with Live Server**.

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
index.html      the scene: gallery, exhibits, UI panels and player rig
assets/         holds the sounds, models, textures and UI images
js/             holds all the JavaScript: game state, menus, settings, progress tracking,
                and the museum exhibits (info panels, spinning the models, etc.)
```

## Requirements for this assignment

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

## Links for the assets
