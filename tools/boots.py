import numpy as np, cv2
from PIL import Image
im = np.array(Image.open('cut_isnet.png').convert('RGBA'))
rgb = im[..., :3].astype(np.float32) / 255; a = im[..., 3]
H, W = a.shape
hsv = cv2.cvtColor((rgb * 255).astype(np.uint8), cv2.COLOR_RGB2HSV)
V = hsv[..., 2] / 255.0
yy, xx = np.mgrid[0:H, 0:W]
region = np.zeros((H, W), bool)
region[1335:1470, 300:720] = True
ball = (xx - 262) ** 2 + (yy - 1357) ** 2 < 84 ** 2
core = region & ~ball & (a > 200) & (V < 0.42)
core = cv2.morphologyEx(core.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(core)
hull = np.zeros((H, W), np.uint8)
for k in range(1, n):
    if st[k, 4] < 800: continue
    pts = cv2.findNonZero((lab == k).astype(np.uint8))
    cv2.fillPoly(hull, [cv2.convexHull(pts)], 1)
# inside the boot outline: everything opaque that isn't sock (sock = bright and low saturation, above the collar)
S = hsv[..., 1] / 255.0
sock = (V > 0.62) & (S < 0.18) & (yy < 1395)
m = (hull > 0) & (a > 200) & ~ball & ~sock
m = cv2.GaussianBlur(m.astype(np.float32), (5, 5), 0)
L = cv2.cvtColor((rgb * 255).astype(np.uint8), cv2.COLOR_RGB2GRAY) / 255.0
# map luminance to a red leather ramp: shadows deep, highlights bright, speculars near white
dark = np.array([0.30, 0.03, 0.05]); mid = np.array([0.86, 0.14, 0.18]); hi = np.array([1.0, 0.80, 0.78])
t = np.clip(L / 0.38, 0, 1)[..., None]
col = dark + (mid - dark) * np.clip(t * 1.25, 0, 1)
col = col + (hi - col) * np.clip((t - 0.78) / 0.22, 0, 1) ** 2
# keep soles/studs darker: the bottom few px of each boot
sole = np.clip((yy - 1428) / 14, 0, 1)[..., None]
col = col * (1 - 0.55 * sole) + np.array([0.12, 0.12, 0.13]) * 0.55 * sole
out = rgb * (1 - m[..., None]) + col * m[..., None]
im2 = im.copy(); im2[..., :3] = np.clip(out * 255, 0, 255).astype(np.uint8)
Image.fromarray(im2).save('cut_boots.png')
Image.fromarray(im2).crop((150, 1250, 760, 1500)).resize((1220, 500)).save('/tmp/boots_chk.png')
