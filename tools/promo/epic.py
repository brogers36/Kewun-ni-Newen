"""Dec 11 (2, Brandon: more dramatic fantasy, less pirate, a little more distortion): an original epic theme for the «aprende
jugando» promo, still 16-bit (SNES-style). Same 24 bars of 1.2 s (the video is cut to them) but now two broad beats a bar
(100 bpm) instead of the 6/8 gallop: a choir, horns and trombones over a driving low-string ostinato and taiko-like drums, the
ostinato and low brass through a warm overdrive. D minor (i-VI-III-VII). The jig becomes a misty interlude (choir, harp).
usage: python3 epic.py out.wav"""

import sys, numpy as np, wave
from scipy.signal import lfilter, butter
SR = 44100; BAR = 1.2; E8 = BAR / 6; NB = 24; L = int(SR * BAR * NB) + SR
mix = np.zeros((L, 2)); rng = np.random.default_rng(3)
def hz(n): return 440 * 2 ** ((n - 69) / 12)
NOTE = {'C': 0, 'C#': 1, 'Db': 1, 'D': 2, 'D#': 3, 'Eb': 3, 'E': 4, 'F': 5, 'F#': 6, 'Gb': 6, 'G': 7, 'G#': 8, 'Ab': 8, 'A': 9, 'A#': 10, 'Bb': 10, 'B': 11}
def m(s): return NOTE[s[:-1]] + 12 * (int(s[-1]) + 1)
def T(bar, e8=0): return (bar - 1) * BAR + e8 * E8          # bars count from 1, eighths from 0
def add(sig, t, pan=0., g=1.):
    i = int(t * SR); n = min(len(sig), L - i)
    if n > 0: mix[i:i + n, 0] += sig[:n] * g * (1 - max(0, pan)); mix[i:i + n, 1] += sig[:n] * g * (1 + min(0, pan))
def lp(x, f): b, a = butter(2, min(f, SR * .45) / (SR / 2)); return lfilter(b, a, x)
def hp(x, f): b, a = butter(2, f / (SR / 2), 'high'); return lfilter(b, a, x)
def bp(x, f1, f2): b, a = butter(2, [f1 / (SR / 2), f2 / (SR / 2)], 'band'); return lfilter(b, a, x)
def adsr(n, a, d, s, r):
    t = np.arange(n) / SR; dur = n / SR
    e = np.where(t < a, t / max(a, 1e-4), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-4)))
    return e * np.clip((dur - t) / max(r, 1e-4), 0, 1)
def osc(kind, f, n, vib=0., vd=.25):
    t = np.arange(n) / SR; fm = f * (1 + vib * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - vd) / .2, 0, 1)); ph = np.cumsum(fm) / SR
    if kind == 'saw': return 2 * (ph % 1) - 1
    if kind == 'sq': return np.where(ph % 1 < .5, 1., -1.)
    if kind == 'pul': return np.where(ph % 1 < .25, 1., -1.)
    if kind == 'tri': return 2 * np.abs(2 * (ph % 1) - 1) - 1
    return np.sin(2 * np.pi * ph)
# ---- instruments (each returns a mono signal) ----
def strings(n_, dur, v=1.):
    n = int((dur + .25) * SR); f = hz(n_); s = sum(osc('saw', f * (1 + d), n, .004, .3) for d in (-.006, 0, .006)) / 3
    return lp(s, 2600) * adsr(n, .05, .4, .8, .25) * v
def brass(n_, dur, v=1.):
    n = int((dur + .12) * SR); f = hz(n_); s = .6 * osc('saw', f, n, .006) + .4 * osc('sq', f * 1.003, n, .006)
    t = np.arange(n) / SR; cut = 900 + 2600 * (1 - np.exp(-t / .05)) * (.7 + .3 * np.exp(-t / .4))
    y = np.zeros(n); k = 2048                                        # a filter that opens as the note speaks
    for i in range(0, n, k): y[i:i + k] = lp(s[max(0, i - 256):i + k], cut[i])[-len(s[i:i + k]):]
    return y * adsr(n, .02, .3, .75, .1) * v
def horn(n_, dur, v=1.):
    n = int((dur + .2) * SR); f = hz(n_); s = .7 * osc('saw', f, n, .005) + .3 * osc('tri', f, n)
    return lp(s, 1300) * adsr(n, .08, .5, .8, .18) * v
def flute(n_, dur, v=1.):
    n = int((dur + .1) * SR); f = hz(n_); s = osc('sin', f, n, .008, .15) + .25 * osc('sin', 2 * f, n, .008, .15) + .04 * rng.standard_normal(n)
    return lp(s, 5000) * adsr(n, .04, .3, .85, .08) * v
def pizz(n_, v=1.):
    n = int(.45 * SR); f = hz(n_); s = osc('tri', f, n) + .3 * osc('pul', f, n)
    return lp(s, 3000) * adsr(n, .003, .09, 0., .05) * v
def bass(n_, dur, v=1.):
    n = int((dur + .05) * SR); f = hz(n_); return lp(osc('tri', f, n) + .25 * osc('sq', f, n), 900) * adsr(n, .005, .2, .7, .05) * v
def timp(n_, v=1.):
    n = int(1.1 * SR); f = hz(n_); t = np.arange(n) / SR; fr = f * (1 + .08 * np.exp(-t / .03))
    ph = np.cumsum(fr) / SR; s = np.sin(2 * np.pi * ph) + .5 * np.sin(2 * np.pi * 1.5 * ph) * np.exp(-t / .2)
    return (s * np.exp(-t / .45) + lp(rng.standard_normal(n), 900) * np.exp(-t / .02) * .6) * v
def snare(v=1., d=.14):
    n = int(.3 * SR); t = np.arange(n) / SR
    return (bp(rng.standard_normal(n), 900, 7000) * np.exp(-t / d) + np.sin(2 * np.pi * 190 * t) * np.exp(-t / .03) * .5) * v
def cym(v=1., d=1.6, swell=0.):
    n = int((d + swell + .2) * SR); t = np.arange(n) / SR; s = hp(rng.standard_normal(n), 5500)
    e = np.where(t < swell, (t / max(swell, 1e-3)) ** 2, np.exp(-(t - swell) / (d / 3))) if swell else np.exp(-t / (d / 3))
    return s * e * v


E16 = BAR / 8
def T16(bar, k=0): return (bar - 1) * BAR + k * E16
drv = np.zeros((L, 2))                                       # the overdriven bus
def addd(sig, t, pan=0., g=1.):
    i = int(t * SR); n = min(len(sig), L - i)
    if n > 0: drv[i:i + n, 0] += sig[:n] * g * (1 - max(0, pan)); drv[i:i + n, 1] += sig[:n] * g * (1 + min(0, pan))
def choir(n_, dur, v=1.):
    n = int((dur + .4) * SR); f = hz(n_); s = sum(osc('saw', f * (1 + d), n, .005, .3) for d in (-.008, -.003, .003, .008)) / 4
    y = bp(s, 550, 900) * 1.2 + bp(s, 1050, 1350) * .8 + bp(s, 2400, 2900) * .25   # an «aah» vowel
    return y * adsr(n, .25, .6, .85, .4) * v
def harp(n_, v=1.):
    n = int(1.2 * SR); f = hz(n_); t = np.arange(n) / SR
    return lp(osc('tri', f, n) + .4 * osc('sin', 2 * f, n), 4000) * np.exp(-t / .35) * np.minimum(1, t / .003) * v
def taiko(v=1., f0=62):
    n = int(.9 * SR); t = np.arange(n) / SR; fr = f0 * (1 + .6 * np.exp(-t / .025)); ph = np.cumsum(fr) / SR
    return (np.sin(2 * np.pi * ph) * np.exp(-t / .28) + lp(rng.standard_normal(n), 1400) * np.exp(-t / .03) * .7) * v
def ch3(name, o=3):
    q = 'M' if not name.endswith('m') else 'm'; root = name[:-1] if q == 'm' else name
    r = NOTE[root] + 12 * (o + 1); return [r, r + (3 if q == 'm' else 4), r + 7]
CH = ['Dm', 'Dm', 'Dm', 'Dm', 'Bb', 'F', 'C', 'Dm', 'Bb', 'A', 'Gm', 'Bb', 'A', 'Dm', 'Bb', 'F', 'C', 'Bb', 'Gm', 'A', 'Dm', 'Bb', 'C', 'D']
FULLB = set(range(14, 18)) | set(range(21, 24))
for b, c in enumerate(CH, 1):
    nt = ch3(c, 3); r2 = ch3(c, 2)[0]
    # choir: always there, wider and louder in the big sections
    cv = .2 if b <= 3 else .26 if b in FULLB else .2
    for k, x in enumerate(nt): add(choir(x + 12 * (k == 0), BAR * (1.6 if b == 24 else 1.0), cv), T16(b), (-.5, 0, .5)[k])
    if b in (18, 19, 20):                                    # the misty interlude: harp arpeggios, no ostinato
        for k, x in enumerate([nt[0], nt[1], nt[2], nt[0] + 12, nt[1] + 12, nt[2], nt[1], nt[0] + 12]): add(harp(x + 12, .22), T16(b, k), .3)
        add(bass(r2, BAR, .2), T16(b)); continue
    if b <= 3:
        add(bass(r2, BAR, .3), T16(b)); continue
    # the driving ostinato: low strings in sixteenths through the overdrive, accents on the beat
    pat = [r2 + 12, r2 + 12, r2 + 12, r2 + 12, r2 + 15 if c.endswith('m') else r2 + 16, r2 + 15 if c.endswith('m') else r2 + 16, r2 + 14, r2 + 14] if b < 24 else [r2 + 12] * 8
    for k, x in enumerate(pat): addd(strings(x, E16 * .8, .26 if k % 4 == 0 else .18), T16(b, k), -.2)
    add(bass(r2, E16 * 3.5, .36), T16(b)); add(bass(r2, E16 * 3.5, .3), T16(b, 4))
    if b in FULLB or b >= 11:                                # trombones: the chord, low and overdriven
        for x in (nt[0] - 12, nt[2] - 12): addd(brass(x, BAR * .95, .2), T16(b), .2)
# horn call in the hook: slow, rising, answered
for b, k, l, nn, vv in [(1, 0, 4, 'D4', .45), (1, 4, 4, 'A4', .5), (2, 0, 6, 'D5', .55), (2, 6, 2, 'E5', .45), (3, 0, 4, 'F5', .6), (3, 4, 4, 'E5', .55)]:
    add(horn(m(nn), l * E16, vv), T16(b, k), .1)
A = [(4, 0, 4, 'D5'), (4, 4, 2, 'A4'), (4, 6, 2, 'D5'), (5, 0, 6, 'F5'), (5, 6, 2, 'E5'), (6, 0, 4, 'A4'), (6, 4, 2, 'C5'), (6, 6, 2, 'F5'), (7, 0, 8, 'E5'),
     (8, 0, 4, 'D5'), (8, 4, 4, 'F5'), (9, 0, 6, 'G5'), (9, 6, 2, 'F5'), (10, 0, 6, 'E5'), (10, 6, 2, 'C#5'),
     (11, 0, 4, 'Bb4'), (11, 4, 4, 'D5'), (12, 0, 4, 'F5'), (12, 4, 4, 'D5'), (13, 0, 4, 'E5'), (13, 4, 4, 'A5')]
FULL = [(14, 0, 4, 'D5'), (14, 4, 2, 'A4'), (14, 6, 2, 'D5'), (15, 0, 6, 'F5'), (15, 6, 2, 'G5'), (16, 0, 4, 'A5'), (16, 4, 4, 'C6'), (17, 0, 6, 'G5'), (17, 6, 2, 'E5')]
MIST = [(18, 0, 8, 'D5'), (19, 0, 4, 'Bb4'), (19, 4, 4, 'D5'), (20, 0, 8, 'C#5')]
END = [(21, 0, 4, 'D5'), (21, 4, 4, 'F5'), (22, 0, 4, 'F5'), (22, 4, 4, 'D5'), (23, 0, 4, 'E5'), (23, 4, 4, 'G5'), (24, 0, 10, 'F#5')]
for b, k, l, nn in A: add(horn(m(nn), l * E16 * .97, .42 if b < 11 else .48), T16(b, k), .15)
for b, k, l, nn in FULL + END:
    add(brass(m(nn), l * E16 * .97, .42), T16(b, k), .15); add(horn(m(nn) - 12, l * E16 * .97, .4), T16(b, k), -.1)
    addd(brass(m(nn) - 24, l * E16 * .97, .16), T16(b, k))
for b, k, l, nn in MIST: add(horn(m(nn), l * E16 * .97, .32), T16(b, k), .1)
add(brass(m('A4'), BAR * 1.4, .28), T16(24)); add(brass(m('D4'), BAR * 1.4, .28), T16(24), -.2)
# drums
for b in range(1, 4):
    add(taiko(.25 + .1 * b), T16(b)); add(taiko(.18 + .08 * b), T16(b, 4))
for k in range(16): add(timp(m('D2'), .1 + .35 * k / 16), T16(3) + k * BAR / 16)
add(cym(.22, 1.4, BAR * .9), T16(3) + BAR * .1)
for b in range(4, 25):
    if b in (18, 19, 20): add(timp(m('D2'), .3), T16(b)); continue
    if b == 24: add(taiko(1.0, 55), T16(b)); add(timp(m('D2'), .8), T16(b)); add(cym(.4, 2.6), T16(b)); continue
    big = b in FULLB
    for k, vv in ((0, 1.0), (3, .55), (4, .8), (6, .6)): add(taiko((.75 if big else .6) * vv), T16(b, k))
    add(snare(.26 if big else .18, .12), T16(b, 4))
    if big: add(snare(.1, .05), T16(b, 7))
    if b in (4, 14, 21): add(cym(.38, 2.0), T16(b))
for k in range(16): add(snare(.05 + .25 * k / 16, .05), T16(13) + k * BAR / 16)
add(cym(.2, .2, BAR * .95), T16(13) + BAR * .05); add(cym(.18, .2, BAR * .95), T16(20) + BAR * .05)
for k in range(8): add(timp(m('D2'), .45 + .07 * k), T16(23, 4) + k * E16 / 2)
# the overdrive: drive, soft clip, a cabinet-like EQ (low cut, mid push, high cut), into the mix
d = hp(drv.T, 90).T; d = np.tanh(d * 5.5) * .5; d = lp(d.T, 3800).T + .35 * bp(d.T, 700, 1300).T
mix += d * .9
# SNES-style echo, a soft top end, master
dl = int(.31 * SR); bb = np.zeros(dl + 1); bb[dl] = 1; aa = np.zeros(dl + 1); aa[0] = 1; aa[dl] = -.42
echo = np.stack([lp(lfilter(bb, aa, mix[:, c]), 3200) for c in range(2)], 1)
out = mix + .3 * echo[:, ::-1]; out = lp(out.T, 11000).T
n = int(BAR * NB * SR); out = out[:n]; fo = int(1.4 * SR); out[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.3
out = np.tanh(out / np.abs(out).max() * 1.5) / np.tanh(1.5) * .89
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
print('ok', n / SR)
