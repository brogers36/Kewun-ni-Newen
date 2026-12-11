"""Dec 10, fourth song (for the second trailer): A minor, darker and more mysterious. Exploration rides a pulsing synth
bass and taiko-like toms with no guitars; guitars and a choir-like pad come in for the secret places, half-time and heavy;
then the same breakdown, flashes and title. Built from the third song's script.
Third song: C minor, half-time djent-style syncopated chugs (3-3-2), a blast beat under the bosses,
a breakdown in the challenge. Built from the second song's script.
Second song: E minor, galloping metal riffs, war toms, a sung-sounding lead.
Same 32-bar map as trailer_music.py so it fits the same cut.
Original note: the trailer's music, synthesized: 140 bpm in D minor, 32 bars (54.86 s), cut to the trailer's sections.
bars 0-3 intro (drone, heartbeat, riser) · 4-11 explore (full groove, arpeggios) · 12-21 bosses (double-time drums, brass stabs,
lead) · 22-25 challenge (toms, build, snare roll) · 26-27 silence broken by thunder (the Lan Kewün flashes) · 28-31 title (chord, boom, fade).
usage: python3 trailer_music.py out.wav"""
import sys, numpy as np, wave
SR = 44100; BPM = 140; BEAT = 60 / BPM; BAR = 4 * BEAT; NB = 32; L = int(SR * BAR * NB) + SR * 2
mix = np.zeros((L, 2))
rng = np.random.default_rng(31)
def at(t): return int(t * SR)
def add(sig, t, pan=0., g=1.):
    i = at(t); n = min(len(sig), L - i)
    if n <= 0: return
    mix[i:i + n, 0] += sig[:n] * g * (1 - max(0, pan)); mix[i:i + n, 1] += sig[:n] * g * (1 + min(0, pan))
def env(n, a, d):  # attack / exponential decay, in seconds
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d); return e
def lp(x, c):  # one-pole low-pass, c in (0,1)
    y = np.zeros_like(x); s = 0.
    for i in range(len(x)): s += c * (x[i] - s); y[i] = s
    return y
def hz(n): return 440 * 2 ** ((n - 69) / 12)
NOTE = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
def m(s): return NOTE[s[:-1]] + 12 * (int(s[-1]) + 1)
def saw(f, n, det=0.):
    t = np.arange(n) / SR; o = 0
    for d in ((-det, 0, det) if det else (0,)): o = o + 2 * ((t * f * (1 + d)) % 1) - 1
    return o / (3 if det else 1)
def sq(f, n, duty=.5): t = np.arange(n) / SR; return np.where((t * f) % 1 < duty, 1., -1.)
def kick(g=1.):
    n = int(.32 * SR); t = np.arange(n) / SR; f = 45 + 110 * np.exp(-t / .045); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env(n, .001, .16) * g + rng.standard_normal(n) * env(n, .0005, .004) * .3
def snare(g=1.):
    n = int(.24 * SR); t = np.arange(n) / SR; nz = rng.standard_normal(n); nz = nz - lp(nz, .08)
    return (nz * env(n, .001, .07) * .8 + np.sin(2 * np.pi * 185 * t) * env(n, .001, .05) * .6) * g
def hat(g=1., d=.03):
    n = int(.12 * SR); nz = rng.standard_normal(n); nz = nz - lp(nz, .5); return nz * env(n, .0005, d) * g
def tom(f0, g=1.):
    n = int(.5 * SR); t = np.arange(n) / SR; f = f0 * (1 + .6 * np.exp(-t / .05)); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env(n, .002, .22) * g
def boom(g=1., d=1.6):
    n = int(d * 1.5 * SR); t = np.arange(n) / SR; f = 32 + 60 * np.exp(-t / .12); ph = 2 * np.pi * np.cumsum(f) / SR
    nz = lp(rng.standard_normal(n), .02) * 4
    return (np.sin(ph) * .9 + nz * .35) * env(n, .003, d * .5) * g
def riser(dur, g=1.):
    n = int(dur * SR); t = np.arange(n) / SR; nz = rng.standard_normal(n)
    out = np.zeros(n); c = .01; s = 0.
    for i in range(n): c = .01 + .5 * (i / n) ** 2; s += c * (nz[i] - s); out[i] = s
    return out * (t / dur) ** 2 * g
def pad(notes, dur, g=1., cut=.03):
    n = int(dur * SR); o = sum(saw(hz(x), n, .006) for x in notes) / len(notes)
    e = np.minimum(1, np.arange(n) / (SR * .6)) * np.minimum(1, (n - np.arange(n)) / (SR * .4))
    return lp(o, cut) * e * g
def pluck(f, dur, g=1., cut=.25):
    n = int(dur * SR); return lp(sq(f, n, .3), cut) * env(n, .002, dur * .45) * g
def brass(notes, dur, g=1.):
    n = int(dur * SR); o = sum(saw(hz(x), n, .01) for x in notes) / len(notes)
    t = np.arange(n) / SR; c = .04 + .25 * np.exp(-t / .12)
    y = np.zeros(n); s = 0.
    for i in range(n): s += c[i] * (o[i] - s); y[i] = s
    return y * env(n, .01, dur * .8) * g
def bassnote(note, dur, g=1.):
    n = int(dur * SR); return lp(saw(hz(note), n), .09) * env(n, .003, dur * .9) * g


# Dec 10 (Brandon): heavier, more metal: distorted power-chord guitars (double-tracked, panned), palm-muted chugs,
# double-kick, and a ringing open chord on the title.
def hp(x, c): return x - lp(x, c)
def guitar(root, dur, mute=False, g=1.):
    n = int(dur * SR); f = hz(root); o = 0
    for k, mul in enumerate((1, 1.4983, 2)):           # root, fifth, octave
        o = o + saw(f * mul, n, .004) * (1, .8, .6)[k]
    e = env(n, .002, .055 if mute else dur * .9)
    x = np.tanh(o * e * (9 if not mute else 6)) * (e ** .3)
    x = lp(x, .10 if mute else .16); x = hp(x, .01)
    return x * g
def chug(root, t, dur, mute, g):
    add(guitar(root, dur, mute, g), t, -.6); add(guitar(root, dur, mute, g * .95), t + .012, .6)

PROG = [('A1', ['A3', 'C4', 'E4']), ('F1', ['F3', 'A3', 'C4']), ('G1', ['G3', 'B3', 'D4']), ('E1', ['E3', 'G#3', 'B3'])]
ARP = [0, 12, 3, 12, 7, 12, 3, 12]
def bar_t(b): return b * BAR
# intro: drone and heartbeat, riser into bar 4
add(pad([m('A1'), m('E2'), m('A2')], 4 * BAR + .5, .45, .02), 0)
for q in range(16): add(pluck(hz(m('A4') + [0, 7, 12, 15][q % 4] + (3 if q >= 8 else 0)), BEAT * .9, .12, .2), q * BEAT, .4 if q % 2 else -.4)
for b in range(4):
    add(tom(65, .9), bar_t(b)); add(tom(65, .55), bar_t(b) + BEAT * .5); add(tom(90, .7), bar_t(b) + 2 * BEAT)
    if b >= 2:
        for q in (2.5, 3, 3.5): add(tom(110, .5), bar_t(b) + q * BEAT)
add(riser(BAR * 1.0, .35), bar_t(3))
for b in (2, 3): chug(m('A1'), bar_t(b), BAR, False, .16 + .08 * (b - 2))
add(boom(1., 1.4), bar_t(4))
# groove sections
for b in range(4, 26):
    root, ch = PROG[(b - 4) % 4]; t0 = bar_t(b); sec = 'exp' if b < 12 else ('boss' if b < 22 else 'ch')
    rn = m(root)
    if sec in ('exp', 'boss'):
        if sec == 'exp':
            for q in (0, 1.5, 2, 3, 3.5): add(tom(62 if q in (0, 2) else 88, .85), t0 + q * BEAT)
        else:
            for q in (0, .75, 2.5): add(kick(1.), t0 + q * BEAT)
        if sec == 'boss':
            pass
        for q in ((1, 3) if sec == 'exp' else (2,)): add(snare(.5 if sec == 'exp' else 1.), t0 + q * BEAT, .05)
        for q in range(8): add(hat(.32 if q % 2 else .2), t0 + q * BEAT / 2, .3)
        if sec == 'boss':
            for q in range(16): add(hat(.14, .015), t0 + q * BEAT / 4, -.3)
        for q in range(16): add(bassnote(rn + 12 + (7 if q % 4 == 3 else 0), BEAT / 4, .45), t0 + q * BEAT / 4)
        if sec == 'boss':
            for q in (0, 3, 6, 10): chug(rn + 12, t0 + q * BEAT / 4, BEAT * (.7 if q < 10 else 1.4), False, .23)
            for q in (1, 2, 4, 5, 7, 8, 9): chug(rn + 12, t0 + q * BEAT / 4, BEAT / 4, True, .14)
            add(pad([m(x) + 12 for x in ch] + [m(ch[0]) + 24], BAR, .2, .05), t0)
        for q in range(16 if sec == 'boss' else 8):
            st = BEAT / (4 if sec == 'boss' else 2); nt = m(ch[0]) + ARP[q % 8] + (12 if sec == 'boss' else 0)
            add(pluck(hz(nt), st * .95, .11), t0 + q * st, .45 if q % 2 else -.45)
        add(pad([m(x) for x in ch], BAR, .22, .03), t0)
        if sec == 'boss':
            for q in (0, 2): add(brass([m(x) + 12 for x in ch] + [m(ch[0])], BEAT * 1.6, .32), t0 + q * BEAT)
            LEAD = [[12, 0, 0, 0, 15, 0, 14, 0], [12, 0, 0, 0, 8, 0, 0, 0], [10, 0, 0, 0, 14, 0, 17, 0], [16, 0, 0, 0, 0, 0, 0, 0]][(b - 12) % 4]
            for q, v in enumerate(LEAD):
                if v:
                    nn = int(BEAT * SR) - 200; tt_ = np.arange(nn) / SR; fv = hz(m('A4') + v - 12) * (1 + .006 * np.sin(2 * np.pi * 6 * tt_) * np.minimum(1, tt_ / .15))
                    ld = np.tanh(3 * (2 * ((np.cumsum(fv) / SR) % 1) - 1)); add(lp(ld, .2) * env(nn, .01, .5) * .13, t0 + q * BEAT / 2, .1)
    else:  # challenge: toms, held chord, build
        k = b - 22
        for q in (0, 1.5, 3): add(tom(60, 1.), t0 + q * BEAT); add(kick(1.), t0 + q * BEAT); chug(rn + 12, t0 + q * BEAT, BEAT * 1.2, False, .26)
        add(snare(1.), t0 + 2 * BEAT)
        if k >= 2:
            for q in range(8): add(tom(130, .5), t0 + q * BEAT / 2 + BEAT / 4, .3)
        add(brass([m(x) for x in ch] + [m(ch[0]) - 12], BAR * .98, .36), t0)
        pass   # breakdown: only the three heavy hits and the snare on 3
        add(bassnote(rn, BAR, .6), t0)
        if k == 3:
            for q in range(16): add(snare(.3 + .6 * q / 16), t0 + q * BEAT / 4, .05)
            add(riser(BAR, .5), t0)
        if k == 0: add(boom(.8, 1.0), t0)
# the flashes: silence, thunder at each glimpse of Lan Kewün
for tt, g in ((bar_t(26) + .43, .9), (bar_t(26) + 1.03, .8), (bar_t(26) + 1.73, 1.2)):
    add(boom(g, 1.3), tt); add(lp(rng.standard_normal(int(.8 * SR)), .3) * env(int(.8 * SR), .001, .2) * .5 * g, tt)
add(pad([m('A1'), m('A#1')], 2 * BAR, .35, .015), bar_t(26))
# title: one big chord and a last boom, long fade
add(boom(1.3, 2.4), bar_t(28)); add(kick(1.), bar_t(28))
add(brass([m('A2'), m('E3'), m('A3'), m('C4'), m('E4')], BAR * 2.2, .5), bar_t(28))
chug(m('A1'), bar_t(28), BAR * 3, False, .32)
add(pad([m('A1'), m('E2'), m('A2'), m('C3')], BAR * 4, .4, .02), bar_t(28))
for b in (29, 30):
    for q in range(4): add(kick(.5 * (31 - b) / 2), bar_t(b) + q * BEAT)
N_ = int(bar_t(32) * SR); mix = mix[:N_]
fade = np.ones(N_); fo = int(BAR * 1.2 * SR); fade[-fo:] = np.linspace(1, 0, fo); mix *= fade[:, None]
mix = np.tanh(mix * 1.1); mix /= np.abs(mix).max() / .89
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix * 32767).astype(np.int16).tobytes()); w.close(); print('seconds', N_ / SR)
