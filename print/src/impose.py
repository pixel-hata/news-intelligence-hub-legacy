"""Розкладка листівок на A4: по 4 штуки формату A6 (105 × 148 мм) з лініями різу.
Підходить для офісного принтера: поля 5 мм, листівки трохи зменшені, щоб влізти в друковану зону."""
import os, pymupdf
SRC = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(SRC, '..', 'lystivky', 'A4-po-4')
os.makedirs(OUT, exist_ok=True)
MM = 72 / 25.4
A4W, A4H = 210 * MM, 297 * MM
BLEED = 2 * MM
MARGIN = 5 * MM                      # поле аркуша, яке офісний принтер не друкує
GAP = 4 * MM                         # проміжок між листівками (під різ)
cell_w = (A4W - 2 * MARGIN - GAP) / 2
cell_h = (A4H - 2 * MARGIN - GAP) / 2
names = ['flyer-1-promo', 'flyer-2-beauty', 'flyer-3-business']
for name in names:
    src = pymupdf.open(os.path.join(SRC, '..', 'lystivky', name + '.pdf'))
    pg = src[0]
    trim = pymupdf.Rect(BLEED, BLEED, pg.rect.width - BLEED, pg.rect.height - BLEED)   # без вильотів
    scale = min(cell_w / trim.width, cell_h / trim.height)
    w, h = trim.width * scale, trim.height * scale
    out = pymupdf.open(); page = out.new_page(width=A4W, height=A4H)
    x0 = (A4W - (2 * w + GAP)) / 2; y0 = (A4H - (2 * h + GAP)) / 2
    for r in range(2):
        for c in range(2):
            rect = pymupdf.Rect(x0 + c * (w + GAP), y0 + r * (h + GAP), x0 + c * (w + GAP) + w, y0 + r * (h + GAP) + h)
            page.show_pdf_page(rect, src, 0, clip=trim)
            # мітки різу по кутах
            for (px, py) in [(rect.x0, rect.y0), (rect.x1, rect.y0), (rect.x0, rect.y1), (rect.x1, rect.y1)]:
                dx = -1 if px == rect.x0 else 1; dy = -1 if py == rect.y0 else 1
                page.draw_line((px + dx * 0.6 * MM, py), (px + dx * 2.2 * MM, py), color=(.55, .55, .6), width=.3)
                page.draw_line((px, py + dy * 0.6 * MM), (px, py + dy * 2.2 * MM), color=(.55, .55, .6), width=.3)
    out.save(os.path.join(OUT, name + '-A4x4.pdf'))
    out[0].get_pixmap(dpi=110).save(os.path.join(OUT, name + '-A4x4.png'))
    print(name, f'кожна листівка {w / MM:.0f} × {h / MM:.0f} мм')
