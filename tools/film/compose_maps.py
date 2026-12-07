"""Dec 6: re-shoot the map shots of the credits film with the current coast, grass and water art (spec_maps.json, cap/m_*),
writing the same credit lines over them; every other frame of the current film passes through untouched (music too).
usage: python3 compose_maps.py out.mp4 [preview_frame ...]"""
import sys, subprocess, numpy as np
from PIL import Image
sys.argv, args = [sys.argv[0]], sys.argv[1:]
import compose as C
LAB = (214, 190, 142); NAM = (240, 236, 226)
def credit(x, label, lines):
    def t(img, i, n):
        a = min(C.ease((i - 3) / 9), C.ease((n - 2 - i) / 9))
        items = [((x, 307), label, C.F_LAB, LAB, a, 'ls')] + [((x, 378 + 55 * k), ln, C.F_NAME, NAM, a, 'ls') for k, ln in enumerate(lines)]
        return C.draw_text(img, items)
    return t
TX = {'m_A': credit(848, 'Wariache', ['Millaray', 'Ayelen', 'Llanka', 'Kallfürüngi']),
      'm_C': credit(76, 'Ngen', ['Ngen-lafken · Ngen-mawida', 'Ngen-pewen · Ngen-kürüf', 'Ngen-lelfün']),
      'm_D': credit(848, 'Wallmapu', ['Lafkenche · Nagche', 'Pewenche · Williche', 'Puelmapu']),
      'm_E': credit(76, 'Ti Fütra Ngoymatulfe', ['el gran olvido']), 'm_F': credit(76, 'Ti Fütra Ngoymatulfe', ['el gran olvido']),
      'm_G': credit(848, 'Tema de cierre', ['Kelluaeyu'])}
SH = [('m_A', 12.8, 14.9667), ('m_B', 14.9667, 16.4), ('m_C', 16.4, 19.2), ('m_D', 19.2, 22.6), ('m_E', 22.6, 25.6),
      ('m_F', 44.8333, 47.1), ('m_G', 47.1, 51.6), ('m_H', 51.6, 54.3),
      ('m_K', 89.6333, 90.4), ('m_L', 90.4, 91.2), ('m_M', 91.2, 92.0), ('m_N', 92.0, 92.8333), ('m_O', 92.8333, 93.6333), ('m_P', 93.6333, 94.4), ('m_Q', 94.4, 95.2)]
SEG = [(C.fr(a), C.fr(b), C.cutshot(n, 0, 1.0, 1.03, text=TX.get(n))) for (n, a, b) in SH]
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
                            '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    n = 0
    for fi, f in enumerate(C.frames_of_original()):
        enc.stdin.write(np.ascontiguousarray(render(fi, f)).tobytes()); n += 1
    enc.stdin.close(); enc.wait(); print('frames', n, 'segments', len(SEG))
