# Clawd's sprite

Draw on a whole-pixel grid in one SVG with `shapeRendering="crispEdges"`. Keep the character's facing direction consistent through an action.

## Front view

Use [FrontClawd](../example/src/FrontClawd.tsx) for the app mascot, drag gestures, and reactions facing the viewer. Match the [pose sheet](drag-poses.png) with a flat coral body (`#CE6E58`) and black eyes. Leave the face clear of shading, outlines, and a mouth.

The resting silhouette spans 24 × 16 grid units including the arms. Measure from the top left of the body. The component places its origin at (8, 16) so every pose shares the same foot line.

| Part | Resting shape | Change in pose |
| --- | --- | --- |
| Body | 16 × 12 | Widen to 18 × 10 on impact, centered over the feet. |
| Legs | Four 2 × 4 blocks at x = 0, 4, 10, 14 and y = 12 | Keep the wider middle gap. Shorten alternating pairs by one unit in the air and all four to two units on impact. |
| Arms | Two 4 × 4 blocks at x = -4 and 16, y = 4 | Raise both into 4 × 6 blocks starting four units above the body. |
| Eyes | Two 2 × 2 blocks at x = 2 and 12, y = 2 | Open to 2 × 3 in free fall, compress to 2 × 1 on contact, and use small stepped arcs for joy. |

For a terminal rendering, the Claude Code glyph is `▐▛███▜▌ / ▝▜█████▛▘ / ▘▘ ▝▝`. Each quarter block is one unit wide and two tall.

## Three-quarter view

Use the shaded sprite for a side interaction with a prop. A 54 × 54 grid on a 1080 × 1080 frame gives each grid unit 20 video pixels.

| Part | Color |
| --- | --- |
| Front face | `#D97757` (Claude orange) |
| Side and arm top (shade) | `#B9603F` |
| Rim light from a lit screen | `#F0A283` |
| Far arm (away from the light) | `#9A4E34` |
| Eyes | `#000000` |
| Background (Claude app dark) | `#191919` |
| Ground shadow | `#111111` |

### Shape

This is the Clawd of the Claude app's side animations: a block seen from the front left, so the right side shows as a shaded strip. Coordinates are relative to Clawd's top-left; Clawd is 16 wide and 14 tall standing.

- Body front: 12 x 11 at (0, 0). Side: 4 x 11 at (12, 0).
- Eyes: 2 x 2 at (0, 3) and (8, 3). The left eye sits on the front edge; that edge is what makes it read as 3/4 view.
- Arm (rest): sticks out to the left, (-4, 5) 4 x 2 in shade over (-4, 7) 4 x 3 in front color.
- Far arm: Clawd has two arms (the terminal logo shows both). The far one sticks out of the shaded side, behind the body: 3 x 3 at (16, 6) in `#9A4E34`, drawn before the body. It rises with the near arm for `up`, then it is 1 wide and a pixel shorter than the near arm, because it is farther away; drawn as thick as the near arm it reads as a club. It rests during taps.
- Legs: four, 2 wide and 3 tall, at x = 1, 5, 9, 13 from y = 11. Front two in front color, back two in shade. Straight is the default.

### Poses

Build Clawd from a `Pose` value (see `Clawd` and `poseAt` in `example/src/ClawdPhone.tsx`):

- **body**: `normal`; `squash` (top drops 1, legs shorten, for anticipation and landings); `stretch` (top rises 1, legs lengthen, for take-off and the walk's passing pose); `air` (legs hang straight).
- **legs**: `stand`; `stepA` / `stepB` (alternate pairs lift one pixel and swing one pixel forward).
- **arm**: `rest`; `pull` (3 wide, the wind-up before a tap); `tap` (8 long and 3 tall, reaching left); `up` (raised, for surprise and celebration).
- **eyes**: `open`; `up` (one pixel higher, watching something fall); `blink` (2 x 1, one tick); `happy` (a 3-pixel caret).
- **lit**: once a screen is on, the column facing it and the arm's front edge take the rim color.

Draw the parts in this order: legs, far arm, body, rim, eyes, near arm. Check the widest poses (both arms up, the far arm reaching to x = 19) against the camera edge.
