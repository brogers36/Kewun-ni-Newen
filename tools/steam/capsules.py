"""Steam store and library images for Kewün Newen (Dec 11).
Inputs: the title-screen background (captured from the game), the woven logo, the five heroes' front sprites.
usage: python3 capsules.py raw_dir out_dir"""
import sys, os
from PIL import Image, ImageFilter, ImageDraw
RAW, OUT = sys.argv[1], sys.argv[2]; os.makedirs(OUT, exist_ok=True)
BG = Image.open(os.path.join(RAW, 'title_bg.png')).convert('RGB')            # 1800x1008, the game's own title scene
LOGO = Image.open(os.path.join(RAW, 'logo.png')).convert('RGBA')             # 1648x320 (8x of the 206x40 woven logo)
HEROES = [Image.open(os.path.join(RAW, 'hero_%s_0.png' % h)).convert('RGBA') for h in ['llanka', 'millaray', 'lienkura', 'ayelen', 'kallfurungi']]

def cover(w, h, fx=.5, fy=.5, z=1.0):
    """the background, scaled with hard pixels to cover w x h; fx, fy choose which part shows"""
    s = max(w / BG.width, h / BG.height) * z
    big = BG.resize((round(BG.width * s), round(BG.height * s)), Image.NEAREST)
    x = round((big.width - w) * fx); y = round((big.height - h) * fy)
    return big.crop((x, y, x + w, y + h)).convert('RGBA')
def shade(im, top=0, bottom=0, a=170):
    """dark bands at the top and/or bottom so the logo and the heroes read"""
    w, h = im.size; g = Image.new('L', (1, h))
    for y in range(h):
        v = 0
        if top: v = max(v, int(a * max(0, 1 - y / top)))
        if bottom: v = max(v, int(a * max(0, 1 - (h - y) / bottom)))
        g.putpixel((0, y), v)
    dark = Image.new('RGBA', (w, h), (8, 6, 20, 255)); dark.putalpha(g.resize((w, h)))
    return Image.alpha_composite(im, dark)
def logo(width):
    k = width / LOGO.width; return LOGO.resize((round(LOGO.width * k), round(LOGO.height * k)), Image.NEAREST if k >= 1 else Image.LANCZOS)
def put_logo(im, width, cy):
    L = logo(width); x = (im.width - L.width) // 2; y = round(cy - L.height / 2)
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); sh.paste((0, 0, 0, 200), (x, y + 4), L)
    im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(max(2, width // 120)))); im.alpha_composite(L, (x, y)); return im
def put_heroes(im, h, base, span=.86, glow=True):
    """the five heroes in a row, standing on the line y=base, scaled by a whole number of pixels"""
    k = max(1, round(h / 96)); hs = [x.resize((x.width * k, x.height * k), Image.NEAREST) for x in HEROES]
    total = im.width * span; step = total / len(hs); x0 = (im.width - total) / 2
    lay = Image.new('RGBA', im.size, (0, 0, 0, 0))
    for i, s in enumerate(hs):
        cx = x0 + step * (i + .5); lay.alpha_composite(s, (round(cx - s.width / 2), round(base - s.height)))
    if glow:
        g = Image.new('RGBA', im.size, (0, 0, 0, 0)); g.paste((255, 200, 120, 150), (0, 0), lay.split()[3].filter(ImageFilter.GaussianBlur(k * 4)))
        im.alpha_composite(g)
        d = ImageDraw.Draw(im, 'RGBA')
        for i, s in enumerate(hs):
            cx = x0 + step * (i + .5); d.ellipse((cx - s.width * .38, base - k * 3, cx + s.width * .38, base + k * 3), fill=(0, 0, 0, 90))
    im.alpha_composite(lay); return im
def save(im, name, fmt='PNG'):
    p = os.path.join(OUT, name); (im.convert('RGB') if fmt == 'JPEG' else im).save(p, fmt, **({'quality': 92} if fmt == 'JPEG' else {})); print(name, im.size)

# store capsules (title only, no other text)
im = shade(cover(920, 430, .55, .35), top=170, bottom=150); put_logo(im, 780, 92); put_heroes(im, 192, 410, .8); save(im, 'header_capsule_920x430.png')
save(im, 'library_header_920x430.png')
im = shade(cover(462, 174, .55, .3), top=0, bottom=0, a=0); im = shade(im, top=174, a=120); put_logo(im, 440, 87); save(im, 'small_capsule_462x174.png')
im = shade(cover(1232, 706, .55, .4), top=260, bottom=240); put_logo(im, 1000, 130); put_heroes(im, 288, 668, .78); save(im, 'main_capsule_1232x706.png')
im = shade(cover(748, 896, .62, .5), top=300, bottom=330); put_logo(im, 680, 150); put_heroes(im, 192, 850, .92); save(im, 'vertical_capsule_748x896.png')
im = shade(cover(600, 900, .62, .5), top=300, bottom=330); put_logo(im, 560, 160); put_heroes(im, 192, 860, .96); save(im, 'library_capsule_600x900.png')
# library hero: no text; the heroes sit in the centre (Valve keeps an 860x380 area in the middle uncropped)
im = shade(cover(3840, 1240, .5, .55), bottom=420, a=150); put_heroes(im, 480, 1180, .36); save(im, 'library_hero_3840x1240.png')
# library logo: the title alone on transparency
L = logo(1280); canvas = Image.new('RGBA', (1280, 720), (0, 0, 0, 0)); canvas.alpha_composite(L, (0, (720 - L.height) // 2)); bb = canvas.getbbox(); save(canvas.crop((0, bb[1], 1280, bb[3])), 'library_logo_1280w.png')
# page background (optional) and event cover
im = cover(1438, 810, .5, .45); dark = Image.new('RGBA', im.size, (8, 6, 20, 120)); save(Image.alpha_composite(im, dark), 'page_background_1438x810.png')
im = shade(cover(800, 450, .55, .38), top=180, bottom=150); put_logo(im, 680, 100); put_heroes(im, 192, 430, .8); save(im, 'event_cover_800x450.png')
# app icon (Steam asks for a 184x184 JPG)
ic = Image.open(os.path.join(RAW, 'icon.png')).convert('RGB').resize((184, 184), Image.LANCZOS); save(ic.convert('RGBA'), 'app_icon_184x184.jpg', 'JPEG')
