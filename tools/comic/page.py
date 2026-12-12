"""Comic page assembler for «Kiñewün» (Dec 11).
A page is a JSON file: panels (rectangles on a 1800x2775 page), the image for each (optional: without one, a grey
placeholder with the panel's note is drawn), and its captions. Captions are lettered on top in Comic Relief, in the
yellow narration boxes comics use. Run: python3 page.py page1.json out.png"""
import json, sys, os, textwrap
from PIL import Image, ImageDraw, ImageFont, ImageOps
W, H = 1800, 2775
FB = '/usr/share/fonts/truetype/google-fonts/ofl/comicrelief/ComicRelief-Bold.ttf'
FR = '/usr/share/fonts/truetype/google-fonts/ofl/comicrelief/ComicRelief-Regular.ttf'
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
    tx, ty = tail; bx = cx + (tx - cx) * .25; ang = 1 if tx > cx else -1
    base = [(bx - 22 * ang, cy + h * .3), (bx + 26 * ang, cy + h * .3)]
    def poly(grow): return [(base[0][0] - grow, base[0][1]), (base[1][0] + grow, base[1][1]), (tx, ty)]
    d.ellipse((x - 5, y - 5, x + w + 5, y + h + 5), fill=(15, 15, 18)); d.polygon(poly(6), fill=(15, 15, 18))
    d.ellipse((x, y, x + w, y + h), fill=(255, 255, 255)); d.polygon([(base[0][0], base[0][1] - 10), (base[1][0], base[1][1] - 10), (tx - (tx - cx) * .03, ty - 9 if ty > cy else ty + 9)], fill=(255, 255, 255))
    yy = cy - th / 2
    for l in lm: d.text((cx, yy), l, font=fm, fill=(15, 15, 18), anchor='ma'); yy += lhm
    if lm and le: yy += 8
    for l in le: d.text((cx, yy), l, font=fe, fill=(70, 70, 80), anchor='ma'); yy += lhe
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
        for b in p.get('balloons', []): balloon(im, d, x + b['x'], y + b['y'], b['w'], b.get('m', ''), b.get('es', ''), (x + b['tail'][0], y + b['tail'][1]), b.get('size', 38))
        for c in p.get('captions', []): caption(im, d, x + c[0], y + c[1], c[2], c[3], c[4] if len(c) > 4 else 40, c[5] if len(c) > 5 else 'tl')
    if spec.get('folio'): d.text((W // 2, H - 52), spec['folio'], font=font(FR, 30), fill=(120, 120, 120), anchor='mm')
    im.save(out); print(out, im.size)
if __name__ == '__main__':
    spec = json.load(open(sys.argv[1], encoding='utf-8')); render(spec, sys.argv[2], os.path.dirname(os.path.abspath(sys.argv[1])))
