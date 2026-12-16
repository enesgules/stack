# Polish

For a cursor interaction, use the [drag loop checks](drag.md#check-the-loop). The full environments and effects below suit standalone stories.

A first render that "works" is a draft. What separates a draft from something people repost is a run of polish passes, each one a hard critique of the frames followed by fixes. Do them after the story reads end to end, before sound.

## A polish pass

1. Render the sequence and build two contact sheets: one frame per beat, and every frame (or every second frame) of the payoff.
2. Look at them as a stranger scrolling X would, at thumbnail size and at full size. Go **section by section**: the background, each layer, Clawd, every prop and creature, every effect, every beat, the sound. Write down the **five weakest moments**: each with its frame, what is wrong, and the fix. Judge against the bar below, not against the previous render.
3. Fix all five, render, and look again.

Run at least two passes. Stop only when a pass finds nothing above a nit. A pass that finds nothing on the first try means the critique was too soft: look at the payoff frame by frame.

## The bar

- **Room to act.** Size the canvas for the story: Clawd (16 wide) should take a quarter to a third of the width, so there is space for the world, a creature, a run-up. A 60 x 60 grid suits most scenes.
- **A place, not a void.** Every scene has an environment in two or three depth layers (far, middle, near), each layer darker or more muted the farther it is. A mountain has a sky, ridges and snow underfoot; a kitchen has a counter, a wall and a window. The ground has texture pixels, not one flat line.
- **One light.** Pick the scene's light (sunset, lava, a spell, a lamp, snow glare) and tint the palette towards it. A strong source rims Clawd's facing edge (`lit`) and casts a soft glow.
- **Use stillness for timing.** Hold a clear pose before a surprise and after a landing. In a longer pause, a blink or one ambient detail such as drifting steam can keep the scene alive.
- **Every action has three parts.** Anticipation (squash, pull back, a glance), the action, then follow-through (overshoot and settle, a wobble, dust). This applies to props too: a flipped pancake squashes on landing, a sprout overshoots when it grows, a rod bends under a pull.
- **Secondary motion.** Things attached to Clawd or the scene react: a hat bobs a pixel after a landing, a flag flutters, a parachute sways, a cape trails.
- **Give the payoff room.** A small reaction can carry the joke. If a prop lands on Clawd's head, hold the surprised look before the prop slides off. Reserve a flash, camera jolt, or particle burst for an impact that calls for it.
- **Every sprite is drawn with care, not just Clawd.** A creature or prop gets the same craft: a strong silhouette, three tones per material (highlight, base, shadow) lit from the scene's light, a darker outline where it meets a similar background, an eye that reads, and its own idle motion (breathing, blinking, a wing or tail that moves). A dragon should look like it belongs in a good game, not like a placeholder.
- **Draw from a reference.** Before drawing any animal, creature or real object (a dragon, a horse, a clock, a pan, a pine tree, a parachute), find pixel art or photos of it on the web, look at them enlarged, and copy the structure: a dragon has an S-curved neck rising from the shoulders, a long snout, bent legs and bat wings joined at the shoulders; a horse has a long head angled down, a neck rising from the chest, thin legs with knees; a clock is round with a rim, markers and two hands. Drawn from memory they come out as boxes. Movement needs a reference too: take a gait from real footage (Muybridge's *Horse in Motion* for a gallop), let each planted foot sit on the ground row and slide back at exactly the ground's scroll speed, and bend the joints as a leg lifts. Swapping between two stretched poses reads as a rocking horse that skates.
- **Nothing unnatural.** Look at every image as a stranger would and name what looks off: a prop that floats instead of sitting in a hand, a tree drawn upside down, snow that reads as gravel, a line as thick as a pole, an emblem or crest painted on Clawd's body, a glow that washes out Clawd's colors, an outline left where a filled shape belongs, a thing that appears or vanishes with no cause, an ending the viewer can't follow.
- **Readable at a glance.** Clawd's silhouette stays clear against the background (no orange Clawd on orange lava without a dark outline layer behind it). One focal action at a time. Each tile reads as a story from four stills.
- **No dead air.** Something story-related happens every second and a half. The calm hold at the end is about one second, not three.
- **Comedy from timing.** Hold a beat before the surprise (a pause, a look at the viewer), then cut fast. A small failure before the win (the pancake lands on Clawd's head first) makes the win land.
- **Clean edges.** Nothing clips the frame by accident, no sprite overlaps another unintentionally, no stray pixel, and all positions are whole pixels.

## Ideas

Clawd works best in small, familiar situations with one prop and one surprise. When the user wants ideas, offer a mix:

- **Everyday**: coding until the tests pass, coffee wake-up, a pancake flip, watering a plant that shoots up, fishing, a rainy walk with an umbrella, laundry, reading under a lamp.
- **Adventure**: an Everest summit in a blizzard, skydiving, roasting a marshmallow on a volcano, surfing at sunset, a spacewalk, deep-sea diving.
- **Fantasy**: a wizard duel with a dragon, a knight riding a horse, a treasure chest that bites.

Costumes are hats and held props on the same sprite, never a redraw of Clawd.
