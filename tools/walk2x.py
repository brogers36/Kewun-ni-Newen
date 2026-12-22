"""Overworld walk sheets at 2x (Dec 21): the 11 walking wekufü redrawn by Gemini from their new battle drawings.
Input : art/walk2x/walk_<key>.png  1024x1024 on magenta, 4 columns x 4 rows (the layout of Kuyfi Mapu's walk sheets):
                                   row 1 walk LEFT (L), row 2 toward (D), row 3 away (U), row 4 run LEFT (R)
Output: src/walk2xart.js           KWALK = {key: {size: {L, D, U, R}}}, each 4 frames at twice the map size (src/walkcyc.js)
Size  : every frame of a sheet shares one scale, set so the walk-left frame covers the same area as the old one
        (src/walkdata.js, map sizes 16 regular and 22 miniboss), so each wekufü keeps its size on the map.
Based on Kuyfi Mapu's tools/kuyfi_walk.py.   Usage: python3 tools/walk2x.py"""
import os, sys, io, json, base64
import numpy as np
from PIL import Image, ImageChops
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); sys.path.insert(0, HERE)
from battle2x import key_out, uri
SRC = os.path.join(ROOT, 'art', 'walk2x'); OUT = os.path.join(ROOT, 'src', 'walk2xart.js')
MINI = {'nidol', 'fkolokolo', 'fkura', 'kamawetu', 'kurutoro'}   # they also wait on the map as minibosses (size 22)
# frames to use where Gemini mixed two poses in one row: the ñidol walks upright with his staff in frames 1 and 3 but drops
# to all fours without it in 2 and 4; the kura and fütra kura turn to the front in 1 and 3 and walk left in 2 and 4
BOB = {('nidol', 'L')}
ORDER = {'nidol': {'L': [0, 0, 2, 2]}, 'kura': {'L': [1, 3, 1, 3]}, 'fkura': {'L': [1, 3, 1, 3]}}

def figures(im):
    """each figure whole, even where a foot or a tail crosses into the next cell: pieces go to the cell their centre is in"""
    a = np.array(im); h, w = a.shape[:2]; ch, cw = h // 4, w // 4
    lab, n = ndimage.label(a[:, :, 3] > 40, np.ones((3, 3))); sz = ndimage.sum(a[:, :, 3] > 40, lab, range(1, n + 1)); bb = ndimage.find_objects(lab)
    cells = [[[] for _ in range(4)] for _ in range(4)]
    for i in range(n):
        y, x = bb[i]; cells[min(3, (y.start + y.stop) // 2 // ch)][min(3, (x.start + x.stop) // 2 // cw)].append(i)
    out = []
    for r in range(4):
        row = []
        for c in range(4):
            big = max(sz[i] for i in cells[r][c]); keep = [i + 1 for i in cells[r][c] if sz[i] >= big * .01]
            b = a.copy(); b[~np.isin(lab, keep), 3] = 0
            # a window one cell and a half wide, always at the same place in its cell, so the frames stay lined up
            P = 64; pad = np.zeros((h + 2 * P, w + 2 * P, 4), a.dtype); pad[P:P + h, P:P + w] = b
            row.append(Image.fromarray(pad[r * ch:r * ch + ch + 2 * P, c * cw:c * cw + cw + 2 * P]))
        out.append(row)
    return out

def defringe(im):
    """magenta blended into the edge pixels goes (Kuyfi Mapu's defringe)"""
    a = np.array(im).astype(int); al = a[:, :, 3]; near = ndimage.binary_dilation(al == 0, np.ones((5, 5)))
    near[:2] = near[-2:] = True; near[:, :2] = near[:, -2:] = True
    r, g, b = a[:, :, 0], a[:, :, 1], a[:, :, 2]; m = near & (al > 0) & (r > g + 28) & (b > g + 28) & (abs(r - b) < 90)
    a[:, :, 0] = np.where(m, np.minimum(r, g + 12), r); a[:, :, 2] = np.where(m, np.minimum(b, g + 12), b)
    return Image.fromarray(a.astype('uint8'))

def fit(im, k):
    a = np.array(im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS))
    a[:, :, :3] &= 0xF8; a[:, :, 3] = np.where(a[:, :, 3] > 110, 255, 0); a[a[:, :, 3] == 0] = 0; return Image.fromarray(a)

def old():
    s = open(os.path.join(ROOT, 'src', 'walkdata.js'), encoding='utf-8').read(); d, _ = json.JSONDecoder().raw_decode(s[s.index('WALKD=') + 6:]); return d

def main():
    O = old(); data = {}
    for t in sorted(O):
        f = os.path.join(SRC, 'walk_' + t + '.png')
        if not os.path.exists(f): print('no sheet:', t); continue
        F = figures(key_out(Image.open(f))); od = ORDER.get(t, {}); b = F[0][od.get('L', [0])[0]].getbbox(); area = (b[2] - b[0]) * (b[3] - b[1]); data[t] = {}
        for sz in ('16', '22') if t in MINI else ('16',):
            im = Image.open(io.BytesIO(base64.b64decode(O[t][sz]['L'][0].split(',')[1]))); k = 2 * (im.width * im.height / area) ** .5; o = {}
            for r, d in enumerate('LDUR'):
                fr = [F[r][i] for i in od.get(d, [0, 1, 2, 3])]; bs = [x.getbbox() for x in fr]
                box = (min(q[0] for q in bs), min(q[1] for q in bs), max(q[2] for q in bs), max(q[3] for q in bs))
                im4 = [defringe(fit(x.crop(box), k)) for x in fr]
                if (t, d) in BOB:   # only two usable frames, nearly alike: he rises a pixel on every other one, so he hobbles instead of sliding
                    im4 = [ImageChops.offset(y, 0, -2) if i % 2 and not np.array(y)[:2, :, 3].any() else y for i, y in enumerate([z.crop((0, -2, z.width, z.height)) for z in im4])]
                o[d] = [uri(y) for y in im4]
                if sz == '16': print(t, d, (im.width, im.height) if d == 'L' else '', '->', round((box[2] - box[0]) * k / 2), round((box[3] - box[1]) * k / 2))
            data[t][sz] = o
    js = ('/* generated by tools/walk2x.py from art/walk2x/walk_<key>.png: the 11 walking wekufü on the map at 2x (L walk left, D toward, U away, R run left) */\n'
          'const KWALK=' + json.dumps(data, separators=(',', ':')) + ';\n')
    open(OUT, 'w', encoding='utf-8').write(js); print('wrote', OUT, len(js) // 1024, 'KB', len(data))

if __name__ == '__main__': main()
