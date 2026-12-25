#!/usr/bin/env python3
"""Draw placeholder art (requires Pillow). WARNING: overwrites assets/decks/."""
import math, os
from PIL import Image, ImageDraw
W, H = 400, 700
DECKS = {"aurora": ((18, 28, 70), (150, 205, 225)), "ember": ((60, 16, 22), (232, 180, 105))}
for deck, (bg, ink) in DECKS.items():
    os.makedirs(f"assets/decks/{deck}", exist_ok=True)
    for i in range(23):
        back = i == 22
        im = Image.new("RGB", (W, H), bg); d = ImageDraw.Draw(im)
        for m in (14, 28):
            d.rounded_rectangle((m, m, W - m, H - m), 18, outline=ink, width=3)
        n = 16 if back else 3 + i % 10
        turn = 0 if back else i * 0.21
        for r in (150, 105, 55):
            pts = [(200 + r * math.sin(turn + k * math.tau / n), 320 - r * math.cos(turn + k * math.tau / n)) for k in range(n)]
            for k in range(n):
                d.line([pts[k], pts[(k + (1 if back else 2)) % n]], fill=ink, width=2)
            d.ellipse((200 - r, 320 - r, 200 + r, 320 + r), outline=ink, width=2)
        if back:
            d.ellipse((170, 290, 230, 350), fill=ink); d.ellipse((188, 282, 244, 338), fill=bg)
            im.paste(im.crop((60, 160, 340, 480)).resize((280, 320)), (60, 190))
        im.save(f"assets/decks/{deck}/{'back' if back else f'{i:02d}'}.webp", quality=80)
