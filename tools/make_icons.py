"""生成 App 图标（秒表）：一个 1024 底图，导出 512 / 192 / 180 三档。

    python tools/make_icons.py
"""

from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "web" / "icons"
S = 1024

BG_TOP = (17, 24, 43)
BG_BOTTOM = (11, 16, 32)
RING = (129, 140, 248)
RING_SOFT = (79, 70, 229)
WARM = (245, 158, 11)
WHITE = (237, 240, 255)


def rounded_bg() -> Image.Image:
    img = Image.new("RGB", (S, S), BG_BOTTOM)
    d = ImageDraw.Draw(img)
    for y in range(S):
        k = y / S
        d.line(
            [(0, y), (S, y)],
            fill=(
                int(BG_TOP[0] + (BG_BOTTOM[0] - BG_TOP[0]) * k),
                int(BG_TOP[1] + (BG_BOTTOM[1] - BG_TOP[1]) * k),
                int(BG_TOP[2] + (BG_BOTTOM[2] - BG_TOP[2]) * k),
            ),
        )
    # 右下角一点暖光（在 draw_icon 里统一加，这里不加，免得出现硬边）
    return img.convert("RGBA")


def draw_icon() -> Image.Image:
    from PIL import ImageFilter as _F

    img = rounded_bg()
    glow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse([S * 0.30, S * 0.34, S * 1.30, S * 1.34], fill=(245, 158, 11, 26))
    glow = glow.filter(_F.GaussianBlur(220))
    img = Image.alpha_composite(img, glow)

    d = ImageDraw.Draw(img)
    cx, cy, r = S // 2, int(S * 0.56), int(S * 0.30)
    w = int(S * 0.052)

    # 表冠和按钮
    d.rounded_rectangle([cx - w * 1.1, cy - r - w * 2.2, cx + w * 1.1, cy - r + w * 0.6], radius=w, fill=RING_SOFT)
    d.rounded_rectangle([cx - r * 0.95, cy - r * 1.02, cx - r * 0.62, cy - r * 0.72], radius=w // 2, fill=RING_SOFT)
    d.rounded_rectangle([cx + r * 0.62, cy - r * 1.02, cx + r * 0.95, cy - r * 0.72], radius=w // 2, fill=RING_SOFT)

    # 表盘
    d.ellipse([cx - r, cy - r, cx + r, cy + r], outline=RING, width=w)
    # 刻度
    for i in range(12):
        a = math.radians(i * 30 - 90)
        r1, r2 = r * 0.80, r * 0.90
        wide = 2 if i % 3 == 0 else 1
        d.line(
            [cx + r1 * math.cos(a), cy + r1 * math.sin(a), cx + r2 * math.cos(a), cy + r2 * math.sin(a)],
            fill=RING if wide == 2 else RING_SOFT,
            width=max(3, w // (5 if wide == 2 else 9)),
        )
    # 指针指向 10 点方向（25 分钟的位置）
    a = math.radians(-150)
    d.line([cx, cy, cx + r * 0.62 * math.cos(a), cy + r * 0.62 * math.sin(a)], fill=WARM, width=int(w * 0.82))
    d.line([cx, cy, cx + r * 0.40 * math.cos(math.radians(-20)), cy + r * 0.40 * math.sin(math.radians(-20))], fill=WHITE, width=int(w * 0.46))
    d.ellipse([cx - w * 0.62, cy - w * 0.62, cx + w * 0.62, cy + w * 0.62], fill=WHITE)
    return img.convert("RGB")


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    base = draw_icon()
    base.save(OUT / "icon-1024.png")
    base.resize((512, 512), Image.LANCZOS).save(OUT / "icon-512.png")
    base.resize((192, 192), Image.LANCZOS).save(OUT / "icon-192.png")
    base.resize((180, 180), Image.LANCZOS).save(OUT / "apple-touch-icon.png")
    print("icons ->", OUT)
    for p in sorted(OUT.glob("*.png")):
        print(" ", p.name, p.stat().st_size, "bytes")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
