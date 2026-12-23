"""Dec 10 (Brandon): the last shot of the credits film (Ngoymalchefe over a neon city) now happens over his cyberpunk
Santiago, with the wounded Ngoymalchefe from the true ending looking out of the screen. The original's own fade in/out is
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
def hood_x(im):   # x of the hood (rows 10-25% of the figure), so frames with an outstretched arm stay put
    al = np.array(im)[..., 3] > 128; ys, xs = np.where(al); y0, y1 = ys.min(), ys.max(); h = y1 - y0
    sel = (ys > y0 + h * .10) & (ys < y0 + h * .25); return xs[sel].mean()
FIGX = hood_x(fig)
# Dec 10 (Brandon): before the fade he raises his free arm and points at the player (his 3-frame sheet, still wounded)
PJ = np.array(Image.open(BASE + 'ngpoint.jpg').convert('RGB')).astype(float); PW = PJ.shape[1] // 3
POINT = []
for k in range(3):
    im = Image.fromarray(key(PJ[:, k * PW:(k + 1) * PW]), 'RGBA'); a_ = np.array(im); a_[..., 3] = np.where(a_[..., 3] < 60, 0, a_[..., 3]); im = Image.fromarray(a_, 'RGBA')
    al = a_[..., 3] > 128; ys, xs = np.where(al); im = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
    im = im.resize((round(im.width * fh / im.height), fh), Image.LANCZOS); POINT.append((im, hood_x(im)))
def fig_at(t):   # 120.6 lift the arm, 121.0 rising, 121.4 pointing straight at the player until the fade
    if t < 120.6: return fig, FIGX
    return POINT[0 if t < 121.0 else 1 if t < 121.4 else 2]
font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf', 20)   # title-screen lettering
WORDS = ['lafken', 'mapu', 'kewün', 'newen', 'chaltu may', 'küme', 'mari mari', 'kimün', 'nütram', 'pewen', 'ruka', 'lof']
# Dec 10 (Brandon): the ring of stolen words, after his Gemini sheet (a lavender ribbon of mist with crimson wisps and glowing plates),
# redrawn here in pixels so that it can really spin: ribbon, wisps and the 12 plates turn around Ngoymalchefe once every 12 s,
# each plate carrying its word (title-screen lettering). Back half behind the figure and dimmer, front half in front.
import cv2
MONO = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'
PX = 3; RA, RB = 118, 36; LW_, LH_ = 270, 110; OMEGA = 2 * math.pi / 12
LAV, CORE, EDGE, CRIM = np.array([196, 186, 236.]), np.array([238, 234, 252.]), np.array([120, 104, 170.]), np.array([150, 40, 70.])
def ring_low(t, back):
    im = np.zeros((LH_, LW_, 3)); cx, cy = LW_ / 2, LH_ / 2
    def put(x, y, col, a):
        x, y = int(round(x)), int(round(y))
        if 0 <= x < LW_ and 0 <= y < LH_: im[y, x] = np.maximum(im[y, x], col * a)
    for q in range(1800):                                   # the ribbon: three strands, a light band running round it
        th = q / 1800 * 2 * math.pi; s_, c_ = math.sin(th), math.cos(th)
        if (s_ < 0) != back: continue
        dep = .5 + .5 * s_; flow = .72 + .28 * math.sin(7 * th - 5 * t * OMEGA * 3)
        tw = 1 + .35 * math.sin(3 * th + t * 2)
        for o2 in range(-12, 13):
            off = o2 * .5 * tw; r_ = abs(o2) / 12
            col = CORE if r_ < .25 else (LAV if r_ < .7 else EDGE); a = 1 - .55 * r_
            put(cx + (RA + off * c_) * c_, cy + (RB + off * .8) * s_, col, a * flow * (.55 + .45 * dep))
    for j in range(30):                                    # wisps trailing off the ribbon, turning with it
        ph = j * 2 * math.pi / 30 + t * OMEGA * 1.15 + .3 * math.sin(j * 1.7); out = (5 + 3 * ((j * 7) % 3)) * (1 if j % 2 else -.8); col = CRIM if j % 3 == 0 else LAV * .8
        for q in range(26):
            th = ph + q * .011; s_ = math.sin(th)
            if (s_ < 0) != back: continue
            wob = 2.2 * math.sin(q * .6 + t * 4 + j)
            put(cx + (RA + out + wob) * math.cos(th), cy + (RB + out * .5 + wob * .5) * s_, col, 1.3 * (1 - q / 26) * (.6 + .4 * (.5 + .5 * s_)))
    return im
def plates(t):
    out = []
    for k in range(12):
        th = k * 2 * math.pi / 12 + t * OMEGA; s_ = math.sin(th); dep = .5 + .5 * s_
        out.append((th, dep, s_ < 0, WORDS[k % len(WORDS)]))
    return out
def plate_low(im, th, dep):
    cx, cy = LW_ / 2, LH_ / 2; x, y = cx + RA * math.cos(th), cy + RB * math.sin(th)
    w = int(round(20 + 9 * dep)); h = int(round(w * .5)); x0, y0 = int(round(x - w / 2)), int(round(y - h / 2)); a = .6 + .4 * dep
    for yy in range(h):
        for xx in range(w):
            X, Y = x0 + xx, y0 + yy
            if not (0 <= X < LW_ and 0 <= Y < LH_): continue
            if (xx in (0, w - 1) and yy in (0, h - 1)): continue           # rounded corners
            border = xx in (0, w - 1) or yy in (0, h - 1)
            col = np.array([128, 114, 182.]) if border else (np.array([246, 244, 255.]) if yy == 1 else (np.array([176, 166, 220.]) if yy == h - 2 or xx in (1, w - 2) else np.array([212, 206, 240.])))
            im[Y, X] = col * a * .82
def ring_img(t, back):
    im = ring_low(t, back)
    for th, dep, isback, wd in sorted(plates(t), key=lambda p: p[1]):
        if isback == back: plate_low(im, th, dep)
    big = cv2.resize(im.astype(np.float32), (LW_ * PX, LH_ * PX), interpolation=cv2.INTER_NEAREST)
    glow = cv2.GaussianBlur(big, (0, 0), 8) * .7 + cv2.GaussianBlur(big, (0, 0), 22) * .45
    return np.clip(big + glow * np.array([.85, .7, 1.]), 0, 255) * (.6 if back else 1.)
def add_light(base, img, x0, y0, al):
    h, w = img.shape[:2]; ys, ye = max(0, y0), min(H, y0 + h); xs, xe = max(0, x0), min(W, x0 + w)
    base[ys:ye, xs:xe] = np.clip(base[ys:ye, xs:xe] + img[ys - y0:ye - y0, xs - x0:xe - x0] * al, 0, 255); return base
def ring_words(out, t, wa, cx, cyr, back):
    d = ImageDraw.Draw(out)
    for th, dep, isback, wd in plates(t):
        if isback != back: continue
        x = cx + (RA * math.cos(th)) * PX; y = cyr + (RB * math.sin(th)) * PX
        pw = (20 + 9 * dep) * PX; size = int(10 + 5 * dep); f = ImageFont.truetype(MONO, size)
        while f.getlength(wd) > pw * .86 and size > 8: size -= 1; f = ImageFont.truetype(MONO, size)
        d.text((x, y), wd, font=f, fill=(58, 26, 92, int(255 * wa * (.6 + .4 * dep))), anchor='mm')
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
    cyr = cy + 205; rx0, ry0 = round(cx - LW_ * PX / 2), round(cyr - LH_ * PX / 2)
    if wa > 0:
        base = np.array(out.convert('RGB')).astype(float); base = add_light(base, ring_img(t, True), rx0, ry0, wa)
        out = ring_words(Image.fromarray(base.astype(np.uint8)).convert('RGBA'), t, wa, cx, cyr, True)
    fg, fx_ = fig_at(t); out.alpha_composite(fg, (round(cx - fx_), round(cy)))
    if 121.4 <= t < 121.9: out = Image.alpha_composite(out, Image.new('RGBA', (W, H), (200, 20, 40, int(60 * (1 - (t - 121.4) / .5)))))   # a red pulse as he points
    if wa > 0:
        base = np.array(out.convert('RGB')).astype(float); base = add_light(base, ring_img(t, False), rx0, ry0, wa)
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
