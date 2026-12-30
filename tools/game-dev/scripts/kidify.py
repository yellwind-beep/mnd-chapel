"""어른 픽셀 그림을 같은 그림체의 아이 비율로 바꾼다.
머리는 거의 그대로(HEAD 배), 몸은 짧고 조금 좁게(BODY_Y·BODY_X 배). 발은 원래 바닥에 둔다.
줄인 뒤 색은 원래 그림의 색(팔레트)으로 되돌려 픽셀 그림 느낌을 지킨다."""
from PIL import Image
import numpy as np

def palette_snap(img, src):
    a = np.array(img).astype(np.int32); s = np.array(src)
    pal = np.unique(s[s[..., 3] > 128][:, :3].reshape(-1, 3), axis=0).astype(np.int32)
    out = np.zeros_like(a)
    m = a[..., 3] > 110
    px = a[m][:, :3]
    if len(px):
        d = ((px[:, None, :] - pal[None, :, :]) ** 2).sum(-1)
        out[m, :3] = pal[d.argmin(1)]; out[m, 3] = 255
    return Image.fromarray(out.astype(np.uint8), 'RGBA')

def scale(im, sx, sy):
    w, h = im.size; nw, nh = max(1, round(w * sx)), max(1, round(h * sy))
    # 미리곱한 알파로 줄여 가장자리 색이 번지지 않게
    a = np.array(im).astype(np.float32); al = a[..., 3:4] / 255; a[..., :3] *= al
    p = Image.fromarray(a.astype(np.uint8), 'RGBA').resize((nw, nh), Image.LANCZOS)
    b = np.array(p).astype(np.float32); al2 = np.maximum(b[..., 3:4], 1) / 255; b[..., :3] = np.clip(b[..., :3] / al2, 0, 255)
    return Image.fromarray(b.astype(np.uint8), 'RGBA')

def neck_row(im, top, bot):
    """머리 아래 목: 위쪽 12~30% 사이에서 가장 좁은 줄"""
    a = np.array(im)[..., 3] > 40; H = bot - top; best, by = 1e9, top + int(H * .19)
    for y in range(top + int(H * .12), top + int(H * .30)):
        xs = np.where(a[y])[0]
        if len(xs) and xs[-1] - xs[0] < best: best, by = xs[-1] - xs[0], y
    return by

def kidify_frame(fr, HEAD=.86, BODY_Y=.58, BODY_X=.82, neck=None):
    bb = fr.getbbox()
    if not bb: return fr
    x0, y0, x1, y1 = bb
    ny = neck if neck is not None else neck_row(fr, y0, y1)
    head = fr.crop((x0, y0, x1 + 1, ny)); body = fr.crop((x0, ny, x1 + 1, y1 + 1))
    hs = scale(head, HEAD, HEAD); bs = scale(body, BODY_X, BODY_Y)
    W, Hh = fr.size; out = Image.new('RGBA', fr.size, (0, 0, 0, 0))
    cx = (x0 + x1 + 1) / 2
    by0 = y1 + 1 - bs.height
    out.alpha_composite(bs, (round(cx - bs.width / 2), by0))
    # 머리는 목에 살짝 겹치게
    out.alpha_composite(hs, (round(cx - hs.width / 2 + (hs.width - head.width * HEAD) / 2), by0 - hs.height + 1))
    return palette_snap(out, fr)

def kidify_sheet(sheet, fw, fh, **k):
    out = Image.new('RGBA', sheet.size, (0, 0, 0, 0))
    for y in range(0, sheet.height, fh):
        for x in range(0, sheet.width, fw):
            out.alpha_composite(kidify_frame(sheet.crop((x, y, x + fw, y + fh)), **k), (x, y))
    return out
