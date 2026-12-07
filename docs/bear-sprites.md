# Bear sprites: instructions for the coding agent

Pixel art character: a small boy in a brown bear costume. The user will say where each animation goes, for example "put the twirl on the loading screen". Use this file to find the correct asset. Do not redraw, resample, or regenerate the art.

## Files

| File                                          | Contents                                                                                              |
| --------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `bear_sheet.png`                              | All frames. 384x288 px, 48x48 px per frame, transparent.                                              |
| `bear_sheet.json`                             | Frame positions, times, and anchors (JSON hash atlas, PixiJS-compatible). Source of truth.            |
| `bear_held_sheet.png`, `bear_held_sheet.json` | Second sheet for the `held_right` and `held_left` animations. 384x128 px, **64x64 px per frame**.     |
| `bear.css`                                    | Ready-made CSS classes for DOM pages. Loads both sheets from the same folder.                         |
| `gif/bear_<name>.gif`                         | Looped GIF of each animation, 288x288 px (`bear_jump.gif` is 288x384, `bear_held_*.gif` are 384x384). |

Keep the PNG, JSON, and CSS files in the same folder.

## Find the animation

| The user says                                            | Name           | Frames                                  | Sheet row (y)               | ms per frame                | Loop | Intended use                  |
| -------------------------------------------------------- | -------------- | --------------------------------------- | --------------------------- | --------------------------- | ---- | ----------------------------- |
| run, running, walk                                       | `run`          | `run_0`..`run_5`                        | 0                           | 90                          | yes  | Mini game                     |
| jump, jumping, hop                                       | `jump`         | `jump_0`..`jump_4`                      | 48                          | 120                         | no   | Mini game                     |
| twirl, spin, circle                                      | `twirl`        | `twirl_0`..`twirl_7`                    | 96                          | 100                         | yes  | Loading screen                |
| jump rope, rope, skipping                                | `rope`         | `rope_0`..`rope_5`                      | 144                         | 100                         | yes  | Loading screen                |
| hammer, hammering, building                              | `hammer`       | `hammer_0`..`hammer_5`                  | 192                         | 120, 120, 260, 50, 200, 130 | yes  | Loading screen                |
| idle, standing, still, static                            | (no animation) | `idle_front`, `idle_left`, `idle_right` | 240                         | -                           | -    | Anywhere                      |
| held, picked up, grabbed, dragged, crying (facing right) | `held_right`   | `held_right_0`..`held_right_5`          | 0 in `bear_held_sheet.png`  | 80                          | yes  | While the user drags the bear |
| the same, facing left                                    | `held_left`    | `held_left_0`..`held_left_5`            | 64 in `bear_held_sheet.png` | 80                          | yes  | While the user drags the bear |

Frame `k` of a row is at x = `k * 48` (`k * 64` in the held sheet). "Jump" means `jump`; "jump rope" means `rope`. If a request fits no row, ask the user.

## Choose the method

1. **Loading screen or other DOM element:** use `bear.css`.
2. **Mini game (canvas or game engine):** use `bear_sheet.png` with `bear_sheet.json`.
3. **No CSS or code possible (email, Markdown):** use the GIF.

### CSS

```html
<link rel="stylesheet" href="<assets>/bear-sprites/bear.css">
<div class="bear bear--twirl" role="img" aria-label="Loading"></div>
```

- Classes: `bear--run`, `bear--jump`, `bear--twirl`, `bear--rope`, `bear--hammer`, `bear--held-right`, `bear--held-left`, `bear--idle-front`, `bear--idle-left`, `bear--idle-right`.
- Size: `style="--bear-scale: 4"` gives 192x192 px. Default is 3 (144x144 px).
- Add `bear--flip` to mirror the sprite.
- `bear--jump` plays once. To replay it, remove the class, force a reflow, and add the class again.
- The CSS stops the animation when the user prefers reduced motion.

### PixiJS v8

```js
import { AnimatedSprite, Assets } from "pixi.js";

const sheet = await Assets.load("<assets>/bear-sprites/bear_sheet.json");
sheet.textureSource.scaleMode = "nearest";

function makeBear(name) {
  const frames = sheet.data.animations[name].map((id) => ({
    texture: sheet.textures[id],
    time: sheet.data.frames[id].duration,
  }));
  const bear = new AnimatedSprite(frames);
  bear.loop = name !== "jump";
  bear.scale.set(3);
  bear.play();
  return bear; // the atlas sets the anchor at the feet
}
```

For the `held_*` animations, load `bear_held_sheet.json` in the same way.

### Phaser 3

```js
// preload
this.load.atlas(
  "bear",
  "<assets>/bear-sprites/bear_sheet.png",
  "<assets>/bear-sprites/bear_sheet.json",
);
// create: Phaser does not read the atlas "animations" block, so define each one
this.textures.get("bear").setFilter(Phaser.Textures.FilterMode.NEAREST);
this.anims.create({
  key: "run",
  frames: this.anims.generateFrameNames("bear", { prefix: "run_", start: 0, end: 5 }),
  frameRate: 1000 / 90,
  repeat: -1, // use 0 for jump
});
this.add
  .sprite(x, y, "bear", "run_0")
  .setOrigin(0.5, 47 / 48)
  .setScale(3)
  .play("run");
```

## Rules

- Scale by whole numbers only, with nearest-neighbor filtering. Other scaling blurs the pixels.
- `run`, `jump`, and `hammer` face right. Flip horizontally (scale x = -1) to face left. `twirl` and `rope` do not need a flip.
- `jump` frames stay at ground level. Game physics must move the sprite vertically. Frames: 0 crouch, 1 rise, 2 top, 3 fall, 4 land. Prefer to select the frame from vertical velocity.
- `rope` already includes its vertical hop. Do not add more.
- The anchor is at the feet: x 0.5, y 47/48. Every frame of `bear_sheet.png`, idle included, aligns on it.
- **Held animation:** the anchor is the grab point at the back of the waist, not the feet. Put this point at the cursor. In frame pixels (multiply by the scale): `held_right` (17.5, 15), `held_left` (46.5, 15). As a fraction, for Phaser `setOrigin`: (0.2734, 0.2344) and (0.7266, 0.2344). PixiJS reads it from the JSON. No hand or cursor is drawn.
- Use `held_left` or `held_right` by drag direction. Do not flip them with scale. On release, return to idle or to the `jump` fall frame.
- For the collision box, use about 24x36 px of the 48x48 frame (before scaling), centered, with its bottom edge at the feet.
