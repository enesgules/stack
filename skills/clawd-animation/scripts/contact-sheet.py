"""Tile rendered PNG frames into one contact sheet, so a whole animation can be checked in one image.

Remotion's bundled ffmpeg has no `tile` filter, so this decodes and encodes PNG itself (standard library only).

    python3 contact-sheet.py sheet.png [--cols 6] [--scale 3] frame1.png frame2.png ...

--scale N keeps every Nth pixel (nearest neighbour, so pixel art stays crisp).
"""

import argparse
import struct
import zlib


def read_png(path):
    data = open(path, "rb").read()
    i, idat = 8, b""
    while i < len(data):
        (length,) = struct.unpack(">I", data[i : i + 4])
        kind, body = data[i + 4 : i + 8], data[i + 8 : i + 8 + length]
        i += 12 + length
        if kind == b"IHDR":
            width, height, _, color = struct.unpack(">IIBB", body[:10])
        elif kind == b"IDAT":
            idat += body
    bpp = {2: 3, 6: 4}[color]
    raw, stride = zlib.decompress(idat), width * bpp
    rows, prev, p = [], bytearray(stride), 0
    for _ in range(height):
        kind, line = raw[p], bytearray(raw[p + 1 : p + 1 + stride])
        p += 1 + stride
        for x in range(stride):
            a = line[x - bpp] if x >= bpp else 0
            b = prev[x]
            c = prev[x - bpp] if x >= bpp else 0
            if kind == 1:
                line[x] = (line[x] + a) & 255
            elif kind == 2:
                line[x] = (line[x] + b) & 255
            elif kind == 3:
                line[x] = (line[x] + (a + b) // 2) & 255
            elif kind == 4:
                pa, pb, pc = abs(b - c), abs(a - c), abs(a + b - 2 * c)
                line[x] = (line[x] + (a if pa <= pb and pa <= pc else b if pb <= pc else c)) & 255
        rows.append([tuple(line[x * bpp : x * bpp + 3]) for x in range(width)])
        prev = line
    return rows


def write_png(path, rows):
    height, width = len(rows), len(rows[0])
    raw = b"".join(b"\x00" + bytes(v for px in row for v in px) for row in rows)

    def chunk(kind, body):
        return struct.pack(">I", len(body)) + kind + body + struct.pack(">I", zlib.crc32(kind + body) & 0xFFFFFFFF)

    with open(path, "wb") as f:
        f.write(b"\x89PNG\r\n\x1a\n")
        f.write(chunk(b"IHDR", struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)))
        f.write(chunk(b"IDAT", zlib.compress(raw, 6)))
        f.write(chunk(b"IEND", b""))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("out")
    parser.add_argument("frames", nargs="+")
    parser.add_argument("--cols", type=int, default=6)
    parser.add_argument("--scale", type=int, default=3)
    args = parser.parse_args()

    tiles = [[row[:: args.scale] for row in read_png(f)[:: args.scale]] for f in args.frames]
    tw, th, gap = len(tiles[0][0]), len(tiles[0]), 4
    count = len(tiles)
    cols = min(args.cols, count)
    lines = (count + cols - 1) // cols
    sheet = [[(80, 80, 80)] * (cols * (tw + gap) - gap) for _ in range(lines * (th + gap) - gap)]
    for k, tile in enumerate(tiles):
        ox, oy = (k % cols) * (tw + gap), (k // cols) * (th + gap)
        for y, row in enumerate(tile):
            sheet[oy + y][ox : ox + tw] = row
    write_png(args.out, sheet)


if __name__ == "__main__":
    main()
