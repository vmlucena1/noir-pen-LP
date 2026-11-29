# Make the reoriented pen a true solid of revolution (except the clip):
# every non-clip vertex is snapped onto the measured radial profile r(y),
# and gets an analytic normal from that profile. Clip faces keep their own.
import sys, math, bisect
src, dst = sys.argv[1], sys.argv[2]
L = open(src).read().splitlines()
V = []; VN = []; F = []; head = []
for l in L:
    if l.startswith('v '): V.append(list(map(float, l.split()[1:4])))
    elif l.startswith('vn '): VN.append(list(map(float, l.split()[1:4])))
    elif l.startswith('f '): F.append([tuple(int(x) if x else 0 for x in t.split('/')) for t in l.split()[1:]])
CAP_R = [(0.9, 0.134), (1.2, 0.1355), (1.4, 0.13), (1.6, 0.1235), (1.7, 0.1215)]
def capR(y):
    if y <= CAP_R[0][0]: return CAP_R[0][1]
    for i in range(1, len(CAP_R)):
        if y <= CAP_R[i][0]:
            y0, r0 = CAP_R[i-1]; y1, r1 = CAP_R[i]
            return r0 + (y-y0)/(y1-y0)*(r1-r0)
    return CAP_R[-1][1]
def is_clip(v):
    x, y, z = v; r = math.hypot(x, z)
    lim = 0.14 if y > 1.655 else capR(y) + 0.0075
    return 0.92 < y < 1.70 and z > 0 and abs(x) < 0.066 and r > lim
clip = [is_clip(v) for v in V]
# a face is clip if any vertex is clip; its vertices are excluded from snapping
fclip = [any(clip[t[0]-1] for t in f) for f in F]
keep = list(clip)   # only true clip vertices escape the snapping
# profile: median radius per bin of non-clip vertices
B = 0.004; nb = int(1.9/B)+2
bins = [[] for _ in range(nb)]
for v, k in zip(V, keep):
    if k: continue
    bins[int(v[1]/B)].append(math.hypot(v[0], v[2]))
prof = []
for i, b in enumerate(bins):
    if b:
        b.sort(); prof.append(((i+0.5)*B, b[len(b)//2]))
# 3-tap median then light 3-tap mean (keeps the ring steps, kills jitter)
ys = [p[0] for p in prof]; rs = [p[1] for p in prof]
m = [sorted(rs[max(0,i-1):i+2])[len(rs[max(0,i-1):i+2])//2] for i in range(len(rs))]
# edge-preserving (bilateral) smoothing: removes jitter, keeps ring steps
def bilateral(a, sy=0.011, sr=0.0022, it=3):
    for _ in range(it):
        b = []
        for i in range(len(a)):
            ws = wr = 0.0
            for j in range(max(0, i-12), min(len(a), i+13)):
                w = math.exp(-((ys[j]-ys[i])/sy)**2/2 - ((a[j]-a[i])/sr)**2/2)
                ws += w; wr += w*a[j]
            b.append(wr/ws)
        a = b
    return a
s = bilateral(m)
# ends: profile must close at the tip and at the crown
def R(y):
    if y <= ys[0]: return s[0] * max(0.0, y/ys[0])**0.5 if ys[0] > 0 else s[0]
    if y >= ys[-1]:
        return s[-1] * max(0.0, (1.899 - y)/(1.899 - ys[-1]))**0.5
    j = bisect.bisect_right(ys, y)
    t = (y - ys[j-1])/(ys[j]-ys[j-1])
    return s[j-1] + t*(s[j]-s[j-1])
def dR(y):
    h = 0.004
    return (R(y+h) - R(y-h))/(2*h)
out_v = []; out_n = []
for v, k in zip(V, keep):
    x, y, z = v; r = math.hypot(x, z)
    if k or r < 1e-6:
        out_v.append(v); out_n.append(None); continue
    rr = R(y)
    out_v.append([x/r*rr, y, z/r*rr])
    # surface of revolution normal: radial 1, axial -dr/dy
    nx, ny, nz = x/r, -dR(y), z/r
    l = math.sqrt(nx*nx+ny*ny+nz*nz)
    out_n.append([nx/l, ny/l, nz/l])
# --- clip: Taubin smoothing (no shrink), boundary to the shell held fixed
clipF = [f for f, c in zip(F, fclip) if c]
nbr = {}
for f in clipF:
    ids = [t[0]-1 for t in f]
    for a in ids:
        for b in ids:
            if a != b: nbr.setdefault(a, set()).add(b)
fixed = set()
for f in F:
    ids = [t[0]-1 for t in f]
    if not all(clip[i] for i in ids):
        for i in ids: fixed.add(i)
movable = [i for i in nbr if i not in fixed]
P = [list(v) for v in out_v]
for it in range(60):
    lam = 0.5 if it % 2 == 0 else -0.53
    upd = {}
    for i in movable:
        nb_ = nbr[i]
        cx = sum(P[j][0] for j in nb_)/len(nb_); cy = sum(P[j][1] for j in nb_)/len(nb_); cz = sum(P[j][2] for j in nb_)/len(nb_)
        upd[i] = [P[i][0]+lam*(cx-P[i][0]), P[i][1]+lam*(cy-P[i][1]), P[i][2]+lam*(cz-P[i][2])]
    for i, v in upd.items(): P[i] = v
out_v = P
# smooth vertex normals for clip faces, split where faces meet at > 50 deg
def sub(a, b): return [a[0]-b[0], a[1]-b[1], a[2]-b[2]]
def cross(a, b): return [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]
def norm(a):
    l = math.sqrt(a[0]**2+a[1]**2+a[2]**2) or 1
    return [a[0]/l, a[1]/l, a[2]/l]
fn = {}
vf = {}
for fi, f in enumerate(F):
    if not fclip[fi]: continue
    a, b, c = [out_v[t[0]-1] for t in f[:3]]
    fn[fi] = cross(sub(b, a), sub(c, a))
    for t in f: vf.setdefault(t[0]-1, []).append(fi)
cos_lim = math.cos(math.radians(50))
clip_corner_n = {}   # (face, vertex) -> normal
for fi, f in enumerate(F):
    if not fclip[fi]: continue
    nf = norm(fn[fi])
    for t in f:
        acc = [0.0, 0.0, 0.0]
        for g in vf[t[0]-1]:
            ng = norm(fn[g])
            if ng[0]*nf[0]+ng[1]*nf[1]+ng[2]*nf[2] >= cos_lim:
                acc = [acc[0]+fn[g][0], acc[1]+fn[g][1], acc[2]+fn[g][2]]
        clip_corner_n[(fi, t[0]-1)] = norm(acc)
lines = ['# NOIR PEN NP-001 - Y = pen axis (tip at 0), clip on +Z; body regularised to a solid of revolution']
for v in out_v: lines.append('v %.6f %.6f %.6f' % tuple(v))
base = 0
new_idx = {}
for i, n in enumerate(out_n):
    if n is not None:
        new_idx[i] = base + len(new_idx) + 1
        lines.append('vn %.5f %.5f %.5f' % tuple(n))
lines.append('o NoirPen'); lines.append('s 1')
corner_idx = {}
for key, n in clip_corner_n.items():
    rn = tuple(round(x, 4) for x in n)
    if rn not in corner_idx:
        corner_idx[rn] = base + len(new_idx) + len(corner_idx) + 1
        lines.append('vn %.4f %.4f %.4f' % rn)
for fi, (f, c) in enumerate(zip(F, fclip)):
    def ni(t):
        i = t[0]-1
        if i in new_idx: return new_idx[i]
        return corner_idx[tuple(round(x, 4) for x in clip_corner_n[(fi, i)])]
    lines.append('f ' + ' '.join('%d//%d' % (t[0], ni(t)) for t in f))
open(dst, 'w', newline='\n').write('\n'.join(lines) + '\n')
print('vertices', len(V), 'kept (clip)', sum(keep), 'faces', len(F), 'clip faces', sum(fclip))
for y in [0.05, 0.3, 0.6, 0.77, 0.79, 0.81, 0.835, 0.86, 0.895, 1.0, 1.5, 1.69, 1.8, 1.88]:
    print('R(%.3f) = %.4f' % (y, R(y)))
