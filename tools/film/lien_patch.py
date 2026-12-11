"""Dec 11: put Lienkura into the credits film. Re-renders only three moments of the current film:
the heroines' close-up (6.4-8.0 s, now three), the Wariache credit (12.8-14.97 s, five names) and the heroes rising (88-89.63 s, five).
usage: python3 lien_patch.py out.mp4 [preview frames...]"""
import sys, numpy as np, cv2, subprocess
sys.path.insert(0, '/home/claude/kewun/tools/film')
_a=sys.argv;sys.argv=[_a[0]]
import restyle as RS, compose_maps as M
sys.argv=_a
import compose as C
from PIL import Image
W, H, fr = C.W, C.H, C.fr
SRC = '/home/claude/kewun/www/ending.mp4'

def rise5(i, n):
    t = C.ease(i / (n * .6))
    bg = C.radial_bg((60, 48, 30), (8, 6, 14), W / 2, H * .55)
    if i > n * .45: bg = C.streaks(bg, i, 'r', (255, 236, 190), 60, 9, .25 * C.ease((i - n * .45) / 8))
    base = Image.fromarray(bg).convert('RGBA')
    row = [('hero_llanka', 140, True), ('hero_kallfurungi', 390, True), ('hero_lienkura', 640, False), ('hero_ayelen', 890, False), ('hero_millaray', 1140, False)]
    for k in [0, 1, 4, 3, 2]:                      # the middle one in front
        nm, x, mir = row[k]
        im = C.scaled(nm, 440, 0, mir)
        y = H - im.height + 30 + (1 - C.ease(i / (n * .55) - abs(k - 2) * .06)) * 260
        C.paste_glow(base, im, x - im.width / 2, y, (255, 214, 140), 16, .6 + .9 * t)
    return np.asarray(base.convert('RGB'))

women = C.closeup(['hero_millaray', 'hero_ayelen', 'hero_lienkura'], (120, 24, 34), (26, 4, 8), (255, 110, 110), xs=[440, 760, 1080])

warshot = C.cutshot('m_A', 0, 1.0, 1.03, text=M.credit(848, 'Wariache', ['Millaray', 'Ayelen', 'Llanka', 'Kallfürüngi', 'Lienkura']))

SEG = [(fr(6.4), fr(8.0), women), (fr(12.8), fr(14.9667), warshot), (fr(88), fr(89.6333), rise5)]
WAR = (fr(12.8), fr(14.9667)); PEAK = fr(14.0)
def render(fi, f, peak):
    for a, b, fn in SEG:
        if a <= fi < b: return fn(fi - a, b - a)
    return f

if __name__ == '__main__':
    out = sys.argv[1]; prev = [int(x) for x in sys.argv[2:]]
    frames = list if False else None
    if prev:
        got = {}
        for fi, f in enumerate(C.frames_of_original()):
            if fi == PEAK: peak = f.copy()
            if fi in prev: got[fi] = f.copy()
            if fi >= max(prev + [PEAK]): break
        for fi in prev: Image.fromarray(render(fi, got[fi], peak)).save('/tmp/fv/p_%04d.png' % fi)
        sys.exit()
    for fi, f in enumerate(C.frames_of_original()):
        if fi == PEAK: peak = f.copy(); break
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, H), '-r', str(C.FPS), '-i', '-', '-i', SRC,
                            '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '22', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    for fi, f in enumerate(C.frames_of_original()): enc.stdin.write(np.ascontiguousarray(render(fi, f, peak)).tobytes())
    enc.stdin.close(); print(enc.wait())
