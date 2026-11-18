"""Detecções auxiliares do extract-pdf-images.py (módulo, não é comando).

- tabela(im, palavras): grade de linhas retas com texto nas células (doses, valores).
- tabela_rascunho(im, grade): OCR linha a linha da tabela, só como rascunho a conferir.
- cursores(im): seta do mouse (captura de tela ou quadro de vídeo).
- banco_aproximado(palavras): nome de banco de imagens lido torto pelo OCR
  ("depositehotos", "Sepositphstos").
- mesma_imagem_fina(a, b): confirma uma duplicata em resolução maior (duas caixas que só
  diferem na letra da etiqueta, "M" × "FM", não são duplicatas).
- texto_invisivel(pdf): texto que o pdftotext devolve mas o slide não mostra (branco no
  branco, coberto por imagem, fora da página): modelo do Canva.

Requer numpy e Pillow; cursores usa OpenCV (sem ele, devolve []); texto_invisivel usa
pdfplumber e pdftoppm (sem eles, devolve None).
"""
import difflib
import io
import os
import re
import shutil
import subprocess

from PIL import Image, ImageDraw, ImageFilter, ImageOps

try:
    import numpy as np
except ImportError:
    np = None
try:
    import cv2
except ImportError:
    cv2 = None

TESSERACT = shutil.which('tesseract')


def ocr_lang():
    """'por+eng' se o pacote de português estiver instalado; senão 'eng' (ou None sem OCR)."""
    if not TESSERACT:
        return None
    try:
        out = subprocess.run([TESSERACT, '--list-langs'], capture_output=True, text=True).stdout
    except OSError:
        return 'eng'
    langs = set(out.split())
    return 'por+eng' if 'por' in langs and 'eng' in langs else ('por' if 'por' in langs else 'eng')


def _gray_on_white(im, max_side=None):
    im = im.convert('RGBA')
    base = Image.new('RGBA', im.size, (255, 255, 255, 255))
    base.alpha_composite(im)
    g = base.convert('L')
    if max_side and max(g.size) > max_side:
        s = max_side / max(g.size)
        g = g.resize((max(1, round(g.width * s)), max(1, round(g.height * s))), Image.BILINEAR)
    return g


# ---------------------------------------------------------------- tabela

def _longest_run(mask, gap=3):
    """Maior trecho contínuo de True, tolerando buracos de até `gap`."""
    best = cur = g = 0
    for v in mask:
        if v:
            cur += 1 + (g if cur else 0)
            g = 0
        elif cur:
            g += 1
            if g > gap:
                best, cur, g = max(best, cur), 0, 0
    return max(best, cur)


def _straight_lines(a, axis, span):
    """Posições de linhas retas (filete fino ou borda entre faixas de cor) que atravessam
    ≥ `span` da imagem num trecho contínuo. axis=0: horizontais; 1: verticais."""
    if axis == 1:
        a = a.T
    d = np.abs(np.diff(a, axis=0)) > 12
    n = a.shape[1]
    out = []
    for y in np.where(d.mean(1) >= span)[0]:
        if _longest_run(d[y]) >= span * n:
            if out and y - out[-1][-1] <= 3:
                out[-1].append(int(y))
            else:
                out.append([int(y)])
    return [int(round(sum(o) / len(o))) + 1 for o in out]


def _regular_run(pos, n):
    """Maior sequência de linhas com espaçamento parecido (linhas de uma tabela)."""
    best = []
    for i in range(len(pos)):
        for j in range(i + 3, len(pos) + 1):
            gaps = np.diff(pos[i:j])
            med = float(np.median(gaps))
            if med >= 0.02 * n and np.all(np.abs(gaps - med) <= 0.35 * med + 2) and j - i > len(best):
                best = pos[i:j]
    return best


def tabela(im, palavras=None):
    """Tabela em imagem: {'linhas', 'colunas', 'caixa': [x0, y0, x1, y1], 'h': [...], 'v': [...],
    'celulas_com_texto'} em px da imagem, ou None.
    Grade = linhas horizontais (≥ 50 % da largura) e verticais (≥ 30 % da altura). Com OCR
    (`palavras`: [(texto, [x0, y0, x1, y1])]), exige texto em boa parte das células (fotos com
    réguas, telas e prateleiras também têm linhas retas); sem OCR, exige ≥ 5 linhas com
    espaçamento regular."""
    if np is None or min(im.size) < 80:
        return None
    g = _gray_on_white(im, 800)
    s = im.width / g.width
    a = np.asarray(g, dtype=np.float32)
    H, W = a.shape
    hs = [y for y in _straight_lines(a, 0, 0.5) if 0.01 * H < y < 0.99 * H]
    vs = [x for x in _straight_lines(a, 1, 0.3) if 0.02 * W < x < 0.98 * W]
    if len(hs) < 3 or len(vs) < 2:
        return None
    gaps = np.diff([0] + hs + [H])
    if float(np.median(gaps)) > 0.2 * H or float(np.diff(hs).max()) > 0.4 * H:  # painéis de tela, não linhas
        return None
    ys = [0] + hs + [H]
    xs = [0] + vs + [W]
    filled = None
    if palavras is not None:
        cells = set()
        for txt, (x0, y0, x1, y1) in palavras:
            if sum(ch.isalnum() for ch in txt) < 1:
                continue
            cx, cy = (x0 + x1) / 2 / s, (y0 + y1) / 2 / s
            r = sum(1 for y in ys[1:-1] if y <= cy)
            c = sum(1 for x in xs[1:-1] if x <= cx)
            cells.add((r, c))
        filled = len(cells)
        total = (len(ys) - 1) * (len(xs) - 1)
        # o OCR perde células de um dígito só: grade regular basta com 1/4 das células lidas
        need = 0.25 if len(_regular_run(hs, H)) >= 5 else 0.35
        if filled < 6 or filled < need * total:
            return None
    elif len(_regular_run(hs, H)) < 5:
        return None
    sc = lambda v: int(round(v * s))
    return {'linhas': len(ys) - 1, 'colunas': len(xs) - 1, 'caixa': [0, sc(hs[0]) if hs else 0, im.width, im.height],
            'h': [sc(y) for y in hs], 'v': [sc(x) for x in vs], 'celulas_com_texto': filled}


def tabela_rascunho(im, grade, lang='eng'):
    """OCR de cada faixa entre linhas horizontais, palavras distribuídas pelas colunas.
    É rascunho: o OCR troca 4,5 por "45" com confiança alta; palavras com confiança < 85 vêm
    marcadas com "?", mas a falta de "?" não garante nada."""
    if not TESSERACT:
        return None
    g = _gray_on_white(im)
    W, H = g.size
    ys = [0] + grade['h'] + [H]
    xs = [0] + grade['v'] + [W]
    # apaga os filetes verticais (o OCR lê "|")
    a = np.asarray(g).copy()
    for x in grade['v']:
        x0, x1 = max(0, x - 3), min(W, x + 3)
        a[:, x0:x1] = np.median(a[:, max(0, x - 8):min(W, x + 8)], axis=1, keepdims=True).astype(a.dtype)
    g = Image.fromarray(a)
    rows = []
    env = dict(os.environ, OMP_THREAD_LIMIT='1')
    for y0, y1 in zip(ys, ys[1:]):
        if y1 - y0 < 6:
            continue
        strip = g.crop((0, y0, W, y1))
        k = 3 if strip.height < 60 else 2
        strip = strip.resize((W * k, (y1 - y0) * k), Image.LANCZOS)
        if np.asarray(strip).mean() < 128:
            strip = ImageOps.invert(strip)
        b = io.BytesIO()
        strip.save(b, 'PNG')
        cmd = [TESSERACT, 'stdin', 'stdout', '--psm', '6'] + (['-l', lang] if lang else []) + ['tsv']
        out = subprocess.run(cmd, input=b.getvalue(), capture_output=True, env=env).stdout.decode('utf-8', 'replace')
        cells = [[] for _ in xs[:-1]]
        for row in out.splitlines()[1:]:
            c = row.split('\t')
            if len(c) < 12 or not c[11].strip():
                continue
            try:
                conf = float(c[10])
            except ValueError:
                continue
            if conf < 0:
                continue
            xc = (int(c[6]) + int(c[8]) / 2) / k
            col = max(i for i, v in enumerate(xs[:-1]) if xc >= v)
            w = c[11].strip()
            if set(w) <= set('|[]{}()-_—=:;.,\'"`~'):
                continue
            cells[col].append(w if conf >= 85 else w + '?')
        rows.append(' | '.join(' '.join(c) for c in cells))
    return rows


# ---------------------------------------------------------------- cursor do mouse

# seta padrão (Windows/macOS), ponta em (0, 0); unidade = altura/17,6
_ARROW = [(0, 0), (0, 15.5), (3.8, 12), (6.6, 17.6), (9, 16.6), (6.4, 11), (11.2, 11)]
_CURSOR_H = (9, 10, 11, 12, 13, 14, 16, 18, 20, 23, 26)
_TPL = None


def _cursor_templates():
    global _TPL
    if _TPL is None:
        _TPL = []
        for h in _CURSOR_H:
            k, pad, S = h / 17.6, 3, 4
            W, H = int(12 * k) + 2 * pad + 1, int(18 * k) + 2 * pad + 1
            img = Image.new('L', (W * S, H * S), 255)
            ImageDraw.Draw(img).polygon([((x * k + pad) * S, (y * k + pad) * S) for x, y in _ARROW], fill=0)
            img = img.resize((W, H), Image.BOX).filter(ImageFilter.GaussianBlur(0.6))
            _TPL.append((h, np.asarray(img, dtype=np.float32)))
    return _TPL


def cursores(im, limiar=0.87):
    """Setas de mouse [x, y, w, h, conf] (ponta em x, y): seta escura de 9–26 px com fundo
    mais claro em volta, no formato da seta (lado esquerdo reto, ponta em cima).
    Medido em 285 imagens de 10 aulas: 2 cursores reais achados, 0 falsos (um traço de linha
    tracejada chega a 0,89 de semelhança, mas não tem o formato)."""
    if np is None or cv2 is None or min(im.size) < 40:
        return []
    g = np.asarray(_gray_on_white(im), dtype=np.float32)
    found = []
    for h, t in _cursor_templates():
        if t.shape[0] >= g.shape[0] or t.shape[1] >= g.shape[1]:
            continue
        r = np.nan_to_num(cv2.matchTemplate(g, t, cv2.TM_CCOEFF_NORMED))
        inner, ring, shape = t < 100, t > 230, t < 128
        for y, x in zip(*np.where(r >= limiar)):
            w = g[y:y + t.shape[0], x:x + t.shape[1]]
            iv, rv = w[inner], w[ring]
            if iv.mean() > 70 or rv.mean() - iv.mean() < 90 or iv.std() > 35:
                continue
            dark = w < (iv.mean() + rv.mean()) / 2
            iou = (dark & shape).sum() / max(1, (dark | shape).sum())
            if iou < 0.68:
                continue
            found.append((float(r[y, x]), int(x), int(y), t.shape[1], t.shape[0]))
    found.sort(reverse=True)
    keep = []
    for c in found:
        if all(abs(c[1] - k[1]) > 12 or abs(c[2] - k[2]) > 12 for k in keep):
            keep.append(c)
    return [[x + 3, y + 3, w - 6, hh - 6, round(sc, 2)] for sc, x, y, w, hh in keep[:3]]


# ---------------------------------------------------------------- banco de imagens (OCR torto)

STOCK_NAMES = ['depositphotos', 'shutterstock', 'istockphoto', 'dreamstime', 'gettyimages',
               'adobestock', 'freepik', 'alamy', 'bigstock', 'vecteezy', 'pngtree', 'canstockphoto']


def banco_aproximado(palavras):
    """Nomes de banco lidos com erro pelo OCR (marca d'água em diagonal, translúcida):
    'depositehotos' → depositphotos. Exige 2 leituras parecidas (≥ 0,75) ou 1 muito
    parecida (≥ 0,88): uma palavra comum não vira banco."""
    hits = {}
    for w in palavras:
        t = re.sub(r'[^a-z0-9]', '', w.lower())
        if len(t) < 7:
            continue
        for name in STOCK_NAMES:
            r = difflib.SequenceMatcher(None, t, name).ratio()
            if r >= 0.75:
                hits.setdefault(name, []).append(r)
    return [n for n, rs in hits.items() if len(rs) >= 2 or max(rs) >= 0.88]


# ---------------------------------------------------------------- duplicata confirmada

def mesma_imagem_fina(a, b):
    """As duas imagens são a mesma em resolução maior? Compara em até 384 px, bloco a bloco
    (a diferença de uma letra numa etiqueta some na média 16×16, mas não no bloco)."""
    if np is None:
        return True
    w = min(a.width, b.width, 384)
    h = max(8, round(w * a.height / a.width))
    ga = np.asarray(_gray_on_white(a).resize((w, h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1)), dtype=np.float32)
    gb = np.asarray(_gray_on_white(b).resize((w, h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1)), dtype=np.float32)
    d = np.abs(ga - gb)
    k = max(6, round(min(w, h) / 32))  # blocos de ~3 % do lado
    H2, W2 = (h // k) * k, (w // k) * k
    blocks = d[:H2, :W2].reshape(H2 // k, k, W2 // k, k).mean((1, 3))
    return float(blocks.max()) < 12


# ---------------------------------------------------------------- texto invisível no PDF

def texto_invisivel(pdf, paginas_png=None, dpi=40):
    """Por página: blocos de texto que estão no PDF (e no pdftotext) mas não aparecem na
    página renderizada: fora da página, da mesma cor do fundo ou cobertos por forma lisa.
    Devolve {página: [{'texto', 'caixa': [x0, y0, x1, y1] em pt, 'motivo'}]} ou None.
    Texto coberto por uma FOTO não é detectado (a caixa não fica lisa).
    paginas_png: as páginas já renderizadas (uma por página, em ordem), para não renderizar
    de novo."""
    try:
        import pdfplumber
    except ImportError:
        return None
    if np is None or not shutil.which('pdftoppm'):
        return None
    import logging
    import tempfile
    logging.getLogger('pdfminer').setLevel(logging.ERROR)
    res = {}
    with tempfile.TemporaryDirectory() as tmp:
        if paginas_png:
            pages = [str(p) for p in paginas_png]
        else:
            try:
                subprocess.run(['pdftoppm', '-r', str(dpi), '-png', str(pdf), os.path.join(tmp, 'p')],
                               check=True, capture_output=True)
            except (subprocess.CalledProcessError, OSError):
                return None
            pages = sorted(os.path.join(tmp, f) for f in os.listdir(tmp) if f.endswith('.png'))
        try:
            doc = pdfplumber.open(str(pdf))
        except Exception:
            return None
        with doc:
            for pno, page in enumerate(doc.pages, 1):
                if pno > len(pages):
                    break
                try:
                    words = page.extract_words()
                except Exception:
                    continue
                if not words:
                    continue
                img = np.asarray(Image.open(pages[pno - 1]).convert('RGB'), dtype=np.float32)
                IH, IW = img.shape[:2]
                sx, sy = IW / float(page.width), IH / float(page.height)
                bad = []
                for w in words:
                    x0, y0, x1, y1 = w['x0'], w['top'], w['x1'], w['bottom']
                    if x1 <= 0 or y1 <= 0 or x0 >= page.width or y0 >= page.height:
                        bad.append((w, 'fora da página'))
                        continue
                    X0, Y0 = max(0, int(x0 * sx)), max(0, int(y0 * sy))
                    X1, Y1 = min(IW, int(np.ceil(x1 * sx))), min(IH, int(np.ceil(y1 * sy)))
                    if X1 - X0 < 2 or Y1 - Y0 < 2:
                        continue
                    box = img[Y0:Y1, X0:X1].reshape(-1, 3)
                    # caixa lisa: não há letra desenhada ali (branco no branco, ou coberta por
                    # uma forma lisa). A cor que o PDF declara não serve: já veio errada.
                    if float(box.std(0).max()) < 6:
                        bad.append((w, 'sem letra visível (mesma cor do fundo ou coberto)'))
                if not bad:
                    continue
                # agrupa em linhas (mesmo motivo, mesma linha)
                lines = []
                for w, why in bad:
                    for ln in lines:
                        if ln['motivo'] == why and abs(ln['_top'] - w['top']) < 3 and w['x0'] - ln['caixa'][2] < 30:
                            ln['texto'] += ' ' + w['text']
                            ln['caixa'][2] = round(max(ln['caixa'][2], w['x1']), 1)
                            ln['caixa'][3] = round(max(ln['caixa'][3], w['bottom']), 1)
                            break
                    else:
                        lines.append({'texto': w['text'], 'motivo': why, '_top': w['top'],
                                      'caixa': [round(w['x0'], 1), round(w['top'], 1), round(w['x1'], 1), round(w['bottom'], 1)]})
                for ln in lines:
                    ln.pop('_top')
                n_words = sum(len(ln['texto'].split()) for ln in lines)
                if n_words >= 2:  # uma letra solta sobre foto é ruído de medida
                    res[pno] = lines
    return res
