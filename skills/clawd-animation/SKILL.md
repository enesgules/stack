---
name: clawd-animation
description: "Make short animated videos of Clawd, the Claude Code pixel mascot, with Remotion: a tweet, launch clip or demo where Clawd walks, reacts and uses a pixel prop (a phone, a laptop, a terminal), with sound. Use when asked for a Clawd or Claude mascot animation, or a pixel-art product video in that style."
---

# Clawd animation

Build a 10 to 12 second, 1080 x 1080 Remotion video in which Clawd does one small story with a prop, drawn entirely in pixels, with a restrained soundtrack. [`example/`](example/) is a finished one (Clawd finds a phone, taps through an app, celebrates); start from it.

Clawd is Anthropic's mascot and trademark. Before the video is posted from a company account, tell the user to check that use with whoever owns brand decisions.

## 1. Write the story

If the user has no story yet, offer ideas from [references/polish.md](references/polish.md#ideas). One beat per line, each with its purpose: **entrance** (Clawd arrives), **surprise** (the prop arrives, Clawd reacts), **interaction** (three or fewer taps, each with a visible result), **payoff** (success state, celebration), **settle** (a calm hold, then the loop fade). Name the product moment the payoff shows. Show the user the beats before building; done when they agree.

For several scenes in one video (a grid for a launch post), play each scene's best stretch full screen with its own sound, one at a time, each dissolving into the next in pixel blocks so nothing else shows underneath. The last one shrinks into its cell over the finished grid, which holds with only the music and the center tile's sound, then dissolves into the first scene so the video loops. All the scenes at once with sound is noise.

## 2. Set up the project

Load the `remotion-best-practices` skill. Scaffold with `npx create-video@latest --yes --blank --no-tailwind <name>` beside (not inside) other repos, and add `@remotion/media` with `npx remotion add @remotion/media`. Copy `example/src/*` and `example/scripts/make-sfx.py` in, then replace the story in `src/timeline.ts` and the scene components. Done when `npx tsc --noEmit` passes and a still renders.

## 3. Draw and animate

Follow [references/sprite.md](references/sprite.md) for Clawd's sprite, colors and poses, and [references/motion.md](references/motion.md) for the stage, props and motion rules. Every timing lives in `src/timeline.ts`, the single source of truth for picture and sound.

Check by eye, not by reasoning about code: render the whole sequence once and tile key frames into a contact sheet.

    npx remotion render <Comp> /tmp/seq --sequence --image-format=png
    python3 <skill>/scripts/contact-sheet.py /tmp/sheet.png --cols 6 --scale 3 /tmp/seq/element-0{10,40,72}.png ...

Two renders of the same project at once crash Remotion's bundler cache ("State lock mismatch"); pass `--bundle-cache=false` to each when rendering in parallel.

Pick one frame per beat plus every transition (landing, each tap, the payoff). Done when every beat reads in its still, nothing clips the frame edge, and no sprite overlaps another by accident.

## 4. Polish

Follow [references/polish.md](references/polish.md): run polish passes (contact sheets, the five weakest moments, fix, render again) until a pass finds nothing above a nit, at least two passes. Done when every point of its bar holds in the frames.

## 5. Add sound

Follow [references/sound.md](references/sound.md). Generate the sounds with `python3 scripts/make-sfx.py`, place cues in `src/Sounds.tsx`, then measure:

    npx remotion render <Comp> /tmp/audio.wav --codec=wav
    python3 <skill>/scripts/levels.py /tmp/audio.wav

Done when the peak is between -1 and -3 dBFS, the music bed sits 15 to 20 dB under the effects, and every cue sits on the frame its action first appears.

## 6. Deliver

    npx remotion render <Comp> out/<name>.mp4 --codec=h264 --crf=16

Open it, and on macOS put it on the clipboard for pasting into X: `osascript -e 'set the clipboard to (POSIX file "<absolute path>")'`. Tell the user that X autoplays muted and uses the first frame as the preview, so the first frame should already show Clawd and the brand.
