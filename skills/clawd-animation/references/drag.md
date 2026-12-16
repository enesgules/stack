# Drag and release

Use [ClawdDrop](../example/src/ClawdDrop.tsx) to stage a cursor interaction in Remotion. The cursor follows a scripted path. Each entry in [`DROPS`](../example/src/timeline.ts) sets the approach, release, landing, and release coordinates. For a single gesture, keep its entry and subtract its original `start` from all three frame numbers. For a longer clip, vary where the cursor lets go.

![The top row shows hover, grab, toss, jets, and parachute. The bottom row shows the parachute landing, hat, hop, smile, and rest.](drag-poses.png)

## Set the resting spot

Use the [front view](sprite.md#front-view) and anchor the feet to a fixed edge, such as the top of a prompt box. Keep the camera and interface still. Leave room above for a fully open canopy, beside the ledge for the low drag, and below the jets for exhaust. Keep the background quiet enough to see a one-pixel change in the eyes.

## Show who is moving Clawd

1. Bring the arrow to Clawd. Open the hand on hover and close it before lifting.
2. Keep the grip just below the eyes. Derive the hand and body from the same position until release. Let the arms alternate between out and up while the four feet kick in pairs.
3. On release, move the pointer clear. Start the return at the last held position. Move the whole sprite on each video frame, rounded to grid units. Change the drawings at 12 poses per second, or every five frames at 60 fps.

## Choose the return

The times below run from release to contact. Adjust them to the distance in your shot.

| Release | Flight | What the viewer sees |
| --- | --- | --- |
| A short toss above the ledge | About 0.4 s | Clawd lifts slightly with arms up and drops faster toward the ledge. The feet keep kicking. |
| High above the ledge | About 1.2 s | A narrow striped canopy opens wide, overshoots, then settles. Four cords pull taut at the raised hands. Clawd smiles once the canopy catches and sways on the way down. |
| Below the ledge or far to one side | About 1.7 s | Two side jets ignite. Clawd dips, climbs past the ledge, brakes above the resting spot, and settles vertically. Sample earlier nozzle positions for two trails of shrinking gray squares. Cut the flames at contact and let the last sparks drift out. |

## Land on the same edge

On contact, widen the body, shorten all four legs, and flatten the eyes for about two pose ticks. Keep the feet planted as four small dust squares spread and shrink. Then lift Clawd 2, 3, and 2 grid units on successive ticks with raised arms and happy eyes. Hold the smile briefly on the ground before returning to neutral.

For the parachute, delay the hop. Drop the cords at contact. The canopy keeps falling, sits on Clawd's head like a hat for three ticks, then slides off behind Clawd as the hop starts. Flatten it on the ledge before it disappears. Leave the eyes visible throughout.

## Check the loop

Scrub the last held frame, first free frame, widest pose, first contact, rebound, and rest. At thumbnail size, check that the hand clears the face, all four cords meet the hands, the exhaust bends with the flight, and the feet meet exactly the same row on every return. Watch the canopy after contact with the sound off. The pause with the hat should read before the hop.

Compare the opening and closing frames. Restore the same pose, pointer, and background and clear all particles. A matched cut keeps the ledge still across the loop.
