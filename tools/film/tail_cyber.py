"""Dec 10 (Brandon): the last shot of the credits film (Ngoymatulfe over a neon city) now happens over his cyberpunk
Santiago, with the wounded Ngoymatulfe from the true ending looking out of the screen. The original's own fade in/out is
kept by measuring each original frame's brightness against the shot's brightest frame.
usage: python3 tail_cyber.py src.mp4 out.mp4 [preview_seconds ...]"""
import numpy as np, subprocess, sys, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
SRC, OUT = sys.argv[1], sys.argv[2]; PREV = [float(x) for x in sys.argv[3:]]
W, H, FPS = 1280, 720, 30; T0 = 113.9
BASE = '/home/claude/fin2/'
def key(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = np.minimum(r, b) - g
    al = np.clip((190 - m) / 110, 0, 1); k = (1 - al)[..., None]; bg = np.array([255, 0, 255.])
    rgb = np.where(al[..., None] > 0.01, (a - bg * k) / np.maximum(al[..., None], 0.01), 0)
    return np.dstack([np.clip(rgb, 0, 255), al * 255]).astype(np.uint8)
bg = Image.open(BASE + 'cyber.png').convert('RGB').resize((W, H), Image.LANCZOS)
bg = np.array(bg).astype(float) * .72; bg[..., 2] *= 1.08; bg[..., 0] *= .95
N = np.array(Image.open(BASE + 'ngw.png').convert('RGB')).astype(float)
fig = Image.fromarray(key(N[:, 2081:2548]), "RGBA"); fig = fig.crop(fig.getbbox())   # Dec 10: his still-wounded sheet, frame 5 (red eyes, hand on the wound)
fh = 430; fig = fig.resize((round(fig.width * fh / fig.height), fh), Image.LANCZOS)
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf', 20)   # title-screen lettering
WORDS = ['lafken', 'mapu', 'kewün', 'newen', 'chaltu may', 'küme', 'mari mari', 'kimün', 'nütram', 'pewen', 'ruka', 'lof']
# Dec 10 (Brandon): the ring of stolen words is his Gemini sheet (2x2 panels on black, 12 blank plates); the real words are written on the plates
# in the title-screen lettering and step from plate to plate so the ring seems to turn. Back half behind the figure, front half in front.
RS = np.array(Image.open(BASE + 'ring.png').convert('RGB')).astype(float)
RX0, RY0, RX1, RY1 = 100, 160, 1262, 646          # ring box inside each 1360x765 panel
RCX, RCY = 679 - RX0, 390 - RY0                    # ellipse centre in that box
PLATES = [(681, 201, 85), (908, 222, 90), (1079, 278, 85), (1191, 376, 90), (1113, 492, 120), (921, 556, 130), (679, 581, 124),
          (437, 556, 130), (244, 492, 120), (167, 376, 90), (280, 278, 85), (465, 222, 90)]   # clockwise from the top
RW = 700; RSX = RW / (RX1 - RX0); RSY = RSX * .8
RING = []
for k in range(4):
    py, px = (k // 2) * 765, (k % 2) * 1360
    cut = RS[py + RY0:py + RY1, px + RX0:px + RX1]
    RING.append(np.array(Image.fromarray(cut.astype(np.uint8)).resize((round(cut.shape[1] * RSX), round(cut.shape[0] * RSY)), Image.LANCZOS)).astype(float))
MONO = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'
def add_light(base, img, x0, y0, al, rows):
    h, w = img.shape[:2]; a, b = rows
    ys, ye = max(0, y0 + a), min(H, y0 + b); xs, xe = max(0, x0), min(W, x0 + w)
    if ye <= ys or xe <= xs: return base
    base[ys:ye, xs:xe] = np.clip(base[ys:ye, xs:xe] + img[ys - y0:ye - y0, xs - x0:xe - x0] * al, 0, 255); return base
def ring_words(out, t, wa, cx, cyr, back):
    d = ImageDraw.Draw(out); step = t / 1.4; sh = int(step); fr = step - sh
    for k, (px, py, pw) in enumerate(PLATES):
        if (py < 390) != back: continue
        x = cx + (px - RX0 - RCX) * RSX; y = cyr + (py - RY0 - RCY) * RSY
        size = max(10, min(16, int(pw * RSX * .9 / 6)))
        f = ImageFont.truetype(MONO, size); dep = .55 if back else 1.
        for wd, a in ((WORDS[(k - sh) % len(WORDS)], 1 - max(0, (fr - .8) / .2)), (WORDS[(k - sh - 1) % len(WORDS)], max(0, (fr - .8) / .2))):
            if a <= 0: continue
            while f.getlength(wd) > pw * RSX * .92 and size > 8: size -= 1; f = ImageFont.truetype(MONO, size)
            d.text((x, y), wd, font=f, fill=(58, 26, 92, int(255 * wa * a * dep)), anchor='mm')
    return out

def rain(i):
    im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im)
    for k in range(160):
        x = (k * 97 + i * 14) % (W + 80) - 40; y = (k * 211 + i * 31) % (H + 60) - 30
        d.line([(x, y), (x - 6, y + 22)], fill=70 if k % 3 else 110, width=1)
    return np.array(im).astype(float)[..., None] / 255.
def frame(i, f):
    t = T0 + i / FPS
    img = bg.copy()
    img = img * (1 - rain(i) * .5) + rain(i) * np.array([190, 205, 240]) * .5
    out = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8)).convert('RGBA')
    glow = Image.new('RGBA', (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(glow)
    cx, cy = 640, 150 + 6 * math.sin(t * 1.3)
    for r, a in ((300, 30), (220, 45), (150, 60)): gd.ellipse([cx - r * .8, cy + 200 - r, cx + r * .8, cy + 200 + r], fill=(140, 50, 200, a))
    out = Image.alpha_composite(out, glow.filter(ImageFilter.GaussianBlur(30)))
    wa = max(0., min(1., (t - 117.3) / 1.2))   # the ring of stolen words appears a little after the figure
    cyr = cy + 205; R = RING[(i // 4) % 4]; rx0, ry0 = round(cx - RCX * RSX), round(cyr - RCY * RSY); split = round(RCY * RSY)
    if wa > 0:
        base = np.array(out.convert('RGB')).astype(float); base = add_light(base, R, rx0, ry0, wa * .8, (0, split))
        out = ring_words(Image.fromarray(base.astype(np.uint8)).convert('RGBA'), t, wa, cx, cyr, True)
    out.alpha_composite(fig, (round(cx - fig.width / 2), round(cy)))
    if wa > 0:
        base = np.array(out.convert('RGB')).astype(float); base = add_light(base, R, rx0, ry0, wa, (split, R.shape[0]))
        out = ring_words(Image.fromarray(base.astype(np.uint8)).convert('RGBA'), t, wa, cx, cyr, False)
    a = np.array(out.convert('RGB')).astype(float) * f
    return np.clip(a, 0, 255).astype(np.uint8)
def frames(src):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    while True:
        b = p.stdout.read(W * H * 3)
        if len(b) < W * H * 3: break
        yield np.frombuffer(b, np.uint8).reshape(H, W, 3)
s0 = round(T0 * FPS); pk = round(118.5 * FPS)
MEAN = {}
for fi, f in enumerate(frames(SRC)):   # first pass: only the brightness of the tail frames (streaming, the film is 3700 frames)
    if fi >= s0: MEAN[fi] = f.astype(float).mean()
peak = MEAN[pk]
def fade(fi): return min(1., MEAN.get(fi, 0) / peak)
if PREV:
    for s in PREV:
        fi = round(s * FPS); Image.fromarray(frame(fi - s0, fade(fi))).save('/tmp/tail_%05.1f.png' % s)
    print('fades', [round(fade(round(s * FPS)), 2) for s in PREV]); sys.exit()
enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, H), '-r', str(FPS), '-i', '-', '-i', SRC,
                        '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
n = 0
for fi, f in enumerate(frames(SRC)):
    enc.stdin.write(np.ascontiguousarray(frame(fi - s0, fade(fi)) if fi >= s0 else f).tobytes()); n += 1
enc.stdin.close(); enc.wait(); print('frames', n)
