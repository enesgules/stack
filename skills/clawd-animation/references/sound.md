# Sound

## Direction: restrained, like good product UI

The picture is playful; the sound is not. Cartoon effects (slide whistles, boings, melodic blips, "aww" tones, party poppers) make it read childish. Aim for what a well-made app sounds like.

- **Few cues.** Clawd's take-offs, a startled "!" and the heart are silent; the picture carries them. Landings get a muted pat.
- **Foley and UI**: short clicks, air, soft low impacts. A tap is a crisp transient with a tiny body and no ring. Icons appearing are soft ticks with slight pitch variety, never a scale.
- **Tones are rare and in one key** (C): the screen waking (a low fifth that swells in), the success (two soft sine tones a fifth apart over a low C), and the pad.
- **Music**: a dark ambient pad (detuned sines, slow attack, low-passed around 2 kHz), one chord per bar, fading with the picture.
- **Stereo by source**: pan phone sounds left of center and Clawd's right of center, matching the layout.
- **A small room reverb** on everything, more on tones than on clicks.

`example/scripts/make-sfx.py` synthesizes all of this with the Python standard library (no licensing questions). Edit its sound functions; keep the building blocks.

## Timing

Put every cue in `src/Sounds.tsx`, computed from `src/timeline.ts`, so moving a beat moves its sound. A sound lands on the first video frame that shows its action. The phone example's `onPose` helper rounds to the next visible pose at 30 fps. Footsteps fall on every other walk tick (5 frames apart). The 60 fps drag example is silent by default. For an optional landing sound, use each drop's `land` frame directly.

## Levels

Measure with `scripts/levels.py` on a WAV render of the composition. Target: overall peak -1 to -3 dBFS (the landing impact is usually the peak), effects around -6 to -9, the pad 15 to 20 dB under the effects, footsteps the quietest. Set relative levels with each cue's `volume`, not by regenerating files. Sounds should finish before the picture's loop fade.
