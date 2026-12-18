#!/usr/bin/env python3
"""Cinematic limb plates for the iOS release film.

Same grammar as the Comb reference (dwhitedesign, 2026-12-16): a black sky,
a curved body filling the lower third, type kept out of the picture. These
are original plates, not frames lifted from that film.

Run from the repo: python3 videos/ios-cinematic/scripts/plates.py
"""

from __future__ import annotations

import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "assets" / "plates"
W, H = 1920, 1080
# Organic textures are built here, then scaled. Dials are drawn at full res.
SW, SH = 960, 540


def noise(w: int, h: int, seed: int, octaves: int = 5, base: int = 4) -> Image.Image:
    """Value-noise fbm, returned as mode L.

    base is the cell count of the finest octave. Small base is a soft grade;
    base around 80 is regolith.
    """
    acc = Image.new("L", (w, h), 0)
    rnd = random.Random(seed)
    amp = 140
    total = 0
    for o in range(octaves):
        cw = max(2, int(base / (2**o)) or 2)
        ch = max(2, int(cw * h / w) + 1)
        cell = Image.new("L", (cw, ch))
        cell.putdata([rnd.randrange(256) for _ in range(cw * ch)])
        layer = cell.resize((w, h), Image.Resampling.BICUBIC)
        layer = ImageEnhance.Brightness(layer).enhance(amp / 128)
        acc = ImageChops_add(acc, layer, amp)
        total += amp
        amp = max(18, int(amp * 0.62))
    scale = 220 / max(total, 1)
    return acc.point(lambda p: max(0, min(255, int(40 + p * scale))))


def ImageChops_add(a: Image.Image, b: Image.Image, amp: int) -> Image.Image:
    # Weighted add without numpy: point-wise via blend is wrong; use ImageChops.
    from PIL import ImageChops

    # Scale b by amp/128 then add.
    b2 = b.point(lambda p: int(p * amp / 160))
    return ImageChops.add(a, b2, scale=1.0, offset=0)


def limb_mask(w: int, h: int, cx: float, cy: float, radius: float, feather: float) -> Image.Image:
    """White inside the disc, soft edge. cy is usually below the frame."""
    mask = Image.new("L", (w, h), 0)
    px = mask.load()
    r2 = radius * radius
    for y in range(h):
        dy = y - cy
        for x in range(w):
            d2 = (x - cx) ** 2 + dy * dy
            d = math.sqrt(d2)
            edge = radius - d
            if edge >= feather:
                px[x, y] = 255
            elif edge > 0:
                px[x, y] = int(255 * (edge / feather))
    return mask


def shade_disc(base: Image.Image, cx: float, cy: float, radius: float, light=(-0.35, -0.85)) -> Image.Image:
    """Lambert shading. base is RGB."""
    px = base.load()
    w, h = base.size
    lx, ly = light
    ln = math.hypot(lx, ly) or 1
    lx, ly = lx / ln, ly / ln
    for y in range(h):
        for x in range(w):
            dx = (x - cx) / radius
            dy = (y - cy) / radius
            r2 = dx * dx + dy * dy
            if r2 > 1.02:
                continue
            z = math.sqrt(max(0.0, 1 - min(r2, 1)))
            ndot = max(0.0, dx * lx + dy * ly + z * 0.72)
            # Keep the limb photographic: a soft grade, not a spotlight.
            wrap = 0.62 + 0.38 * (ndot ** 0.9)
            r, g, b = px[x, y]
            px[x, y] = (int(r * wrap), int(g * wrap), int(b * wrap))
    return base


def atmosphere(canvas: Image.Image, cx: float, cy: float, radius: float, color, width: float, gain: float = 1.0) -> None:
    """Additive glow just outside the limb. color is 0..255 RGB."""
    overlay = Image.new("RGB", canvas.size, (0, 0, 0))
    px = overlay.load()
    w, h = canvas.size
    cr, cg, cb = color
    # The crown is cy - radius. On a limb whose center sits below the frame,
    # the arc drops toward the corners, so the band has to cover that drop.
    half = max(abs(0 - cx), abs(w - cx))
    if radius > half:
        y_edge = cy - math.sqrt(radius * radius - half * half)
    else:
        y_edge = cy
    y0 = max(0, int(cy - radius - width - 4))
    y1 = min(h, int(max(cy - radius, y_edge) + width + 8))
    for y in range(y0, y1):
        dy = y - cy
        for x in range(w):
            d = math.hypot(x - cx, dy)
            # outside the surface, falling off
            t = (d - radius) / width
            if t < -0.15 or t > 1:
                continue
            fall = math.exp(-max(t, 0) * 3.2) * (1 if t >= 0 else (1 + t / 0.15) * 0.45)
            # brighter near the middle of the frame (limb facing camera)
            facing = max(0.0, 1 - abs(x - cx) / (w * 0.72))
            a = fall * (0.35 + 0.65 * facing) * gain
            px[x, y] = (int(cr * a), int(cg * a), int(cb * a))
    from PIL import ImageChops

    canvas.paste(ImageChops.add(canvas, overlay))


def grade(im: Image.Image, rgb_mul) -> Image.Image:
    r, g, b = im.split()
    r = r.point(lambda p: min(255, int(p * rgb_mul[0])))
    g = g.point(lambda p: min(255, int(p * rgb_mul[1])))
    b = b.point(lambda p: min(255, int(p * rgb_mul[2])))
    return Image.merge("RGB", (r, g, b))


def planet(seed: int, tint, cx=960, cy=1680, radius=1180, light=(-0.4, -0.8), crater=True, rough=1.0) -> Image.Image:
    """A limb filling the lower third. Built at half res, scaled up."""
    sx, sy = SW, SH
    scx, scy, sr = cx * SW / W, cy * SH / H, radius * SW / W
    grain = noise(sx, sy, seed, octaves=4, base=96)
    broad = noise(sx, sy, seed + 3, octaves=4, base=10)
    base_l = ImageChops_screenish(grain, broad)
    base = Image.merge("RGB", (base_l, base_l, base_l))
    if crater:
        draw = ImageDraw.Draw(base)
        rnd = random.Random(seed + 7)
        for _ in range(int(420 * rough)):
            ang = rnd.uniform(-1.15, 1.15)
            rad = sr * rnd.uniform(0.05, 0.98)
            x = scx + math.sin(ang) * rad
            y = scy - math.cos(ang) * rad * rnd.uniform(0.72, 1)
            if y > sy + 4 or y < sy * 0.36:
                continue
            rw = rnd.uniform(1.2, 9.5) * max(0.6, rough)
            rh = rw * rnd.uniform(0.78, 1.0)
            pit = rnd.randint(78, 118)
            rim = min(255, pit + rnd.randint(28, 55))
            draw.ellipse((x - rw, y - rh, x + rw, y + rh), outline=(rim, rim, rim))
            inset = max(0.6, rw * 0.45)
            draw.ellipse(
                (x - rw + inset, y - rh + inset, x + rw - inset, y + rh - inset),
                fill=(pit, pit, pit),
            )
    base = grade(base, tint)
    base = shade_disc(base, scx, scy, sr, light)
    mask = limb_mask(sx, sy, scx, scy, sr, feather=2.2)
    out = Image.new("RGB", (sx, sy), (0, 0, 0))
    out.paste(base, mask=mask)
    out = out.resize((W, H), Image.Resampling.LANCZOS)
    return out


def ImageChops_screenish(a: Image.Image, b: Image.Image) -> Image.Image:
    from PIL import ImageChops

    # 70% a + 30% b
    return ImageChops.add(a.point(lambda p: int(p * 0.72)), b.point(lambda p: int(p * 0.28)))


def save(im: Image.Image, name: str) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / name
    im.save(path, "JPEG", quality=90, subsampling=1)
    print(path.relative_to(ROOT.parent.parent), im.size)


def plate_limb_dawn() -> Image.Image:
    # Flat horizon: the arc crosses the full frame, low, the way the open does.
    im = Image.new("RGB", (W, H), (0, 0, 0))
    atmosphere(im, 960, 2920, 2200, (255, 148, 64), width=46, gain=1.35)
    atmosphere(im, 960, 2948, 2236, (80, 140, 210), width=90, gain=0.7)
    return im


def plate_limb_end() -> Image.Image:
    im = Image.new("RGB", (W, H), (2, 3, 6))
    atmosphere(im, 960, 2680, 1880, (255, 176, 90), width=64, gain=1.45)
    atmosphere(im, 960, 2720, 1940, (64, 128, 200), width=120, gain=0.75)
    return im


def plate_limb_yellow() -> Image.Image:
    """AI;DR ink sky, yellow limb. Same grammar, brand color."""
    im = Image.new("RGB", (W, H), (8, 8, 7))
    atmosphere(im, 960, 2860, 2140, (245, 197, 24), width=42, gain=1.4)
    atmosphere(im, 960, 2890, 2180, (160, 96, 16), width=100, gain=0.5)
    return im


def plate_moon() -> Image.Image:
    im = planet(11, (0.92, 0.90, 0.86), cy=1580, radius=1080, light=(-0.15, -0.95), rough=1.0)
    atmosphere(im, 960, 1580, 1080, (220, 216, 208), width=22, gain=0.28)
    return im


def plate_moon_tight() -> Image.Image:
    """Crater field, camera lower, like the close pass."""
    im = planet(21, (0.7, 0.68, 0.64), cx=1100, cy=1280, radius=980, light=(-0.2, -0.9), rough=1.35)
    return im


def plate_ice() -> Image.Image:
    im = planet(33, (0.45, 0.62, 0.82), cy=1500, radius=1040, light=(-0.55, -0.7), rough=0.7)
    atmosphere(im, 960, 1500, 1040, (140, 190, 230), width=48, gain=0.6)
    return im


def plate_marble() -> Image.Image:
    im = planet(44, (0.82, 0.74, 0.62), cy=1560, radius=1080, crater=False, light=(-0.3, -0.85))
    # warm veins
    draw = ImageDraw.Draw(im, "RGBA")
    rnd = random.Random(44)
    for i in range(9):
        y = 620 + i * 42 + rnd.randint(-8, 8)
        draw.arc((200, y, 1720, y + 380), 200, 340, fill=(120, 40, 28, 90), width=rnd.randint(2, 6))
    return im


def plate_paper_chart() -> Image.Image:
    """Cream survey sheet, red marks, grid. The 'before / after' plate."""
    im = Image.new("RGB", (W, H), (236, 228, 210))
    n = noise(W, H, 52, octaves=3).resize((W, H))
    paper = Image.merge("RGB", (n, n, n))
    paper = grade(paper, (1.05, 0.98, 0.88))
    im = Image.blend(im, paper, 0.35)
    draw = ImageDraw.Draw(im, "RGBA")
    # latitude arcs of a globe printed on paper, center below frame
    cx, cy, r0 = 960, 1680, 760
    for i in range(14):
        r = r0 + i * 38
        draw.arc((cx - r, cy - r, cx + r, cy + r), 200, 340, fill=(40, 36, 30, 140), width=1)
    for a in range(-70, 80, 8):
        rad = math.radians(a)
        x2 = cx + math.sin(rad) * 1500
        y2 = cy - math.cos(rad) * 1500
        draw.line((cx, cy, x2, y2), fill=(40, 36, 30, 80), width=1)
    rnd = random.Random(52)
    for _ in range(18):
        x = rnd.randint(180, 1740)
        y = rnd.randint(640, 1040)
        rw = rnd.randint(30, 140)
        draw.ellipse((x, y, x + rw, y + rnd.randint(6, 16)), fill=(160, 36, 28, rnd.randint(90, 160)))
    # keep the top half clean for type: fade to paper, not black — this plate is the light one
    fade = Image.new("L", (W, H), 0)
    fp = fade.load()
    for y in range(H):
        # full texture below ~58% 
        t = (y - 520) / 180
        v = 0 if t < 0 else 255 if t > 1 else int(255 * t)
        for x in range(0, W, 4):
            fp[x, y] = v
            if x + 1 < W:
                fp[x + 1, y] = v
            if x + 2 < W:
                fp[x + 2, y] = v
            if x + 3 < W:
                fp[x + 3, y] = v
    cream = Image.new("RGB", (W, H), (243, 236, 220))
    return Image.composite(im, cream, fade)


def plate_city() -> Image.Image:
    im = planet(61, (0.18, 0.22, 0.34), cy=1540, radius=1000, crater=False, light=(0.1, -0.4))
    draw = ImageDraw.Draw(im, "RGBA")
    rnd = random.Random(61)
    for _ in range(900):
        ang = rnd.uniform(-1.05, 1.05)
        rad = rnd.uniform(40, 980)
        x = 960 + math.sin(ang) * rad
        y = 1540 - math.cos(ang) * rad
        if y < 560 or y > 1080 or x < 0 or x > 1920:
            continue
        # only the near side of the disc
        if (x - 960) ** 2 + (y - 1540) ** 2 > 1000 ** 2:
            continue
        hot = rnd.random()
        if hot > 0.92:
            col = (255, 236, 200, 230)
            s = 3
        elif hot > 0.7:
            col = (255, 186, 110, 180)
            s = 2
        else:
            col = (190, 210, 255, 140)
            s = 1
        draw.ellipse((x, y, x + s, y + s), fill=col)
    atmosphere(im, 960, 1540, 1000, (180, 200, 230), width=36, gain=0.45)
    return im


def plate_stars() -> Image.Image:
    """Full-frame dust, a short row of bright stars. For a one-line beat."""
    im = Image.new("RGB", (W, H), (6, 7, 10))
    n = noise(480, 270, 70, octaves=4).resize((W, H), Image.Resampling.BICUBIC)
    color = grade(Image.merge("RGB", (n, n, n)), (0.35, 0.42, 0.55))
    im = Image.blend(im, color, 0.85)
    # a second warmer wash on the right
    wash = Image.new("RGB", (W, H), (0, 0, 0))
    wd = ImageDraw.Draw(wash)
    wd.ellipse((900, -200, 2100, 900), fill=(90, 40, 28))
    wash = wash.filter(ImageFilter.GaussianBlur(180))
    from PIL import ImageChops

    im = ImageChops.add(im, wash.point(lambda p: int(p * 0.45)))
    draw = ImageDraw.Draw(im, "RGBA")
    rnd = random.Random(70)
    for _ in range(400):
        x, y = rnd.randrange(W), rnd.randrange(H)
        a = rnd.randint(80, 200)
        s = 1 if rnd.random() < 0.85 else 2
        draw.ellipse((x, y, x + s, y + s), fill=(235, 235, 240, a))
    # the row
    for i, x in enumerate(range(620, 1300, 110)):
        draw.ellipse((x - 3, 470, x + 3, 476), fill=(255, 246, 220, 255))
        draw.line((x - 18, 473, x + 18, 473), fill=(255, 246, 220, 180), width=1)
        draw.line((x, 456, x, 490), fill=(255, 246, 220, 140), width=1)
    return im


def plate_nebula_limb() -> Image.Image:
    im = planet(81, (0.55, 0.45, 0.75), cy=1500, radius=980, crater=False)
    n = noise(W // 2, H // 2, 82).resize((W, H))
    tinted = grade(Image.merge("RGB", (n, n, n)), (0.9, 0.4, 0.7))
    # only on the disc: approximate by darkening top
    fade = Image.new("L", (W, H), 0)
    fp = fade.load()
    for y in range(H):
        v = 0 if y < 620 else min(255, int((y - 620) * 1.4))
        for x in range(0, W, 3):
            fp[x, y] = fp[x + 1, y] = fp[min(W - 1, x + 2), y] = v
    im = Image.composite(Image.blend(im, tinted, 0.45), im, fade)
    atmosphere(im, 960, 1500, 980, (180, 140, 220), width=40, gain=0.4)
    return im


def dial(metal: str) -> Image.Image:
    """Precision ring, lower third, numbered ticks. metal: steel | brass | ink."""
    im = Image.new("RGB", (W, H), (0, 0, 0))
    if metal == "brass":
        ring = (196, 148, 78)
        tick = (246, 224, 170)
        dim = (120, 86, 40)
        num = (232, 206, 150)
    elif metal == "ink":
        ring = (245, 197, 24)
        tick = (247, 247, 245)
        dim = (90, 72, 16)
        num = (245, 197, 24)
    else:
        ring = (168, 174, 182)
        tick = (236, 238, 242)
        dim = (70, 76, 84)
        num = (214, 218, 224)
    cx, cy, r = 960, 1760, 980
    draw = ImageDraw.Draw(im)
    # band
    for i, col in enumerate((dim, ring, tick, ring, dim)):
        rr = r - 70 + i * 6
        draw.arc((cx - rr, cy - rr, cx + rr, cy + rr), 206, 334, fill=col, width=3)
    # ticks every degree-ish across the visible arc (206..334)
    for deg in range(206, 335):
        rad = math.radians(deg)
        major = (deg - 206) % 10 == 0
        mid = (deg - 206) % 5 == 0
        inner = r - (58 if major else 40 if mid else 28)
        outer = r - 8
        x1 = cx + math.cos(rad) * inner
        y1 = cy + math.sin(rad) * inner
        x2 = cx + math.cos(rad) * outer
        y2 = cy + math.sin(rad) * outer
        draw.line((x1, y1, x2, y2), fill=tick if major else ring, width=3 if major else 1)
    # numbers 05..60 along the arc, matching the reference's gauge
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 28)
    except OSError:
        font = ImageFont.load_default()
    labels = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75]
    # spread labels across the visible arc
    span = 334 - 214
    for i, lab in enumerate(labels):
        deg = 214 + span * (i / (len(labels) - 1))
        rad = math.radians(deg)
        nr = r - 108
        x = cx + math.cos(rad) * nr
        y = cy + math.sin(rad) * nr
        text = f"{lab:02d}"
        draw.text((x, y), text, fill=num, font=font, anchor="mm")
    return im


def plate_wafer() -> Image.Image:
    """Die photograph: a rainbow of cells on a curve. Cells, not a photo of a real chip."""
    im = Image.new("RGB", (W, H), (0, 0, 0))
    draw = ImageDraw.Draw(im)
    cx, cy = 960, 1680
    rnd = random.Random(90)
    for ring in range(8, 28):
        r = 80 + ring * 36
        cells = int(ring * 7.5)
        for i in range(cells):
            ang = math.radians(200 + (140 * i / cells))
            x = cx + math.cos(ang) * r
            y = cy + math.sin(ang) * r
            if y < 520 or y > H + 20:
                continue
            hue = (i / cells) % 1
            # hsv-ish
            col = hsv(hue, 0.75, 0.35 + 0.45 * ((ring % 5) / 5))
            s = 16
            draw.rounded_rectangle((x - s, y - s * 0.7, x + s, y + s * 0.7), radius=2, fill=col, outline=(20, 20, 20))
            draw.rectangle((x - 4, y - 3, x + 4, y + 3), fill=(8, 8, 8))
    return im


def hsv(h: float, s: float, v: float) -> tuple[int, int, int]:
    i = int(h * 6) % 6
    f = h * 6 - int(h * 6)
    p = v * (1 - s)
    q = v * (1 - f * s)
    t = v * (1 - (1 - f) * s)
    rgb = [(v, t, p), (q, v, p), (p, v, t), (p, q, v), (t, p, v), (v, p, q)][i]
    return tuple(int(c * 255) for c in rgb)


def plate_wire() -> Image.Image:
    """Dark globe, hairline meridians only. Quiet plate between stats."""
    im = Image.new("RGB", (W, H), (5, 5, 6))
    draw = ImageDraw.Draw(im, "RGBA")
    cx, cy, r0 = 960, 1620, 900
    for i in range(16):
        r = r0 + i * 28
        draw.arc((cx - r, cy - r, cx + r, cy + r), 205, 335, fill=(247, 247, 245, 50 + (i % 3) * 20), width=1)
    for a in range(-60, 70, 6):
        rad = math.radians(270 + a)  # unused, draw from center
        rad = math.radians(a)
        x2 = cx + math.sin(rad) * 1400
        y2 = cy - math.cos(rad) * 1400
        draw.line((cx, min(cy, H + 40), x2, y2), fill=(247, 247, 245, 40), width=1)
    atmosphere(im, cx, cy, r0, (245, 197, 24), width=18, gain=0.25)
    return im


def plate_paper_edge() -> Image.Image:
    """A page, seen as a limb: cream body, ink hairlines, yellow tick."""
    im = Image.new("RGB", (W, H), (8, 8, 7))
    # fill disc with paper via mask at full res would be slow; draw a huge ellipse
    draw = ImageDraw.Draw(im)
    cx, cy, r = 960, 1700, 1100
    draw.ellipse((cx - r, cy - r, cx + r, cy + r), fill=(243, 236, 220))
    d2 = ImageDraw.Draw(im, "RGBA")
    for i in range(22):
        rr = r - 30 - i * 22
        d2.arc((cx - rr, cy - rr, cx + rr, cy + rr), 200, 340, fill=(28, 25, 23, 110), width=1)
    # one yellow bar, the brand marker
    d2.arc((cx - (r - 80), cy - (r - 80), cx + (r - 80), cy + (r - 80)), 250, 290, fill=(245, 197, 24, 255), width=10)
    return im


def contact(paths: list[Path]) -> None:
    thumbs = []
    for p in paths:
        im = Image.open(p).convert("RGB")
        im.thumbnail((480, 270))
        thumbs.append((p.stem, im))
    cols = 4
    rows = math.ceil(len(thumbs) / cols)
    pad = 36
    tw, th = 480, 270
    sheet = Image.new("RGB", (cols * tw, rows * (th + pad)), (12, 12, 12))
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 18)
    except OSError:
        font = ImageFont.load_default()
    for i, (name, im) in enumerate(thumbs):
        r, c = divmod(i, cols)
        x, y = c * tw, r * (th + pad)
        sheet.paste(im, (x, y + pad))
        draw.text((x + 8, y + 8), name, fill=(245, 197, 24), font=font)
    dest = OUT / "_contact.jpg"
    sheet.save(dest, "JPEG", quality=85)
    print(dest)


def main() -> None:
    plates = {
        "01-limb-dawn.jpg": plate_limb_dawn,
        "02-limb-yellow.jpg": plate_limb_yellow,
        "03-moon.jpg": plate_moon,
        "04-moon-tight.jpg": plate_moon_tight,
        "05-dial-steel.jpg": lambda: dial("steel"),
        "06-dial-brass.jpg": lambda: dial("brass"),
        "07-dial-ink.jpg": lambda: dial("ink"),
        "08-wafer.jpg": plate_wafer,
        "09-chart-paper.jpg": plate_paper_chart,
        "10-ice.jpg": plate_ice,
        "11-marble.jpg": plate_marble,
        "12-city.jpg": plate_city,
        "13-stars.jpg": plate_stars,
        "14-nebula.jpg": plate_nebula_limb,
        "15-wire.jpg": plate_wire,
        "16-paper-edge.jpg": plate_paper_edge,
        "17-limb-end.jpg": plate_limb_end,
    }
    paths = []
    for name, fn in plates.items():
        im = fn()
        save(im, name)
        paths.append(OUT / name)
    contact(paths)


if __name__ == "__main__":
    main()
