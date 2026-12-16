# Stage, props and motion

These defaults suit a staged prop story. For the app mascot on a ledge, use [Drag and release](drag.md).

## Everything is pixels

Props, effects and the brand logo are pixel art on the same look as Clawd: a phone is a 15 x 27 block with two-pixel rounded corners, a highlight on its top and left edges, a shade on its right and bottom, and side buttons. Its screen content (icons, rows, buttons, a success badge) is drawn in screen pixels too. Redraw a logo as pixel art rather than scaling the vector: a monospace 5 x 7 pixel font for the wordmark, the logo's own colors, keep heavier strokes heavier (see `example/src/LimrunLogo.tsx`). Get the current logo from the live site, not from a redesign in progress. The one smooth element allowed is a soft blurred glow behind a lit screen, in the screen's color.

## Two clocks

- **Draw poses at 12 fps.** The pose index is `Math.floor(frame * 12 / fps)`. In the 30 fps phone example, `pixelClock` converts it back to frame time. Step the walk with its poses so the feet plant.
- **Move objects and UI every frame.** Round to whole grid units with `Math.round`. For carried or flying characters, move the anchor on this clock too. Keep expressions and limb changes on the pose clock.

## Rules that make it feel alive

- **Anticipation before every action.** A shadow grows on the ground before something falls; the arm pulls back one tick before a tap; Clawd squashes one tick before a hop.
- **Squash and stretch on contact.** Hops: squash, stretch on take-off, `air`, squash on landing. A landed prop squashes one pixel and rebounds one.
- **Let the prop finish moving.** When Clawd stops, a loose prop can keep falling. In the [parachute landing](drag.md#land-on-the-same-edge), the canopy lands a beat later and becomes a hat. Hold that silhouette long enough to read before Clawd reacts.
- **Impact sells weight.** On a heavy landing: four pixel dust puffs moving out and fading, and a one-pixel camera jolt (`[1, -1, 1, 0]` over four frames).
- **Every tap has a visible result.** Pressed state on the target, a few white spark pixels at the fingertip, then the change (screen wakes with a white flash; an app grows out of its icon; a progress bar fills).
- **Stagger reveals.** Icons pop one after another, 1.5 frames apart, each as a single pixel, then full size one pixel high, then settled. App rows slide up one pixel, two frames apart.
- **Spend delight on the payoff.** The success moment gets the confetti (pixel ribbons that flip between 2 x 1 and 1 x 2 as they tumble, under gravity), happy eyes, raised arm, two hops and a heart.
- **Eyes tell the story.** Look up while something falls; blink in pauses; go happy at the payoff.

## Curves

UI that enters or grows (the app zoom, a badge): strong ease-out `Easing.bezier(0.23, 1, 0.32, 1)`. Pops with a little overshoot: `Easing.bezier(0.34, 1.56, 0.64, 1)`. Falling objects: ease-in, because gravity accelerates. Constant motion (progress fill): linear.

## Framing and loop

- Keep every pose, including hops and the startle jump, inside the `viewBox`; render the extremes to check.
- For a branded post on X, show Clawd and the logo on the first frame. Keep the logo static, centered under the scene.
- When the story returns to its opening pose, match the first and last frames and cut on the hold. For a one-way reveal like the phone story, fade the scene to the background over the last 18 frames at 30 fps. The logo stays.
