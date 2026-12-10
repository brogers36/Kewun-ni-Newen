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
WORDS = ['lafken', 'mapu', 'kewün', 'newen', 'chaltu may', 'küme', 'mari mari', 'kimün', 'nütram', 'pewen']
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
    out.alpha_composite(fig, (round(cx - fig.width / 2), round(cy)))
    wa = max(0., min(1., (t - 117.3) / 1.2))   # the ring of stolen words appears a little after the figure
    if wa > 0:
        ring = Image.new('RGBA', (W, H), (0, 0, 0, 0)); rd = ImageDraw.Draw(ring)
        for k, wd in enumerate(WORDS):
            ang = t * .6 + k * 2 * math.pi / len(WORDS); x = cx + 260 * math.cos(ang); y = cy + 200 + 50 * math.sin(ang); dep = (math.sin(ang) + 1) / 2
            rd.text((x, y), wd, font=font, fill=(235, 225, 255, int(255 * wa * (.35 + .65 * dep))), anchor='mm')
        rd.ellipse([cx - 270, cy + 145, cx + 270, cy + 255], outline=(170, 90, 230, int(90 * wa)), width=3)
        out = Image.alpha_composite(out, ring)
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
