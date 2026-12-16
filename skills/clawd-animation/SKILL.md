---
name: clawd-animation
description: "Animate Clawd, the Claude Code pixel mascot, in Remotion. Use for Claude mascot animations, pixel-art product demos, launch clips, and loops where a cursor picks Clawd up and Clawd returns by toss, parachute, or jetpack."
---

# Clawd animation

Choose the example that matches who starts the action. If the user provides footage, study the silhouette, contact points, and timing before drawing. Keep personal details from the recording out of reusable assets.

- **The cursor moves Clawd.** Start with [ClawdDrop](example/src/ClawdDrop.tsx) and follow [Drag and release](references/drag.md). Use the flat, front-facing sprite on a quiet ledge. A single grab and return can be the whole loop.
- **Clawd acts on the world.** Start with [ClawdPhone](example/src/ClawdPhone.tsx). Use the shaded three-quarter sprite for reaching and tapping. A 10–12 second, 1080 × 1080 clip with restrained sound works well for a launch post.

Clawd is Anthropic's mascot and trademark. Before the video is posted from a company account, tell the user to check that use with whoever owns brand decisions.

## 1. Plan the beats

For a drag, mark the resting spot, pickup, release point, return path, and landing. Choose a return that makes sense from that height and distance.

For a prop story, offer [story ideas](references/polish.md#ideas) if needed. Clawd arrives, notices a surprise, interacts with the prop, celebrates, and settles. Show a visible result for each tap and keep to three taps or fewer. Name the product moment the payoff shows. Show the user one beat per line and agree on the story before building.

For a grid, play each scene's best stretch full screen with its own sound. Dissolve one into the next in pixel blocks. Shrink the last scene into its cell over the finished grid. Hold with only the music and the center tile's sound, then dissolve back into the first scene.

## 2. Set up the project

Load the `remotion-best-practices` skill. Use the existing Remotion project when available. For a new project, run `npx create-video@latest --yes --blank --no-tailwind <name>` beside other repos.

Copy the contents of [example/src](example/src/) into the blank project's `src/`. [Root.tsx](example/src/Root.tsx) registers both examples. Run `npx remotion add @remotion/media` for the phone imports. For the phone story, copy [make-sfx.py](example/scripts/make-sfx.py) into `scripts/` and run `python3 scripts/make-sfx.py` to generate its audio. Run `npx tsc --noEmit` and check a still.

## 3. Draw and animate

Use the [sprite guide](references/sprite.md) and keep beat times in [timeline.ts](example/src/timeline.ts). The examples use different frame rates. For the drag, move the cursor and Clawd together at 60 fps and change poses at 12 fps. For a prop story, follow [Stage, props, and motion](references/motion.md).

## 4. Check the motion

Inspect the full sequence and a contact sheet of key frames. Replace `<Comp>` with the composition ID and `<skill>` with this skill's directory.

    npx remotion render <Comp> /tmp/seq --sequence --image-format=png
    python3 <skill>/scripts/contact-sheet.py /tmp/sheet.png --cols 4 --scale 4 /tmp/seq/element-{010,040,072,105}.png

Include a frame per beat and both sides of every contact. Check the extremes for clipping. For a drag, use the [landing checks](references/drag.md#check-the-loop). For a prop story, run the [polish passes](references/polish.md). Correct the weakest moments and inspect the new frames.

Two renders of the same project can collide in Remotion's bundler cache (`State lock mismatch`). Pass `--bundle-cache=false` to each when rendering in parallel.

## 5. Add sound when it serves the scene

The drag example loops silently. If the user wants sound, try a quiet pat at contact. For a scored story, follow [Sound](references/sound.md). Place cues in `src/Sounds.tsx` and measure the mix.

    npx remotion render <Comp> /tmp/audio.wav --codec=wav
    python3 <skill>/scripts/levels.py /tmp/audio.wav

Aim for a peak between -3 and -1 dBFS. Keep the music bed 15 to 20 dB under the effects and align each cue with the first frame of its action.

## 6. Deliver

    npx remotion render <Comp> out/<name>.mp4 --codec=h264 --crf=16

Open the result. For a post on X, check that the first frame reads as a preview and the story works muted. To put the video on the macOS clipboard for pasting into X, use `osascript -e 'set the clipboard to (POSIX file "<absolute path>")'`.
