"""Dec 11: one original adventure theme for the «aprende jugando» promo, in a 16-bit (SNES-style) orchestral sound:
6/8 at 100 dotted-quarter beats per minute (a bar = 1.2 s), D minor, 24 bars = 28.8 s, cut to the video's scenes:
bars 1-3 hook (low strings, horn call, timpani roll) · 4-13 the three steps (galloping strings, brass theme, build)
· 14-17 «amutumu!» (full theme, relative major) · 18-20 exploring (pizzicato and flute, a lighter jig)
· 21-24 end card (last statement, D major close). All melodies are new.
usage: python3 adventure.py out.wav"""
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

def chord_notes(name, oct_=3):
    root, q = name[:-1] if name[-1] in 'mM' else name, 'm' if name.endswith('m') else 'M'
    r = NOTE[root] + 12 * (oct_ + 1); return [r, r + (3 if q == 'm' else 4), r + 7]
CH = ['Dm', 'Dm', 'A', 'Dm', 'Bb', 'F', 'A', 'Dm', 'Gm', 'A', 'Bb', 'C', 'A', 'F', 'C', 'Dm', 'Bb', 'Dm', 'F', 'C', 'Bb', 'C', 'D', 'D']
# ---- strings: sustained pads, and from bar 4 the galloping 6/8 ostinato (root on 1, chord tones on 3 and 4, root on 6) ----
for b, c in enumerate(CH, 1):
    nt = chord_notes(c, 3)
    if b <= 3:
        for k, x in enumerate(nt): add(strings(x, BAR, .16), T(b), (-.4, 0, .4)[k])
        continue
    if b in (18, 19, 20):                                   # the lighter jig: pizzicato instead of bowed strings
        for e8, x in ((0, nt[0]), (2, nt[1] + 12), (3, nt[2]), (5, nt[1] + 12)): add(pizz(x, .5), T(b, e8), -.3)
        add(strings(nt[0] - 12 + 12, BAR, .07), T(b), .3)
        continue
    for e8, x, vv in ((0, nt[0], .2), (1, nt[2], .12), (2, nt[1] + 12, .14), (3, nt[0], .18), (4, nt[2], .12), (5, nt[1] + 12, .14)):
        add(strings(x, E8 * .9, vv), T(b, e8), -.35)
    for k, x in enumerate(nt): add(strings(x + 12, BAR, .07), T(b), .35)
# ---- bass ----
for b, c in enumerate(CH, 1):
    r = chord_notes(c, 2)[0]
    if b <= 3: add(bass(r, BAR, .32), T(b)); continue
    if b == 24: add(bass(r, BAR * 1.6, .36), T(b)); continue
    add(bass(r, E8 * 2.6, .34), T(b)); add(bass(r + (7 if b % 2 else 12), E8 * 2.6, .28), T(b, 3))
# ---- horn call in the hook: a rising fifth and octave, answered ----
for b, e8, l, nn, vv in [(1, 0, 3, 'D4', .5), (1, 3, 3, 'A4', .55), (2, 0, 5, 'D5', .6), (3, 0, 2, 'C#5', .55), (3, 2, 1, 'D5', .5), (3, 3, 3, 'E5', .6)]:
    add(horn(m(nn), l * E8, vv), T(b, e8), .1)
# ---- the theme (brass), phrase A bars 4-7, A' 8-10, build 11-13, full statement 14-17, last call 21-24 ----
A = [(4, 0, 3, 'D5'), (4, 3, 2, 'A4'), (4, 5, 1, 'D5'), (5, 0, 2, 'F5'), (5, 2, 1, 'E5'), (5, 3, 3, 'D5'),
     (6, 0, 2, 'C5'), (6, 2, 1, 'D5'), (6, 3, 2, 'F5'), (6, 5, 1, 'A5'), (7, 0, 6, 'E5'),
     (8, 0, 3, 'D5'), (8, 3, 2, 'A4'), (8, 5, 1, 'D5'), (9, 0, 2, 'G5'), (9, 2, 1, 'F5'), (9, 3, 3, 'D5'), (10, 0, 4, 'E5'), (10, 4, 1, 'C#5'), (10, 5, 1, 'E5'),
     (11, 0, 3, 'F5'), (11, 3, 3, 'D5'), (12, 0, 3, 'G5'), (12, 3, 3, 'E5'), (13, 0, 3, 'A5'), (13, 3, 2, 'G5'), (13, 5, 1, 'E5')]
FULL = [(14, 0, 3, 'A5'), (14, 3, 2, 'F5'), (14, 5, 1, 'A5'), (15, 0, 2, 'C6'), (15, 2, 1, 'Bb5'), (15, 3, 3, 'G5'),
        (16, 0, 2, 'F5'), (16, 2, 1, 'G5'), (16, 3, 2, 'A5'), (16, 5, 1, 'D6'), (17, 0, 3, 'C6'), (17, 3, 3, 'A5')]
END = [(21, 0, 3, 'F5'), (21, 3, 2, 'D5'), (21, 5, 1, 'F5'), (22, 0, 3, 'G5'), (22, 3, 2, 'E5'), (22, 5, 1, 'G5'), (23, 0, 6, 'F#5'), (24, 0, 6, 'D5')]
for b, e8, l, nn in A: add(brass(m(nn), l * E8 * .95, .34 if b < 11 else .4), T(b, e8), .15)
for b, e8, l, nn in FULL:
    add(brass(m(nn), l * E8 * .95, .46), T(b, e8), .15); add(brass(m(nn) - 12, l * E8 * .95, .3), T(b, e8), -.15)
for b, e8, l, nn in END:
    add(brass(m(nn), l * E8 * .95 if b < 23 else l * E8 * 1.1, .46), T(b, e8), .15); add(horn(m(nn) - 12, l * E8, .3), T(b, e8), -.15)
add(brass(m('A4'), BAR * 1.9, .3), T(23)); add(brass(m('D4'), BAR * 1.9, .28), T(23), -.2)
# ---- flute over the jig (bars 18-20): a quick dancing line ----
for b, e8, l, nn in [(18, 0, 1, 'A5'), (18, 1, 1, 'D6'), (18, 2, 1, 'C6'), (18, 3, 2, 'A5'), (18, 5, 1, 'F5'),
                     (19, 0, 1, 'C6'), (19, 1, 1, 'A5'), (19, 2, 1, 'F5'), (19, 3, 2, 'A5'), (19, 5, 1, 'C6'),
                     (20, 0, 2, 'E6'), (20, 2, 1, 'D6'), (20, 3, 1, 'C6'), (20, 4, 1, 'Bb5'), (20, 5, 1, 'G5')]:
    add(flute(m(nn), l * E8 * .9, .22), T(b, e8), .25)
# ---- percussion ----
for b in range(1, 4):                                       # timpani roll swelling through the hook
    for k in range(12): add(timp(m('D2'), .08 + .3 * ((b - 1) * 12 + k) / 36), T(b) + k * BAR / 12)
add(cym(.18, 1.4, BAR * .9), T(3) + BAR * .1)
for b in range(4, 25):
    if b in (18, 19, 20):
        add(snare(.14, .06), T(b, 2)); add(snare(.14, .06), T(b, 5)); continue
    if b == 24: add(timp(m('D2'), .9), T(b)); add(cym(.35, 2.4), T(b)); continue
    add(timp(m('D2') if CH[b - 1] in ('Dm', 'D', 'Bb', 'Gm') else m('A1'), .55), T(b)); add(timp(m('A1'), .35), T(b, 3))
    add(snare(.22), T(b, 3)); add(snare(.09, .05), T(b, 5))
    if b in (4, 8, 14, 21): add(cym(.3, 1.8), T(b))
for k in range(18): add(snare(.06 + .2 * k / 18, .05), T(13) + k * BAR / 18)   # the roll into «amutumu!»
add(cym(.16, .2, BAR * .95), T(13) + BAR * .05)
for k in range(6): add(timp(m('D2'), .5 + .1 * k), T(23, 3) + k * E8 / 2)        # last roll into the final D
# ---- SNES-style echo (a lowpassed feedback delay), a gentle master, write ----
d = int(.27 * SR); bb = np.zeros(d + 1); bb[d] = 1; aa = np.zeros(d + 1); aa[0] = 1; aa[d] = -.38
echo = np.stack([lp(lfilter(bb, aa, mix[:, ch]), 3500) for ch in range(2)], 1)
out = mix + .28 * echo[:, ::-1]
out = lp(out.T, 11000).T                                   # the SNES's soft top end
n = int(BAR * NB * SR); out = out[:n]; fo = int(1.2 * SR); out[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 1.3
out = np.tanh(out / np.abs(out).max() * 1.3) / np.tanh(1.3) * .89
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes()); w.close()
print('ok', n / SR)
