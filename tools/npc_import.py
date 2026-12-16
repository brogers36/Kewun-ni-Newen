"""Import a Gemini NPC sheet (3 rows x 4 columns on magenta: front walk, side walk facing left, back walk) into
src/gemini.js: GEMD.npc[look] (4 frames per direction, 31 px tall), GEMD.cc[look] (cutscene bodies, 64 px tall) and,
with --bust, GEMD.bust[look] (dialogue portrait, 36x38, cut from the front frame's head and shoulders).
Usage: python3 tools/npc_import.py SHEET.png LOOK [--bust]"""
import sys, json, base64, io
import numpy as np
from PIL import Image
sheet, look = sys.argv[1], sys.argv[2]; bust = '--bust' in sys.argv
im = Image.open(sheet).convert('RGB'); W, H = im.size; a = np.array(im).astype(int)
mag = (a[:, :, 0] > 180) & (a[:, :, 1] < 90) & (a[:, :, 2] > 180)
def cell(r, c):
    x0, y0 = c * W // 4, r * H // 3; m = ~mag[y0:(r + 1) * H // 3, x0:(c + 1) * W // 4]; ys, xs = np.where(m)
    b = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1); cr = im.crop((x0 + b[0], y0 + b[1], x0 + b[2], y0 + b[3])).convert('RGBA')
    cr.putalpha(Image.fromarray(m[b[1]:b[3], b[0]:b[2]].astype(np.uint8) * 255)); return cr
def shrink(cr, h):
    sm = cr.resize((max(1, round(cr.width * h / cr.height)), h), Image.BOX); arr = np.array(sm).astype(int)
    arr[..., 3] = np.where(arr[..., 3] > 110, 255, 0); r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    fr = (arr[..., 3] > 0) & (r > g + 50) & (b > g + 50) & (b > 90); arr[fr, 0] = 46; arr[fr, 1] = 26; arr[fr, 2] = 40   # magenta spill
    return Image.fromarray(arr.astype(np.uint8))
def uri(img): bio = io.BytesIO(); img.save(bio, 'PNG'); return 'data:image/png;base64,' + base64.b64encode(bio.getvalue()).decode()
cells = [[cell(r, c) for c in range(4)] for r in range(3)]
# Dec 15: the walking frames are sampled by majority colour per block (on a 24-colour palette of the sheet) instead of
# averaged, so they stay crisp at 31 px instead of going muddy; cutscene bodies and the portrait still use shrink().
arr0 = np.array(im); arr0[mag] = 0; Q = Image.fromarray(arr0).quantize(colors=24, method=Image.MEDIANCUT)
PAL = np.array(Q.getpalette()[:72]).reshape(-1, 3); QI = np.array(Q)
def crisp(c, r, i, h):
    x0, y0 = i * W // 4, r * H // 3; m = ~mag[y0:(r + 1) * H // 3, x0:(i + 1) * W // 4]; ys, xs = np.where(m); bx, by = x0 + xs.min(), y0 + ys.min()
    s = c.height / h; w = max(1, round(c.width / s)); out = np.zeros((h, w, 4), np.uint8)
    for j in range(h):
        for k in range(w):
            ya, yb, xa, xb = int(by + j * s), int(by + (j + 1) * s), int(bx + k * s), int(bx + (k + 1) * s); dy, dx = (yb - ya) // 5, (xb - xa) // 5
            mm = mag[ya + dy:yb - dy, xa + dx:xb - dx]; qq = QI[ya + dy:yb - dy, xa + dx:xb - dx]
            if mm.size == 0 or mm.mean() > .5: continue
            out[j, k, :3] = PAL[np.bincount(qq[~mm].ravel(), minlength=len(PAL)).argmax()]; out[j, k, 3] = 255
    return Image.fromarray(out)
tall = max(c.height for row in cells for c in row)
npc, cc = {}, {}
for r, d in enumerate(['down', 'left', 'up']):
    fr = [crisp(c, r, k, max(1, round(31 * c.height / tall))) for k, c in enumerate(cells[r])]; fw = max(f.width for f in fr); out = []
    for f in fr:
        cv = Image.new('RGBA', (fw, 31), (0, 0, 0, 0)); cv.paste(f, ((fw - f.width) // 2, 31 - f.height), f); out.append(uri(cv))
    npc[d] = out; cc[d] = uri(shrink(cells[r][0], 64))
p = 'src/gemini.js'; s = open(p).read(); i = s.index('const GEMD='); j = s.index('\n', i); line = s[i:j]; semi = line.endswith(';')
D = json.loads(line[len('const GEMD='):].rstrip(';')); D['npc'][look] = npc; D['cc'][look] = cc
if bust:
    f0 = cells[0][0]; hb = f0.crop((0, 0, f0.width, int(f0.height * .5)))   # head and shoulders
    side = max(hb.width, int(hb.height * 36 / 38)); cv = Image.new('RGBA', (side, int(side * 38 / 36)), (0, 0, 0, 0)); cv.paste(hb, ((side - hb.width) // 2, 0), hb)
    D['bust'][look] = uri(shrink(cv, 38).crop((0, 0, 36, 38)) if shrink(cv, 38).width >= 36 else shrink(cv, 38))
s = s[:i] + 'const GEMD=' + json.dumps(D, separators=(',', ':'), ensure_ascii=False) + (';' if semi else '') + s[j:]; open(p, 'w').write(s)
print('imported', look, {d: len(v) for d, v in npc.items()}, 'bust' if bust else '')
