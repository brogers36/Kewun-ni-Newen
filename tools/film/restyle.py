"""Dec 10: re-letter the credits film in the title-screen style (bold monospace, gold #ffe9b0 over a #7a3a1a drop
shadow and a black halo; the woven pixel logo for the title) and re-shoot the boss battles with the hero stepped in
from the right edge (captures made with window.FILM_HX). Every frame without text or a boss passes through untouched.
usage: python3 restyle.py out.mp4 [preview_frame ...]"""
import sys, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
sys.argv, args = [sys.argv[0]], sys.argv[1:]
import compose as C

MONO = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'
mono = lambda s: ImageFont.truetype(MONO, s)
GOLD, BROWN, BLUE = (255, 233, 176), (122, 58, 26), (207, 230, 255)
C.F_BOSS = C.fit(mono, 'Trelke-wekufü', 400)
C.F_NAME = C.fit(mono, 'Millaray', 176)
C.F_LAB = C.fit(mono, 'Wariache', 118)
C.F_SONG = mono(38); C.F_SUB = mono(30); C.F_COPY = mono(17)

def draw_text(img, items):
    """title-screen lettering: black halo, brown drop shadow 3/40 of the size below, then the fill.
    Big text turns gold, small labels take the title screen's pale blue; a red name (Ngoymatulfe) keeps its red."""
    if not items: return img
    base = Image.fromarray(img).convert('RGBA')
    for (xy, text, font, rgb, al, anc) in items:
        if al <= 0: continue
        big = font.size >= 34
        fill = rgb if rgb[0] > 200 and rgb[1] < 160 else (GOLD if big else BLUE)
        off = max(2, round(font.size * 3 / 40))
        halo = Image.new('RGBA', base.size, (0, 0, 0, 0)); d = ImageDraw.Draw(halo)
        d.text(xy, text, font=font, fill=(0, 0, 0, int(235 * al)), anchor=anc, stroke_width=max(2, off), stroke_fill=(0, 0, 0, int(235 * al)))
        base = Image.alpha_composite(base, halo.filter(ImageFilter.GaussianBlur(max(3, off * 2))))
        lay = Image.new('RGBA', base.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
        if big: d.text((xy[0], xy[1] + off), text, font=font, fill=BROWN + (int(255 * al),), anchor=anc)
        d.text(xy, text, font=font, fill=tuple(fill) + (int(255 * al),), anchor=anc)
        base = Image.alpha_composite(base, lay)
    return np.asarray(base.convert('RGB'))
C.draw_text = draw_text

LOGO = Image.open('/home/claude/film/logo.png').convert('RGBA')
def title(i, n):
    bg = np.asarray(Image.open('/tmp/bs/cut_dusk.png').convert('RGB'))
    z = 1 + .04 * i / n; cw, ch = 400 / z, 224 / z
    img = C.crop_scale(bg, (400 - cw) / 2, (224 - ch) / 2 - 6 * i / n, cw, ch, cv2.INTER_NEAREST)
    img = (img * .72).astype(np.uint8)
    a = C.ease(i / 18); ac = C.ease((i - 40) / 20) * .7
    if a > 0:
        lw = 206 * 4; lg = LOGO.resize((lw, 160), Image.NEAREST)
        sh = Image.new('RGBA', (C.W, C.H), (0, 0, 0, 0)); sh.paste(Image.new('RGBA', lg.size, (0, 0, 0, 255)), ((C.W - lw) // 2, 222), lg)
        base = Image.alpha_composite(Image.fromarray(img).convert('RGBA'), Image.blend(Image.new('RGBA', sh.size, (0, 0, 0, 0)), sh.filter(ImageFilter.GaussianBlur(12)), a * .8))
        lay = Image.new('RGBA', (C.W, C.H), (0, 0, 0, 0)); lay.paste(lg, ((C.W - lw) // 2, 222), lg)
        img = np.asarray(Image.alpha_composite(base, Image.blend(Image.new('RGBA', lay.size, (0, 0, 0, 0)), lay, a)).convert('RGB'))
    img = draw_text(img, [((C.W / 2, 430), 'la fuerza de la lengua', C.F_SUB, BLUE, a * .95, 'mm'),
                          ((C.W / 2, 688), '© 2026 Brandon M. A. Rogers', C.F_COPY, (220, 214, 204), ac, 'mm')])
    if i > n - 45: img = C.fadeblack(img, (n - i) / 45)
    return img

import compose_maps as M
SEG = []
SEG.append((0, C.fr(6.4), C.cutshot('c_e0', 0, fin=40, text=C.song_text)))
BOSSES = [(32, 33.6, 'trelke', 'Trelke-wekufü'), (33.6, 35.2, 'witranalwe', 'Witranalwe'), (35.2, 36.8333, 'cherrufe', 'Cherufe'), (36.8333, 38.4333, 'kaleuche', 'Kaleuche'),
          (38.4333, 40, 'walichu', 'Walichu'), (40, 41.6, 'chadikura', 'Elëngasëm'), (41.6, 43.2, 'chinifilu', 'Chiñifilu'), (43.2, 44.8333, 'piwuchen', 'Piwüchen'),
          (64, 65.6, 'wallipen', 'Wallepeñ'), (65.6, 67.2, 'trawko', 'Trawko'), (67.2, 68.8, 'epunamun', 'Epunamun'), (68.8, 70.4, 'kalku', 'Fütra Kalku'), (70.4, 72, 'llufu5', 'Millalobo'),
          (72, 73.6, 'ngoyngoyun', 'Ngoyngoyün'), (73.6, 75.2, 'ngamlef', 'Ngamleftripael'), (75.2, 76.8, 'yewen', 'Yewen')]
for (t0, t1, b, lab) in BOSSES: SEG.append((C.fr(t0), C.fr(t1), C.bossshot(b, lab, -34 if b == 'llufu5' else 0)))
SEG += [s for s in C.SEG if C.fr(76.8) <= s[0] < C.fr(86.4)]          # Ngoymatulfe breakdown names
SEG += M.SEG                                                            # the map credits
SEG.append((C.fr(54.3), C.fr(56.4333), C.cutshot('m_feria', 0, 1.0, 1.04, text=M.credit(848, 'Lugares secretos', ['Münche lafken', 'Santiago']))))
SEG.append((C.fr(56.4333), C.fr(57.6), C.cutshot('m_dark', 0, 1.0, 1.04, text=M.credit(76, 'Kewün Newen', ['la fuerza de la lengua']))))
SEG.append((C.fr(108.8333), C.fr(113.9), title))
SEG.sort()

def render(fi, orig):
    for (a, b, fn) in SEG:
        if a <= fi < b: return fn(fi - a, b - a)
    return orig

if __name__ == '__main__':
    out, prev = args[0], [int(x) for x in args[1:]]
    if prev:
        for fi, f in enumerate(C.frames_of_original()):
            if fi in prev: Image.fromarray(render(fi, f)).save('/tmp/ef/pv_%04d.png' % fi)
            if fi >= max(prev): break
        sys.exit()
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (C.W, C.H), '-r', str(C.FPS), '-i', '-', '-i', C.SRC,
                            '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    n = 0
    for fi, f in enumerate(C.frames_of_original()):
        enc.stdin.write(np.ascontiguousarray(render(fi, f)).tobytes()); n += 1
    enc.stdin.close(); enc.wait(); print('frames', n, 'segments', len(SEG))
