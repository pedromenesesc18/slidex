#!/usr/bin/env python3
"""Desfoca (ou pixeliza) regiões retangulares de uma imagem, com borda suave.

    python3 scripts/blur-region.py <entrada> <saida> x,y,w,h [x,y,w,h ...] [--strength N] [--pixelate]
    python3 scripts/blur-region.py <entrada> <saida> --eyes [x,y,w,h ...] [--previa] [--strength N] [--pixelate]

Para que serve: foto de paciente identificável (rosto com os olhos visíveis) não entra no
deck sem decisão do autor. Pergunte ao autor; o padrão é cobrir os olhos com uma faixa
desfocada. Confirme OLHANDO que é um rosto antes de desfocar (--eyes é sugestão, não
veredito: use --previa) e confira o resultado na imagem.

- x,y,w,h: canto superior esquerdo, largura e altura em pixels da imagem de ENTRADA
  (o imagens.json do extract-pdf-images.py já traz o "rosto" nesse formato).
- --eyes: detecta os ROSTOS (scripts/rostos.py: YuNet do OpenCV; pip install
  "opencv-python-headless<5") e desfoca uma faixa sobre os olhos de cada rosto. Olho fora
  de rosto não conta (foto de dente não tem rosto). Sem rosto detectado, o script RECUSA e
  pede a faixa x,y,w,h: confira olhando e passe a caixa à mão.
- --previa: não desfoca; grava a saída com as faixas desenhadas (vermelho) para conferir.
- --strength N: raio do desfoque gaussiano (ou tamanho do bloco com --pixelate). O padrão é
  forte, proporcional à região (a imagem é antes reduzida a blocos e depois desfocada, para
  não dar para "desfazer" o desfoque).
- --pixelate: mosaico de blocos em vez de desfoque.
- A região indicada fica 100 % coberta; a transição suave fica do lado de fora dela.

Requer Pillow (e OpenCV para --eyes).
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
    pos, boxes, strength, pixelate, eyes, preview = [], [], None, False, False, False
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
        elif a == '--previa':
            preview = True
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
    return Path(pos[0]), Path(pos[1]), boxes, strength, pixelate, eyes, preview


# ---------------------------------------------------------------- olhos (rostos.py)

def eye_bands(im):
    """[(faixa x, y, w, h, rosto)] cobrindo os olhos de cada rosto detectado. Olho só conta
    DENTRO de um rosto: corte de dente, cavidade de acesso e foto intraoral não têm rosto
    (os condutos pareciam "olhos" para a cascata de olhos sozinha)."""
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    import rostos
    if rostos.detector() is None:
        print('erro: --eyes precisa do OpenCV: pip install "opencv-python-headless<5"\n'
              '      (ou passe a faixa dos olhos manualmente como x,y,w,h)', file=sys.stderr)
        sys.exit(2)
    return [(tuple(f['faixa_olhos']), f) for f in rostos.faces(im)], rostos.detector()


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
    src, dst, boxes, strength, pixelate, eyes, preview = parse(sys.argv[1:])
    im = Image.open(src)
    im.load()
    if im.mode not in ('RGB', 'RGBA', 'L'):
        im = im.convert('RGBA' if 'transparency' in im.info or im.mode in ('LA', 'PA') else 'RGB')
    if eyes:
        found, kind = eye_bands(im)
        if not found:
            print(f'erro: --eyes não achou ROSTO nesta imagem (detector {kind}); nada foi desfocado. Olhos sem '
                  'rosto não contam (foto de dente/radiografia não tem rosto). Se há uma pessoa, olhe a imagem e '
                  f'passe a faixa dos olhos à mão: x,y,w,h em px de {src.name} ({im.width}x{im.height}).',
                  file=sys.stderr)
            sys.exit(3)
        for b, f in found:
            sure = 'rosto' if f['conf'] >= 0.75 else 'rosto? (confiança baixa)'
            print(f"{sure} {','.join(map(str, f['caixa']))} conf {f['conf']:.2f} → faixa dos olhos {','.join(map(str, b))}")
        boxes = [b for b, _ in found] + boxes
    if preview:
        prev = im.convert('RGB')
        d = ImageDraw.Draw(prev)
        for b in boxes:
            x, y, w, h = b
            d.rectangle([x, y, x + w - 1, y + h - 1], outline=(255, 0, 0), width=max(2, round(min(im.size) / 200)))
        dst.parent.mkdir(parents=True, exist_ok=True)
        prev.save(dst, quality=92) if dst.suffix.lower() in ('.jpg', '.jpeg') else prev.save(dst)
        print(f'prévia (nada desfocado) → {dst}: confira se cada faixa está sobre os olhos de uma pessoa; '
              'depois rode sem --previa (ou passe as caixas certas à mão).')
        return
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
