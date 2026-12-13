"""Night stadium backdrop for Aryan's portfolio, composited with his cutout.

Outputs (in this folder):
  bg.png          stadium + pitch, no person (2560 x 1536)
  scene_full.png  bg + Aryan + contact shadows
Aryan's photo (1024 x 1536) sits at x offset OX.
"""
import cv2
import numpy as np
from PIL import Image

rng = np.random.default_rng(7)
W, H = 3840, 1836
OX = 1408                 # where the 1024-wide photo starts
CX = OX + 512             # centre line under Aryan
HZ = 840                  # horizon / foot of the stands at the centre

def blur(img, s):
    return cv2.GaussianBlur(img, (0, 0), s)

# ---------- sky ----------
yy = np.linspace(0, 1, H)[:, None]
sky = np.zeros((H, W, 3), np.float32)
top = np.array([10, 7, 4], np.float32)      # BGR, near black
mid = np.array([58, 38, 26], np.float32)    # deep navy haze near the roofline
sky[:] = top + (mid - top) * np.clip(yy / 0.45, 0, 1)[..., None]

# ---------- stands (a curved bowl seen from the pitch) ----------
band = np.zeros((560, W, 3), np.float32)    # rows 0..559 map to y 300..860 at the centre
palette = np.array([[205, 214, 225], [40, 40, 200], [60, 50, 40], [190, 150, 110], [30, 120, 220],
                    [120, 120, 130], [20, 30, 160], [210, 205, 200], [90, 70, 60]], np.float32)
for row in range(0, 560, 7):
    if (row // 7) % 22 in (0, 1):            # walkway between tiers
        band[row:row + 7] = (18, 14, 12)
        continue
    n = W // 5
    xs = (np.arange(n) * 5 + rng.integers(0, 3, n)).astype(int)
    cols = palette[rng.integers(0, len(palette), n)] * rng.uniform(0.35, 0.9, (n, 1))
    for x, c in zip(xs, cols):
        if rng.random() < 0.1:
            continue
        band[row + 1:row + 6, x:x + 3] = c
# stairways
for x in range(80, W, 260):
    band[:, x:x + 6] *= 0.35
# light falls off toward the top tiers
band *= np.linspace(0.35, 1.0, 560)[:, None, None]
band = blur(band, 3.0)

# bend the band so the stands rise toward the edges (bowl)
mapx = np.tile(np.arange(W, dtype=np.float32), (H, 1))
dx = (np.arange(W, dtype=np.float32) - CX) / (W / 2)
lift = 150 * dx ** 2                         # pixels the stands rise at the edges
mapy = (np.arange(H, dtype=np.float32)[:, None] - 300 + lift[None, :]).astype(np.float32)
stands = cv2.remap(band, mapx, mapy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
standmask = ((mapy >= 0) & (mapy < 560)).astype(np.float32)[..., None]
img = sky * (1 - standmask) + stands * standmask

# roof edge + floodlight banks along it
roof_y = (300 - lift).astype(int)
lights = np.zeros_like(img)
for x in range(0, W, 3):
    y = roof_y[x]
    img[max(0, y - 14):y, x:x + 3] = (14, 11, 9)
for cx in list(range(120, W, 300)):
    y = roof_y[min(cx, W - 1)] - 8
    for k in range(-60, 61, 12):
        cv2.rectangle(lights, (cx + k - 4, y - 4), (cx + k + 4, y + 4), (235, 245, 255), -1)
img += lights
img += blur(lights, 18) * 2.2 + blur(lights, 70) * 3.5   # bloom and haze

# LED boards at the foot of the stands
board_y = (HZ - lift * 0.2).astype(int)
for x in range(W):
    y = board_y[x]
    seg = (x // 220) % 3
    col = (40, 45, 210) if seg == 0 else ((235, 235, 240) if seg == 1 else (30, 30, 30))
    img[y - 26:y, x] = np.array(col, np.float32) * 0.55
img[:HZ + 40] = blur(img[:HZ + 40], 3.0)   # everything behind the pitch is out of focus

# ---------- pitch in perspective ----------
pitch = np.zeros((H, W, 3), np.float32)
ys, xs_ = np.mgrid[0:H, 0:W].astype(np.float32)
depth = np.clip((ys - HZ) / (H - HZ), 1e-3, 1)            # 0 at horizon, 1 at the bottom
# mowing stripes converge on the vanishing point
# mowing stripes run across the pitch and get narrower toward the horizon
dist = 1.0 / np.maximum(ys - HZ, 4)          # ~ distance from the camera
stripe = (np.floor(dist * 1100) % 2).astype(np.float32)
g1 = np.array([34, 80, 40], np.float32); g2 = np.array([27, 64, 32], np.float32)
pitch[:] = g2
pitch += (g1 - g2) * stripe[..., None]
# floodlit pool around Aryan, darker toward the sides and the far end
pool = np.exp(-(((xs_ - CX) / 900) ** 2 + ((ys - 1330) / 420) ** 2))
pitch *= (0.38 + 0.3 * depth[..., None] + 0.5 * pool[..., None])
# grass grain
noise = rng.normal(0, 1, (H, W)).astype(np.float32)
pitch *= (1 + 0.05 * blur(noise, 0.7))[..., None]
# lines: centre circle and halfway line
lines = np.zeros((H, W), np.float32)
cv2.ellipse(lines, (CX, 1300), (980, 170), 0, 0, 360, 1.0, 5, cv2.LINE_AA)
cv2.line(lines, (CX, HZ + 6), (CX, H), 1.0, 4, cv2.LINE_AA)
cv2.ellipse(lines, (CX, 1300), (16, 5), 0, 0, 360, 1.0, -1, cv2.LINE_AA)
lines *= np.clip(depth * 1.6, 0, 1)
lines = blur(lines, 1.0)
pitch = pitch * (1 - lines[..., None] * 0.8) + np.array([215, 225, 230], np.float32) * lines[..., None] * 0.8
# far pitch is softer
far = blur(pitch, 3.5)
t = np.clip((ys - HZ) / 300, 0, 1)[..., None]
pitch = far * (1 - t) + pitch * t

pm = (ys > HZ - lift[None, :] * 0.2).astype(np.float32)[..., None]
img = img * (1 - pm) + pitch * pm
# soften the seam between boards and grass
seam = blur(img, 2)
sm = np.exp(-((ys - (HZ - lift[None, :] * 0.2)) / 6) ** 2)[..., None]
img = img * (1 - sm) + seam * sm

# ---------- atmosphere + grade ----------
haze = np.zeros((H, W, 3), np.float32)
for cx in (OX - 400, OX + 1424):
    cv2.circle(haze, (cx, 260), 420, (120, 150, 175), -1)
img += blur(haze, 160) * 0.35
warm = np.exp(-(((xs_ - CX) / 700) ** 2 + ((ys - 700) / 700) ** 2))[..., None]
img += warm * np.array([10, 22, 34], np.float32)            # warm glow behind him
vign = np.clip(1.15 - 0.55 * (((xs_ - CX) / (W / 2)) ** 2 + ((ys - H * 0.55) / H) ** 2), 0.35, 1)[..., None]
img *= vign
bg = np.clip(img, 0, 255).astype(np.uint8)
cv2.imwrite('bg.png', bg)

# ---------- composite Aryan with contact shadows ----------
cut = np.array(Image.open('cut_boots.png').convert('RGBA')).astype(np.float32)
shadow = np.zeros((H, W), np.float32)
for (x, y, rx, ry, a) in [(OX + 395, 1442, 70, 16, 0.85), (OX + 612, 1418, 80, 16, 0.85),
                          (OX + 262, 1430, 78, 14, 0.8), (OX + 505, 1440, 260, 40, 0.45)]:
    cv2.ellipse(shadow, (x, y), (rx, ry), 0, 0, 360, a, -1)
shadow = blur(shadow, 9)
noball = np.zeros((H, W), np.float32)
for (x, y, rx, ry, a_) in [(OX + 395, 1442, 70, 16, 0.85), (OX + 612, 1418, 80, 16, 0.85), (OX + 505, 1440, 260, 40, 0.45)]:
    cv2.ellipse(noball, (x, y), (rx, ry), 0, 0, 360, a_, -1)
noball = blur(noball, 9)
cv2.imwrite('bg_noball.png', np.clip(bg.astype(np.float32) * (1 - 0.75 * noball[..., None]), 0, 255).astype(np.uint8))
comp = bg.astype(np.float32) * (1 - 0.75 * shadow[..., None])
rgb = cut[..., :3][..., ::-1]; a = cut[..., 3:] / 255.0
region = comp[:1536, OX:OX + 1024]
# a little of the stadium's cool light on his edges (rim), so he sits in the scene
edge = cv2.morphologyEx((a[..., 0] > 0.5).astype(np.uint8), cv2.MORPH_GRADIENT, np.ones((5, 5), np.uint8)).astype(np.float32)
rim = blur(edge, 2)[..., None] * a
rgb = rgb * (1 - 0.18 * rim) + np.array([235, 215, 200], np.float32) * 0.18 * rim
comp[:1536, OX:OX + 1024] = region * (1 - a) + rgb * a
cv2.imwrite('scene_full.png', np.clip(comp, 0, 255).astype(np.uint8))
print('done')

# ---------- bake the edge fade into the image (cheaper than a CSS mask on a moving 3840px layer) ----------
BG = np.array([0x13, 0x0e, 0x0b], np.float32)  # #0b0e13 in BGR, same as --bg
def ramp(t, a, b): return np.clip((t - a) / (b - a), 0, 1)
x = np.linspace(0, 1, W); y = np.linspace(0, 1, H)
f = (np.minimum(ramp(y, 0, 0.09), ramp(1 - y, 0, 0.10))[:, None] * np.minimum(ramp(x, 0, 0.06), ramp(1 - x, 0, 0.06))[None, :]).astype(np.float32)
f = f * f * (3 - 2 * f)
baked = np.clip(comp, 0, 255) * f[..., None] + BG * (1 - f[..., None])
Image.fromarray(cv2.cvtColor(baked.astype(np.uint8), cv2.COLOR_BGR2RGB)).save('scene.webp', quality=80, method=6)
print('scene.webp written')
