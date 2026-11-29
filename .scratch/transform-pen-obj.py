# Reorient Meshy OBJ: pen axis X -> Y (tip at 0), clip +Y -> +Z, axis centred.
import sys, math
src, dst = sys.argv[1], sys.argv[2]
lines = open(src).read().splitlines()
V = [tuple(map(float, l.split()[1:4])) for l in lines if l.startswith('v ')]
xmin = min(v[0] for v in V)
# fit axis centre per slice (exclude clip side) then linear fit in x
nb = 40; xmax = max(v[0] for v in V)
sl = [[] for _ in range(nb)]
for v in V:
    i = min(nb-1, int((v[0]-xmin)/(xmax-xmin)*nb)); sl[i].append(v)
pts = []
for i, b in enumerate(sl):
    if i < 3 or i > nb-4: continue
    zs = [v[2] for v in b]; cz = (min(zs)+max(zs))/2
    ys = [v[1] for v in b if abs(v[2]) > 0.07 or v[1] < 0]   # skip clip
    # y centre from width: use z half-extent as radius, ymin + r
    r = (max(zs)-min(zs))/2
    cy = min(v[1] for v in b) + r
    xc = sum(v[0] for v in b)/len(b)
    pts.append((xc, cy, cz))
def lin(idx):
    n=len(pts); mx=sum(p[0] for p in pts)/n; my=sum(p[idx] for p in pts)/n
    k=sum((p[0]-mx)*(p[idx]-my) for p in pts)/sum((p[0]-mx)**2 for p in pts)
    return k, my-k*mx
ky, by = lin(1); kz, bz = lin(2)
print('axis y = %.4f x + %.4f ; z = %.4f x + %.4f' % (ky, by, kz, bz))
out = []
for l in lines:
    if l.startswith('v '):
        x, y, z = map(float, l.split()[1:4])
        y -= ky*x + by; z -= kz*x + bz
        out.append('v %.6f %.6f %.6f' % (z, x - xmin, y))   # (X,Y,Z) = (z, x, y): proper rotation
    elif l.startswith('vn '):
        x, y, z = map(float, l.split()[1:4])
        out.append('vn %.5f %.5f %.5f' % (z, x, y))
    elif l.startswith('f ') or l.startswith('s ') or l.startswith('o '):
        out.append(l)
open(dst, 'w', newline='\n').write('# NOIR PEN NP-001 (reoriented: Y = pen axis, tip at 0, clip on +Z)\n' + '\n'.join(out) + '\n')
# profile of the result
W = [tuple(map(float, l.split()[1:4])) for l in out if l.startswith('v ')]
print('Y range', min(w[1] for w in W), max(w[1] for w in W))
for a, b, st in [(0, 0.2, 0.01), (0.72, 0.96, 0.005), (1.6, 1.9, 0.01)]:
    y = a
    while y < b - 1e-9:
        s = [w for w in W if y <= w[1] < y + st]
        rs = sorted(math.hypot(w[0], w[2]) for w in s if not (w[2] > 0.05 and abs(w[0]) < 0.07))
        cl = max((w[2] for w in s if abs(w[0]) < 0.06), default=0)
        if rs: print('Y %.3f n=%4d r[%.3f %.3f %.3f] zTop=%.3f' % (y, len(s), rs[0], rs[len(rs)//2], rs[-1], cl))
        y += st
