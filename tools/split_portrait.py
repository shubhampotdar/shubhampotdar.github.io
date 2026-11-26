#!/usr/bin/env python3
"""Split the portrait's art layer into one piece of ink per traced stroke.

    uv run --no-project --python 3.12 --with numpy --with scipy --with scikit-image --with pillow \
        python -I tools/split_portrait.py reference/portrait/portrait-source.jpg spike/portrait-trace/portrait.strokes.json

Why: the site reveals the exact artwork along the traced centreline strokes. With one shared reveal mask, a stroke
that is still drawn uncovers every bit of ink under it, including short pieces of strokes that have already been
pulled out (ticks, hairs and knots where lines cross). Giving every stroke its own ink fixes that.

How: rebuild the art field exactly as trace_portrait.art_outline does, then
  1. hand any little eyelet that starts or ends a stroke (and the junction it sits in) to the stroke it joins, if that
     stroke is pulled out first, so the strand left behind has a clean tip (this edits the strokes in the JSON);
  2. give every stroke its whole line: the ink within its own line half-width of its centreline (tips trimmed), so
     where two lines cross both own the crossing and neither is left with a gap or a stub when the other goes;
  3. hand the remaining loose ink (little loops with no centreline, rounded ends, stubs, thick spots) to the one stroke
     that comes near it, or, when two or more come near, make it a *shared* group that the site shows only while both
     the earliest and the latest of them are drawn;
  4. outline every piece on the true field, so its outer edges are exactly the art's edges, and size each stroke's
     reveal band to reach all the ink it controls.
The fully drawn portrait is the union of the pieces and the shared groups, which is the whole of the art.
Re-running it on its own output gives the same result.

Adds to the JSON, in stroke order:
    pieces      SVG path data (filled outlines, evenodd), source-pixel coordinates
    pieceWidth  reveal band width per stroke, source pixels
    shared      [{a, b, d}]: loose ink drawn only while strokes a and b (a < b) are both drawn
and writes preview-pieces.png beside it (pieces coloured by stroke, shared groups black).
"""
import argparse
import colorsys
import json
import os

import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from skimage.draw import line as draw_line
from skimage.measure import approximate_polygon, find_contours

SCALE = 3  # same as trace_portrait's default
LEVEL = 0.55  # same as trace_portrait's --art-level default
GROW = 0.6  # source px: pieces overlap their neighbours along their own line by this much, to hide seams
CORE_PAD = 0.2  # source px beyond a stroke's own line half-width that still counts as its line
BLOB_MAX = 60.0  # source px²: blobs of loose ink up to this size are shared or handed over; bigger ones stay put
REACH = 3.5  # source px: a stroke whose centreline comes this much farther than the nearest one still counts
TIP = 2.0  # source px at each end of a stroke that count as its tip
BAND_PAD = 1.2  # source px added round the farthest ink when sizing a piece's reveal band
BAND_MAX = 64.0
TOLERANCE = 0.45  # outline simplification, upscaled px (0.15 source px)


def art_field(path, scale):
    img = Image.open(path).convert("L")
    w, h = img.size
    big = img.resize((w * scale, h * scale), Image.BICUBIC)
    return ndi.gaussian_filter(np.asarray(big, dtype=np.float32) / 255.0, 0.35 * scale), (w, h)


def polylen(p):
    return float(np.hypot(*np.diff(p, axis=0).T).sum()) if len(p) > 1 else 0.0


def end_loop(s, max_len=45.0, close=3.0):
    """If the stroke starts with a small closed loop (an eyelet), the index where the loop closes, else None."""
    run = 0.0
    for k in range(1, len(s)):
        run += float(np.hypot(*(s[k] - s[k - 1])))
        if run > max_len:
            return None
        if run > 8.0 and float(np.hypot(*(s[k] - s[0]))) <= close:
            return k
    return None


def dist_to_polyline(p, t):
    if len(t) == 1:
        return float(np.hypot(*(t[0] - p)))
    a, b = t[:-1], t[1:]
    ab = b - a
    tt = np.clip(np.einsum("ij,ij->i", p - a, ab) / np.maximum(np.einsum("ij,ij->i", ab, ab), 1e-9), 0, 1)
    return float(np.min(np.hypot(*(a + ab * tt[:, None] - p).T)))


def hand_over_eyelets(strokes, clear=3.0, max_extra=10.0):
    """One-line drawings often join two lines with a little eyelet. The tracer can give that eyelet to either line;
    when it starts or ends a stroke, the stroke would keep a knot at its tip after the other line is pulled out.
    Hand such an eyelet to the stroke that meets it, if that stroke is pulled out first (strokes unravel in index
    order), so every strand that is left on its own has a clean tip."""
    moved = []
    for i in range(len(strokes)):
        for at_start in (True, False):
            s = strokes[i] if at_start else strokes[i][::-1]
            k = end_loop(s)
            if k is None:
                continue
            p0 = s[0]
            # take the junction with it too: the strand left behind should start clear of the other lines
            others = [t for m, t in enumerate(strokes) if m != i]
            extra = 0.0
            while k + 1 < len(s) and extra < max_extra and min(dist_to_polyline(s[k], t) for t in others) < clear:
                extra += float(np.hypot(*(s[k + 1] - s[k])))
                k += 1
            for j in range(i):
                t = strokes[j]
                if float(np.hypot(*(t[0] - p0))) < 1.0:  # j starts where the eyelet starts: prepend the loop reversed
                    strokes[j] = np.concatenate([s[: k + 1][::-1], t[1:]])
                elif float(np.hypot(*(t[-1] - p0))) < 1.0:  # j ends there: append the loop
                    strokes[j] = np.concatenate([t[:-1], s[: k + 1]])
                else:
                    continue
                rest = s[k:]
                strokes[i] = rest if at_start else rest[::-1]
                moved.append((i, j, round(polylen(s[: k + 1]), 1)))
                break
    return moved


def ring_path(c):
    return "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in c[:-1]) + "Z"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("image")
    ap.add_argument("json")
    args = ap.parse_args()
    S = SCALE

    with open(args.json) as f:
        data = json.load(f)
    strokes = [np.asarray(s, dtype=np.float64) for s in data["strokes"]]
    cx0, cy0, cx1, cy1 = data["crop"]
    for i, j, length in hand_over_eyelets(strokes):
        print(f"eyelet of {length}px moved from stroke {i} to stroke {j}")

    a_full, (w, h) = art_field(args.image, S)
    m = 8  # source px of margin round the crop
    X0, Y0 = max(0, int((cx0 - m) * S)), max(0, int((cy0 - m) * S))
    X1, Y1 = min(w * S, int((cx1 + m) * S)), min(h * S, int((cy1 + m) * S))
    a = a_full[Y0:Y1, X0:X1]
    ink = a < LEVEL
    H, W = a.shape
    print(f"field {W}x{H} px, ink px {int(ink.sum())}")

    # every stroke's centreline rasterised with its label (1-based); pixel (row, col) is source ((col+.5)/S, (row+.5)/S)
    L = np.zeros((H, W), np.int32)
    for i, s in enumerate(strokes):
        cols = s[:, 0] * S - 0.5 - X0
        rows = s[:, 1] * S - 0.5 - Y0
        for k in range(len(s) - 1):
            rr, cc = draw_line(int(round(rows[k])), int(round(cols[k])), int(round(rows[k + 1])), int(round(cols[k + 1])))
            ok = (rr >= 0) & (rr < H) & (cc >= 0) & (cc < W)
            L[rr[ok], cc[ok]] = i + 1
        if len(s) == 1:
            r, c = int(round(rows[0])), int(round(cols[0]))
            if 0 <= r < H and 0 <= c < W:
                L[r, c] = i + 1
    dist, (ir, ic) = ndi.distance_transform_edt(L == 0, return_indices=True)
    near = L[ir, ic]
    del ir, ic
    n = len(strokes)
    ink_edt = ndi.distance_transform_edt(ink)
    half = np.ones(n + 1)  # each stroke's own line half-width, source px
    for j in range(1, n + 1):
        on = ink_edt[(L == j) & ink]
        if on.size:
            half[j] = float(np.median(on)) / S

    def outline(region, r0, c0):
        """Outline a pixel region on the true field (keeping the paper just outside it, so its outer edges are exactly
        the art's edges; where it meets other ink the field is cut, which is where it ends)."""
        ink_s = ink[r0 : r0 + region.shape[0], c0 : c0 + region.shape[1]]
        allowed = region | ((ndi.distance_transform_edt(~region) <= 1.5 * S) & ~ink_s)
        field = np.pad(np.where(allowed, a[r0 : r0 + region.shape[0], c0 : c0 + region.shape[1]], 1.0), 2, constant_values=1.0)
        d = []
        for c in find_contours(field, LEVEL):
            if len(c) < 4:
                continue
            c = approximate_polygon(c, tolerance=TOLERANCE)
            xy = np.stack([(c[:, 1] - 2 + c0 + X0 + 0.5) / S, (c[:, 0] - 2 + r0 + Y0 + 0.5) / S], axis=1)
            x, y = xy[:, 0], xy[:, 1]
            if 0.5 * abs(float(np.dot(x, np.roll(y, 1)) - np.dot(y, np.roll(x, 1)))) >= 0.25:
                d.append(ring_path(xy))
        return "".join(d)

    def window(mask, pad):
        rr, cc = np.nonzero(mask)
        return max(0, rr.min() - pad), min(H, rr.max() + pad + 1), max(0, cc.min() - pad), min(W, cc.max() + pad + 1)

    # 1. Every stroke owns its whole line: the ink within its own line half-width of its centreline, along the
    #    centreline (its tips trimmed, so a stroke that ends on another line does not take a bite of it). Where lines
    #    cross, both own the crossing, so neither is left with a gap or a stub when the other goes.
    tip = TIP * S
    bands = []  # (r0, c0, mask) per stroke
    covered = np.zeros((H, W), bool)
    for i, st in enumerate(strokes):
        mine = L == i + 1
        if not mine.any():
            bands.append(None)
            continue
        r0, r1, c0, c1 = window(mine, int((half[i + 1] + CORE_PAD + TIP) * S) + 4)
        cl = L[r0:r1, c0:c1] == i + 1
        rr, cc = np.mgrid[r0:r1, c0:c1]
        for x, y in (st[0], st[-1]):
            cl &= np.hypot(rr - (y * S - 0.5 - Y0), cc - (x * S - 0.5 - X0)) > tip
        if not cl.any():
            cl = L[r0:r1, c0:c1] == i + 1
        band = ink[r0:r1, c0:c1] & (ndi.distance_transform_edt(~cl) <= (half[i + 1] + CORE_PAD) * S)
        bands.append((r0, c0, band))
        covered[r0:r1, c0:c1] |= band

    # 2. Ink in no line: little loops with no centreline of their own, the rounded ends of lines, stubs where lines
    #    meet, thick spots. A blob of it that only one stroke comes near belongs to that stroke. A blob that two or
    #    more strokes come near is *shared*: drawn only while both the earliest and the latest of them are present.
    #    In the draw-in the later stroke's head reveals it (the earlier one is already there); in the unravel the
    #    earlier stroke's tail pulls it out (the later one is still there). Big blobs stay with their nearest stroke.
    orphan = ink & ~covered
    blobs, nb = ndi.label(orphan, structure=np.ones((3, 3), int))
    win = int(round((REACH + 6) * S))
    own_lab = np.zeros((H, W), np.int32)  # loose ink that belongs to one stroke
    shared_lab = np.zeros((H, W), np.int32)
    share_keys = {}
    n_own, n_shared = 0, 0
    for bl, sl in enumerate(ndi.find_objects(blobs), start=1):
        if sl is None:
            continue
        r0, r1 = max(0, sl[0].start - win), min(H, sl[0].stop + win)
        c0, c1 = max(0, sl[1].start - win), min(W, sl[1].stop + win)
        mine = blobs[r0:r1, c0:c1] == bl
        if mine.sum() > BLOB_MAX * S * S:
            own_lab[r0:r1, c0:c1][mine] = np.bincount(near[r0:r1, c0:c1][mine]).argmax()
            n_own += int(mine.sum())
            continue
        lw = L[r0:r1, c0:c1]
        reach = {int(j): float(ndi.distance_transform_edt(lw != j)[mine].min()) / S for j in np.unique(lw[lw > 0])}
        if not reach:
            own_lab[r0:r1, c0:c1][mine] = np.bincount(near[r0:r1, c0:c1][mine]).argmax()
            continue
        nearest = min(reach.values())
        cands = sorted(j for j, dj in reach.items() if dj <= nearest + REACH)
        if len(cands) == 1:
            own_lab[r0:r1, c0:c1][mine] = cands[0]
            n_own += int(mine.sum())
            continue
        sid = share_keys.setdefault((cands[0], cands[-1]), len(share_keys) + 1)
        shared_lab[r0:r1, c0:c1][mine] = sid
        n_shared += int(mine.sum())
    print(f"loose ink: {nb} blobs, {int(orphan.sum())} px; {n_own} px to a single stroke, {n_shared} px in {len(share_keys)} shared groups")

    grow_px = GROW * S
    preview = np.full((H, W, 3), 255, np.uint8)
    far_of = np.zeros(len(strokes) + 1)  # how far from its centreline each stroke's reveal band must reach

    pieces, empty = [], 0
    for i in range(len(strokes)):
        loose = own_lab == i + 1
        if bands[i] is None and not loose.any():
            pieces.append("")
            empty += 1
            continue
        region = loose.copy()
        if bands[i] is not None:
            r0, c0, band = bands[i]
            region[r0 : r0 + band.shape[0], c0 : c0 + band.shape[1]] |= band
        r0, r1, c0, c1 = window(region, int(grow_px) + 6)
        sub = region[r0:r1, c0:c1]
        # loose ink is grown a little into the line it touches, so the whole drawing has no seams
        lsub = loose[r0:r1, c0:c1]
        if lsub.any():
            sub = sub | ((ndi.distance_transform_edt(~lsub) <= grow_px) & ink[r0:r1, c0:c1] & (ndi.distance_transform_edt(~sub) <= grow_px))
        own = ndi.distance_transform_edt(L[r0:r1, c0:c1] != i + 1)
        far_of[i + 1] = max(far_of[i + 1], float(own[sub].max()) / S)
        pieces.append(outline(sub, r0, c0))
        col = np.array(colorsys.hsv_to_rgb((i * 0.618) % 1.0, 0.85, 0.85)) * 255
        preview[r0:r1, c0:c1][sub] = col.astype(np.uint8)

    shared = []
    for (ja, jb), sid in share_keys.items():
        region = shared_lab == sid
        r0, r1, c0, c1 = window(region, int(grow_px) + 6)
        sub = region[r0:r1, c0:c1]
        for j in (ja, jb):
            own = ndi.distance_transform_edt(L[r0:r1, c0:c1] != j)
            far_of[j] = max(far_of[j], float(own[sub].max()) / S)
        # shown only while both strokes are there, so it may overlap them freely
        grown = sub | ((ndi.distance_transform_edt(~sub) <= grow_px) & ink[r0:r1, c0:c1])
        shared.append({"a": ja - 1, "b": jb - 1, "d": outline(grown, r0, c0)})
        preview[r0:r1, c0:c1][sub] = (0, 0, 0)
    print(f"farthest ink from its own centreline: {far_of.max():.1f} px")
    widths = [round(min(BAND_MAX, 2 * (far_of[i + 1] + GROW + BAND_PAD)), 1) for i in range(len(strokes))]

    size = sum(len(p) for p in pieces) + sum(len(x["d"]) for x in shared)
    print(f"pieces: {len(pieces)}  empty {empty}  shared groups {len(shared)}  path data {size / 1024:.0f} KB "
          f"(art was {len(data['art']) / 1024:.0f} KB)")
    ws = sorted(widths)
    print(f"band widths: min {ws[0]} median {ws[len(ws) // 2]} max {ws[-1]}  (> {BAND_MAX - 0.1}: {sum(x >= BAND_MAX for x in ws)})")

    data["strokes"] = [[[round(float(x), 2), round(float(y), 2)] for x, y in s] for s in strokes]
    data["pieces"] = pieces
    data["pieceWidth"] = widths
    data["shared"] = shared
    with open(args.json, "w") as f:
        json.dump(data, f, separators=(",", ":"))
    out = os.path.join(os.path.dirname(args.json), "preview-pieces.png")
    Image.fromarray(preview).resize((W // S, H // S), Image.LANCZOS).save(out)
    print("wrote", args.json, "and", out)

if __name__ == "__main__":
    main()
