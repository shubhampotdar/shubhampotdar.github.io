#!/usr/bin/env python3
"""Trace a raster line drawing into ordered centreline strokes.

    uv run --no-project --with numpy --with scipy --with scikit-image --with pillow \
        python -I tools/trace_portrait.py <input.jpg> <out_dir> [--scale 3] [--exit left|right]

Why centrelines: a thread animation draws and un-draws a stroke along its length
(stroke-dasharray), which needs the middle of each line, not the outline that
potrace-style tracers produce.

Pipeline: upscale -> threshold -> skeletonise -> pixel graph -> prune whiskers ->
merge crossing artefacts -> follow each line straight through junctions ->
smooth/simplify -> order strokes into one drawing sequence.

Writes into <out_dir>:
    portrait.strokes.json   ordered polylines, source-image pixel coordinates
    portrait.svg            the same strokes as a static stroked SVG
    preview-original.png    source, cropped to the drawing
    preview-traced.png      traced strokes, same crop
    preview-order.png       traced strokes coloured by drawing order (blue first, red last)
    preview-face-*.png      3x zoom on the head, original vs traced
"""
import argparse
import colorsys
import json
import math
import os

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
from skimage.filters import threshold_otsu
from skimage.measure import approximate_polygon, find_contours
from skimage.morphology import skeletonize

# 4-connected neighbours first so chains prefer orthogonal steps over diagonals
NB = [(-1, 0), (0, -1), (0, 1), (1, 0), (-1, -1), (-1, 1), (1, -1), (1, 1)]
EIGHT = np.ones((3, 3), int)


# ---------------------------------------------------------------- raster -> skeleton
def drop_small(mask, min_px, structure=EIGHT):
    lab, n = ndi.label(mask, structure=structure)
    if n == 0:
        return mask
    counts = np.bincount(lab.ravel())
    keep = counts >= min_px
    keep[0] = False
    return keep[lab]


def fill_small_holes(mask, max_px):
    lab, n = ndi.label(~mask)  # 4-connected background
    if n == 0:
        return mask
    counts = np.bincount(lab.ravel())
    small = counts < max_px
    small[0] = False
    return mask | small[lab]


def binarize(path, scale):
    img = Image.open(path).convert("L")
    w, h = img.size
    big = img.resize((w * scale, h * scale), Image.BICUBIC)
    a = np.asarray(big, dtype=np.float32) / 255.0
    a = ndi.gaussian_filter(a, 0.4 * scale)  # calm JPEG noise before thresholding
    t = float(threshold_otsu(a))
    ink = a < t
    ink = drop_small(ink, 6 * scale * scale)
    ink = fill_small_holes(ink, 5 * scale * scale)
    return ink, (w, h), t


# ---------------------------------------------------------------- skeleton -> graph
def extract_graph(sk):
    """Nodes = endpoint/junction pixel clusters; edges = chains of 2-neighbour pixels."""
    sk = np.pad(sk, 1).astype(bool)
    nbc = ndi.convolve(sk.astype(np.uint8), np.ones((3, 3), np.uint8), mode="constant") - sk.astype(np.uint8)
    node_mask = sk & (nbc != 2)
    lab, n = ndi.label(node_mask, structure=EIGHT)
    cents = np.array(ndi.center_of_mass(node_mask, lab, np.arange(1, n + 1))) if n else np.zeros((0, 2))
    visited = np.zeros(sk.shape, bool)

    def follow(y, x):
        chain = [(y, x)]
        visited[y, x] = True
        while True:
            cy, cx = chain[-1]
            for dy, dx in NB:
                qy, qx = cy + dy, cx + dx
                if sk[qy, qx] and not node_mask[qy, qx] and not visited[qy, qx]:
                    visited[qy, qx] = True
                    chain.append((qy, qx))
                    break
            else:
                return chain

    edges = []
    for y, x in zip(*np.nonzero(node_mask)):
        a = lab[y, x] - 1
        for dy, dx in NB:
            py, px = y + dy, x + dx
            if not sk[py, px] or node_mask[py, px] or visited[py, px]:
                continue
            chain = follow(py, px)
            ey, ex = chain[-1]
            b = None
            for ddy, ddx in NB:
                qy, qx = ey + ddy, ex + ddx
                if node_mask[qy, qx] and not (len(chain) == 1 and (qy, qx) == (y, x)):
                    b = lab[qy, qx] - 1
                    break
            if b is None:
                b = a
            pts = np.array([cents[a]] + chain + [cents[b]], dtype=float) - 1.0
            edges.append({"a": int(a), "b": int(b), "pts": pts})

    rings = []  # closed loops that touch no junction
    for y, x in zip(*np.nonzero(sk & ~node_mask)):
        if visited[y, x]:
            continue
        chain = follow(y, x)
        chain.append(chain[0])
        rings.append(np.array(chain, dtype=float) - 1.0)
    return edges, rings, cents - 1.0


def polylen(p):
    return float(np.hypot(*np.diff(p, axis=0).T).sum()) if len(p) > 1 else 0.0


def degrees(edges, n):
    d = np.zeros(n, int)
    for e in edges:
        d[e["a"]] += 1
        d[e["b"]] += 1
    return d


def prune_spurs(edges, n, max_len):
    """Remove skeleton whiskers: short dead-end twigs hanging off a junction."""
    for _ in range(3):
        d = degrees(edges, n)
        keep, changed = [], False
        for e in edges:
            a, b, length = e["a"], e["b"], polylen(e["pts"])
            spur = a != b and length < max_len and ((d[a] == 1 and d[b] >= 3) or (d[b] == 1 and d[a] >= 3))
            tiny_loop = a == b and length < max_len * 1.5
            if spur or tiny_loop:
                changed = True
            else:
                keep.append(e)
        edges = keep
        if not changed:
            break
    return edges


def contract_short(edges, cents, max_len):
    """Two lines crossing skeletonise to two Y-junctions joined by a stub. Merge them back into one X."""
    n = len(cents)
    parent = list(range(n))

    def find(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    d = degrees(edges, n)
    keep = []
    for e in edges:
        a, b = e["a"], e["b"]
        if a != b and d[a] >= 3 and d[b] >= 3 and polylen(e["pts"]) < max_len:
            parent[find(a)] = find(b)
        else:
            keep.append(e)
    groups = {}
    for i in range(n):
        groups.setdefault(find(i), []).append(i)
    new_c = cents.copy()
    for members in groups.values():
        new_c[members] = cents[members].mean(axis=0)
    for e in keep:
        e["a"], e["b"] = find(e["a"]), find(e["b"])
        e["pts"][0] = new_c[e["a"]]
        e["pts"][-1] = new_c[e["b"]]
    return keep, new_c


def pair_ends(edges, k, max_dev_deg):
    """At every junction, pair the edge-ends that continue most nearly straight through."""
    ends = {}
    for i, e in enumerate(edges):
        ends.setdefault(e["a"], []).append((i, 0))
        ends.setdefault(e["b"], []).append((i, 1))

    def direction(i, side):
        p = edges[i]["pts"]
        v = p[min(k, len(p) - 1)] - p[0] if side == 0 else p[max(len(p) - 1 - k, 0)] - p[-1]
        nrm = float(np.hypot(*v))
        return v / nrm if nrm > 0 else v

    partner = {}
    cos_min = math.cos(math.radians(max_dev_deg))
    for lst in ends.values():
        if len(lst) < 2:
            continue
        if len(lst) == 2:
            partner[lst[0]], partner[lst[1]] = lst[1], lst[0]
            continue
        dirs = [direction(i, s) for i, s in lst]
        cand = sorted(
            ((-float(np.dot(dirs[u], dirs[v])), u, v) for u in range(len(lst)) for v in range(u + 1, len(lst))),
            reverse=True,
        )
        taken = set()
        for straight, u, v in cand:
            if straight < cos_min or u in taken or v in taken:
                continue
            taken.update((u, v))
            partner[lst[u]], partner[lst[v]] = lst[v], lst[u]
    return partner


def assemble(edges, partner):
    used = [False] * len(edges)

    def walk(i, side):
        out = []
        while not used[i]:
            used[i] = True
            p = edges[i]["pts"] if side == 0 else edges[i]["pts"][::-1]
            out.append(p if not out else p[1:])
            nxt = partner.get((i, 1 - side))
            if nxt is None:
                break
            i, side = nxt
        return np.concatenate(out)

    strokes = []
    for i in range(len(edges)):  # open strokes: start from every unpaired end
        for side in (0, 1):
            if not used[i] and (i, side) not in partner:
                strokes.append(walk(i, side))
    for i in range(len(edges)):  # whatever is left is a closed cycle
        if not used[i]:
            strokes.append(walk(i, 0))
    return strokes


# ---------------------------------------------------------------- strokes
def smooth(p, sigma):
    if len(p) < 5:
        return p
    closed = bool(np.allclose(p[0], p[-1]))
    mode = "wrap" if closed else "nearest"
    q = np.stack(
        [ndi.gaussian_filter1d(p[:, 0], sigma, mode=mode), ndi.gaussian_filter1d(p[:, 1], sigma, mode=mode)], axis=1
    )
    if closed:
        q[-1] = q[0]
    else:
        q[0], q[-1] = p[0], p[-1]
    return q


def order_strokes(strokes, exit_side, band_h=70.0):
    """Drawing order: work down the figure in horizontal bands (hair, face, hands, torso), hopping to
    the nearest loose end inside each band, and keep the table arc for last so the thread leaves the
    drawing from `exit_side`. Banding stops the greedy walk from orphaning strokes it has to come back for."""
    spans = [s[:, 0].max() - s[:, 0].min() for s in strokes]
    arc = strokes[int(np.argmax(spans))]
    rest = [s for s in strokes if s is not arc]
    top = min(s[:, 1].min() for s in rest)
    bands = {}
    for s in rest:
        bands.setdefault(int((s[:, 1].min() - top) // band_h), []).append(s)
    ordered = []
    for b in sorted(bands):
        pool = bands[b]
        if not ordered:
            first = pool.pop(int(np.argmin([s[:, 1].min() for s in pool])))
            ordered.append(first[::-1] if first[0, 1] > first[-1, 1] else first)
        while pool:
            end = ordered[-1][-1]
            best = None
            for i, s in enumerate(pool):
                d0, d1 = float(np.hypot(*(s[0] - end))), float(np.hypot(*(s[-1] - end)))
                if best is None or min(d0, d1) < best[0]:
                    best = (min(d0, d1), i, d1 < d0)
            _, i, rev = best
            s = pool.pop(i)
            ordered.append(s[::-1] if rev else s)
    starts_left = arc[0, 0] < arc[-1, 0]
    if (exit_side == "left") == starts_left:  # want the LAST point on the exit side
        arc = arc[::-1]
    ordered.append(arc)
    return ordered


# ---------------------------------------------------------------- exact-likeness art layer
def art_outline(path, scale, level):
    """The drawing itself as filled outlines (iso-contours of the upscaled image). This is the layer
    that is *shown*; the centreline strokes only decide the order it is revealed in."""
    img = Image.open(path).convert("L")
    w, h = img.size
    big = img.resize((w * scale, h * scale), Image.BICUBIC)
    a = ndi.gaussian_filter(np.asarray(big, dtype=np.float32) / 255.0, 0.35 * scale)
    pad = 2
    a = np.pad(a, pad, constant_values=1.0)  # paper border so every contour closes
    polys = []
    for c in find_contours(a, level):
        if len(c) < 8:
            continue
        c = approximate_polygon(c, tolerance=0.3)
        xy = (c[:, ::-1] - pad + 0.5) / scale
        x, y = xy[:, 0], xy[:, 1]
        area = 0.5 * abs(float(np.dot(x, np.roll(y, 1)) - np.dot(y, np.roll(x, 1))))
        if area >= 1.0:
            polys.append(xy)
    return polys, (a[pad:-pad, pad:-pad] < level)


def coverage(strokes, ink_big, scale, mask_w):
    """Share of the art's ink that a mask made of the strokes at width `mask_w` would leave hidden."""
    h, w = ink_big.shape
    im = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(im)
    lw = max(1, round(mask_w * scale))
    r = lw / 2
    for s in strokes:
        pts = [(float(x) * scale, float(y) * scale) for x, y in s]
        d.line(pts, fill=255, width=lw, joint="curve")
        for x, y in (pts[0], pts[-1]):
            d.ellipse((x - r, y - r, x + r, y + r), fill=255)
    m = np.asarray(im) > 0
    return float((ink_big & ~m).sum()) / max(1, int(ink_big.sum()))


# ---------------------------------------------------------------- output
def render(strokes, size, width, colors=None, ss=4, out_scale=1.0, crop=None):
    w, h = size
    im = Image.new("RGB", (w * ss, h * ss), (255, 255, 255))
    d = ImageDraw.Draw(im)
    lw = max(1, round(width * ss))
    r = lw / 2
    for i, s in enumerate(strokes):
        col = colors[i] if colors else (17, 17, 17)
        pts = [(float(x) * ss, float(y) * ss) for x, y in s]
        if len(pts) >= 2:
            d.line(pts, fill=col, width=lw, joint="curve")
        for x, y in (pts[0], pts[-1]):
            d.ellipse((x - r, y - r, x + r, y + r), fill=col)
    if crop:
        im = im.crop(tuple(int(c * ss) for c in crop))
    tw, th = im.size
    return im.resize((max(1, int(tw / ss * out_scale)), max(1, int(th / ss * out_scale))), Image.LANCZOS)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("input")
    ap.add_argument("out_dir")
    ap.add_argument("--scale", type=int, default=3)
    ap.add_argument("--exit", choices=["left", "right"], default="right")
    ap.add_argument("--order", choices=["body-first", "head-first"], default="body-first")
    ap.add_argument("--art-level", type=float, default=0.55, help="grey level of the visible outline (lower = thinner lines)")
    args = ap.parse_args()
    os.makedirs(args.out_dir, exist_ok=True)
    S = args.scale

    ink, (w, h), t = binarize(args.input, S)
    sk = skeletonize(ink)
    dist = ndi.distance_transform_edt(ink)
    line_w = float(np.median(dist[sk]) * 2) / S
    print(f"image {w}x{h}  threshold {t:.3f}  median line width {line_w:.2f}px  skeleton px {int(sk.sum())}")

    edges, rings, cents = extract_graph(sk)
    n_nodes = len(cents)
    print(f"graph: {n_nodes} nodes, {len(edges)} edges, {len(rings)} free rings")
    edges = prune_spurs(edges, n_nodes, max_len=2.5 * S)
    edges, cents = contract_short(edges, cents, max_len=5.0 * S)
    print(f"after prune+contract: {len(edges)} edges")
    partner = pair_ends(edges, k=int(5 * S), max_dev_deg=55)
    raw = assemble(edges, partner) + rings

    # isolated blobs (dots) have no edges; keep them as tiny dabs
    used_nodes = set()
    for e in edges:
        used_nodes.update((e["a"], e["b"]))

    strokes = []
    for p in raw:
        q = smooth(p, sigma=0.6 * S)
        q = approximate_polygon(q, tolerance=0.2 * S)
        xy = (q[:, ::-1] + 0.5) / S  # (row, col) -> (x, y) in source pixels
        if polylen(xy) >= 1.5:
            strokes.append(xy)
    strokes = order_strokes(strokes, args.exit)
    if args.order == "body-first":
        # Big contours first, face and hair last, table arc to finish. On scroll the thread slides out in the
        # same order, so the body lets go first and the face is the last thing on screen before the arc leaves.
        strokes = [s[::-1] for s in strokes[:-1]][::-1] + [strokes[-1]]

    lengths = [polylen(s) for s in strokes]
    total = sum(lengths)
    jumps = [float(np.hypot(*(strokes[i + 1][0] - strokes[i][-1]))) for i in range(len(strokes) - 1)]
    big = [j for j in jumps if j > 4]
    print(f"strokes: {len(strokes)}  total length {total:.0f}px  points {sum(len(s) for s in strokes)}")
    print("longest:", ", ".join(f"{l:.0f}" for l in sorted(lengths, reverse=True)[:12]))
    print(f"pen lifts > 4px: {len(big)} of {len(jumps)}  (lifted distance {sum(big):.0f}px)")
    last = strokes[-1]
    print(f"final stroke (table arc): {lengths[-1]:.0f}px from ({last[0,0]:.0f},{last[0,1]:.0f}) to ({last[-1,0]:.0f},{last[-1,1]:.0f})")

    allp = np.concatenate(strokes)
    x0, y0, x1, y1 = allp[:, 0].min(), allp[:, 1].min(), allp[:, 0].max(), allp[:, 1].max()
    print(f"bbox: x {x0:.0f}..{x1:.0f}  y {y0:.0f}..{y1:.0f}")
    pad = 24
    crop = (max(0, x0 - pad), max(0, y0 - pad), min(w, x1 + pad), min(h, y1 + pad))

    # exact-likeness layer + how fat the reveal mask must be to uncover all of it
    polys, art_ink = art_outline(args.input, S, args.art_level)
    art_d = "".join("M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in p[:-1]) + "Z" for p in polys)
    art_w = float(np.median(ndi.distance_transform_edt(art_ink)[sk & art_ink]) * 2) / S
    print(f"art layer: {len(polys)} outlines, {sum(len(p) for p in polys)} points, {len(art_d)/1024:.0f} KB path, median line width {art_w:.2f}px")
    mask_w = None
    for mw in (4, 5, 6, 7, 8, 10):
        miss = coverage(strokes, art_ink, S, mw)
        print(f"  reveal mask {mw}px wide leaves {miss*100:.2f}% of the ink hidden")
        if mask_w is None and miss < 0.002:
            mask_w = mw
    mask_w = mask_w or 10
    with open(os.path.join(args.out_dir, "portrait.art.svg"), "w") as f:
        f.write(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{crop[0]:.0f} {crop[1]:.0f} {crop[2]-crop[0]:.0f} {crop[3]-crop[1]:.0f}">'
            f'<path fill="#111" fill-rule="evenodd" d="{art_d}"/></svg>\n'
        )

    with open(os.path.join(args.out_dir, "portrait.strokes.json"), "w") as f:
        json.dump(
            {
                "width": w,
                "height": h,
                "bbox": [round(float(v), 1) for v in (x0, y0, x1, y1)],
                "crop": [round(float(v), 1) for v in crop],
                "lineWidth": round(art_w, 2),
                "maskWidth": mask_w,
                "totalLength": round(total, 1),
                "exit": args.exit,
                "exitPoint": [round(float(last[-1, 0]), 2), round(float(last[-1, 1]), 2)],
                "exitTangent": [round(float(v), 3) for v in (last[-1] - last[-6]) / max(1e-6, float(np.hypot(*(last[-1] - last[-6]))))],
                "strokes": [[[round(float(x), 2), round(float(y), 2)] for x, y in s] for s in strokes],
                "art": art_d,
            },
            f,
            separators=(",", ":"),
        )
    d_attr = lambda s: "M" + "L".join(f"{x:.1f} {y:.1f}" for x, y in s)
    with open(os.path.join(args.out_dir, "portrait.svg"), "w") as f:
        f.write(
            f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{crop[0]:.0f} {crop[1]:.0f} {crop[2]-crop[0]:.0f} {crop[3]-crop[1]:.0f}" '
            f'fill="none" stroke="#111" stroke-width="{line_w:.2f}" stroke-linecap="round" stroke-linejoin="round">\n'
            + "\n".join(f'<path d="{d_attr(s)}"/>' for s in strokes)
            + "\n</svg>\n"
        )

    src = Image.open(args.input).convert("RGB")
    src.crop(tuple(int(c) for c in crop)).save(os.path.join(args.out_dir, "preview-original.png"))
    render(strokes, (w, h), line_w, crop=crop).save(os.path.join(args.out_dir, "preview-traced.png"))
    cum, colors = 0.0, []
    for l in lengths:
        hue = 0.66 * (1 - (cum + l / 2) / total)
        colors.append(tuple(int(c * 255) for c in colorsys.hsv_to_rgb(hue, 0.9, 0.85)))
        cum += l
    render(strokes, (w, h), line_w * 1.2, colors=colors, crop=crop).save(os.path.join(args.out_dir, "preview-order.png"))

    # 3x zoom on the head: the densest, least forgiving area
    head = [s for s in strokes if s[:, 1].mean() < y0 + (y1 - y0) * 0.38]
    if head:
        hp = np.concatenate(head)
        fc = (max(0, hp[:, 0].min() - 10), max(0, hp[:, 1].min() - 10), min(w, hp[:, 0].max() + 10), min(h, hp[:, 1].max() + 10))
        fci = tuple(int(c) for c in fc)
        o = src.crop(fci)
        o.resize((o.width * 3, o.height * 3), Image.LANCZOS).save(os.path.join(args.out_dir, "preview-face-original.png"))
        render(strokes, (w, h), line_w, ss=6, out_scale=3, crop=fci).save(os.path.join(args.out_dir, "preview-face-traced.png"))
        print(f"face crop: {fci}")


if __name__ == "__main__":
    main()
