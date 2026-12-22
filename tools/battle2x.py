"""Battles at 2x (Dec 21): the wekufü redrawn by Gemini at Kuyfi Mapu's level, cut into the game.
Input : art/battle2x/<key>.png  one 1024x1024 sheet per creature on flat #FF00FF magenta, two cells side by side
                                (left: standing pose, right: the same pose breathing), facing as in its present drawing;
                                the creatures in GREEN below are drawn on flat #00FF00 green instead
                                (the format of Kuyfi Mapu's enemy sheets; docs/Kewun_Batalla_2x_Gemini.docx asks for it)
Output: src/bt2art.js           KWART2 = {en, idl} at the creature's present 1x height (replacing its drawing in GEMI)
                                and {en2, idl2} at twice that height (GEMI2, drawn by src/battle2x.js in the 2x battle frame)
Usage : python3 tools/battle2x.py"""
import os, io, json, base64
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, 'art', 'battle2x'); OUT = os.path.join(ROOT, 'src', 'bt2art.js')

# creatures with purple, pink or magenta in them are drawn on flat green #00FF00 instead (the doc says which)
GREEN = {'chonchon', 'piwichen', 'piwuchen', 'kalku', 'ngoyman1', 'ngoyman4', 'yewen', 'fillantu'}

# Dec 21 (Brandon: "make sure all sprites are facing the right way in battle"): the battle draws every wekufü mirrored
# (src/render.js, scale(-1,1)), so a sheet drawn facing left shows facing the hero. These two came out turned to the right
# (they would turn away from the hero) and are mirrored when cut.
FLIP = {'ayentufe', 'llufu1'}

def key_out(im, green=False):
    im = im.convert('RGBA'); px = im.load(); w, h = im.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if green:
                if g > 200 and r < 90 and b < 90: px[x, y] = (0, 0, 0, 0)
                elif g > 150 and r < 120 and b < 120 and g - max(r, b) > 70: px[x, y] = (0, 0, 0, 0)   # the JPEG fringe around the green
            elif r > 200 and b > 200 and g < 90: px[x, y] = (0, 0, 0, 0)
            elif r > 150 and b > 150 and g < 110 and abs(r - b) < 60: px[x, y] = (0, 0, 0, 0)   # the JPEG fringe around the magenta
    return im

def largest(c):
    """keep the creature: drop specks of fringe far from it"""
    import numpy as np
    from scipy import ndimage
    a = np.array(c); m = a[:, :, 3] > 40; lab, n = ndimage.label(m)
    if n <= 1: return c
    sz = ndimage.sum(m, lab, range(1, n + 1)); keep = [i + 1 for i, s in enumerate(sz) if s >= max(sz) * .02]
    a[~np.isin(lab, keep), 3] = 0; return Image.fromarray(a)

def cells(im, green=False):
    im = key_out(im, green); w, h = im.size; out = []
    for x0, x1 in [(0, w // 2), (w // 2, w)]:
        c = largest(im.crop((x0, 0, x1, h))); bb = c.getbbox()
        if bb and (bb[2] - bb[0]) > 24: out.append(c.crop(bb))
    return out

def fit(im, height):
    k = height / im.height; w = max(1, round(im.width * k)); r = im.resize((w, height), Image.LANCZOS); px = r.load()
    for y in range(height):
        for x in range(w):
            c = px[x, y]; px[x, y] = (c[0] & ~7, c[1] & ~7, c[2] & ~7, 255 if c[3] > 110 else 0)
    return r

def uri(im):
    b = io.BytesIO(); im.save(b, 'WEBP', lossless=True, method=4); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()

def heights():
    """each creature's present 1x height (its drawing in src/gemini.js), so it keeps its size in battle"""
    s = open(os.path.join(ROOT, 'src', 'gemini.js'), encoding='utf-8').read(); i = s.index('GEMD=') + 5
    d, _ = json.JSONDecoder().raw_decode(s[i:]); out = {}, {}, {}
    hh = lambda u: Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).height
    for k, u in d['en'].items(): out[0][k] = hh(u)
    for k, u in d['mp'].items(): out[1][k] = hh(u)   # the big standing drawing of a boss waiting on the map
    for k, u in d['mm'].items(): out[2][k] = hh(u)   # a miniboss waiting on the map
    return out

def main():
    (H, HMP, HMM) = heights(); data = {'en': {}, 'idl': {}, 'en2': {}, 'idl2': {}, 'mp': {}, 'mp2': {}, 'mm': {}, 'mm2': {}}
    for f in sorted(os.listdir(SRC)) if os.path.isdir(SRC) else []:
        k, ext = os.path.splitext(f)
        if ext.lower() not in ('.png', '.jpg', '.jpeg', '.webp'): continue
        if k not in H: print('skip (no such wekufü):', k); continue
        fr = cells(Image.open(os.path.join(SRC, f)), k in GREEN)
        if not fr: print('skip (no figures found):', k); continue
        if k in FLIP: fr = [x.transpose(Image.FLIP_LEFT_RIGHT) for x in fr]
        h = H[k]; fr3 = (fr + [fr[-1]] * 3)[:3]
        # both poses at one scale (the breathing pose may be a little taller or shorter than the standing one)
        sc = h / fr[0].height
        one = lambda im, m: fit(im, max(1, round(im.height * sc * m)))
        data['en'][k] = uri(one(fr[0], 1)); data['idl'][k] = [uri(one(x, 1)) for x in fr3]
        data['en2'][k] = uri(one(fr[0], 2)); data['idl2'][k] = [uri(one(x, 2)) for x in fr3]
        # Dec 21: the bosses and minibosses waiting on the map, at the height of their old standing drawing, 1x and 2x
        for tab, HT in (('mp', HMP), ('mm', HMM)):
            if k in HT:
                s2 = HT[k] / fr[0].height; data[tab][k] = uri(fit(fr[0], HT[k])); data[tab + '2'][k] = uri(fit(fr[0], 2 * HT[k]))
        print(k, h, '->', one(fr[0], 2).size)
    js = ('/* generated by tools/battle2x.py: the wekufü redrawn by Gemini at Kuyfi Mapu\'s level (1x in place of their old drawing, and 2x for the battle frame) */\n'
          'const KWART2=' + json.dumps(data, separators=(',', ':')) + ';\n'
          'const GEMI2={en:{},idl:{},mp:{},mm:{}};\n'
          '(function(){const ld=u=>{const i=new Image();i.src=u;return i},one={},idl={};\n'
          '  for(const k in KWART2.en){one[k]=ld(KWART2.en[k]);idl[k]=KWART2.idl[k].map(ld);GEMI2.en[k]=ld(KWART2.en2[k]);GEMI2.idl[k]=KWART2.idl2[k].map(ld)}\n'
          '  const mp={},mm={};for(const k in KWART2.mp){mp[k]=ld(KWART2.mp[k]);GEMI2.mp[k]=ld(KWART2.mp2[k])}for(const k in KWART2.mm){mm[k]=ld(KWART2.mm[k]);GEMI2.mm[k]=ld(KWART2.mm2[k])}\n'
          '  /* once the game\'s own drawings are in, the new ones take their place (and the cached canvases are drawn again) */\n'
          '  const put=()=>{if(typeof GEM_READY==="undefined"||!GEM_READY)return false;const all=[...Object.values(one),...Object.values(idl).flat(),...Object.values(mp),...Object.values(mm)];if(!all.every(i=>i.complete&&i.naturalWidth))return false;\n'
          '    for(const k in mp)GEMI.mp[k]=mp[k];for(const k in mm)GEMI.mm[k]=mm[k];for(const k in one){GEMI.en[k]=one[k];GEMI.idl[k]=idl[k];for(const c in ECACHE)if(c.indexOf(k)>=0)delete ECACHE[c]}return true};\n'
          '  const t=setInterval(()=>{if(put())clearInterval(t)},120)})();\n')
    open(OUT, 'w', encoding='utf-8').write(js); print('wrote', OUT, len(js) // 1024, 'KB', len(data['en']), 'wekufü')

if __name__ == '__main__':
    main()
