"""Dec 11: vertical (1080x1920) promo «Aprende jugando» for Kewün Newen, ~30 s.
Battle footage from capb.js (bat/, 1400x784, stepped clock), map footage from the trailer captures, text in the trailer's font.
usage: python3 learn.py out.mp4 [music.wav]   PREV=12,140 writes stills instead"""
import sys, os, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
W, H, FPS = 1080, 1920, 30
MONO = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'
MONOR = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'
GOLD, CREAM, BLUE, RED, DIM = (255, 233, 176), (242, 234, 214), (207, 230, 255), (232, 96, 80), (170, 160, 190)
F = lambda s, b=True: ImageFont.truetype(MONO if b else MONOR, s)
BG = (12, 8, 24)
CW = 1000                      # footage window: 1000 of the 1400 px, shown 1080 wide
VH = round(1080 * 784 / CW)
VY = (H - VH) // 2

def band(img, y, h=26):
    """a woven ñimin-style band: red and cream diamonds on dark, like the title logo's band"""
    d = ImageDraw.Draw(img); d.rectangle([0, y, W, y + h], fill=(70, 14, 18))
    s = h - 8
    for x in range(-s, W + s, s + 6):
        cx, cy = x + s // 2, y + h // 2
        d.polygon([(cx, cy - s // 2), (cx + s // 2, cy), (cx, cy + s // 2), (cx - s // 2, cy)], fill=(210, 60, 50))
        d.polygon([(cx, cy - s // 4), (cx + s // 4, cy), (cx, cy + s // 4), (cx - s // 4, cy)], fill=CREAM)
    d.line([0, y, W, y], fill=GOLD, width=2); d.line([0, y + h, W, y + h], fill=GOLD, width=2)

BASE = Image.new('RGB', (W, H), BG)
bd = ImageDraw.Draw(BASE)
for k in range(260):          # soft glow behind the footage
    a = int(40 * (1 - k / 260)); bd.rectangle([0, VY - k, W, VY + VH + k], outline=(BG[0] + a // 2, BG[1] + a // 5, BG[2] + a // 2))
band(BASE, 70); band(BASE, H - 96)
LOGO = Image.open('/home/claude/film/logo.png').convert('RGBA')
def logo(img, cx, cy, sc, al=1.0):
    L = LOGO.resize((LOGO.width * sc, LOGO.height * sc), Image.NEAREST)
    if al < 1: L.putalpha(L.getchannel('A').point(lambda v: int(v * al)))
    img.alpha_composite(L, (int(cx - L.width / 2), int(cy - L.height / 2)))

def text(img, items):
    """items: (xy, s, font, col, alpha, anchor); drawn with a dark outline"""
    lay = Image.new('RGBA', img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for xy, s, f, col, al, anc in items:
        if al <= 0: continue
        a = int(255 * min(1, al))
        d.multiline_text(xy, s, font=f, fill=col + (a,), anchor=anc, align='center', spacing=14, stroke_width=4, stroke_fill=(8, 4, 14, a))
    img.alpha_composite(lay)

def ease(t): t = max(0., min(1., t)); return t * t * (3 - 2 * t)

BAT = '/home/claude/promo/bat/%04d.jpg'
_bc = {}
def bat(i):
    i = int(max(0, min(299, i)))
    if i not in _bc: _bc[i] = cv2.cvtColor(cv2.imread(BAT % i), cv2.COLOR_BGR2RGB)
    return _bc[i]
_mc = {}
def mapf(name, i, z0=1.0, z1=1.12, n=60, dx=0.):
    k = (name, i % 25)
    if k not in _mc: _mc[k] = np.asarray(Image.open('/home/claude/film/cap/%s/%04d.png' % (name, i % 25)).convert('RGB'))
    f = _mc[k]; h_, w_ = f.shape[:2]; z = z0 + (z1 - z0) * min(1, i / max(1, n - 1)); cw, ch = w_ / z, h_ / z
    x0 = (w_ - cw) / 2 + dx * i; y0 = (h_ - ch) / 2
    M = np.float32([[1400 / cw, 0, -x0 * 1400 / cw], [0, 784 / ch, -y0 * 784 / ch]])
    return cv2.warpAffine(f, M, (1400, 784), flags=cv2.INTER_NEAREST)

def tap(fr, cx, cy, t):
    """a finger-tap ring on an option of the footage (footage coords), t in 0..1"""
    out = fr.copy(); r = int(30 + 30 * t); a = 1 - t
    ov = out.copy(); cv2.circle(ov, (cx, cy), r, (255, 233, 176), 6, cv2.LINE_AA); cv2.circle(ov, (cx, cy), 16, (255, 233, 176), -1, cv2.LINE_AA)
    return cv2.addWeighted(ov, .85 * a + .15, out, 1 - (.85 * a + .15), 0)

AMUTU, KOM, MU = (382, 528), (382, 623), (1016, 623)
# ---- scenes: (frames, footage(i)->RGB 1400x784, overlay(i)->[text items]) ----
def holdseq(a, b, n):   # play footage a..b then hold b, over n frames
    return lambda i: bat(a + min(i, b - a))
SC = []
# 1 · hook over the village
SC.append((105, lambda i: mapf('m_C', i // 2, 1.0, 1.15, 52),
           lambda i: [((W / 2, 330), '¿Y si aprender\nmapudungun fuera\nuna aventura?', F(70), GOLD, ease(i / 12), 'mm'),
                      ((W / 2, 1540), 'Un RPG para aprender', F(46), CREAM, ease((i - 30) / 12), 'mm'),
                      ((W / 2, 1610), 'la lengua mapuche', F(46), CREAM, ease((i - 30) / 12), 'mm')], 'logo'))
# 2 · pick a root
def s2(i):
    fr = bat(40 + min(i, 49))
    if 85 <= i < 105: fr = tap(fr, *AMUTU, (i - 85) / 20)
    if i >= 105: fr = bat(90 + min(i - 105, 10))
    return fr
SC.append((120, s2, lambda i: [((W / 2, 250), '1', F(120), RED, ease(i / 8), 'mm'), ((W / 2, 400), 'Elige una raíz', F(72), GOLD, ease(i / 10), 'mm'),
                               ((W / 2, 1530), 'amutu-', F(84), GOLD, ease((i - 40) / 10), 'mm'), ((W / 2, 1630), '«irse»', F(52), CREAM, ease((i - 46) / 10), 'mm')], 'small'))
# 3 · to whom
def s3(i):
    fr = bat(100 + min(i, 34))
    if 70 <= i < 90: fr = tap(fr, *KOM, (i - 70) / 20)
    if i >= 90: fr = bat(135 + min(i - 90, 10))
    return fr
SC.append((105, s3, lambda i: [((W / 2, 250), '2', F(120), RED, ease(i / 8), 'mm'), ((W / 2, 400), '¿A quién le hablas?', F(66), GOLD, ease(i / 10), 'mm'),
                               ((W / 2, 1530), 'kom', F(84), GOLD, ease((i - 36) / 10), 'mm'), ((W / 2, 1630), '«a todos juntos»', F(52), CREAM, ease((i - 42) / 10), 'mm')], 'small'))
# 4 · how many
def s4(i):
    fr = bat(145 + min(i, 34))
    if 70 <= i < 90: fr = tap(fr, *MU, (i - 70) / 20)
    if i >= 90: fr = bat(180 + min(i - 90, 8))
    return fr
SC.append((105, s4, lambda i: [((W / 2, 250), '3', F(120), RED, ease(i / 8), 'mm'), ((W / 2, 400), '¿Cuántos son?', F(72), GOLD, ease(i / 10), 'mm'),
                               ((W / 2, 1530), '-mu', F(84), GOLD, ease((i - 36) / 10), 'mm'), ((W / 2, 1630), '«a dos»', F(52), CREAM, ease((i - 42) / 10), 'mm')], 'small'))
# 5 · the word is the attack
def s5(i):
    return bat(188 + min(i, 36)) if i < 60 else bat(226 + min(i - 60, 42))
SC.append((120, s5, lambda i: [((W / 2, 290), 'amutumu!', F(118), GOLD, ease(i / 6), 'mm'), ((W / 2, 420), '¡Váyanse, ustedes dos!', F(52), CREAM, ease((i - 8) / 10), 'mm'),
                               ((W / 2, 1540), 'Cada palabra bien armada', F(52), CREAM, ease((i - 55) / 10), 'mm'),
                               ((W / 2, 1620), 'es tu ataque.', F(52), CREAM, ease((i - 60) / 10), 'mm')], 'small'))
# 6 · explore
EX = [('m_A', 'Juega palín', 0.6), ('m_G', 'Habla con la gente del lof', -0.4), ('m_E', 'Enfrenta a los wekufü', 0.5)]
def s6(i):
    k = min(i // 40, 2); j = i - k * 40; nm = EX[k][0]
    return mapf(nm, j, 1.05, 1.18, 40, EX[k][2])
SC.append((120, s6, lambda i: [((W / 2, 320), 'Recorre\nWallmapu', F(92), GOLD, ease(i / 10), 'mm'),
                               ((W / 2, 1560), EX[min(i // 40, 2)][1], F(50), CREAM, min(ease((i % 40) / 6), ease((40 - i % 40) / 6) if i < 80 else 1), 'mm')], 'small'))
# 7 · end card
SC.append((150, None, lambda i: [((W / 2, 980), 'la fuerza de la lengua', F(46), CREAM, ease((i - 10) / 12), 'mm'),
                                 ((W / 2, 1150), 'Gratis · sin anuncios', F(58), GOLD, ease((i - 24) / 12), 'mm'),
                                 ((W / 2, 1240), 'navegador · Android · iPhone', F(44), CREAM, ease((i - 30) / 12), 'mm'),
                                 ((W / 2, 1420), 'brogers36.github.io', F(50), BLUE, ease((i - 40) / 12), 'mm'),
                                 ((W / 2, 1490), '/Kewun-ni-Newen', F(50), BLUE, ease((i - 40) / 12), 'mm'),
                                 ((W / 2, 1700), '© 2026 Brandon M. A. Rogers', F(28, False), DIM, ease((i - 50) / 12), 'mm')], 'end'))

X0 = [200, 0, 0, 200, 200, 200, 0]
def frame(k, i):
    n, foot, ov, lg = SC[k]
    img = BASE.copy().convert('RGBA')
    if foot:
        fr = foot(i)
        if lg != 'logo' or True:
            fa = ease(i / 6) if k > 0 else ease(i / 10)
            fr = (fr.astype(np.float32) * fa).astype(np.uint8)
        x0 = X0[k]; fr = fr[:, x0:x0 + CW]
        f2 = cv2.resize(fr, (W, VH), interpolation=cv2.INTER_AREA)
        img.paste(Image.fromarray(f2), (0, VY))
    else:
        lay = np.asarray(img).copy()
        img = Image.fromarray(lay)
        logo(img, W / 2, 820, 5, ease(i / 12))
    if lg == 'logo': logo(img, W / 2, 1745, 3, ease((i - 40) / 12))
    if lg == 'small': logo(img, W / 2, 1755, 3, 1.0)
    text(img, ov(i))
    out = np.asarray(img.convert('RGB'))
    # fade between scenes (last 5 frames to black-ish)
    if i > n - 5 and k < len(SC) - 1: out = (out.astype(np.float32) * (1 - .6 * (i - (n - 5)) / 5)).astype(np.uint8)
    return out

if __name__ == "__main__" and len(sys.argv) > 1 and sys.argv[1] != "/dev/null":
    OUT = sys.argv[1]
    prev = [int(x) for x in os.environ.get('PREV', '').split(',') if x]
    starts = np.cumsum([0] + [s[0] for s in SC])
    if prev:
        for g in prev:
            k = int(np.searchsorted(starts, g, 'right') - 1); Image.fromarray(frame(k, g - starts[k])).save(OUT.replace('.mp4', '_pv%04d.png' % g))
        sys.exit()
    tmp = OUT + '.v.mp4'
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, H), '-r', str(FPS), '-i', '-',
                            '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', tmp], stdin=subprocess.PIPE)
    for k, s in enumerate(SC):
        for i in range(s[0]): enc.stdin.write(np.ascontiguousarray(frame(k, i)).tobytes())
    enc.stdin.close(); assert enc.wait() == 0
    dur = starts[-1] / FPS
    if len(sys.argv) > 2:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-i', sys.argv[2], '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
                        '-af', 'afade=t=in:d=0.5,afade=t=out:st=%.2f:d=2' % (dur - 2), '-t', '%.2f' % dur, '-movflags', '+faststart', OUT], check=True)
        os.remove(tmp)
    else: os.replace(tmp, OUT)
    print('ok', dur)
