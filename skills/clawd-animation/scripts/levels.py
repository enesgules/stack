"""Print the peak level of a 16-bit WAV, overall and per half second, per channel.

Render the soundtrack on its own first:  npx remotion render <Composition> /tmp/audio.wav --codec=wav

    python3 levels.py /tmp/audio.wav
"""

import math
import struct
import sys
import wave


def db(peak):
    return round(20 * math.log10(max(peak, 1) / 32768), 1)


with wave.open(sys.argv[1]) as w:
    rate, channels = w.getframerate(), w.getnchannels()
    data = w.readframes(w.getnframes())

samples = struct.unpack(f"<{len(data) // 2}h", data)
chans = [samples[c::channels] for c in range(channels)]
print("peak", " ".join(f"ch{c} {db(max(map(abs, s)))} dBFS" for c, s in enumerate(chans)))
step = rate // 2
for i in range(0, len(chans[0]), step):
    peaks = [db(max(map(abs, s[i : i + step]))) for s in chans]
    print(f"{i / rate:5.1f}s", " ".join(f"{p:6}" for p in peaks), "#" * int(max(0, 40 + max(peaks))))
