"""Synthesize the sound for the Clawd video into public/sfx/.

Run from the project root: python3 scripts/make-sfx.py
Standard library only, so the sounds are reproducible and need no licensing.

Sound design: restrained and tactile, like good product UI, not a cartoon.
- Few cues. Clawd's hops, the "!" and the heart are silent; the picture carries them.
- Foley and UI sounds are short clicks, air and soft low impacts. The only tones
  are the screen waking, the success chime and the pad, all in C, so nothing clashes.
- Stereo: the phone sits left of centre and Clawd right of centre, so each sound
  is panned to the thing that makes it.
- A small room reverb glues the effects together.
"""

import math
import os
import random
import struct
import wave

RATE = 48000
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sfx")

PHONE = -0.45
CLAWD = 0.35

# C major pentatonic, by name.
NOTE = {
    "C3": 130.81, "G3": 196.0, "C4": 261.63, "D4": 293.66, "E4": 329.63, "G4": 392.0,
    "A4": 440.0, "B4": 493.88, "C5": 523.25, "D5": 587.33, "E5": 659.25, "F5": 698.46,
    "G5": 783.99, "A5": 880.0, "C6": 1046.5, "D6": 1174.66, "E6": 1318.51, "G6": 1567.98,
    "A6": 1760.0, "C7": 2093.0, "D7": 2349.32, "E7": 2637.02, "G7": 3135.96,
}


# ---------------------------------------------------------------- building blocks


def silence(dur):
    return [0.0] * int(dur * RATE)


def osc(kind, freq, dur, seed=1):
    """Oscillator. `freq` is Hz or a function of time in seconds."""
    rng = random.Random(seed)
    phase = 0.0
    out = []
    for i in range(int(dur * RATE)):
        f = freq(i / RATE) if callable(freq) else freq
        phase = (phase + f / RATE) % 1.0
        if kind == "sine":
            out.append(math.sin(2 * math.pi * phase))
        elif kind == "triangle":
            out.append(4 * abs(phase - 0.5) - 1)
        else:
            out.append(rng.uniform(-1, 1))
    return out


def env(samples, attack=0.002, decay=0.1, hold=0.0):
    """Linear attack, optional hold, exponential decay."""
    out = []
    for i, v in enumerate(samples):
        t = i / RATE
        if t < attack:
            g = t / attack
        elif t < attack + hold:
            g = 1.0
        else:
            g = math.exp(-(t - attack - hold) / decay)
        out.append(v * g)
    return out


def lowpass(samples, cutoff):
    out, y = [], 0.0
    for i, v in enumerate(samples):
        c = cutoff(i / RATE) if callable(cutoff) else cutoff
        y += (1 - math.exp(-2 * math.pi * c / RATE)) * (v - y)
        out.append(y)
    return out


def highpass(samples, cutoff):
    low = lowpass(samples, cutoff)
    return [v - l for v, l in zip(samples, low)]


def bandpass(samples, low, high):
    return lowpass(highpass(samples, low), high)


def glide(f0, f1, dur):
    return lambda t: f0 * (f1 / f0) ** min(1.0, t / dur)


def warm(samples, drive=1.5):
    """Gentle tape-style saturation."""
    k = math.tanh(drive)
    return [math.tanh(v * drive) / k for v in samples]


def mix(*parts):
    """Mix (offset_seconds, samples, gain) parts into one mono buffer."""
    length = max(int(o * RATE) + len(s) for o, s, _ in parts)
    out = [0.0] * length
    for offset, samples, gain in parts:
        start = int(offset * RATE)
        for i, v in enumerate(samples):
            out[start + i] += v * gain
    return out


# ---------------------------------------------------------------- space


def reverb(mono, wet=0.25, size=1.0, tail=0.8):
    """Small stereo room: parallel damped combs into allpasses (Schroeder style).
    Returns (left, right) with the dry signal centred."""
    dry = mono + silence(tail)
    n = len(dry)

    def comb(x, delay, feedback=0.8, damp=0.3):
        buf = [0.0] * delay
        out, idx, store = [0.0] * len(x), 0, 0.0
        for i, v in enumerate(x):
            y = buf[idx]
            store = y * (1 - damp) + store * damp
            buf[idx] = v + store * feedback
            idx = (idx + 1) % delay
            out[i] = y
        return out

    def allpass(x, delay, g=0.5):
        buf = [0.0] * delay
        out, idx = [0.0] * len(x), 0
        for i, v in enumerate(x):
            b = buf[idx]
            buf[idx] = v + b * g
            out[i] = b - v * g
            idx = (idx + 1) % delay
        return out

    def channel(spread):
        s = RATE / 44100 * size
        acc = [0.0] * n
        for d in (1116, 1188, 1277, 1356):
            for i, v in enumerate(comb(dry, int((d + spread) * s))):
                acc[i] += v * 0.25
        for d in (556, 441):
            acc = allpass(acc, int((d + spread) * s))
        return acc

    left, right = channel(0), channel(23)
    return (
        [d + w * wet for d, w in zip(dry, left)],
        [d + w * wet for d, w in zip(dry, right)],
    )


def pan(stereo, position):
    """Constant-power pan of a (left, right) pair. -1 is hard left, 1 hard right."""
    angle = (position + 1) * math.pi / 4
    gl, gr = math.cos(angle) * math.sqrt(2), math.sin(angle) * math.sqrt(2)
    left, right = stereo
    return [v * gl for v in left], [v * gr for v in right]


def place(mono, position=0.0, wet=0.2, size=1.0, tail=0.6):
    return pan(reverb(mono, wet=wet, size=size, tail=tail), position)


def write(name, stereo, peak=0.8):
    left, right = stereo
    top = max(max(abs(v) for v in left), max(abs(v) for v in right)) or 1.0
    n = len(left)
    fade = min(n, int(0.01 * RATE))
    data = bytearray()
    for i in range(n):
        g = peak / top * (min(1.0, (n - 1 - i) / fade))
        data += struct.pack("<hh", int(max(-1, min(1, left[i] * g)) * 32767), int(max(-1, min(1, right[i] * g)) * 32767))
    with wave.open(os.path.join(OUT, f"{name}.wav"), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(bytes(data))


# ---------------------------------------------------------------- sounds


def footsteps():
    # Quiet foley: a soft, short scuff with a little weight. Two variants alternate.
    for name, seed in (("step-a", 1), ("step-b", 2)):
        scuff = env(bandpass(osc("noise", 0, 0.03, seed=seed), 1200, 4500), attack=0.0008, decay=0.006)
        weight = env(osc("sine", glide(160, 110, 0.03), 0.04), attack=0.001, decay=0.01)
        write(name, place(mix((0, scuff, 1.0), (0, weight, 0.5)), CLAWD, wet=0.06, tail=0.12), peak=0.35)


def fall():
    # Air rushing past as the phone drops, rising in level and brightness into the landing.
    air = lowpass(highpass(osc("noise", 0, 0.42, seed=7), 300), lambda t: 500 + 4000 * (t / 0.42) ** 2)
    air = [v * (i / len(air)) ** 1.6 for i, v in enumerate(air)]
    write("fall", place(air, PHONE, wet=0.12), peak=0.3)


def thud():
    # A deep, soft impact: sub drop, a muted body knock and low debris, lightly saturated.
    sub = env(osc("sine", glide(80, 36, 0.25), 0.45), attack=0.002, decay=0.13)
    knock = env(lowpass(osc("noise", 0, 0.06, seed=3), 900), attack=0.001, decay=0.015)
    debris = env(bandpass(osc("noise", 0, 0.2, seed=4), 200, 1200), attack=0.004, decay=0.05)
    body = warm(mix((0, sub, 1.0), (0, knock, 0.5), (0.01, debris, 0.25)), drive=1.4)
    write("thud", place(body, PHONE * 0.6, wet=0.15, size=1.4, tail=0.8), peak=0.8)


def land():
    # Clawd landing from a hop: a muted pat, felt more than heard.
    pat = mix(
        (0, env(osc("sine", glide(120, 70, 0.04), 0.06), attack=0.001, decay=0.015), 1.0),
        (0, env(bandpass(osc("noise", 0, 0.03, seed=8), 400, 2000), attack=0.001, decay=0.006), 0.4),
    )
    write("land", place(pat, CLAWD, wet=0.06, tail=0.15), peak=0.45)


def tap():
    # Fingertip on glass: a crisp transient with a tiny bright body. No ring.
    tick = env(highpass(osc("noise", 0, 0.004, seed=5), 3000), attack=0.0002, decay=0.0007)
    body = env(osc("sine", 1800, 0.02), attack=0.0003, decay=0.003)
    low = env(osc("sine", 300, 0.02), attack=0.0005, decay=0.004)
    write("tap", place(mix((0, tick, 1.0), (0, body, 0.35), (0, low, 0.3)), PHONE * 0.5, wet=0.08, tail=0.2), peak=0.5)


def wake():
    # The screen powers on: a low fifth that swells in under a breath of filtered air.
    def pad_tone(f, dur=1.1):
        tone = mix((0, osc("sine", f, dur), 1.0), (0, osc("sine", f * 2.001, dur), 0.18))
        return env(tone, attack=0.09, decay=0.3, hold=0.08)

    breath = lowpass(osc("noise", 0, 0.6, seed=6), lambda t: 300 + 1500 * min(1.0, t / 0.15))
    breath = env(breath, attack=0.05, decay=0.12)
    swell = mix((0, pad_tone(NOTE["C4"]), 1.0), (0.02, pad_tone(NOTE["G4"]), 0.6), (0, breath, 0.12))
    write("wake", place(swell, PHONE, wet=0.3, size=1.3, tail=1.0), peak=0.4)


def ticks():
    # Icons and rows appearing: soft, short ticks with a little pitch variety, no tune.
    rng = random.Random(21)
    for i in range(12):
        f = 2400 * (1 + rng.uniform(-0.06, 0.06))
        tick = mix(
            (0, env(osc("sine", f, 0.02), attack=0.0005, decay=0.0035), 1.0),
            (0, env(highpass(osc("noise", 0, 0.004, seed=30 + i), 4000), attack=0.0002, decay=0.0008), 0.4),
        )
        write(f"pop-{i:02d}", place(tick, PHONE + 0.03 * i, wet=0.12, tail=0.2), peak=0.22)
    write("row", place(env(osc("sine", 2000, 0.02), attack=0.0005, decay=0.003), PHONE, wet=0.1, tail=0.15), peak=0.15)


def whoosh():
    # App zoom: air that opens up and settles.
    air = lowpass(highpass(osc("noise", 0, 0.32, seed=9), 200), lambda t: 400 * (8 ** min(1.0, t / 0.18)))
    shape = [math.sin(math.pi * min(1.0, i / len(air))) ** 2 for i in range(len(air))]
    write("whoosh", place([v * g for v, g in zip(air, shape)], PHONE, wet=0.2), peak=0.28)


def progress():
    # A filtered riser while the bar fills: tension that resolves into the chime.
    dur = 0.8
    air = lowpass(osc("noise", 0, dur, seed=13), lambda t: 300 + 3500 * (t / dur) ** 2)
    air = highpass(air, 200)
    tone = osc("sine", glide(NOTE["C4"], NOTE["C5"], dur), dur)
    rise = [(i / (dur * RATE)) ** 1.5 for i in range(int(dur * RATE))]
    write("progress", place(mix((0, [v * g for v, g in zip(air, rise)], 1.0), (0, [v * g for v, g in zip(tone, rise)], 0.12)), PHONE, wet=0.2), peak=0.22)


def success():
    # One clean confirmation: two soft sine tones a fifth apart, a warm low C under them.
    def tone(f, dur=1.4):
        partials = mix((0, osc("sine", f, dur), 1.0), (0, osc("sine", f * 2, dur), 0.12), (0, osc("sine", f * 3, dur), 0.04))
        return env(partials, attack=0.006, decay=0.35)

    low = env(osc("sine", NOTE["C3"], 1.4), attack=0.02, decay=0.45)
    chime = mix((0, tone(NOTE["G5"]), 0.9), (0.11, tone(NOTE["C6"]), 1.0), (0, low, 0.35))
    write("success", place(chime, PHONE * 0.4, wet=0.32, size=1.4, tail=1.4), peak=0.42)


def confetti():
    # A soft airy shimmer as the confetti flies, with a few faint glints across the stereo field.
    rng = random.Random(42)
    dur = 0.9
    air = highpass(osc("noise", 0, dur, seed=11), 5000)
    air = [v * math.sin(math.pi * min(1.0, i / len(air))) ** 2 for i, v in enumerate(air)]
    left, right = place(air, PHONE, wet=0.2, tail=0.8)
    for k in range(9):
        at = int((0.05 + k * 0.08 + rng.uniform(0, 0.03)) * RATE)
        glint = env(osc("sine", rng.uniform(5200, 7600), 0.05), attack=0.001, decay=0.01)
        gl, gr = pan((glint, glint), rng.uniform(-0.8, 0.5))
        gain = 0.25 * (1 - k / 12)
        for i in range(len(gl)):
            if at + i < len(left):
                left[at + i] += gl[i] * gain
                right[at + i] += gr[i] * gain
    write("confetti", (left, right), peak=0.22)


def music(duration=11.0, fade_from=10.4):
    """A dark ambient pad under the loop: C maj9, A min9, F maj9, G sus,
    one chord per 2.6s. Slow attacks, detuned sines, filtered warm. Fades with the picture."""
    bar = 2.6
    # (bass in Hz, pad notes in Hz)
    chords = [
        (130.81, [130.81, 196.0, 246.94, 293.66, 329.63]),  # C maj9
        (110.0, [164.81, 196.0, 246.94, 261.63, 329.63]),  # A min9
        (87.31, [174.61, 220.0, 261.63, 329.63, 392.0]),  # F maj9
        (98.0, [196.0, 261.63, 293.66, 392.0]),  # G sus4
    ]
    n = int(duration * RATE)
    left, right = [0.0] * n, [0.0] * n
    for k, (root, voicing) in enumerate(chords):
        start = int(k * bar * RATE)
        length = int((bar + 1.2) * RATE)
        for j, f in enumerate(voicing):
            for detune, side in ((-0.003, 0), (0.003, 1)):
                phase = random.Random(k * 10 + j).random()
                for i in range(length):
                    if start + i >= n:
                        break
                    t = i / RATE
                    g = min(1.0, t / 0.9) * min(1.0, max(0.0, (bar + 1.2 - t) / 1.2))
                    v = math.sin(2 * math.pi * (f * (1 + detune) * t + phase)) * g * 0.09
                    if side == 0:
                        left[start + i] += v
                    else:
                        right[start + i] += v
        for i in range(length):
            if start + i >= n:
                break
            t = i / RATE
            g = min(1.0, t / 0.4) * min(1.0, max(0.0, (bar + 1.2 - t) / 1.2))
            v = math.sin(2 * math.pi * root * t) * g * 0.22
            left[start + i] += v
            right[start + i] += v
    left, right = lowpass(left, 2200), lowpass(right, 2200)
    for i in range(n):
        g = min(1.0, i / (0.6 * RATE)) * max(0.0, min(1.0, (duration - i / RATE) / (duration - fade_from)))
        left[i] *= g
        right[i] *= g
    write("music", (left, right), peak=0.45)


def main():
    os.makedirs(OUT, exist_ok=True)
    for old in os.listdir(OUT):
        if old.endswith(".wav"):
            os.remove(os.path.join(OUT, old))
    footsteps()
    fall()
    thud()
    land()
    tap()
    wake()
    ticks()
    whoosh()
    progress()
    success()
    confetti()
    music()


if __name__ == "__main__":
    main()
