#!/usr/bin/env python3
"""Desfoca (ou pixeliza) regiões retangulares de uma imagem, com borda suave.

    python3 scripts/blur-region.py <entrada> <saida> x,y,w,h [x,y,w,h ...] [--strength N] [--pixelate]
    python3 scripts/blur-region.py <entrada> <saida> --eyes [x,y,w,h ...] [--strength N] [--pixelate]

Para que serve: foto de paciente identificável (rosto com os olhos visíveis) não entra no
deck sem decisão do autor. Pergunte ao autor; o padrão é cobrir os olhos com uma faixa
desfocada (--eyes). Use só com a aprovação do autor e confira o resultado na imagem.

- x,y,w,h: canto superior esquerdo, largura e altura em pixels da imagem de ENTRADA
  (o imagens.json do extract-pdf-images.py já traz o "rosto" nesse formato).
- --eyes: detecta os olhos (OpenCV com cascatas Haar: pip install "opencv-python-headless<5")
  e desfoca uma faixa que cobre os dois olhos em cada rosto encontrado. Se nada for
  detectado, o script para e pede a região manualmente.
- --strength N: raio do desfoque gaussiano (ou tamanho do bloco com --pixelate). O padrão é
  forte, proporcional à região (a imagem é antes reduzida a blocos e depois desfocada, para
  não dar para "desfazer" o desfoque).
- --pixelate: mosaico de blocos em vez de desfoque.
- A região indicada fica 100 % coberta; a transição suave fica do lado de fora dela.

Requer Pillow.
"""
import re
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

BOX_RE = re.compile(r'^\d+,\d+,\d+,\d+$')


def usage(msg=None, code=1):
    if msg:
        print(f'erro: {msg}\n', file=sys.stderr)
    print(__doc__, file=sys.stderr)
    sys.exit(code)


def parse(argv):
    pos, boxes, strength, pixelate, eyes = [], [], None, False, False
    it = iter(argv)
    for a in it:
        if a == '--strength':
            try:
                strength = int(next(it))
            except (StopIteration, ValueError):
                usage('--strength precisa de um número inteiro (px)')
            if strength < 1:
                usage('--strength precisa ser ≥ 1')
        elif a == '--pixelate':
            pixelate = True
        elif a == '--eyes':
            eyes = True
        elif a.startswith('--'):
            usage(f'opção desconhecida: {a}')
        elif len(pos) < 2:
            pos.append(a)
        elif BOX_RE.match(a.replace(' ', '')):
            x, y, w, h = map(int, a.replace(' ', '').split(','))
            if w < 1 or h < 1:
                usage(f'região sem área: {a}')
            boxes.append((x, y, w, h))
        else:
            usage(f'região inválida: {a!r} (use x,y,w,h em pixels)')
    if len(pos) < 2 or not (boxes or eyes):
        usage('informe entrada, saída e ao menos uma região x,y,w,h (ou --eyes)')
    return Path(pos[0]), Path(pos[1]), boxes, strength, pixelate, eyes


# ---------------------------------------------------------------- olhos (OpenCV)

def _iou(a, b):
    ax, ay, aw, ah = a
    bx, by, bw, bh = b
    ix = max(0, min(ax + aw, bx + bw) - max(ax, bx))
    iy = max(0, min(ay + ah, by + bh) - max(ay, by))
    return ix * iy / float(aw * ah + bw * bh - ix * iy)


def eye_bands(im):
    """Faixas (x, y, w, h) cobrindo os dois olhos de cada rosto detectado."""
    try:
        import cv2
        import numpy as np
        if not hasattr(cv2, 'CascadeClassifier'):
            raise ImportError
    except ImportError:
        print('erro: --eyes precisa do OpenCV com cascatas Haar: pip install "opencv-python-headless<5"\n'
              '      (ou passe a faixa dos olhos manualmente como x,y,w,h)', file=sys.stderr)
        sys.exit(2)
    rgba = im.convert('RGBA')
    flat = Image.new('RGBA', im.size, (255, 255, 255, 255))
    flat.alpha_composite(rgba)
    g = cv2.equalizeHist(cv2.cvtColor(np.asarray(flat.convert('RGB')), cv2.COLOR_RGB2GRAY))
    m = min(g.shape)
    ms = max(24, int(m * 0.12))
    path = cv2.data.haarcascades
    det = lambda name, mn, size: [tuple(int(v) for v in r) for r in cv2.CascadeClassifier(
        path + name).detectMultiScale(g, 1.1, mn, minSize=(size, size))]
    f1 = det('haarcascade_frontalface_default.xml', 5, ms)
    f2 = det('haarcascade_frontalface_alt2.xml', 5, ms)
    eyes = det('haarcascade_eye.xml', 6, max(12, int(m * 0.04)))

    bands, used = [], []
    for f in f1 + f2:
        fx, fy, fw, fh = f
        if any(_iou(f, u) > 0.3 for u in used):
            continue
        # olho = centro na faixa 20–55 % da altura do rosto (abaixo disso costuma ser o nariz)
        inside = [e for e in eyes if fx <= e[0] + e[2] / 2 <= fx + fw
                  and fy + 0.2 * fh <= e[1] + e[3] / 2 <= fy + 0.55 * fh]
        confirmed = inside or any(_iou(f, o) > 0.3 for o in (f2 if f in f1 else f1))
        if not confirmed:
            continue
        used.append(f)
        if inside:
            eh = max(e[3] for e in inside)
            y0 = min(e[1] for e in inside) - 0.3 * eh
            y1 = max(e[1] + e[3] for e in inside) + 0.3 * eh
        else:  # proporção típica do rosto: olhos entre 22 % e 50 % da altura da caixa
            y0, y1 = fy + 0.22 * fh, fy + 0.50 * fh
        if y1 - y0 < 0.18 * fh:
            c = (y0 + y1) / 2
            y0, y1 = c - 0.09 * fh, c + 0.09 * fh
        x0, x1 = fx + 0.08 * fw, fx + 0.92 * fw  # largura do rosto: cobre o olho não detectado
        bands.append((round(x0), round(y0), round(x1 - x0), round(y1 - y0)))

    if not bands:  # sem rosto: par de olhos alinhados e de tamanho parecido
        for i, a in enumerate(eyes):
            for b in eyes[i + 1:]:
                s = max(a[2], b[2])
                if (0.6 < a[2] / b[2] < 1.6 and abs((a[1] + a[3] / 2) - (b[1] + b[3] / 2)) < 0.5 * s
                        and s <= abs((a[0] + a[2] / 2) - (b[0] + b[2] / 2)) <= 4 * s):
                    x0 = min(a[0], b[0]) - 0.4 * s
                    x1 = max(a[0] + a[2], b[0] + b[2]) + 0.4 * s
                    y0 = min(a[1], b[1]) - 0.3 * s
                    y1 = max(a[1] + a[3], b[1] + b[3]) + 0.3 * s
                    bands.append((round(x0), round(y0), round(x1 - x0), round(y1 - y0)))
    return bands


# ---------------------------------------------------------------- desfoque

def clamp(box, size):
    x, y, w, h = box
    W, H = size
    x0, y0 = max(0, x), max(0, y)
    x1, y1 = min(W, x + w), min(H, y + h)
    return (x0, y0, x1 - x0, y1 - y0) if x1 > x0 and y1 > y0 else None


def obscure(im, box, strength=None, pixelate=False):
    """Cobre a caixa (x, y, w, h) com desfoque forte (ou mosaico) e borda suave para fora."""
    x, y, w, h = box
    W, H = im.size
    short = min(w, h)
    feather = max(2, round(short * 0.12))
    if pixelate:
        block = strength or max(8, round(short / 6))
        radius = 0
    else:
        radius = strength or max(8, round(short / 4))
        block = max(2, radius // 2)
    # trabalha num recorte com margem (o desfoque não "puxa" a borda da imagem)
    m = feather * 2 + radius * 3 + block
    cx0, cy0 = max(0, x - m), max(0, y - m)
    cx1, cy1 = min(W, x + w + m), min(H, y + h + m)
    crop = im.crop((cx0, cy0, cx1, cy1))
    cw, ch = crop.size
    # mosaico: reduz a blocos (perde a informação de verdade) e volta ao tamanho
    small = crop.resize((max(1, cw // block), max(1, ch // block)), Image.BOX)
    fx = small.resize((cw, ch), Image.NEAREST if pixelate else Image.BILINEAR)
    if not pixelate:
        fx = fx.filter(ImageFilter.GaussianBlur(radius))
    # máscara: 100 % na caixa, esmaecendo para fora em `feather` px
    mask = Image.new('L', (cw, ch), 0)
    bx0, by0 = x - cx0, y - cy0
    ImageDraw.Draw(mask).rectangle([bx0 - feather, by0 - feather, bx0 + w + feather - 1, by0 + h + feather - 1],
                                   fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(feather / 2))
    ImageDraw.Draw(mask).rectangle([bx0, by0, bx0 + w - 1, by0 + h - 1], fill=255)
    crop.paste(fx, (0, 0), mask)
    im.paste(crop, (cx0, cy0))
    return im


def main():
    src, dst, boxes, strength, pixelate, eyes = parse(sys.argv[1:])
    im = Image.open(src)
    im.load()
    if im.mode not in ('RGB', 'RGBA', 'L'):
        im = im.convert('RGBA' if 'transparency' in im.info or im.mode in ('LA', 'PA') else 'RGB')
    if eyes:
        found = eye_bands(im)
        if not found:
            print('erro: --eyes não achou olhos/rosto nesta imagem. Passe a faixa manualmente (x,y,w,h em px '
                  f'de {src.name}, {im.width}x{im.height}).', file=sys.stderr)
            sys.exit(3)
        print(f"olhos detectados: {' '.join(','.join(map(str, b)) for b in found)} (confira na saída)")
        boxes = found + boxes
    done = []
    for b in boxes:
        c = clamp(b, im.size)
        if c is None:
            print(f"aviso: região {','.join(map(str, b))} fora da imagem ({im.width}x{im.height}); ignorada",
                  file=sys.stderr)
            continue
        obscure(im, c, strength, pixelate)
        done.append(c)
    if not done:
        usage('nenhuma região dentro da imagem', 1)
    dst.parent.mkdir(parents=True, exist_ok=True)
    if dst.suffix.lower() in ('.jpg', '.jpeg'):
        im.convert('RGB').save(dst, quality=92)
    else:
        im.save(dst)
    modo = 'pixelizada' if pixelate else 'desfocada'
    print(f"{len(done)} região(ões) {modo}(s) → {dst}: {' '.join(','.join(map(str, b)) for b in done)}")
    print('Confira o resultado (olhos irreconhecíveis, nada além do necessário coberto) e a aprovação do autor.')


if __name__ == '__main__':
    main()
