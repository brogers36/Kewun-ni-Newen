"""Dec 10: promo trailer for Kewün Newen (Spanish). 32 bars at 140 bpm = 54.86 s, cut to trailer_music.py.
intro (text over a dim map) · explore (8 map shots) · the 19 bosses, half a bar each, by group · the challenge (mosaic of 19)
· three thunder-flashes of Brandon's Lan Kewün illustration (no name, no story) · title, question, where to play.
usage: python3 trailer.py outdir   (writes s0.mp4.. then trailer.mp4 with music)"""
import sys, os, math, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
OUT = sys.argv[1]; sys.argv = sys.argv[:1] + ['x']
import restyle as R
C = R.C
W, H, FPS = 1280, 720, 30; BAR = 4 * 60 / 140
def fb(b): return int(round(b * BAR * FPS))
MONO = R.MONO
big = lambda s: ImageFont.truetype(MONO, s)
GOLD, BROWN, BLUE, RED = R.GOLD, R.BROWN, R.BLUE, (255, 90, 80)

def title_text(img, lines, al, y=360, size=64, col=GOLD, shake=0):
    items = []; f = big(size)
    for k, s in enumerate(lines):
        dx = (np.random.rand() - .5) * shake
        items.append(((W / 2 + dx, y + (k - (len(lines) - 1) / 2) * size * 1.25), s, f, col, al, 'mm'))
    return R.draw_text(img, items)
def dim(img, k): return (img.astype(float) * k).astype(np.uint8)
def vign(img, k=.6):
    yy, xx = np.mgrid[0:H, 0:W]; d = np.sqrt(((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2)
    return (img.astype(float) * np.clip(1 - k * (d - .4), 0, 1)[..., None]).astype(np.uint8)
VIG = None

def capshot(name, i, z0=1.0, z1=1.06, n=60, dx=0):
    f = C.capframe(name, i % 60 if name.startswith('m_') else min(i, 51)); h_, w_ = f.shape[:2]
    z = z0 + (z1 - z0) * i / max(1, n - 1); cw, ch = w_ / z, h_ / z
    return C.crop_scale(f, (w_ - cw) / 2 + dx * i, (h_ - ch) / 2, cw, ch)

# ---------- scenes: each is (frames, fn(i) -> RGB frame) ----------
SC = []
# intro: bars 0-4, dim slow push on a map, two lines
def intro(i):
    img = dim(capshot('m_K', i // 2, 1.0, 1.1, fb(4)), .35)
    t = i / FPS
    a1 = min(C.ease((t - .6) / .6), C.ease((3.3 - t) / .5)); a2 = min(C.ease((3.6 - 0 - t) * -1 / .6 + 0), 1) if False else min(C.ease((t - 3.6) / .6), C.ease((6.7 - t) / .4))
    img = title_text(img, ['Wallmapu guarda secretos.'], a1, 360, 46, GOLD)
    img = title_text(img, ['Algunos caminos solo se abren', 'con las palabras justas.'], a2, 360, 42, GOLD)
    return C.fadeblack(img, min(1, t / 1.2))
SC.append((fb(4), intro))
# explore: bars 4-12, one map shot per bar, captions every two bars
MAPS = ['m_A', 'm_C', 'm_E', 'm_G', 'm_N', 'm_P', 'm_feria', 'm_dark']
CAPS = [['EXPLORA WALLMAPU'], ['APRENDE Y ARMA PALABRAS', 'QUE ABREN CAMINOS'], ['DESCUBRE LUGARES', 'SECRETOS'], ['SANTIAGO', 'MÜNCHE LAFKEN']]
def explore(i):
    b = min(i // fb(1), 7); j = i - b * fb(1); nm = MAPS[b]
    img = capshot(nm, j + 6, 1.0, 1.08, fb(1), .6 * (1 if b % 2 else -1))
    img = C.flash(img, .7 * max(0, 1 - j / 5))
    k = min(b // 2, 3); jj = i - k * fb(2); al = min(C.ease((jj - 2) / 5), C.ease((fb(2) - jj) / 5))
    img = dim(img, .82)
    return title_text(img, CAPS[k], al, 600 if len(CAPS[k]) == 1 else 580, 56, GOLD)
SC.append((fb(8), explore))
# bosses: bars 12-22, 19 cuts of half a bar, then the count
BOSS = [('trelke', 'Trülke-wekufü', 0), ('witranalwe', 'Witranalwe', 0), ('cherrufe', 'Cherufe', 0), ('kaleuche', 'Kalewche', 0), ('walichu', 'Walichu', 0), ('ngoyman1', 'Ngoymatulfe', 0),
        ('chinifilu', 'Chiñifilu', 1), ('piwuchen', 'Piwüchen', 1), ('wallipen', 'Wallepeñ', 1), ('trawko', 'Trawko', 1), ('chadikura', 'Elëngasëm', 1), ('kalku', 'Fütra Kalku', 1), ('epunamun', 'Epunamun', 1), ('llawfen', 'Llawfeñ', 1),
        ('ngoyngoyun', 'Ngoyngoyün', 2), ('ngamlef', 'Ngamleftripael', 2), ('fillantu', 'Mapudungukenoael fillantü', 2), ('yewen', 'Yewen', 2), ('llufu5', 'Millalobo', 2)]
GRP = ['LOS 6 JEFES DE LA HISTORIA', 'LOS 8 WEKUFÜ SECRETOS', 'LOS 5 DE LOS LUGARES SECRETOS']
HB = fb(.5)
F_TAG = big(26); F_CNT = big(30)
def bosses(i):
    k = min(i // HB, 19); j = i - k * HB
    if k == 19:  # the count
        img = np.zeros((H, W, 3), np.uint8); al = C.ease(j / 4)
        return title_text(img, ['19 JEFES'], al, 360, 96, GOLD)
    t, nm, g = BOSS[k]; f = C.capframe('b_' + t, min(j + 14, 51)); h_, w_ = f.shape[:2]
    s = w_ / 1000 * 1.45; cw, ch = W / s, H / s; tt = j / HB
    x0 = (30 + 30 * tt) * w_ / 1000; y0 = (36 + (-30 if t in ('llufu5', 'fillantu') else 0) + 8 * tt) * w_ / 1000
    img = C.crop_scale(f, x0, y0, cw, ch, cv2.INTER_NEAREST); img = C.flash(img, .85 * max(0, 1 - j / 4))
    al = C.ease((j - 1) / 3); fnt = C.F_BOSS if len(nm) < 16 else big(40)
    img = C.draw_line(img, 60, int(76 + fnt.getlength(nm) + 24), 638, (214, 108, 66), al)
    img = R.draw_text(img, [((76, 606), nm, fnt, (242, 234, 214), al, 'ls'), ((W - 60, 70), GRP[g], F_TAG, BLUE, 1., 'rs'),
                            ((W - 60, 640), '%d/19' % (k + 1), F_CNT, GOLD, 1., 'rs')])
    return img
SC.append((fb(10), bosses))
# challenge: bars 22-26: a mosaic of the 19 fills in, then the dare
THUMB = []
for t, nm, g in BOSS:
    f = C.capframe('b_' + t, 30); h_, w_ = f.shape[:2]; s = w_ / 1000 * 1.45
    th = C.crop_scale(f, 40 * w_ / 1000, (36 + (-30 if t in ('llufu5', 'fillantu') else 0)) * w_ / 1000, W / s, H / s, cv2.INTER_AREA)
    THUMB.append(cv2.resize(th, (240, 135), interpolation=cv2.INTER_AREA))
def challenge(i):
    img = np.zeros((H, W, 3), np.uint8); n_on = min(19, int(i / (fb(2) / 19)) + 1)
    for k in range(n_on):
        r, c = divmod(k, 5); x = 30 + c * 250; y = 20 + r * 172 if r < 3 else 20 + 3 * 172
        if r == 3: x = 30 + 125 + c * 250
        th = THUMB[k].astype(float) * (.55 if i >= fb(2) else .9)
        img[y:y + 135, x:x + 240] = th.astype(np.uint8)
    if i >= fb(2): img = dim(img, max(.25, 1 - (i - fb(2)) / fb(1)))
    b = i / fb(1)
    # Dec 10 (Brandon): his Mapudungun first, the Spanish under it
    if b < 2:
        a = C.ease((i - fb(1)) / 6)
        img = title_text(img, ['Wewfilmi kom...'], a, 335, 84, GOLD, 0)
        img = title_text(img, ['Véncelos a todos...'], a, 420, 40, BLUE, 0)
    else:
        a = C.ease((i - fb(2)) / 6); o = max(0, 1 - (i - fb(3)) / 6)
        img = title_text(img, ['Wewfilmi kom...'], a * o, 335, 80, GOLD, 4 * a)
        img = title_text(img, ['Véncelos a todos...'], a * o, 415, 38, BLUE, 0)
        a2 = C.ease((i - fb(3)) / 6)
        img = title_text(img, ['...nepeay feychi alü umawtukepelu...'], a2, 335, 54, RED, 6 if i > fb(3) else 0)
        img = title_text(img, ['...y algo despertará.'], a2, 415, 36, BLUE, 0)
    return img
SC.append((fb(4), challenge))
# the flashes: bars 26-28, three thunder-lit glimpses of the illustration (crops first, the whole at last), never more than 8 frames
LK = Image.open('/home/claude/lk/full.png').convert('RGBA'); bgk = Image.new('RGBA', LK.size, (0, 0, 0, 255)); bgk.alpha_composite(LK)
LKA = np.array(bgk.convert('RGB')).astype(float)
mag = (np.minimum(LKA[..., 0], LKA[..., 2]) - LKA[..., 1]) > 120; LKA[mag] = 0     # its magenta ground goes black
def glimpse(box, out_h, strength):
    x0, y0, x1, y1 = box; cut = LKA[y0:y1, x0:x1]; sc = out_h / cut.shape[0]
    im = cv2.resize(cut, (int(cut.shape[1] * sc), out_h), interpolation=cv2.INTER_NEAREST)
    gray = im.mean(2, keepdims=True); im = gray * np.array([.9, .95, 1.15]) * .6 + im * .4      # cold lightning light
    can = np.zeros((H, W, 3)); x = (W - im.shape[1]) // 2; y = (H - im.shape[0]) // 2
    xa, ya = max(0, x), max(0, y); can[ya:ya + min(H, im.shape[0]), xa:xa + min(W, im.shape[1])] = im[ya - y:ya - y + min(H, im.shape[0]), xa - x:xa - x + min(W, im.shape[1])]
    return np.clip(can * strength, 0, 255)
G1 = glimpse((30, 790, 290, 960), 820, 1.5)     # the beast's eye and jaw, very close
G2 = glimpse((120, 0, 400, 260), 760, 1.4)       # the crowned one with the lantern
G3 = glimpse((0, 0, 465, 1024), 700, 1.3)        # all of it, once
def flashes(i):
    t = i / FPS; img = np.zeros((H, W, 3))
    for t0, G, d in ((.43, G1, .17), (1.03, G2, .17), (1.73, G3, .27)):
        if t0 <= t < t0 + d:
            k = (t - t0) / d; img = G * (1.15 - .6 * k) + 255 * max(0, .5 - k * 2.5)
            if np.random.rand() < .3: img = img * .6
    rain = np.zeros((H, W)); rs = np.random.default_rng(i)
    for _ in range(90):
        x, y = rs.integers(0, W), rs.integers(0, H); cv2.line(rain, (int(x), int(y)), (int(x - 6), int(y + 22)), .25, 1)
    img = img + rain[..., None] * 90
    return np.clip(img, 0, 255).astype(np.uint8)
SC.append((fb(2), flashes))
# title: bars 28-32: woven logo, the question, where to play
LOGO = Image.open('/home/claude/film/logo.png').convert('RGBA')
def end(i):
    t = i / FPS; bgd = np.asarray(Image.open('/tmp/bs/cut_dusk.png').convert('RGB').resize((W, H), Image.NEAREST)).astype(float) * .3
    img = Image.fromarray(bgd.astype(np.uint8)).convert('RGBA'); a = C.ease(t / .5)
    lw = 206 * 4; lg = LOGO.resize((lw, 160), Image.NEAREST)
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); lay.paste(lg, ((W - lw) // 2, 150), lg)
    img = Image.alpha_composite(img, Image.blend(Image.new('RGBA', (W, H), (0, 0, 0, 0)), lay, a))
    img = np.array(img.convert('RGB')); img = C.flash(img, .9 * max(0, 1 - t / .35))
    img = R.draw_text(img, [((W / 2, 360), 'la fuerza de la lengua', C.F_SUB, BLUE, a * .9, 'mm'),
                            ((W / 2, 455), '¿Encontrarás el final secreto?', big(44), GOLD, C.ease((t - 1.6) / .6), 'mm'),
                            ((W / 2, 560), 'Juega gratis · brogers36.github.io/Kewun-ni-Newen', big(26), (230, 224, 210), C.ease((t - 3.0) / .6), 'mm'),
                            ((W / 2, 690), '© 2026 Brandon M. A. Rogers', C.F_COPY, (200, 196, 190), C.ease((t - 3.0) / .6) * .8, 'mm')])
    n = fb(4)
    if i > n - 30: img = C.fadeblack(img, (n - i) / 30)
    return img
SC.append((fb(4), end))

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    prev = [int(x) for x in os.environ.get('PREV', '').split(',') if x]
    if prev:   # PREV=frame numbers on the whole timeline
        for g in prev:
            s0 = 0
            for k, (n, fn) in enumerate(SC):
                if g < s0 + n: Image.fromarray(fn(g - s0)).save(OUT + '/pv_%04d.png' % g); break
                s0 += n
        sys.exit()
    files = []
    for k, (n, fn) in enumerate(SC):
        tmp = OUT + '/s%d.tmp.mp4' % k; fin = OUT + '/s%d.mp4' % k
        enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, H), '-r', str(FPS), '-i', '-',
                                '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', tmp], stdin=subprocess.PIPE)
        for i in range(n): enc.stdin.write(np.ascontiguousarray(fn(i)).tobytes())
        enc.stdin.close()
        if enc.wait() == 0: os.replace(tmp, fin); files.append(fin)
        print('scene', k, n)
    open(OUT + '/list.txt', 'w').write(''.join("file '%s'\n" % f for f in files))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', OUT + '/list.txt', '-c', 'copy', OUT + '/video.mp4'], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', OUT + '/video.mp4', '-i', OUT + '/music.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
                    '-shortest', '-movflags', '+faststart', OUT + '/trailer.mp4'], check=True)
    print('done')
