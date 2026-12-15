#!/usr/bin/env python3
"""Move an MP4's index (moov) to the front so browsers can start playing at once.
Lossless: picture and sound data are copied unchanged.
Usage: mp4_faststart.py IN.mp4 OUT.mp4"""
import struct, sys

def boxes(b, o, end):
    while o < end:
        l, t = struct.unpack_from(">I4s", b, o); h = 8
        if l == 1: l = struct.unpack_from(">Q", b, o + 8)[0]; h = 16
        if l == 0: l = end - o
        yield t, o, h, l
        o += l

def shift(m, o, end, by):
    for t, p, h, l in boxes(m, o, end):
        if t in (b"moov", b"trak", b"mdia", b"minf", b"stbl"):
            shift(m, p + h, p + l, by)
        elif t in (b"stco", b"co64"):
            f, w = (">I", 4) if t == b"stco" else (">Q", 8)
            for i in range(struct.unpack_from(">I", m, p + h + 4)[0]):
                q = p + h + 8 + i * w
                struct.pack_into(f, m, q, struct.unpack_from(f, m, q)[0] + by)

src = open(sys.argv[1], "rb").read()
top = [(t, src[p:p + l]) for t, p, h, l in boxes(src, 0, len(src))]
names = [t for t, _ in top]
assert names.count(b"moov") == 1 and names.count(b"mdat") == 1, names
if names.index(b"moov") < names.index(b"mdat"):
    out = src
else:
    assert names.index(b"moov") == len(names) - 1, names
    moov = bytearray(top[-1][1])
    shift(moov, 0, len(moov), len(moov))
    out = top[0][1] + bytes(moov) + b"".join(d for _, d in top[1:-1])
assert len(out) == len(src)
open(sys.argv[2], "wb").write(out)
