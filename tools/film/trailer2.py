"""Dec 10: second trailer, fewer boss spoilers. Same text, same intro, exploration, challenge cards, Lan Kewün flashes and
ending as trailer.py; the boss parade becomes a run of secret places and exploration (half the shots never shown in the
first trailer) where each boss is only a two-frame red shadow, its name hidden as «???», the 1/19 counter still ticking.
The challenge mosaic shows the 19 as shadows. Music: trailer_music4.py.
usage: python3 trailer2.py outdir   (outdir must hold music.wav)"""
import sys, os, subprocess, numpy as np, cv2
OUTDIR = sys.argv[1]
import trailer as T
C, R = T.C, T.R
W, H, FPS, fb = T.W, T.H, T.FPS, T.fb

def shadow(img, k=.13):   # a boss as a red shadow: dark, warm, contrast pushed so only the shape reads
    g = img.astype(float).mean(2, keepdims=True); s = np.clip((g - 30) * 1.6, 0, 255) * k
    return np.clip(s * np.array([1.9, .35, .3]), 0, 255).astype(np.uint8)

SECRET = ['m_B', 'm_D', 'm_F', 'm_H', 'c_e2', 'm_L', 'm_M', 'm_O', 'c_i2', 'c_i1']
def secrets(i):
    k = min(i // T.HB, 19); j = i - k * T.HB
    if k == 19:
        img = np.zeros((H, W, 3), np.uint8); return T.title_text(img, ['19 JEFES'], C.ease(j / 4), 360, 96, T.GOLD)
    mb = min(i // fb(1), 9); jm = i - mb * fb(1); nm = SECRET[mb]
    img = T.capshot(nm, jm + 4, 1.0, 1.08, fb(1), .5 * (1 if mb % 2 else -1)) if nm.startswith('m_') else \
          C.crop_scale(C.capframe(nm, min(jm + 4, 51)), 0, 0, *C.capframe(nm, 0).shape[1::-1])
    img = T.dim(img, .78)
    t, bn, g = T.BOSS[k]
    if j < 3:   # the glimpse: the boss for two frames, as a shadow, then gone
        f = C.capframe('b_' + t, 20); h_, w_ = f.shape[:2]; s = w_ / 1000 * 1.45
        sh = shadow(C.crop_scale(f, 30 * w_ / 1000, (36 + (-30 if t in ('llufu5', 'fillantu') else 0)) * w_ / 1000, W / s, H / s, cv2.INTER_NEAREST))
        img = sh if j < 2 else ((img.astype(float) * .6 + sh * .4)).astype(np.uint8)
    img = R.draw_text(img, [((76, 606), '???', C.F_BOSS, (242, 234, 214), C.ease((j - 1) / 3), 'ls'),
                            ((W - 60, 70), T.GRP[g], T.F_TAG, T.BLUE, 1., 'rs'), ((W - 60, 640), '%d/19' % (k + 1), T.F_CNT, T.GOLD, 1., 'rs')])
    return img
SHADOWS = [shadow(th, .2) for th in T.THUMB]
def challenge2(i):
    keep = T.THUMB[:]; T.THUMB[:] = SHADOWS
    try: return T.challenge(i)
    finally: T.THUMB[:] = keep

SC = list(T.SC); SC[2] = (fb(10), secrets); SC[3] = (fb(4), challenge2)

if __name__ == '__main__':
    prev = [int(x) for x in os.environ.get('PREV', '').split(',') if x]
    if prev:
        from PIL import Image
        for gfr in prev:
            s0 = 0
            for n, fn in SC:
                if gfr < s0 + n: Image.fromarray(fn(gfr - s0)).save(OUTDIR + '/pv_%04d.png' % gfr); break
                s0 += n
        sys.exit()
    files = []
    for k, (n, fn) in enumerate(SC):
        fin = OUTDIR + '/s%d.mp4' % k; tmp = OUTDIR + '/s%d.tmp.mp4' % k
        if k in (0, 1, 4, 5) and os.path.exists(OUTDIR + '/../trailer/s%d.mp4' % k):   # unchanged scenes: reuse the first trailer's files
            files.append(os.path.abspath(OUTDIR + '/../trailer/s%d.mp4' % k)); continue
        enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, H), '-r', str(FPS), '-i', '-',
                                '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '20', '-pix_fmt', 'yuv420p', tmp], stdin=subprocess.PIPE)
        for i in range(n): enc.stdin.write(np.ascontiguousarray(fn(i)).tobytes())
        enc.stdin.close()
        if enc.wait() == 0: os.replace(tmp, fin); files.append(os.path.abspath(fin))
        print('scene', k, n)
    open(OUTDIR + '/list.txt', 'w').write(''.join("file '%s'\n" % f for f in files))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', OUTDIR + '/list.txt', '-c', 'copy', OUTDIR + '/video.mp4'], check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', OUTDIR + '/video.mp4', '-i', OUTDIR + '/music.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
                    '-shortest', '-movflags', '+faststart', OUTDIR + '/trailer.mp4'], check=True)
    print('done')
