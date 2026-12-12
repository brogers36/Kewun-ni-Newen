"""Comic page assembler for «Kiñewün» (Dec 11).
A page is a JSON file: panels (rectangles on a 1800x2775 page), the image for each (optional: without one, a grey
placeholder with the panel's note is drawn), and its captions. Captions are lettered on top in Comic Relief, in the
yellow narration boxes comics use. Run: python3 page.py page1.json out.png"""
import json, sys, os, textwrap
from PIL import Image, ImageDraw, ImageFont, ImageOps
W, H = 1800, 2775
FB = '/usr/share/fonts/truetype/google-fonts/ofl/comicrelief/ComicRelief-Bold.ttf'
FR = '/usr/share/fonts/truetype/google-fonts/ofl/comicrelief/ComicRelief-Regular.ttf'
FX = '/usr/share/fonts/truetype/google-fonts/ofl/anton/Anton-Regular.ttf'
def font(p, s): return ImageFont.truetype(p, s)
def wrap(d, text, f, maxw):
    words, lines, cur = text.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=f) <= maxw: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines
def caption(im, d, x, y, w, text, size=40, anchor='tl'):
    f = font(FB, size); lines = wrap(d, text, f, w - 36); lh = int(size * 1.22); h = lh * len(lines) + 30
    if anchor[0] == 'b': y = y - h
    if anchor[1] == 'r': x = x - w
    d.rectangle((x + 6, y + 6, x + w + 6, y + h + 6), fill=(0, 0, 0))                 # drop shadow
    d.rectangle((x, y, x + w, y + h), fill=(255, 236, 170), outline=(20, 14, 10), width=5)
    for i, l in enumerate(lines): d.text((x + 18, y + 14 + i * lh), l, font=f, fill=(20, 14, 10))
def balloon(im, d, x, y, w, mp, es, tail, size=38):
    """speech balloon: Mapudungun line in bold, its Spanish gloss smaller underneath; tail points at the speaker"""
    fm, fe = font(FB, size), font(FR, int(size * .72))
    lm = wrap(d, mp, fm, w - 70) if mp else []; le = wrap(d, es, fe, w - 70) if es else []
    lhm, lhe = int(size * 1.15), int(size * .72 * 1.2); th = lhm * len(lm) + lhe * len(le) + (8 if lm and le else 0)
    h = th + 56; cx, cy = x + w / 2, y + h / 2
    import math
    tx, ty = tail; vx, vy = tx - cx, ty - cy; L = math.hypot(vx, vy) or 1; ux, uy = vx / L, vy / L; px, py = -uy, ux
    bx, by = cx + ux * min(w, h) * .25, cy + uy * min(w, h) * .25          # tail base inside the balloon, toward the speaker
    def tri(half, back=0): return [(bx + px * half - ux * back, by + py * half - uy * back), (bx - px * half - ux * back, by - py * half - uy * back), (tx, ty)]
    d.ellipse((x - 5, y - 5, x + w + 5, y + h + 5), fill=(15, 15, 18)); d.polygon(tri(30), fill=(15, 15, 18))
    d.ellipse((x, y, x + w, y + h), fill=(255, 255, 255)); d.polygon([(a - ux * 0, b) for a, b in tri(22)][:2] + [(tx - ux * 9, ty - uy * 9)], fill=(255, 255, 255))
    yy = cy - th / 2
    for l in lm: d.text((cx, yy), l, font=fm, fill=(15, 15, 18), anchor='ma'); yy += lhm
    if lm and le: yy += 8
    for l in le: d.text((cx, yy), l, font=fe, fill=(70, 70, 80), anchor='ma'); yy += lhe
def sfx(im, x, y, text, size=90, rot=-8, fill=(255, 240, 200), stroke=(20, 10, 10)):
    """a sound effect: big condensed letters with a dark outline, slightly tilted"""
    f = font(FX, size); tmp = Image.new('RGBA', (int(size * len(text) * .7) + 80, int(size * 1.6)), (0, 0, 0, 0))
    ImageDraw.Draw(tmp).text((40, 10), text, font=f, fill=fill, stroke_width=max(4, size // 14), stroke_fill=stroke)
    tmp = tmp.rotate(rot, expand=True, resample=Image.BICUBIC); im.paste(tmp, (int(x), int(y)), tmp)
def overlay(im, root, x, y, o):
    """an image (e.g. the game's logo) placed on top of a panel, scaled to width w"""
    lg = Image.open(os.path.join(root, o['img'])).convert('RGBA'); k = o['w'] / lg.width
    lg = lg.resize((o['w'], int(lg.height * k)), Image.NEAREST if k >= 1 else Image.LANCZOS); im.paste(lg, (x + o['x'], y + o['y']), lg)
def render(spec, out, root):
    im = Image.new('RGB', (W, H), (250, 248, 242)); d = ImageDraw.Draw(im)
    for p in spec['panels']:
        x, y, w, h = p['rect']; src = p.get('img') and os.path.join(root, p['img'])
        if src and os.path.exists(src):
            art = ImageOps.fit(Image.open(src).convert('RGB'), (w, h), Image.LANCZOS, centering=tuple(p.get('focus', (.5, .5))))
            im.paste(art, (x, y))
        else:
            d.rectangle((x, y, x + w, y + h), fill=(214, 214, 220))
            f = font(FR, 34); d.text((x + 24, y + int(h * .45) - 60), 'Panel %s' % p['n'], font=font(FB, 46), fill=(90, 90, 110))
            ny = y + int(h * .45)
            for i, l in enumerate(wrap(d, p.get('note', ''), f, w - 48)[:8]): d.text((x + 24, ny + i * 44), l, font=f, fill=(90, 90, 110))
        d.rectangle((x, y, x + w, y + h), outline=(10, 10, 14), width=7)
        for o in p.get('overlays', []): overlay(im, root, x, y, o)
        for t in p.get('sfx', []): sfx(im, x + t[0], y + t[1], t[2], t[3] if len(t) > 3 else 90, t[4] if len(t) > 4 else -8)
        for t in p.get('titles', []): d.text((x + t[0], y + t[1]), t[2], font=font(FX, t[3]), fill=(255, 244, 220), anchor='mm', stroke_width=6, stroke_fill=(20, 12, 10))
        for b in p.get('balloons', []): balloon(im, d, x + b['x'], y + b['y'], b['w'], b.get('m', ''), b.get('es', ''), (x + b['tail'][0], y + b['tail'][1]), b.get('size', 38))
        for c in p.get('captions', []): caption(im, d, x + c[0], y + c[1], c[2], c[3], c[4] if len(c) > 4 else 40, c[5] if len(c) > 5 else 'tl')
    if spec.get('folio'): d.text((W // 2, H - 52), spec['folio'], font=font(FR, 30), fill=(120, 120, 120), anchor='mm')
    im.save(out); print(out, im.size)
if __name__ == '__main__':
    spec = json.load(open(sys.argv[1], encoding='utf-8')); render(spec, sys.argv[2], os.path.dirname(os.path.abspath(sys.argv[1])))
