"""Dec 23, 2026: the credits film with the new names (Fütra Ngoymalchefe, Ngoymalchefe ñi piwke, Rüf Fütra Ngoymalchefe, Ngamkülen).
Works on the finished film, since the captures of the shots are gone: in the frames that carry an old name its letters are
filled in from what surrounds them and the new name is written in the same place, font, colour and fade. Music untouched.
usage: python3 rename_villain.py in.mp4 out.mp4 [preview_frame ...]"""
import sys, subprocess, numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H, FPS = 1280, 720, 30
MONO = '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'
def fit(text, width, lo=10, hi=200):
    while hi - lo > 1:
        m = (lo + hi) // 2
        if ImageFont.truetype(MONO, m).getlength(text) > width: hi = m
        else: lo = m
    return ImageFont.truetype(MONO, lo)
BOSS, LAB = fit('Trelke-wekufü', 400), fit('Wariache', 118)
GOLD, BROWN, BLUE, RED, LINE = (255, 233, 176), (122, 58, 26), (207, 230, 255), (236, 120, 110), (214, 108, 66)
fr = lambda t: int(round(t * FPS))
def ease(x): x = max(0., min(1., x)); return x * x * (3 - 2 * x)
def erase(img, xy, text, font, line=None, grow=2):
    big = font.size >= 34; off = max(2, round(font.size * 3 / 40))
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    d.text(xy, text, font=font, fill=255, anchor='ls', stroke_width=2, stroke_fill=255)
    if big: d.text((xy[0], xy[1] + off), text, font=font, fill=255, anchor='ls', stroke_width=2, stroke_fill=255)
    if line: d.rectangle([line[0] - 2, 635, line[1] + 2, 643], fill=255)
    if grow > 2: d.rectangle([xy[0] + font.getlength(text) * .5, xy[1] - 58, xy[0] + font.getlength(text) + 26, xy[1] + 26], fill=255)   # its halo too, where the new name does not reach
    m = cv2.dilate(np.asarray(m), np.ones((3, 3), np.uint8))
    return cv2.inpaint(img, m, 4, cv2.INPAINT_TELEA)
def write(img, xy, text, font, fill, al):
    if al <= 0: return img
    big = font.size >= 34; off = max(2, round(font.size * 3 / 40)); base = Image.fromarray(img).convert('RGBA')
    halo = Image.new('RGBA', base.size, (0, 0, 0, 0))
    ImageDraw.Draw(halo).text(xy, text, font=font, fill=(0, 0, 0, int(200 * al)), anchor='ls', stroke_width=max(2, off), stroke_fill=(0, 0, 0, int(200 * al)))
    base = Image.alpha_composite(base, halo.filter(ImageFilter.GaussianBlur(max(3, off * 2))))
    lay = Image.new('RGBA', base.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    if big: d.text((xy[0], xy[1] + off), text, font=font, fill=BROWN + (int(255 * al),), anchor='ls')
    d.text(xy, text, font=font, fill=fill + (int(255 * al),), anchor='ls')
    return np.asarray(Image.alpha_composite(base, lay).convert('RGB'))
bd = [76.8, 77.1333, 77.4, 77.8333, 78.0333, 78.4, 78.7333, 79.0333, 79.2333, 80, 80.3, 80.6, 81, 81.2, 81.6, 81.9, 82.2, 82.4, 83.2, 83.5, 83.8, 84.2, 84.4, 84.8, 85.1333, 85.4, 85.6333, 86.4]
OLD = {1: 'Ti Fütra Ngoymatulfe', 2: 'Fütra Ngoymatulfe', 3: 'Ngoymatulfe ñi piwke', 4: None, 5: 'Rüf Fütra Ngoymatulfe'}
NEW = {1: 'Fütra Ngoymalchefe', 2: 'Fütra Ngoymalchefe', 3: 'Ngoymalchefe ñi piwke', 5: 'Rüf Fütra Ngoymalchefe'}
def render(fi, img):
    for a, b in ((fr(22.6), fr(25.6)), (fr(44.8333), fr(47.1))):
        if a <= fi < b:
            i, n = fi - a, b - a; al = min(ease((i - 3) / 9), ease((n - 2 - i) / 9))
            return write(erase(img, (76, 307), OLD[1], LAB), (76, 307), NEW[1], LAB, BLUE, al) if al > 0 else img
    a, b = fr(73.6), fr(75.2)
    if a <= fi < b:
        i, n = fi - a, b - a; a_in = ease((i - 2) / 7); al = min(a_in, ease((n - 1 - i) / 7)); x = 76 - 50 * (1 - a_in)
        if al <= 0: return img
        o, w = BOSS.getlength('Ngamleftripael'), BOSS.getlength('Ngamkülen')
        img = erase(img, (x, 606), 'Ngamleftripael', BOSS, (int(x - 16), int(x + o + 24)), 3).copy()   # its halo too: the new name is shorter
        s = img[638:641, int(x - 16):int(x + w + 24)]; s[:] = (s * (1 - al) + np.array(LINE) * al).astype(np.uint8)
        return write(img, (x, 606), 'Ngamkülen', BOSS, GOLD, al)
    for k, (a, b) in enumerate(zip(bd, bd[1:])):
        if fr(a) <= fi < fr(b):
            form = (1 if k % 2 == 0 else 2) if a < 79.2 else (2 if k % 2 == 0 else 3) if a < 80.6 else (3 if k % 2 == 0 else 4) if a < 83.2 else 5
            dim = (a < 79.2 and k % 4 == 3) or (80.6 <= a < 83.2 and k % 4 == 1)
            if not OLD[form]: return img
            return write(erase(img, (76, 606), OLD[form], BOSS), (76, 606), NEW[form], BOSS, RED, .6 if dim else .95)
    return img
def frames(src):
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', src, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    while True:
        b = p.stdout.read(W * H * 3)
        if len(b) < W * H * 3: return
        yield np.frombuffer(b, np.uint8).reshape(H, W, 3)
if __name__ == '__main__':
    src, out, prev = sys.argv[1], sys.argv[2], [int(x) for x in sys.argv[3:]]
    if prev:
        for fi, f in enumerate(frames(src)):
            if fi in prev: Image.fromarray(render(fi, f)).save('/tmp/rv/pv_%04d.png' % fi)
            if fi >= max(prev): break
        sys.exit()
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, H), '-r', str(FPS), '-i', '-', '-i', src,
                            '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    n = 0
    for fi, f in enumerate(frames(src)): enc.stdin.write(np.ascontiguousarray(render(fi, f)).tobytes()); n += 1
    enc.stdin.close(); enc.wait(); print('frames', n)
