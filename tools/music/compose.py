#!/usr/bin/env python3
"""심연의 계단 배경음악 렌더러.

실제 악기 샘플(tonejs-instruments, MIT)을 음높이 변환해 악보대로 배치하고
리버브·루프 처리 후 assets/bgm/<이름>.mp3로 저장한다.

사용: python3 tools/music/compose.py <샘플폴더(node_modules)> [트랙명...]
"""
import os, re, sys, subprocess, json
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt

SR = 44100
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'assets', 'bgm')
SAMPLES = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/music/node_modules'
RNG = np.random.default_rng(7)

PC = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def midi(name):
    m = re.fullmatch(r'([A-G])(s|#|b)?(-?\d)', name)
    p = PC[m.group(1)] + (1 if m.group(2) in ('s', '#') else -1 if m.group(2) == 'b' else 0)
    return 12 * (int(m.group(3)) + 1) + p


def N(s):
    """'D3 F3 A3' -> [50,53,57]"""
    return [midi(x) for x in s.split()]


# ---------------- 샘플러 ----------------
_cache = {}


def load(inst):
    if inst in _cache:
        return _cache[inst]
    d = os.path.join(SAMPLES, f'tonejs-instrument-{inst}-mp3')
    bank = {}
    for f in sorted(os.listdir(d)):
        m = re.fullmatch(r'([A-G]s?\d)\.mp3', f)
        if not m:
            continue
        raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(d, f), '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                             capture_output=True, check=True).stdout
        a = np.frombuffer(raw, dtype=np.float32).copy()
        nz = np.nonzero(np.abs(a) > 0.004)[0]
        if len(nz):
            a = a[max(0, nz[0] - 40):]
        pk = np.max(np.abs(a)) or 1
        bank[midi(m.group(1))] = a / pk
    _cache[inst] = bank
    return bank


class Track:
    def __init__(self, seconds, tail=7.0):
        self.L = int(seconds * SR)
        n = self.L + int(tail * SR)
        self.bus = {}  # 이름 -> (stereo array, send)
        self.n = n

    def ch(self, name, send=0.35, lp=None, hp=None):
        if name not in self.bus:
            self.bus[name] = {'a': np.zeros((2, self.n), np.float32), 'send': send, 'lp': lp, 'hp': hp}
        return self.bus[name]['a']

    def note(self, bus, inst, m, t, dur, vel=0.8, pan=0.0, att=0.006, rel=0.25, hum=0.012, detune=0.0):
        bank = load(inst)
        src = min(bank, key=lambda k: abs(k - m))
        s = bank[src]
        ratio = 2 ** ((m - src + detune) / 12)
        t = t + RNG.normal(0, hum) if hum else t
        t = max(0.0, t)
        vel = float(np.clip(vel * (1 + RNG.normal(0, 0.06)), 0.05, 1.2))
        want = int((dur + rel) * SR)
        avail = int((len(s) - 2) / ratio)
        ln = min(want, avail)
        if ln <= 8:
            return
        x = np.interp(np.arange(ln) * ratio, np.arange(len(s)), s).astype(np.float32)
        env = np.ones(ln, np.float32)
        a = max(1, int(att * SR))
        env[:a] = np.linspace(0, 1, a)
        hold = min(ln, int(dur * SR))
        r = ln - hold
        if r > 0:
            env[hold:] *= np.exp(-np.linspace(0, 6, r)).astype(np.float32)
        x *= env * vel
        i = int(t * SR)
        if i >= self.n:
            return
        x = x[: self.n - i]
        arr = self.ch(bus)
        g = np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)], np.float32) * 1.41
        arr[:, i:i + len(x)] += g[:, None] * x

    def chord(self, bus, inst, ms, t, dur, vel=0.6, spread=0.5, roll=0.0, **k):
        for j, m in enumerate(ms):
            pan = (j / max(1, len(ms) - 1) - 0.5) * spread
            self.note(bus, inst, m, t + j * roll, dur, vel, pan, **k)

    def add(self, bus, x, t, pan=0.0, gain=1.0):
        i = int(t * SR)
        if i >= self.n:
            return
        x = x[: self.n - i] * gain
        g = np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)], np.float32) * 1.41
        self.ch(bus)[:, i:i + len(x)] += g[:, None] * x

    def mix(self, gains, rev_len=3.0, rev_lp=5000, wet=0.3, pre=0.025, rms_db=-19.0):
        dry = np.zeros((2, self.n), np.float32)
        send = np.zeros((2, self.n), np.float32)
        for k, b in self.bus.items():
            a = b['a'] * gains.get(k, 1.0)
            if b['lp']:
                a = sosfilt(butter(2, b['lp'], 'low', fs=SR, output='sos'), a, axis=1).astype(np.float32)
            if b['hp']:
                a = sosfilt(butter(2, b['hp'], 'high', fs=SR, output='sos'), a, axis=1).astype(np.float32)
            dry += a
            send += a * b['send']
        ir = reverb_ir(rev_len, rev_lp, pre)
        w = np.stack([fftconvolve(send[0], ir[0])[: self.n], fftconvolve(send[1], ir[1])[: self.n]]).astype(np.float32)
        out = dry + w * wet
        out = sosfilt(butter(2, 28, 'high', fs=SR, output='sos'), out, axis=1)
        # 루프: 꼬리를 앞쪽에 겹쳐 이음매 제거
        L = self.L
        tl = self.n - L
        out[:, :tl] += out[:, L:L + tl]
        out = out[:, :L]
        rms = np.sqrt(np.mean(out ** 2))
        out *= 10 ** (rms_db / 20) / max(rms, 1e-9)
        out = np.tanh(out * 1.15) / np.tanh(1.15)
        pk = np.max(np.abs(out))
        if pk > 0.97:
            out *= 0.97 / pk
        return out.astype(np.float32)


def reverb_ir(sec, lp, pre):
    n = int(sec * SR)
    t = np.arange(n) / SR
    ir = []
    for c in range(2):
        r = np.random.default_rng(11 + c)
        x = r.normal(0, 1, n) * np.exp(-6.9 * t / sec)
        # 초기 반사
        for d, g in ((0.011, .5), (0.019, .35), (0.029, .3), (0.041, .22)):
            k = int((d + c * 0.003) * SR)
            x[k] += g * 30
        x = sosfilt(butter(1, lp, 'low', fs=SR, output='sos'), x)
        x = np.concatenate([np.zeros(int(pre * SR)), x])
        ir.append(x / np.sqrt(np.sum(x ** 2)))
    return np.array(ir, np.float32)


# ---------------- 타악기(합성) ----------------
def timpani(f, dur=1.6, vel=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    fr = f * (1 + 0.05 * np.exp(-t * 18))
    ph = 2 * np.pi * np.cumsum(fr) / SR
    body = np.sin(ph) * np.exp(-t * 2.6) + 0.35 * np.sin(ph * 1.5) * np.exp(-t * 5) + 0.18 * np.sin(ph * 1.99) * np.exp(-t * 7)
    nz = RNG.normal(0, 1, n) * np.exp(-t * 40)
    nz = sosfilt(butter(2, [120, 900], 'band', fs=SR, output='sos'), nz)
    x = body * 0.9 + nz * 0.5
    return (x * vel * 0.8).astype(np.float32)


def kick(vel=1.0):
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    fr = 48 + 90 * np.exp(-t * 30)
    x = np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 7)
    return (x * vel).astype(np.float32)


def snare(vel=1.0, dark=False):
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    nz = RNG.normal(0, 1, n) * np.exp(-t * (16 if dark else 22))
    nz = sosfilt(butter(2, [300, 3500 if dark else 7000], 'band', fs=SR, output='sos'), nz)
    tone = np.sin(2 * np.pi * 185 * t) * np.exp(-t * 30)
    return ((nz * 0.7 + tone * 0.5) * vel).astype(np.float32)


def chain(vel=0.5):
    """금속성 잔향(사슬·종 느낌)"""
    n = int(2.5 * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for f, a in ((523, 1), (1187, .6), (1931, .4), (2777, .25), (3910, .15)):
        x += a * np.sin(2 * np.pi * f * t + RNG.uniform(0, 6)) * np.exp(-t * (1.2 + f / 1500))
    return (x * vel * 0.25).astype(np.float32)


def wind(sec, lp=600, vel=0.3):
    n = int(sec * SR)
    x = RNG.normal(0, 1, n)
    x = sosfilt(butter(2, [lp * 0.4, lp], 'band', fs=SR, output='sos'), x)
    t = np.arange(n) / SR
    lfo = 0.55 + 0.45 * np.sin(2 * np.pi * t / 9.0) * np.sin(2 * np.pi * t / 4.3 + 1)
    fade = np.minimum(1, np.minimum(t / 2, (sec - t) / 2))
    return (x * lfo * fade * vel / (np.std(x) + 1e-9) * 0.1).astype(np.float32)


# ======================================================
#  1. 지하 묘지 — D 단조, 63bpm, 16마디
# ======================================================
def crypt():
    bpm = 63
    b = 60 / bpm
    bars = 16
    T = Track(bars * 4 * b, tail=7)
    prog = ['D2 A2 D3 F3 A3', 'C2 A2 D3 F3 A3', 'As1 F2 D3 F3 As3', 'A1 E2 Cs3 E3 A3',
            'G1 D2 G2 As2 D3', 'F1 C2 F2 A2 D3', 'E1 B1 G2 As2 E3', 'A1 E2 G2 Cs3 E3',
            'D2 A2 D3 F3 A3', 'F1 C2 F2 A2 C3', 'G1 D2 G2 As2 D3', 'D2 A2 D3 F3 A3',
            'As1 F2 D3 F3 As3', 'G1 D2 G2 As2 E3', 'A1 E2 Cs3 E3 G3', 'A1 E2 Cs3 E3 A3']
    for i, c in enumerate(prog):
        t0 = i * 4 * b
        ms = N(c)
        # 오르간 저음 패드
        T.chord('organ', 'organ', ms[1:4], t0, 4 * b + 0.15, vel=0.45, spread=0.7, att=0.6, rel=1.2, hum=0.0)
        # 콘트라베이스 지속음
        T.note('bass', 'contrabass', ms[0] + 12, t0, 4 * b, vel=0.55, pan=-0.15, att=0.3, rel=0.9, hum=0)
        # 하프 아르페지오 (마디마다 패턴 변주)
        pat = [0, 2, 3, 4, 3, 2] if i % 2 == 0 else [0, 3, 2, 4, 2, 3]
        arp = [ms[1], ms[2], ms[3], ms[4], ms[4] + 12 if i % 4 == 3 else ms[3] + 12]
        for j in range(6):
            if i < 2 and j % 2:
                continue
            nn = arp[pat[j] % len(arp)] + 12
            T.note('harp', 'harp', nn, t0 + j * (4 * b / 6), b * 1.5, vel=0.42 - 0.04 * (j % 3), pan=0.35 - j * 0.1, rel=1.5)
    # 첼로 선율 (9~16마디), 클라리넷 대선율 (5~8마디)
    mel = [('A3', 0, 1.5), ('D4', 1.5, .5), ('F4', 2, 1), ('E4', 3, 1),
           ('D4', 4, 2), ('C4', 6, 1), ('A3', 7, 1),
           ('As3', 8, 1.5), ('A3', 9.5, .5), ('G3', 10, 1), ('F3', 11, 1),
           ('E3', 12, 3), ('Cs3', 15, 1),
           ('D3', 16, 1), ('F3', 17, 1), ('A3', 18, 1.5), ('D4', 19.5, .5),
           ('F4', 20, 2), ('E4', 22, 1), ('D4', 23, 1),
           ('Cs4', 24, 2), ('E4', 26, 1), ('A3', 27, 1),
           ('D4', 28, 3.5)]
    for nm, s, d in mel:
        T.note('cello', 'cello', midi(nm), 32 * b + s * b, d * b + 0.05, vel=0.7, pan=-0.2, att=0.09, rel=0.7, hum=0.02)
    cl = [('F4', 0, 2), ('E4', 2, 2), ('D4', 4, 3), ('Cs4', 7, 1), ('D4', 8, 2), ('F4', 10, 1), ('A4', 11, 1),
          ('G4', 12, 2), ('F4', 14, 1), ('E4', 15, 1)]
    for nm, s, d in cl:
        T.note('cl', 'clarinet', midi(nm), 16 * b + s * b, d * b, vel=0.42, pan=0.3, att=0.08, rel=0.6, hum=0.02)
    # 사슬 울림, 바람
    for bar in (0, 7, 12):
        T.add('fx', chain(0.35), bar * 4 * b + 2.2 * b, pan=0.6 if bar % 2 else -0.6)
    T.add('air', wind(T.L / SR + 3, 500, 0.5), 0)
    T.ch('fx', send=0.8)
    T.ch('air', send=0.4)
    T.bus['organ']['lp'] = 2200
    T.bus['harp']['send'] = 0.55
    return T.mix({'organ': 0.55, 'bass': 0.6, 'harp': 0.55, 'cello': 0.8, 'cl': 0.5, 'fx': 0.5, 'air': 0.6},
                 rev_len=3.8, rev_lp=4200, wet=0.42, rms_db=-21)


# ======================================================
#  2. 독안개 늪 — E 프리지안, 76bpm, 20마디
# ======================================================
def swamp():
    bpm = 76
    b = 60 / bpm
    bars = 20
    T = Track(bars * 4 * b, tail=6)
    # 바순 스타카토 오스티나토 (E-F-E-G#? 프리지안 b2)
    ost = [('E2', 0), ('E2', 1.5), ('F2', 2), ('E2', 3), ('B1', 3.5)]
    ost2 = [('E2', 0), ('G2', 1), ('F2', 1.5), ('E2', 2.5), ('D2', 3)]
    pads = ['E2 B2 G3', 'E2 B2 G3', 'F2 C3 A3', 'E2 B2 G3', 'D2 A2 F3', 'C2 G2 E3', 'F2 C3 Gs3', 'E2 B2 Gs3']
    for bar in range(bars):
        t0 = bar * 4 * b
        o = ost if bar % 4 != 3 else ost2
        if bar >= 2:
            for nm, s in o:
                T.note('bsn', 'bassoon', midi(nm) + 12, t0 + s * b, b * 0.32, vel=0.75 if s == 0 else 0.55, pan=-0.3, rel=0.12, hum=0.015)
        # 하모니움 패드: 2마디마다
        if bar % 2 == 0:
            ms = N(pads[(bar // 2) % len(pads)])
            T.chord('pad', 'harmonium', ms, t0, 8 * b, vel=0.38, spread=0.8, att=1.2, rel=1.5, hum=0, detune=0)
            T.chord('pad', 'harmonium', ms, t0 + 0.03, 8 * b, vel=0.2, spread=-0.8, att=1.4, rel=1.5, hum=0, detune=0.12)
        # 첼로 피치카토 느낌 낮은 응답
        if bar % 2 == 1 and bar > 3:
            T.note('vc', 'cello', midi('E2'), t0 + 2.5 * b, 0.12, vel=0.6, pan=0.2, rel=0.1)
            T.note('vc', 'cello', midi('F2'), t0 + 3 * b, 0.12, vel=0.5, pan=0.2, rel=0.1)
    # 클라리넷: 반음계로 미끄러지는 선율 (5~12마디), 플루트 응답 (13~20)
    mel = [('B3', 0, 1.5), ('C4', 1.5, .5), ('B3', 2, 1), ('As3', 3, .5), ('A3', 3.5, .5),
           ('G3', 4, 2), ('Gs3', 6, 1), ('A3', 7, 1),
           ('B3', 8, 1), ('E4', 9, 1.5), ('Ds4', 10.5, .5), ('D4', 11, 1),
           ('C4', 12, 3), ('B3', 15, 1),
           ('G4', 16, 1), ('F4', 17, .5), ('E4', 17.5, .5), ('D4', 18, 1), ('C4', 19, 1),
           ('B3', 20, 1.5), ('C4', 21.5, .5), ('As3', 22, 2),
           ('A3', 24, 1), ('Gs3', 25, 1), ('A3', 26, .5), ('B3', 26.5, .5), ('C4', 27, 1),
           ('B3', 28, 4)]
    for nm, s, d in mel:
        T.note('cl', 'clarinet', midi(nm), 16 * b + s * b, d * b, vel=0.6, pan=0.15, att=0.05, rel=0.4, hum=0.02)
    fl = [('E5', 0, 3), ('F5', 3, 1), ('E5', 4, 2), ('C5', 6, 2), ('B4', 8, 3), ('C5', 11, .5), ('B4', 11.5, .5),
          ('A4', 12, 4), ('Gs4', 16, 2), ('A4', 18, 1), ('B4', 19, 1), ('C5', 20, 2), ('B4', 22, 2), ('E4', 24, 6)]
    for nm, s, d in fl:
        T.note('fl', 'flute', midi(nm), 48 * b + s * b, d * b, vel=0.35, pan=-0.4, att=0.12, rel=0.8, hum=0.02)
    # 물방울(하프 고음 단발), 낮은 바람
    for k in range(18):
        tt = RNG.uniform(0, T.L / SR - 1)
        T.note('drip', 'harp', int(RNG.choice(N('E6 B6 F6 G6'))), tt, 0.1, vel=0.22, pan=RNG.uniform(-.8, .8), rel=0.8)
    T.add('air', wind(T.L / SR + 3, 350, 0.6), 0)
    T.ch('air', send=0.3)
    T.bus['pad']['lp'] = 1800
    T.bus['drip']['send'] = 0.9
    return T.mix({'bsn': 0.55, 'pad': 0.5, 'vc': 0.5, 'cl': 0.6, 'fl': 0.55, 'drip': 0.45, 'air': 0.7},
                 rev_len=2.8, rev_lp=3000, wet=0.38, rms_db=-21)


# ======================================================
#  3. 용암 동굴 — C 단조(하모닉), 92bpm, 24마디
# ======================================================
def lava():
    bpm = 92
    b = 60 / bpm
    bars = 24
    T = Track(bars * 4 * b, tail=5)
    roots = ['C2', 'C2', 'Gs1', 'G1', 'C2', 'C2', 'Ds2', 'G1',
             'F1', 'F1', 'C2', 'C2', 'Gs1', 'As1', 'G1', 'G1',
             'C2', 'C2', 'Gs1', 'G1', 'F1', 'Gs1', 'G1', 'G1']
    for bar in range(bars):
        t0 = bar * 4 * b
        r = midi(roots[bar])
        # 오스티나토: 8분음표 근음 + 옥타브 + b2 장식
        pat = [0, 0, 12, 0, 1, 0, 12, 0] if bar % 2 == 0 else [0, 0, 12, 0, 3, 1, 0, -1]
        for j, iv in enumerate(pat):
            if True:
                T.note('ost', 'cello', r + 12 + iv, t0 + j * b / 2, b * 0.4, vel=0.75 if j % 4 == 0 else 0.55, pan=-0.25, rel=0.08, hum=0.008)
        for j in (0, 3, 4, 7) if bar >= 4 else (0, 4):
            T.note('tuba', 'tuba', r + (0 if r >= midi('F1') else 12), t0 + j * b / 2, b * 0.45, vel=0.7, pan=0.1, rel=0.12, hum=0.008)
        # 팀파니
        T.add('timp', timpani(440 * 2 ** ((r - 69) / 12) * 2, 1.6, 0.9 if bar % 4 == 0 else 0.6), t0, pan=0.0)
        if bar >= 8:
            T.add('timp', timpani(440 * 2 ** ((r - 69) / 12) * 2, 1.0, 0.45), t0 + 2.5 * b)
            T.add('timp', timpani(440 * 2 ** ((r - 69) / 12) * 2, 1.0, 0.55), t0 + 3 * b)
        # 금관 화음 찌르기
        if bar >= 4 and bar % 2 == 1:
            q = r + 24
            ch = [q, q + 3, q + 7] if roots[bar] not in ('G1',) else [q, q + 4, q + 7]
            T.chord('brass', 'trombone', [x - 12 for x in ch], t0 + 1.5 * b, b * 0.6, vel=0.7, spread=0.6, rel=0.25)
            T.chord('brass', 'trombone', [x - 12 for x in ch], t0 + 2 * b, b * 1.6, vel=0.6, spread=0.6, rel=0.4)
    # 호른 선율 (9~24마디)
    mel = [('G3', 0, 2), ('C4', 2, 1), ('D4', 3, 1), ('Ds4', 4, 3), ('D4', 7, 1),
           ('C4', 8, 2), ('Gs3', 10, 2), ('G3', 12, 4),
           ('F3', 16, 1.5), ('G3', 17.5, .5), ('Gs3', 18, 2), ('C4', 20, 2), ('B3', 22, 2),
           ('C4', 24, 4), ('D4', 28, 2), ('B3', 30, 2),
           ('Ds4', 32, 2), ('F4', 34, 1), ('Ds4', 35, 1), ('D4', 36, 3), ('C4', 39, 1),
           ('Gs3', 40, 2), ('As3', 42, 2), ('B3', 44, 2), ('D4', 46, 2),
           ('C4', 48, 4), ('G3', 52, 4), ('Gs3', 56, 2), ('B3', 58, 2), ('C4', 60, 4)]
    for nm, s, d in mel:
        T.note('horn', 'french-horn', midi(nm), 32 * b + s * b, d * b, vel=0.75, pan=0.3, att=0.06, rel=0.5, hum=0.015)
        if s >= 32:
            T.note('horn2', 'trombone', midi(nm) - 12, 32 * b + s * b, d * b, vel=0.45, pan=-0.35, att=0.06, rel=0.4, hum=0.015)
    T.add('air', wind(T.L / SR + 3, 220, 0.9), 0)
    T.ch('air', send=0.2)
    T.bus['ost']['send'] = 0.2
    T.bus['timp']['send'] = 0.35
    return T.mix({'ost': 0.6, 'tuba': 0.55, 'timp': 0.75, 'brass': 0.5, 'horn': 0.65, 'horn2': 0.45, 'air': 0.8},
                 rev_len=2.2, rev_lp=3500, wet=0.3, rms_db=-19)


# ======================================================
#  4. 얼음 심연 — F# 단조(도리안), 56bpm, 16마디
# ======================================================
def ice():
    bpm = 56
    b = 60 / bpm
    bars = 16
    T = Track(bars * 4 * b, tail=8)
    prog = ['Fs2 Cs3 Fs3 A3 Cs4', 'D2 A2 Fs3 A3 E4', 'B1 Fs2 D3 Fs3 Cs4', 'Cs2 Gs2 E3 Gs3 B3',
            'Fs2 Cs3 Fs3 A3 Cs4', 'E2 B2 Gs3 B3 Ds4', 'D2 A2 Fs3 A3 Cs4', 'Cs2 Gs2 F3 Gs3 Cs4',
            'B1 Fs2 D3 Fs3 A3', 'D2 A2 E3 Fs3 A3', 'Fs2 Cs3 E3 A3 Cs4', 'E2 B2 Ds3 Gs3 B3',
            'D2 A2 Fs3 A3 E4', 'B1 Fs2 D3 A3 Cs4', 'Cs2 Gs2 E3 Gs3 B3', 'Cs2 Gs2 F3 Gs3 Cs4']
    for i, c in enumerate(prog):
        t0 = i * 4 * b
        ms = N(c)
        # 하프 넓은 아르페지오 16분 셋잇단 느낌
        seq = [ms[0], ms[1], ms[2], ms[3], ms[4], ms[3] + 12, ms[4] + 12 - 12, ms[2] + 12]
        for j, m in enumerate(seq):
            T.note('harp', 'harp', m + (12 if j >= 3 else 0), t0 + j * b / 2, b * 1.2, vel=0.5 - j * 0.03, pan=-0.5 + j * 0.13, rel=2.0, hum=0.01)
        # 바이올린 고음 지속 (조용히)
        T.note('vln', 'violin', ms[4] + 12, t0, 4 * b, vel=0.28, pan=0.4, att=1.4, rel=2.0, hum=0)
        T.note('vln', 'violin', ms[3] + 12, t0 + 0.02, 4 * b, vel=0.22, pan=-0.4, att=1.6, rel=2.0, hum=0)
        # 콘트라베이스 근음 (아주 낮게)
        T.note('bass', 'contrabass', ms[0] + 12, t0, 4 * b, vel=0.4, att=0.8, rel=1.5, hum=0)
    # 실로폰(첼레스타 대용) 반짝임 — 5~8, 13~16 마디
    sp = N('Cs6 E6 Fs6 A6 B6 Cs7')
    for bar in list(range(4, 8)) + list(range(12, 16)):
        for k in range(3):
            T.note('glock', 'xylophone', int(RNG.choice(sp)), bar * 4 * b + RNG.choice([0.5, 1.5, 2.5, 3.25]) * b + k * 0.03, 0.2, vel=0.18, pan=RNG.uniform(-.7, .7), rel=1.2)
    # 플루트 선율 (9~16)
    mel = [('Cs5', 0, 2), ('E5', 2, 1), ('Fs5', 3, 1), ('A5', 4, 3), ('Gs5', 7, 1),
           ('Fs5', 8, 2), ('E5', 10, 1), ('Cs5', 11, 1), ('B4', 12, 4),
           ('A4', 16, 1), ('B4', 17, 1), ('Cs5', 18, 2), ('E5', 20, 2), ('Ds5', 22, 2),
           ('Fs5', 24, 2), ('E5', 26, 2), ('Cs5', 28, 3), ('Gs4', 31, 1)]
    for nm, s, d in mel:
        T.note('fl', 'flute', midi(nm), 32 * b + s * b, d * b, vel=0.5, pan=0.15, att=0.1, rel=1.0, hum=0.02)
    T.add('air', wind(T.L / SR + 3, 2400, 0.35), 0)
    T.ch('air', send=0.6)
    T.bus['harp']['send'] = 0.6
    T.bus['glock']['send'] = 0.9
    T.bus['vln']['send'] = 0.7
    return T.mix({'harp': 0.6, 'vln': 0.5, 'bass': 0.5, 'glock': 0.5, 'fl': 0.6, 'air': 0.5},
                 rev_len=5.5, rev_lp=6500, wet=0.5, rms_db=-21)


# ======================================================
#  5. 보스 — D 단조, 138bpm, 32마디
# ======================================================
def boss():
    bpm = 138
    b = 60 / bpm
    bars = 32
    T = Track(bars * 4 * b, tail=4)
    roots = ['D2', 'D2', 'As1', 'C2', 'D2', 'D2', 'G1', 'A1'] * 4
    for bar in range(bars):
        t0 = bar * 4 * b
        r = midi(roots[bar])
        sec = bar // 8  # 0 도입, 1 본편, 2 클라이맥스, 3 재현
        # 16분 오스티나토 (첼로 + 콘트라베이스)
        pat = [0, 0, 12, 0, 0, 0, 1, 0, 0, 0, 12, 0, 3, 1, 0, 0]
        for j, iv in enumerate(pat):
            acc = 0.85 if j % 4 == 0 else 0.55
            T.note('ost', 'cello', r + 12 + iv, t0 + j * b / 4, b * 0.2, vel=acc, pan=-0.2, rel=0.05, hum=0.004)
            if j % 2 == 0 and sec >= 1:
                T.note('cb', 'contrabass', r + iv % 12, t0 + j * b / 4, b * 0.3, vel=acc * 0.8, pan=0.1, rel=0.06, hum=0.004)
        # 드럼
        for j in range(8):
            tt = t0 + j * b / 2
            if j in (0, 3, 4) or (sec >= 2 and j == 7):
                T.add('kick', kick(0.9 if j == 0 else 0.7), tt)
            if j in (2, 6) and sec >= 1:
                T.add('snare', snare(0.6, dark=True), tt, pan=0.1)
        if bar % 4 == 0:
            T.add('timp', timpani(440 * 2 ** ((r + 12 - 69) / 12), 1.8, 1.0), t0)
        if bar % 8 == 7:
            for k in range(8):
                T.add('timp', timpani(440 * 2 ** ((midi('A2') - 69) / 12), 0.6, 0.35 + k * 0.07), t0 + 2 * b + k * b / 4)
        # 금관 찌르기
        if sec != 0 or bar >= 4:
            q = r + 24
            minor = roots[bar] not in ('A1',)
            ch = [q, q + (3 if minor else 4), q + 7]
            for s, d, v in ((0, 0.7, 0.8), (1.5, 0.4, 0.6), (2, 1.8, 0.7)):
                T.chord('brass', 'trombone', [x - 12 for x in ch], t0 + s * b, d * b, vel=v, spread=0.7, rel=0.18, hum=0.006)
                if sec >= 2:
                    T.note('tuba', 'tuba', r + 12, t0 + s * b, d * b, vel=v * 0.7, rel=0.15)
    # 호른 주제 (9~16, 25~32), 바이올린 대선율 (17~24)
    theme = [('D4', 0, 1.5), ('F4', 1.5, .5), ('A4', 2, 2), ('G4', 4, 1), ('F4', 5, 1), ('E4', 6, 1), ('F4', 7, 1),
             ('D4', 8, 3), ('Cs4', 11, 1), ('D4', 12, 4),
             ('As3', 16, 1.5), ('C4', 17.5, .5), ('D4', 18, 2), ('F4', 20, 1.5), ('E4', 21.5, .5), ('D4', 22, 2),
             ('Cs4', 24, 2), ('E4', 26, 2), ('A3', 28, 4)]
    for off in (32, 96):
        for nm, s, d in theme:
            T.note('horn', 'french-horn', midi(nm), off * b + s * b, d * b, vel=0.85, pan=0.25, att=0.03, rel=0.3, hum=0.008)
            T.note('horn', 'french-horn', midi(nm) - 12, off * b + s * b, d * b, vel=0.6, pan=-0.25, att=0.03, rel=0.3, hum=0.008)
    vl = [('A5', 0, 4), ('As5', 4, 2), ('A5', 6, 2), ('G5', 8, 3), ('F5', 11, 1), ('E5', 12, 4),
          ('F5', 16, 2), ('G5', 18, 2), ('A5', 20, 4), ('Cs6', 24, 4), ('D6', 28, 4)]
    for nm, s, d in vl:
        # 트레몰로: 32분음표 반복
        k = 0
        while k * b / 8 < d * b:
            T.note('vln', 'violin', midi(nm), 64 * b + s * b + k * b / 8, b / 8, vel=0.4 + 0.15 * (k % 2), pan=0.4, att=0.004, rel=0.04, hum=0.003)
            k += 1
        T.note('vln2', 'violin', midi(nm) - 12, 64 * b + s * b, d * b, vel=0.4, pan=-0.4, att=0.05, rel=0.3)
    T.bus['kick']['send'] = 0.1
    T.bus['ost']['send'] = 0.15
    T.bus['cb']['send'] = 0.1
    return T.mix({'ost': 0.55, 'cb': 0.45, 'kick': 0.6, 'snare': 0.35, 'timp': 0.7, 'brass': 0.42, 'tuba': 0.4,
                  'horn': 0.6, 'vln': 0.4, 'vln2': 0.4},
                 rev_len=2.0, rev_lp=4500, wet=0.28, rms_db=-17.5)


TRACKS = {'crypt': crypt, 'swamp': swamp, 'lava': lava, 'ice': ice, 'boss': boss}


def write(name, x):
    os.makedirs(OUT, exist_ok=True)
    wav = f'/tmp/bgm_{name}.f32'
    x.T.astype(np.float32).tofile(wav)
    out = os.path.join(OUT, name + '.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', wav,
                    '-c:a', 'libmp3lame', '-b:a', '112k', out], check=True)
    return out, x.shape[1]


if __name__ == '__main__':
    names = sys.argv[2:] or list(TRACKS)
    meta = {}
    mp = os.path.join(OUT, 'loops.json')
    if os.path.exists(mp):
        meta = json.load(open(mp))
    for n in names:
        x = TRACKS[n]()
        p, L = write(n, x)
        meta[n] = L
        print(n, f'{L / SR:.1f}s', os.path.getsize(p) // 1024, 'KB')
    json.dump(meta, open(mp, 'w'))
