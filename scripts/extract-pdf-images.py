#!/usr/bin/env python3
"""Extrai as imagens de um PDF (Canva, PowerPoint exportado…) prontas para o deck.

    python3 scripts/extract-pdf-images.py <arquivo.pdf> <pasta-saida> [--split-collages] [--sem-ocr] [--todas]

- Junta cada imagem à sua máscara de transparência (smask) → PNG com fundo transparente
  (recortes de produto, instrumentos, ícones).
- Apara a borda transparente.
- Classifica cada imagem ("tipo" no imagens.json): "filete" (proporção > 30 ou lado < 16 px),
  "forma chapada" (forma vetorial achatada: cartão, círculo, seta, faixa — poucas cores
  chapadas), "desenho" (ilustração: poucas cores, mas com estrutura) ou "foto" (foto,
  radiografia: tom contínuo). PDF do Canva traz dezenas de formas vetoriais como imagens.
- Duplicatas (hash médio 16×16 + mesma proporção + mesmas cores): fica a primeira; as outras
  ganham "duplicata_de" e herdam o tipo e os alertas.
- Gera paginas.png (miniatura de cada página, para saber de onde veio cada imagem),
  contato.png (resumo no topo + desenhos e fotos com nome, tamanho em px e alertas em
  vermelho; --todas inclui formas, filetes e duplicatas) e imagens.json (inventário +
  tipo + alertas por imagem).
- Alertas (só em desenho/foto; marca d'água, colagem e rosto só com lado menor ≥ 120 px),
  no terminal, no contato.png e no imagens.json:
  · pequena (< 400 px): vai borrar se ampliada.
  · "marca_dagua": grade diagonal típica do Canva/bancos de imagem e texto lido por OCR
    (canva, shutterstock, istock, freepik, getty, adobe stock, domínios .com/.net/.org,
    @perfil, ©, datas). Requer `tesseract` para o OCR; sem ele só a grade é procurada.
  · "colagem": faixas uniformes de ponta a ponta que separam duas ou mais fotos na mesma
    imagem → caixas de recorte sugeridas [x0, y0, x1, y1]. Com --split-collages, grava
    as partes como <nome>-a.png, <nome>-b.png…
  · "rosto": rosto identificável [x, y, w, h] (OpenCV com cascatas Haar). Foto de paciente
    identificável: pergunte ao autor; padrão é desfocar os olhos com scripts/blur-region.py.
- --sem-ocr pula o OCR (mais rápido).

Requer poppler-utils (pdfimages, pdftoppm) e Pillow. Opcionais: numpy (grade/colagem),
tesseract (OCR de marca d'água), opencv-python-headless < 5 (rostos; o OpenCV 5 não traz
mais as cascatas Haar). Sem eles, o script avisa o que precisa ser conferido a olho.
"""
import io
import json
import os
import re
import shutil
import subprocess
import sys
import unicodedata
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

try:
    import numpy as np
except ImportError:  # grade diagonal e colagem dependem de numpy
    np = None

try:
    import cv2
    if not hasattr(cv2, 'CascadeClassifier'):  # OpenCV 5 removeu as cascatas Haar
        cv2 = None
except ImportError:
    cv2 = None

TESSERACT = shutil.which('tesseract')

# texto típico de marca d'água / crédito sobreposto (OCR, sem diferenciar maiúsculas)
WATERMARK_PATTERNS = [
    r'can[vw]a',
    r'shutter\s?stock', r'i\s?stock(?:photo)?', r'freepik', r'getty(?:\s?images)?',
    r'adobe\s?stock', r'dreams\s?time', r'deposit\s?photos', r'123\s?rf', r'alamy',
    r'pngtree', r'vecteezy', r'envato', r'bigstock', r'pixabay',
    r'(?:©|\(c\))\s?(?:19|20)\d{2}', r'copyright',  # © solto: o OCR lê círculos/logos como ©
    r'(?:www\.)?[a-z0-9][a-z0-9-]{2,}\.(?:com\.br|com|net|org|br)\b',
    r'(?<![\w@])@[a-z0-9_.]{3,}',
    r'\b\d{1,2}[/.-]\d{1,2}[/.-](?:19|20)\d{2}\b', r'\b\d{1,2}/\d{1,2}/\d{2}\b',
]
WATERMARK_RE = re.compile('|'.join(f'(?:{p})' for p in WATERMARK_PATTERNS), re.I)
LATTICE_LABEL = 'grade diagonal (padrão Canva/banco de imagens)'
MIN_CHECK_SIDE = 64  # abaixo disso nenhuma checagem roda (nem chamada direta)
CHECK_SIDE = 120     # lado menor mínimo de desenho/foto para marca d'água, colagem e rosto


FONT_CANDIDATES = [  # fonte com acentos; a padrão do Pillow não tem "á", "ç", "×"
    '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf',
    '/usr/share/fonts/truetype/freefont/FreeSans.ttf',
    '/System/Library/Fonts/Supplemental/Arial.ttf', '/Library/Fonts/Arial.ttf',
    '/System/Library/Fonts/Helvetica.ttc', 'C:/Windows/Fonts/arial.ttf',
    'DejaVuSans.ttf', 'Arial.ttf',
]


def label_font(size=12):
    """(fonte, texto→texto): TTF com acentos se houver; senão a padrão com texto em ASCII."""
    for f in FONT_CANDIDATES:
        try:
            return ImageFont.truetype(f, size), lambda t: t
        except OSError:
            continue
    try:
        font = ImageFont.load_default(size=size)
    except TypeError:  # Pillow < 10.1
        font = ImageFont.load_default()
    return font, lambda t: unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode()


def run(*cmd):
    return subprocess.run(cmd, check=True, capture_output=True, text=True).stdout


def scaled(im, s, resample=Image.BILINEAR, up=False):
    """Redimensiona por um fator (só reduz, salvo up=True), sem deixar lado com 0 px
    (faixa de 5325×3 a 600 px viraria altura 0 e o Pillow aborta)."""
    if s == 1 or (s > 1 and not up):
        return im
    return im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), resample)


def flatten(im, bg=(255, 255, 255)):
    """RGBA → RGB sobre fundo liso (para OCR e detecção)."""
    im = im.convert('RGBA')
    base = Image.new('RGBA', im.size, bg + (255,))
    base.alpha_composite(im)
    return base.convert('RGB')


# ---------------------------------------------------------------- marca d'água

def _peaks(pos, thr, mind=12):
    took = []
    for i in np.argsort(pos)[::-1]:
        if pos[i] < thr:
            break
        if all(abs(int(i) - j) >= mind for j in took):
            took.append(int(i))
    return took


def diagonal_lattice(im):
    """Grade de linhas finas a ±45° atravessando a imagem (marca do Canva e de vários bancos).

    Gira a imagem para deixar as linhas na vertical e mede, por coluna, a fração de pixels
    que formam uma crista fina (mais clara ou mais escura que os vizinhos a 2 px).
    Grade = ≥ 2 linhas paralelas em cada uma das duas diagonais."""
    if min(im.size) < MIN_CHECK_SIDE:  # filete/ícone: não há grade a medir (e o resize zeraria um lado)
        return False
    g = flatten(im).convert('L')
    g = scaled(g, 600 / max(g.size), Image.BILINEAR)
    found = {}
    for sign in (1, -1):
        best = (0.0, 0)
        for a in range(40, 51):
            ang = sign * a
            A = np.asarray(g.rotate(ang, expand=True, resample=Image.BILINEAR), dtype=np.float32)
            m = np.asarray(Image.new('L', g.size, 255).rotate(ang, expand=True)) > 0
            d = 2
            c, L, R = A[:, d:-d], A[:, :-2 * d], A[:, 2 * d:]
            mm = m[:, d:-d] & m[:, :-2 * d] & m[:, 2 * d:]
            cnt = mm.sum(0)
            ok = cnt >= 0.25 * min(g.size)
            for ridge in (c - np.maximum(L, R), np.minimum(L, R) - c):
                pos = ((ridge > 3) & mm).sum(0) / np.maximum(cnt, 1)
                pos[~ok] = 0
                pk = _peaks(pos, 0.40)
                score = float(pos[pk].sum())
                if score > best[0]:
                    best = (score, len(pk))
        found[sign] = best
    return (found[1][1] >= 2 and found[-1][1] >= 2 and found[1][0] + found[-1][0] >= 1.5)


def _ocr_variants(im):
    """Versões da imagem para o OCR: cinza 0°/±90° (créditos verticais) e 'cor' (texto
    colorido sobre radiografia, ex. data em vermelho)."""
    rgb = flatten(im)
    s = min(2.0, 1600 / max(rgb.size))  # ~2x: texto pequeno legível sem virar borrão
    if s > 1:
        rgb = scaled(rgb, s, Image.LANCZOS, up=True)
    g = rgb.convert('L')
    out = [(g, '11'), (g.rotate(90, expand=True), '11'), (g.rotate(-90, expand=True), '11')]
    if np is not None:
        a = np.asarray(rgb, dtype=np.int16)
        sat = a.max(-1) - a.min(-1)  # saturação: texto colorido fica escuro sobre branco
        if (sat > 80).mean() < 0.5:  # imagem já colorida inteira: não ajuda
            out.append((Image.fromarray((255 - np.clip(sat * 2, 0, 255)).astype('uint8')), '6'))
    return out


def _tesseract(img, psm='11'):
    b = io.BytesIO()
    img.save(b, 'PNG')
    env = dict(os.environ, OMP_THREAD_LIMIT='1')
    r = subprocess.run([TESSERACT, 'stdin', 'stdout', '--psm', psm], input=b.getvalue(),
                       capture_output=True, env=env)
    return r.stdout.decode('utf-8', 'replace')


def ocr_marks(path):
    im = Image.open(path)
    hits = []
    for v, psm in _ocr_variants(im):
        for m in WATERMARK_RE.finditer(' '.join(_tesseract(v, psm).split())):
            t = m.group(0).strip()
            if t.lower() not in [h.lower() for h in hits]:
                hits.append(t)
    return hits


# ---------------------------------------------------------------- colagem

def _uniform_lines(rgb, alpha, axis):
    """Para cada coluna (axis=0) ou linha (axis=1): é faixa lisa de ponta a ponta?"""
    g = rgb.astype(np.float32).mean(-1)
    if axis == 1:
        g, alpha = g.T, alpha.T
    op = alpha > 16
    frac = op.mean(0)
    cnt = np.maximum(op.sum(0), 1)
    mean = (g * op).sum(0) / cnt
    std = np.sqrt(np.maximum(((g - mean) ** 2 * op).sum(0) / cnt, 0))
    lo = np.where(op, g, np.inf).min(0)
    hi = np.where(op, g, -np.inf).max(0)
    rng = np.where(frac > 0, hi - lo, 0)
    # transparente de ponta a ponta, ou opaca e lisa (ruído de JPEG tolerado)
    return (frac < 0.02) | ((frac > 0.98) & (std < 6) & (rng < 60))


def _runs(mask):
    runs, start = [], None
    for i, v in enumerate(list(mask) + [not mask[-1]]):
        if start is None:
            start = i
        elif v != mask[start]:
            runs.append((bool(mask[start]), start, i))
            start = i
    return runs


def _split_axis(rgb, alpha, axis):
    """Partes [(ini, fim)] ao longo do eixo, separadas por faixas lisas internas."""
    uni = _uniform_lines(rgb, alpha, axis)
    n = len(uni)
    min_band = max(2, round(0.006 * n))  # separadores reais medidos: 0,9–1,2 % da largura
    parts, cur = [], None
    for is_uni, a, b in _runs(uni):
        if is_uni and (b - a) >= min_band:  # separador (ou margem nas pontas)
            cur = None
        elif cur is not None:  # conteúdo, ou faixa fina demais: continua a parte atual
            parts[-1] = (parts[-1][0], b)
        elif not is_uni:
            parts.append((a, b))
            cur = True
    # margens lisas nas pontas não contam; junta partes pequenas (< 20 %) à vizinha
    gaps = lambda ps: [ps[i + 1][0] - ps[i][1] for i in range(len(ps) - 1)]
    while len(parts) > 1 and min(b - a for a, b in parts) < 0.2 * n:
        k = min(range(len(parts)), key=lambda i: parts[i][1] - parts[i][0])
        gp = gaps(parts)
        if k == 0:
            j = 0
        elif k == len(parts) - 1:
            j = k - 1
        else:
            j = k - 1 if gp[k - 1] <= gp[k] else k
        parts[j:j + 2] = [(parts[j][0], parts[j + 1][1])]
    return parts


def _trim(rgb, alpha, box):
    """Remove margens lisas de uma caixa."""
    x0, y0, x1, y1 = box
    sub_rgb, sub_a = rgb[y0:y1, x0:x1], alpha[y0:y1, x0:x1]
    cols = np.where(~_uniform_lines(sub_rgb, sub_a, 0))[0]
    rows = np.where(~_uniform_lines(sub_rgb, sub_a, 1))[0]
    if len(cols) == 0 or len(rows) == 0:
        return box
    return [x0 + int(cols[0]), y0 + int(rows[0]), x0 + int(cols[-1]) + 1, y0 + int(rows[-1]) + 1]


def _photo_like(rgb, alpha, box):
    """Foto/radiografia (tons espalhados), não tabela/texto (fundo liso + poucas cores):
    ≥ 10 dos 64 níveis de cinza para cobrir 80 % dos pixels e nenhum nível com ≥ 50 %."""
    x0, y0, x1, y1 = box
    g = rgb[y0:y1, x0:x1].astype(np.float32).mean(-1)[alpha[y0:y1, x0:x1] > 16].astype(int) // 4
    if g.size == 0:
        return False
    h = np.sort(np.bincount(g, minlength=64))[::-1] / g.size
    return int((np.cumsum(h) < 0.8).sum()) + 1 >= 10 and h[0] < 0.5


def collage_boxes(im, depth=2):
    """Caixas [x0, y0, x1, y1] das fotos de uma colagem, ou [] se não for colagem."""
    if min(im.size) < MIN_CHECK_SIDE:
        return []
    im = im.convert('RGBA')
    a = np.asarray(im)
    rgb, alpha = a[..., :3], a[..., 3]
    H, W = alpha.shape

    def split(box, d):
        x0, y0, x1, y1 = box
        if d == 0 or min(x1 - x0, y1 - y0) < 60:
            return [box]
        sub_rgb, sub_a = rgb[y0:y1, x0:x1], alpha[y0:y1, x0:x1]
        best = []
        for axis in (0, 1):
            parts = _split_axis(sub_rgb, sub_a, axis)
            kids = [_trim(rgb, alpha, [x0 + a_, y0, x0 + b_, y1] if axis == 0 else [x0, y0 + a_, x1, y0 + b_])
                    for a_, b_ in parts]
            if len(kids) > max(1, len(best)) and all(_photo_like(rgb, alpha, k) for k in kids):
                best = kids
        if not best:
            return [box]
        return [b for k in best for b in split(k, d - 1)]

    boxes = split([0, 0, W, H], depth)
    return boxes if len(boxes) >= 2 else []


# ---------------------------------------------------------------- rostos

def _iou(a, b):
    ax, ay, aw, ah = a
    bx, by, bw, bh = b
    ix = max(0, min(ax + aw, bx + bw) - max(ax, bx))
    iy = max(0, min(ay + ah, by + bh) - max(ay, by))
    inter = ix * iy
    return inter / float(aw * ah + bw * bh - inter)


def faces(im):
    """Rostos [x, y, w, h] confirmados: achados por duas cascatas, ou com olho dentro.
    Fotos intraorais (só dentes) não têm olhos nem rosto frontal → não disparam."""
    if min(im.size) < MIN_CHECK_SIDE:
        return []
    g = cv2.cvtColor(np.asarray(flatten(im)), cv2.COLOR_RGB2GRAY)
    g = cv2.equalizeHist(g)
    m = min(g.shape)
    ms = max(24, int(m * 0.12))
    path = cv2.data.haarcascades
    det = lambda name, mn, size: [tuple(int(v) for v in r) for r in cv2.CascadeClassifier(
        path + name).detectMultiScale(g, 1.1, mn, minSize=(size, size))]
    f1 = det('haarcascade_frontalface_default.xml', 5, ms)
    f2 = det('haarcascade_frontalface_alt2.xml', 5, ms)
    eyes = det('haarcascade_eye.xml', 6, max(12, int(m * 0.04)))
    out = []
    for f in f1 + f2:
        x, y, w, h = f
        both = any(_iou(f, o) > 0.3 for o in (f2 if f in f1 else f1))
        eye_in = any(x <= ex + ew / 2 <= x + w and y + 0.2 * h <= ey + eh / 2 <= y + 0.55 * h
                     for ex, ey, ew, eh in eyes)
        if (both or eye_in) and not any(_iou(f, o) > 0.3 for o in out):
            out.append(f)
    return [list(f) for f in out]


# ---------------------------------------------------------------- tipo e duplicatas

CHECKED = {'foto', 'desenho', 'indefinido'}  # tipos que recebem checagens e vão para o contato.png
TIPO_LABEL = {  # (singular, plural) do resumo
    'forma chapada': ('forma vetorial', 'formas vetoriais'), 'filete': ('filete', 'filetes'),
    'desenho': ('desenho', 'desenhos'), 'foto': ('foto', 'fotos'),
    'indefinido': ('sem classificação', 'sem classificação'),
}


def _features(im):
    """Medidas de cor/textura (em ≤ 400 px, só pixels opacos):
    top6     fração coberta pelas 6 cores dominantes (RGB em 16 níveis)
    cfrac    fração fora da cor dominante ("conteúdo" sobre o fundo)
    ctop5    fração do conteúdo coberta pelas suas 5 cores principais
    cn90     nº de cores para cobrir 90 % do conteúdo
    gentle   fração de pixels com degradê suave (sombreado, tom contínuo, textura)."""
    im = scaled(im.convert('RGBA'), 400 / max(im.size), Image.BILINEAR)
    a = np.asarray(im).astype(np.int32)
    op = a[..., 3] >= 250  # borda antisserrilhada e sombra semitransparente não contam
    if op.sum() < 50:
        op = a[..., 3] > 16
    if not op.any():
        return None
    q = a[..., :3] // 16
    key = (q[..., 0] * 256 + q[..., 1] * 16 + q[..., 2])[op]
    cnt = np.bincount(key, minlength=4096)
    order = np.argsort(cnt)[::-1]
    top6 = float(cnt[order[:6]].sum() / key.size)
    rest = key[key != order[0]]
    cfrac = rest.size / key.size
    if rest.size:
        c = np.sort(np.bincount(rest, minlength=4096))[::-1] / rest.size
        ctop5, cn90 = float(c[:5].sum()), int((np.cumsum(c) < 0.9).sum()) + 1
    else:
        ctop5, cn90 = 1.0, 1
    g = a[..., :3].mean(-1)
    gm = np.maximum(np.abs(np.diff(g, axis=1))[:-1], np.abs(np.diff(g, axis=0))[:, :-1])
    gm = gm[op[:-1, :-1] & op[1:, :-1] & op[:-1, 1:]]
    gentle = float(((gm > 1) & (gm <= 8)).mean()) if gm.size else 0.0
    return dict(top6=top6, cfrac=cfrac, ctop5=ctop5, cn90=cn90, gentle=gentle)


def classify(im):
    """filete | forma chapada | desenho | foto (ou indefinido, sem numpy).
    Canva/PowerPoint exportam formas vetoriais (cartões, círculos, setas, faixas) como
    imagens; elas não precisam de checagem nem de lugar no contato.png."""
    w, h = im.size
    if min(w, h) < 16 or max(w, h) / min(w, h) > 30:
        return 'filete'
    if np is None:
        return 'indefinido'
    f = _features(im)
    if f is None:
        return 'forma chapada'
    drawn_on_bg = f['cfrac'] >= 0.05 and f['ctop5'] < 0.85  # ilustração sobre fundo liso
    if f['top6'] >= 0.95 and f['gentle'] < 0.15 and not drawn_on_bg:
        return 'forma chapada'
    if f['gentle'] >= 0.2 or f['cn90'] >= 64 or f['top6'] < 0.5:
        return 'foto'
    return 'desenho'


def fingerprint(im):
    """(proporção, hash médio 16×16 em cinza, miniatura 16×16 RGB) para achar duplicatas."""
    small = flatten(im.convert('RGBA').resize((16, 16), Image.BOX))
    g = list(small.convert('L').tobytes())
    m = sum(g) / len(g)
    bits = sum(1 << k for k, v in enumerate(g) if v > m)
    return im.width / im.height, bits, small.tobytes()


def same_image(a, b):
    """Idêntica ou quase: mesma proporção (±2 %), hash médio a ≤ 10 de 256 bits e cores
    iguais em 95 % da miniatura (±20/255; o hash em cinza sozinho junta cartões brancos
    com cabeçalhos de cores diferentes)."""
    (ra, ha, ta), (rb, hb, tb) = a, b
    if abs(ra / rb - 1) > 0.02 or bin(ha ^ hb).count('1') > 10:
        return False
    diff = sorted(max(abs(ta[k + c] - tb[k + c]) for c in range(3)) for k in range(0, len(ta), 3))
    return diff[int(0.95 * (len(diff) - 1))] <= 20


def summary(items):
    """'144 extraídas: 98 formas vetoriais, 40 filetes, 2 desenhos (1 duplicata), 0 fotos'."""
    parts = []
    for t in ('forma chapada', 'filete', 'desenho', 'foto', 'indefinido'):
        group = [it for it in items if it['tipo'] == t]
        if t == 'indefinido' and not group:
            continue
        one, many = TIPO_LABEL[t]
        p = f"{len(group)} {one if len(group) == 1 else many}"
        dups = sum('duplicata_de' in it for it in group)
        if dups:
            p += f" ({dups} duplicata{'s' if dups > 1 else ''})"
        parts.append(p)
    return f"{len(items)} extraída{'s' if len(items) != 1 else ''}: " + ', '.join(parts)


# ---------------------------------------------------------------- principal

ALERT_KEYS = ('marca_dagua', 'colagem', 'rosto')


def is_small(it):
    return it['tipo'] in CHECKED and max(it['size']) < 400


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    flags = {a for a in sys.argv[1:] if a.startswith('--')}
    unknown = flags - {'--split-collages', '--sem-ocr', '--todas'}
    if len(args) < 2 or unknown:
        print(__doc__)
        sys.exit(1)
    pdf, out = Path(args[0]), Path(args[1])
    raw = out / '_bruto'
    raw.mkdir(parents=True, exist_ok=True)
    workers = os.cpu_count() or 2

    # miniaturas das páginas: em segundo plano enquanto o resto roda
    thumbs_proc = subprocess.Popen(['pdftoppm', '-r', '30', '-png', str(pdf), str(raw / 'pg')],
                                   stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)

    # 1. inventário: página, número, tipo (image/smask)
    rows = []
    for line in run('pdfimages', '-list', str(pdf)).splitlines()[2:]:
        c = line.split()
        if len(c) > 5:
            rows.append({'page': int(c[0]), 'num': int(c[1]), 'type': c[2], 'w': int(c[3]), 'h': int(c[4])})
    # uma chamada do pdfimages por página, em paralelo (PDF do Canva: ~150 formas → 4x mais
    # rápido); a numeração de cada chamada recomeça em 0 → soma o 1º número global da página
    first_num = {}
    for r in rows:
        first_num.setdefault(r['page'], r['num'])

    def dump(page):
        run('pdfimages', '-png', '-f', str(page), '-l', str(page), str(pdf), str(raw / f'img{page:04d}'))
        return {first_num[page] + int(p.stem.split('-')[1]): p for p in raw.glob(f'img{page:04d}-*.png')}

    files = {}
    with ThreadPoolExecutor(max_workers=workers) as ex:
        for got in ex.map(dump, sorted(first_num)):
            files.update(got)

    # 2. imagem + smask seguinte → RGBA aparado; tipo e impressão digital
    def extract(i):
        r = rows[i]
        im = Image.open(files[r['num']]).convert('RGB')
        nxt = rows[i + 1] if i + 1 < len(rows) else None
        if nxt and nxt['type'] == 'smask' and nxt['page'] == r['page']:
            im = im.convert('RGBA')
            im.putalpha(Image.open(files[nxt['num']]).convert('L').resize(im.size))
            bbox = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
            if bbox:
                im = im.crop(bbox)
            name = f"p{r['page']:02d}-{r['num']:03d}.png"
        else:
            name = f"p{r['page']:02d}-{r['num']:03d}.jpg"
        dst = out / name
        im.save(dst, quality=92) if name.endswith('.jpg') else im.save(dst)
        it = {'file': name, 'page': r['page'], 'size': list(im.size), 'alpha': name.endswith('.png'),
              'tipo': classify(im)}
        return it, fingerprint(im)

    with ThreadPoolExecutor(max_workers=workers) as ex:
        extracted = list(ex.map(extract, [i for i, r in enumerate(rows) if r['type'] == 'image']))
    out_items = [it for it, _ in extracted]

    # duplicatas: a primeira fica; as outras apontam para ela (e herdam tipo e alertas)
    firsts = []
    for it, fp in extracted:
        orig = next((o for o, ofp in firsts if same_image(fp, ofp)), None)
        if orig is None:
            firsts.append((it, fp))
        else:
            it['duplicata_de'] = orig['file']
            it['tipo'] = orig['tipo']

    # 3. alertas (só desenho/foto com lado menor ≥ 120 px): marca d'água, colagem, rosto
    use_ocr = TESSERACT and '--sem-ocr' not in flags

    def check(it):
        im = Image.open(out / it['file'])
        marks = []
        if np is not None and diagonal_lattice(im):
            marks.append(LATTICE_LABEL)
        if use_ocr:
            marks += ocr_marks(out / it['file'])
        if marks:
            it['marca_dagua'] = marks
        if np is not None:
            boxes = collage_boxes(im)
            if boxes:
                it['colagem'] = boxes
                if '--split-collages' in flags:
                    stem, parts = Path(it['file']).stem, []
                    for k, b in enumerate(boxes):
                        pn = f"{stem}-{chr(97 + k)}.png"
                        im.crop(b).save(out / pn)
                        parts.append(pn)
                    it['partes'] = parts
        if cv2 is not None:
            fs = faces(im)
            if fs:
                it['rosto'] = fs

    todo = [it for it in out_items
            if it['tipo'] in CHECKED and 'duplicata_de' not in it and min(it['size']) >= CHECK_SIDE]
    with ThreadPoolExecutor(max_workers=workers) as ex:
        list(ex.map(check, todo))
    by_name = {it['file']: it for it in out_items}
    copies = {}
    for it in out_items:
        if 'duplicata_de' in it:
            orig = by_name[it['duplicata_de']]
            copies.setdefault(orig['file'], []).append(it['file'])
            for key in ALERT_KEYS:
                if key in orig:
                    it[key] = orig[key]

    # 4. miniaturas das páginas
    if thumbs_proc.wait() != 0:
        raise subprocess.CalledProcessError(thumbs_proc.returncode, 'pdftoppm', stderr=thumbs_proc.stderr.read())
    pages = sorted(raw.glob('pg-*.png'))
    if pages:
        thumbs = [Image.open(p) for p in pages]
        tw, th = thumbs[0].size
        cols = 5
        sheet = Image.new('RGB', (tw * cols, (th + 20) * ((len(thumbs) + cols - 1) // cols)), 'white')
        d = ImageDraw.Draw(sheet)
        font, txt = label_font(12)
        for k, t in enumerate(thumbs):
            x, y = (k % cols) * tw, (k // cols) * (th + 20)
            sheet.paste(t, (x, y + 20))
            d.text((x + 4, y + 3), txt(f'página {k + 1}'), fill='black', font=font)
        sheet.save(out / 'paginas.png')

    # 5. folha de contato: desenhos e fotos (e o que tiver alerta); --todas mostra tudo
    todas = '--todas' in flags
    shown = [it for it in out_items if todas or ('duplicata_de' not in it and (
        it['tipo'] in CHECKED or any(k in it for k in ALERT_KEYS)))]
    resumo = summary(out_items)
    head = resumo + (f' · {len(shown)} na folha' + ('' if todas else ' (use --todas para ver tudo)'))
    T, LBL, TOP = 220, 46, 30
    cols = 6
    font, txt = label_font(12)
    rows_n = (len(shown) + cols - 1) // cols
    sheet = Image.new('RGB', (T * cols, TOP + (T + LBL) * rows_n), (60, 60, 60))
    d = ImageDraw.Draw(sheet)
    d.rectangle([0, 0, T * cols, TOP - 1], fill=(30, 30, 30))
    d.text((8, 8), txt(head), fill='white', font=font)
    for k, it in enumerate(shown):
        im = Image.open(out / it['file']).convert('RGBA')
        sc = min((T - 12) / im.width, (T - 12) / im.height, 1)
        im = im.resize((max(1, round(im.width * sc)), max(1, round(im.height * sc))), Image.LANCZOS)
        x, y = (k % cols) * T, TOP + (k // cols) * (T + LBL)
        sheet.paste(im, (x + 6, y + 6), im)
        for key, color in (('colagem', (255, 200, 0)), ('rosto', (255, 60, 60))):
            for b in it.get(key, []):
                x0, y0, x1, y1 = b if key == 'colagem' else (b[0], b[1], b[0] + b[2], b[1] + b[3])
                d.rectangle([x + 6 + x0 * sc, y + 6 + y0 * sc, x + 6 + x1 * sc - 1, y + 6 + y1 * sc - 1],
                            outline=color, width=2)
        d.text((x + 6, y + T - 4), f"{it['file']} {it['size'][0]}x{it['size'][1]}", fill='white', font=font)  # "x" ASCII
        warn = [w for w, key in (("marca d'água?", 'marca_dagua'), ('colagem?', 'colagem'), ('rosto?', 'rosto'))
                if key in it]
        if is_small(it):
            warn.append('pequena')
        if warn:
            d.text((x + 6, y + T + 12), txt(', '.join(warn)), fill=(255, 90, 90), font=font)
        note = it['tipo']
        if 'duplicata_de' in it:
            note += f" · = {Path(it['duplicata_de']).stem}"
        elif it['file'] in copies:
            n = len(copies[it['file']])
            note += f" · +1 cópia ({Path(copies[it['file']][0]).stem})" if n == 1 else f' · +{n} cópias'
        d.text((x + 6, y + T + 28), txt(note), fill=(170, 170, 170), font=font)
    sheet.save(out / 'contato.png')
    (out / 'imagens.json').write_text(json.dumps(out_items, indent=2, ensure_ascii=False))

    # 6. relatório
    print(f'{resumo}')
    print(f'  em {out}/ (contato.png: {len(shown)} imagens{"" if todas else ", desenhos e fotos"}; '
          'paginas.png; imagens.json com "tipo" e "duplicata_de")')
    if not todas and len(shown) < len(out_items):
        left = []
        if any(it['tipo'] not in CHECKED for it in out_items):
            left.append('formas vetoriais e filetes (sem checagem)')
        if any('duplicata_de' in it for it in out_items):
            left.append('duplicatas (herdam os alertas da original)')
        print(f"  Fora do contato.png: {' e '.join(left)}; use --todas para ver tudo.")
    for it in out_items:
        f = it['file']
        if 'duplicata_de' in it:  # alertas já saem na original
            continue
        also = f" (também: {', '.join(copies[f])})" if f in copies else ''
        if is_small(it):
            print(f"  ! {f}{also} tem {it['size'][0]}x{it['size'][1]} px: vai borrar se ampliada; peça o original")
        if 'marca_dagua' in it:
            print(f"  ! {f}{also}: marca d'água? {', '.join(it['marca_dagua'])} → confira; não use imagem com marca "
                  'de banco de imagens/autor (substitua por desenho/3D/simulação ou peça o original)')
        if 'colagem' in it:
            boxes = ' '.join(','.join(map(str, b)) for b in it['colagem'])
            done = f" → gravadas: {', '.join(it['partes'])}" if 'partes' in it else ' (use --split-collages para gravar as partes)'
            print(f"  ! {f}{also}: colagem de {len(it['colagem'])} fotos? recortes x0,y0,x1,y1: {boxes}{done}")
        if 'rosto' in it:
            anon = out / f"{Path(f).stem}-anon{Path(f).suffix}"
            print(f"  ! {f}{also}: foto de paciente identificável? pergunte ao autor; padrão: desfocar os olhos com "
                  f"scripts/blur-region.py {out / f} {anon} --eyes")
    if np is None:
        print('  Sem numpy: tipo (forma/desenho/foto), grade de marca d\'água e colagens não foram verificados '
              '(pip install numpy); confira no contato.png.')
    if not TESSERACT:
        print('  Sem tesseract: o OCR de marca d\'água (Canva, bancos de imagem, sites, nomes/datas) não foi '
              'feito; confira a olho no contato.png (apt-get install tesseract-ocr / brew install tesseract).')
    elif not use_ocr:
        print('  OCR pulado (--sem-ocr): textos de marca d\'água (sites, nomes/datas) não foram verificados.')
    print('  Marca d\'água sem texto legível (logo pequeno, assinatura) escapa da detecção: passe o olho no contato.png.')
    if cv2 is None:
        print('  Sem OpenCV (pip install "opencv-python-headless<5"): rostos de paciente não foram verificados; '
              'confira no contato.png (padrão: desfocar os olhos com scripts/blur-region.py).')
    print('  Ao recortar, não corte o objeto: recorte só o que é claramente separado (e confira o resultado).')


if __name__ == '__main__':
    main()
