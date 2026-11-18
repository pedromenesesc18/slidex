#!/usr/bin/env python3
"""Extrai as imagens de um PDF (Canva, PowerPoint exportado…) prontas para o deck.

    python3 scripts/extract-pdf-images.py <arquivo.pdf> <pasta-saida> [--split-collages] [--sem-ocr] [--todas]

- Junta cada imagem à sua máscara de transparência (smask) → PNG com fundo transparente
  (recortes de produto, instrumentos, ícones). Apara a borda transparente.
- Posição (requer pdfminer.six, que vem com pdfplumber: pip install pdfminer.six): para cada
  imagem, a página, a caixa na página ("bbox", em pt, origem no canto superior esquerdo), a
  ordem de leitura (de cima para baixo, da esquerda para a direita) e o RECORTE VISÍVEL: o
  Canva/PowerPoint mostra só parte da imagem (clip) e pode girá-la. Os NOMES seguem a ordem
  de leitura (p04-007 está antes/à esquerda de p04-008). Quando o slide mostra menos de 97 %
  da imagem, ou a imagem está girada, grava também <nome>-slide.<ext>: a imagem como aparece
  no slide.
- Classifica cada imagem ("tipo" no imagens.json): "filete" (proporção > 30 ou lado < 16 px),
  "forma chapada" (forma vetorial achatada: cartão, círculo, seta, ícone de traço), "desenho"
  (ilustração: poucas cores, mas com estrutura) ou "foto" (foto, radiografia: tom contínuo,
  textura, objeto fotografado sobre fundo branco). Bitmap com textura nunca é "forma".
- Duplicatas (hash médio 16×16 + mesma proporção + mesmas cores, confirmadas bloco a bloco em
  até 384 px): fica a primeira; as outras ganham "duplicata_de" e herdam o tipo e os alertas.
  Parecidas que diferem num detalhe (caixas "M" × "FM") ganham só "quase_duplicata_de": as
  duas ficam.
- Texto invisível: o que o pdftotext devolve e a página não mostra (branco no branco, fora da
  página: bloco escondido do modelo do Canva) sai no resumo e em texto-invisivel.json.
- PDF "achatado" (cada página é uma imagem só, do tamanho da página): avisa no resumo; o
  texto vem da camada de OCR (pdftotext -layout) e as figuras se recortam da página.
- Gera paginas.png (miniatura de cada página), contato.png (resumo no topo + desenhos e fotos
  com nome, posição, tamanho em px e alertas em vermelho; --todas inclui formas, filetes e
  duplicatas) e imagens.json (inventário + posição + tipo + alertas por imagem).
- Alertas (só em desenho/foto), no terminal, no contato.png e no imagens.json. São
  suspeitas a conferir olhando, não veredito:
  · "dados_paciente": nome, nascimento, prontuário, CPF, telefone, convênio, indicante,
    datas… lidos por OCR, com as caixas da região [x0, y0, x1, y1] e se estão dentro ou
    fora da parte visível no slide. Recorte/cubra NO ARQUIVO antes de usar.
  · "rosto": rostos [x, y, w, h] (YuNet do OpenCV; reserva: cascatas Haar), com confiança;
    "rosto?" = pessoa provável (confira). Fotos de dentes/radiografias são filtradas.
  · "marca_dagua": grade diagonal do Canva/bancos de imagem e nomes de banco lidos por OCR
    (também em diagonal e translúcidos: "depositphotos" num painel de colagem).
  · "camada_canva": a imagem está montada sobre/sob um elemento translúcido do Canva com a
    marca d'água (sombra, brilho Canva Pro). O arquivo sai limpo, mas pode ser do mesmo banco:
    confira a origem. O elemento vira tipo "camada" (fora do contato) com a lista "cobre";
    um fundo de página com a marca ("fundo") não marca as imagens por cima dele.
  · "credito": atribuição de terceiro (@perfil, ©, "Sobrenome, A. B.", "(Autor, 2007)",
    site, nome na vertical, "Dr./Prof. Nome", instituição ("Departamento de…", "PUC"),
    clínica ("Danti Odontologia"), o mesmo nome em 2+ lugares (assinatura), texto
    translúcido que só o realce lê ("FABIO HIRATA")): mantenha visível e peça permissão; não
    é marca d'água. "credito_escondido": o crédito está na parte que o recorte esconde.
  · "logotipo": marca de fabricante/instituição (lista de marcas, ®/™, texto grande isolado).
  · "tabela": grade de linhas com texto nas células (doses, valores) → transcreva e confira
    célula a célula; <nome>-tabela.txt traz um RASCUNHO do OCR, só para conferir.
  · "captura_tela": cursor do mouse na imagem (captura de tela ou quadro de vídeo).
  · "texto_denso": muito texto na imagem (página de livro, tela de app): direitos; o texto
    que a imagem mostra de propósito (URL do produto, interface) é conteúdo.
  · "area_escondida": o arquivo tem mais do que o slide mostra (use <nome>-slide).
  · "colagem": faixas lisas ou divisas finas que separam fotos → caixas [x0, y0, x1, y1];
    --split-collages grava as partes como <nome>-a.png, <nome>-b.png…
  · "quadro_video": foto 1280×720/1920×1080 (quadro de vídeo do Canva: banco de imagens?).
  · pequena (< 400 px): vai borrar se ampliada.
- --sem-ocr pula o OCR (mais rápido; sem dado de paciente, crédito, logotipo, rascunho de tabela).
- OCR em português e inglês quando o pacote existe (tesseract-ocr-por); sem ele, só inglês.

Requer poppler-utils (pdfimages, pdftoppm) e Pillow. Opcionais: pdfminer.six (posição),
numpy (tipo, grade, colagem), tesseract (OCR), opencv-python-headless < 5 (rostos; o modelo
YuNet vem em scripts/modelos/). Sem eles, o script avisa o que precisa ser conferido a olho.
"""
import io
import json
import math
import os
import re
import shutil
import subprocess
import sys
import unicodedata
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

try:
    import numpy as np
except ImportError:  # tipo, grade diagonal e colagem dependem de numpy
    np = None

sys.path.insert(0, str(Path(__file__).resolve().parent))
import deteccoes  # noqa: E402  (módulo ao lado: tabela, cursor, banco torto, duplicata fina, texto invisível)
import rostos  # noqa: E402  (módulo ao lado: detecção de rostos compartilhada com blur-region.py)

TESSERACT = shutil.which('tesseract')
OCR_LANG = deteccoes.ocr_lang()  # 'por+eng' com tesseract-ocr-por; senão 'eng'
# variantes de apoio (giradas, realce) com um modelo só: duas línguas custam ~60 % a mais
OCR_LANG_FAST = 'por' if OCR_LANG and 'por' in OCR_LANG else OCR_LANG
EXTRA_ROTS = ('hp', 'hp-40', 'w')  # variantes só para marca, crédito e logotipo (não para paciente)
LATTICE_LABEL = 'grade diagonal (padrão Canva/banco de imagens)'
MIN_CHECK_SIDE = 64  # abaixo disso nenhuma checagem roda
CHECK_SIDE = 120     # lado menor mínimo para OCR, grade e colagem (rostos: MIN_CHECK_SIDE)
VISIVEL_MIN = 0.97   # o slide mostra menos que isso → grava <nome>-slide (crédito some em 8 % escondidos)


def _fold(t):
    """minúsculas sem acento (para comparar texto do OCR)."""
    return unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode().lower()


# ---------------------------------------------------------------- padrões do OCR

STOCK_RE = re.compile('|'.join([
    r'can[vw]a\b', r'shutter\s?stock', r'\bi\s?stock(?:photo)?', r'freepik', r'getty(?:\s?images)?',
    r'adobe\s?stock', r'dreams\s?time', r'deposit\s?photos', r'\b123\s?rf', r'alamy', r'pngtree',
    r'vecteezy', r'envato', r'bigstock', r'pixabay', r'unsplash', r'pexels', r'depositphotos',
]), re.I)
# rótulos de ficha/laudo (texto já sem acento e em minúsculas)
PATIENT_KEYS = re.compile('|'.join([  # rótulo de ficha = palavra + ":" (texto de tela/livro não casa)
    r'\bpaciente\s*:', r'\bnome\s*:', r'\bnasc(?:imento)?\.?\s*:', r'prontuar\w*\s*(?:n\W{0,2}\s*)?[:\d]', r'\bcpf\b', r'\brg\s*:',
    r'\bidade\s*:', r'\bsexo\s*:', r'conveni\w*\s*:', r'n?dicante\s*:?', r'solicitante\s*:', r'requisitante',
    r'telefone\s*:', r'\btel\s*[.:]', r'\bfone\s*:', r'celular\s*:', r'whats\s?app\s*:?\s*\(?\d', r'endereco\s*:',
    r'data (?:do )?exame', r'\bregistro\s*:', r'\bmatricula\s*:',
]))
CPF_RE = re.compile(r'\b\d{3}\.?\d{3}\.?\d{3}-\d{2}\b')
PHONE_RE = re.compile(r'\(\d{2}\)\s?9?\d{4}-?\d{4}|\b9?\d{4}-\d{4}\b|\b9\d{8}\b')
DATE_RE = re.compile(r'\b\d{1,2}[/.-]\d{1,2}[/.-](?:19|20)\d{2}\b|\b\d{1,2}/\d{1,2}/\d{2}\b')
CREDIT_RE = re.compile('|'.join([
    r'(?<![\w@])@[a-z0-9_.]{3,}', r'©\s?(?:(?:19|20)\d{2}|[A-Za-z]{3,})', r'\(c\)\s?(?:19|20)\d{2}', r'copyright',
    r'\b(?:fonte|foto|imagem|cortesia|creditos?|adaptado de|autor)\s*:',
    r'\b[A-Z][A-Za-z]{2,},\s?(?:[A-Z]\.\s?){1,3}',                    # LEMOS, E. M.
    r'\(?[A-Z][a-z]+(?:\s?(?:&|e|and|;|,)\s?[A-Z][a-z]+)*,?\s(?:19|20)\d{2}\)?',  # (White & Pharoah, 2007)
]))
SITE_RE = re.compile(r'\b(?:www\.)?[a-z0-9][a-z0-9-]{2,}(?:\.[a-z0-9-]{2,})*\.(?:com\.br|com|net|org|br|io|app)\b', re.I)
# marcas comuns em material odontológico (logotipo de fabricante/instituição)
BRANDS = [
    'fkg', 'dentsply', 'sirona', 'maillefer', 'vdw', 'coltene', 'ultradent', 'angelus', 'golgran',
    'univy', 'mk life', 'mklife', 'kerr', 'ivoclar', 'septodont', 'woodpecker', 'morita', 'carestream',
    'kodak', 'planmeca', 'vatech', 'acteon', 'satelec', 'nsk', 'kavo', 'gnatus', 'dabi', 'odontoup',
    'passeidireto', 'prodent', 'biodinamica', 'maquira', 'fgm', 'microdont', 'sybron', 'zeiss',
    'schuler', 'easy', 'bassi', 'tdv', 'medicnrg', 'eighteeth', 'meta biomed', 'denjoy', 'sanders',
    'orodeka', 'kulzer', 'voco', 'gc ', '3m', 'espe', 'hu-friedy', 'hufriedy', 'airtech',
    'odonto imagem', 'multi face', 'faceimagem', 'espeo', 'spin', 'coltene', 'vista dental',
    'ribbond', 'interlig', 'dfl', 'solla', 'driller', 'azdent', 'cicada', 'bio-c', 'mtn', 'tdk',
    'google', 'instagram', 'youtube', 'pinterest',  # tela de busca/rede social: captura de tela
]
SCREEN_BRANDS = {'google', 'instagram', 'youtube', 'pinterest'}
BRAND_RE = re.compile(r'\b(?:' + '|'.join(re.escape(b.strip()) for b in BRANDS) + r')\b', re.I)
# crédito de pessoa ou instituição (texto original, com maiúsculas)
UP, LOW = 'A-ZÀ-Ý', 'a-zà-ÿ'
PERSON_RE = re.compile(rf'\b(?:Dra?|Profa?|Profª)\.?\s+[{UP}][{LOW}]+(?:\s+(?:d[aeo]s?\s+)?[{UP}][{LOW}]+)*')
INSTITUTION_RE = re.compile('|'.join([
    r'\bdepartamento de\b', r'\bfaculdade de\b', r'\buniversi(?:dade|ty)\b', r'\bpuc\b', r'\busp\b',
    r'\bunesp\b', r'\bunicamp\b', r'\bunifesp\b', r'\buf[a-z]{2,3}\b', r'\bhospital\b', r'\binstitut[oe]\b',
]))
CLINIC_RE = re.compile(rf'\b[{UP}][{LOW}]+\s+(?:Odontologia|Odonto|Clínica|Clinica|Dental|Education|Academy|Academia)\b'
                       rf'|\b(?:Cl[ií]nica|Instituto|Academia)\s+[{UP}][{LOW}]+')
NAME_RE = re.compile(rf'^[{UP}][{LOW}]{{2,}}(?:\s+[{UP}][{LOW}]{{2,}}){{1,2}}$')  # Marcel Caetano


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
    """Redimensiona por um fator (só reduz, salvo up=True), sem deixar lado com 0 px."""
    if s == 1 or (s > 1 and not up):
        return im
    return im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), resample)


def flatten(im, bg=(255, 255, 255)):
    """RGBA → RGB sobre fundo liso (para OCR e detecção)."""
    im = im.convert('RGBA')
    base = Image.new('RGBA', im.size, bg + (255,))
    base.alpha_composite(im)
    return base.convert('RGB')


# ---------------------------------------------------------------- posição na página (pdfminer)

def placements(pdf):
    """{página: {'size': (W, H) em pt, 'items': [{'objid', 'ctm', 'rect', 'clip'}…]}} na ordem
    em que o PDF desenha as imagens (a mesma do pdfimages). rect/clip em pt, origem embaixo
    à esquerda. None se o pdfminer não estiver instalado."""
    try:
        from pdfminer.pdfdevice import PDFDevice
        from pdfminer.pdfdocument import PDFDocument
        from pdfminer.pdfinterp import PDFPageInterpreter, PDFResourceManager
        from pdfminer.pdfpage import PDFPage
        from pdfminer.pdfparser import PDFParser
        from pdfminer.pdftypes import PDFObjRef, stream_value
        from pdfminer.psparser import LIT, literal_name
        from pdfminer.utils import apply_matrix_pt, mult_matrix
    except ImportError:
        return None
    import logging
    logging.getLogger('pdfminer').setLevel(logging.ERROR)
    IMAGE, FORM = LIT('Image'), LIT('Form')

    def rect_of(pts):
        xs, ys = [p[0] for p in pts], [p[1] for p in pts]
        return (min(xs), min(ys), max(xs), max(ys))

    def inter(a, b):
        if a is None or b is None:
            return a if b is None else b
        r = (max(a[0], b[0]), max(a[1], b[1]), min(a[2], b[2]), min(a[3], b[3]))
        return r if r[2] > r[0] and r[3] > r[1] else (r[0], r[1], r[0], r[1])

    class Interp(PDFPageInterpreter):
        inherit_clip = None
        out = None

        def init_state(self, ctm):
            super().init_state(ctm)
            self.clip, self.clipstack = self.inherit_clip, []

        def do_q(self):
            super().do_q()
            self.clipstack.append(self.clip)

        def do_Q(self):
            super().do_Q()
            if self.clipstack:
                self.clip = self.clipstack.pop()

        def do_W(self):  # recorte = caixa do caminho atual (curvas: a caixa que as contém)
            pts = []
            for seg in self.curpath:
                nums = [v for v in seg[1:] if isinstance(v, (int, float))]
                pts += [apply_matrix_pt(self.ctm, (nums[k], nums[k + 1])) for k in range(0, len(nums) - 1, 2)]
            if pts:
                self.clip = inter(self.clip, rect_of(pts))

        do_W_a = do_W  # W*

        def subinterp(self):
            it = super().subinterp()
            it.inherit_clip, it.out = self.clip, self.out
            return it

        def do_Do(self, xobjid_arg):
            ref = self.xobjmap.get(literal_name(xobjid_arg))
            try:
                xobj = stream_value(ref)
            except Exception:
                return super().do_Do(xobjid_arg)
            sub = xobj.get('Subtype')
            if sub is IMAGE:
                corners = [apply_matrix_pt(self.ctm, p) for p in ((0, 0), (1, 0), (1, 1), (0, 1))]
                self.out.append({'objid': ref.objid if isinstance(ref, PDFObjRef) else None,
                                 'ctm': tuple(self.ctm), 'rect': rect_of(corners), 'clip': self.clip})
                return None
            if sub is FORM and 'BBox' in xobj:  # o BBox do formulário também recorta
                bb = [float(v) for v in xobj['BBox']]
                full = mult_matrix(tuple(xobj.get('Matrix', (1, 0, 0, 1, 0, 0))), self.ctm)
                saved = self.clip
                self.clip = inter(self.clip, rect_of([apply_matrix_pt(full, p) for p in (
                    (bb[0], bb[1]), (bb[2], bb[1]), (bb[2], bb[3]), (bb[0], bb[3]))]))
                try:
                    return super().do_Do(xobjid_arg)
                finally:
                    self.clip = saved
            return super().do_Do(xobjid_arg)

    res = {}
    try:
        with open(pdf, 'rb') as fh:
            doc = PDFDocument(PDFParser(fh))
            rm = PDFResourceManager(caching=True)
            dev = PDFDevice(rm)
            for pno, page in enumerate(PDFPage.create_pages(doc), 1):
                x0, y0, x1, y1 = page.mediabox
                size = (y1 - y0, x1 - x0) if page.rotate in (90, 270) else (x1 - x0, y1 - y0)
                it = Interp(rm, dev)
                it.out = []
                try:
                    it.process_page(page)
                except Exception:  # página que o pdfminer não lê: fica sem posição
                    pass
                res[pno] = {'size': size, 'items': it.out}
    except Exception:
        return None
    return res


def _inv(m):
    a, b, c, d, e, f = m
    det = a * d - b * c
    if abs(det) < 1e-12:
        return None
    return (d / det, -b / det, -c / det, a / det, (c * f - d * e) / det, (b * e - a * f) / det)


def place_info(pl, page_size, raw_size, trim):
    """Posição de uma imagem: caixa na página (pt, origem no topo), parte visível, recorte em
    px do arquivo gravado (já aparado), giro e espelhamento para ficar como no slide."""
    W, H = page_size
    rx0, ry0, rx1, ry1 = pl['rect']
    vis = (max(rx0, 0), max(ry0, 0), min(rx1, W), min(ry1, H))
    if pl['clip']:
        c = pl['clip']
        vis = (max(vis[0], c[0]), max(vis[1], c[1]), min(vis[2], c[2]), min(vis[3], c[3]))
    top = lambda r: [round(r[0], 1), round(H - r[3], 1), round(r[2] - r[0], 1), round(r[3] - r[1], 1)]
    info = {'bbox': top(pl['rect'])}
    a, b, c, d = pl['ctm'][:4]
    ang = math.degrees(math.atan2(-b, a)) % 360  # direção do eixo x da imagem na tela
    rot = round(ang / 90) * 90 % 360 if abs(ang - round(ang / 90) * 90) < 1 else round(ang, 1)
    mirror = (a * d - b * c) < 0
    if vis[2] <= vis[0] or vis[3] <= vis[1]:
        info.update(visivel=0.0)
        return info
    info['bbox_visivel'] = top(vis)
    inv = _inv(pl['ctm'])
    rw, rh = raw_size
    area = (rx1 - rx0) * (ry1 - ry0)
    if inv is None or area <= 0:
        return info
    # visível → espaço da imagem (quadrado unitário) → pixels do arquivo bruto
    us = []
    for px, py in ((vis[0], vis[1]), (vis[2], vis[1]), (vis[2], vis[3]), (vis[0], vis[3])):
        u = inv[0] * px + inv[2] * py + inv[4]
        v = inv[1] * px + inv[3] * py + inv[5]
        us.append((u * rw, (1 - v) * rh))
    tx, ty, tw, th = trim
    x0 = max(0, min(p[0] for p in us) - tx)
    y0 = max(0, min(p[1] for p in us) - ty)
    x1 = min(tw, max(p[0] for p in us) - tx)
    y1 = min(th, max(p[1] for p in us) - ty)
    if x1 <= x0 or y1 <= y0:
        info.update(visivel=0.0)
        return info
    box = [int(math.floor(x0)), int(math.floor(y0)), int(math.ceil(x1)), int(math.ceil(y1))]
    info['visivel'] = round((box[2] - box[0]) * (box[3] - box[1]) / float(tw * th), 3)
    info['recorte'] = box
    if rot:
        info['giro'] = rot  # graus no sentido horário para ficar como no slide
    if mirror:
        info['espelhada'] = True
    return info


def reading_order(entries, page_size):
    """Ordem de leitura das imagens de uma página: fundos (≥ 80 % da página) primeiro, depois
    linhas de cima para baixo (sobreposição vertical ≥ 50 %) e, na linha, esquerda → direita;
    invisíveis por último."""
    W, H = page_size
    fundo, body, hidden = [], [], []
    for e in entries:
        bx = e.get('bbox_visivel')
        if not bx:
            hidden.append(e)
        elif bx[2] * bx[3] >= 0.8 * W * H:
            fundo.append(e)
        else:
            body.append(e)
    body.sort(key=lambda e: e['bbox_visivel'][1])
    rows = []
    for e in body:
        x, y, w, h = e['bbox_visivel']
        for row in rows:
            ry0, ry1 = row['y0'], row['y1']
            ov = min(y + h, ry1) - max(y, ry0)
            if ov >= 0.5 * min(h, ry1 - ry0):
                row['items'].append(e)
                row['y0'], row['y1'] = min(ry0, y), max(ry1, y + h)
                break
        else:
            rows.append({'y0': y, 'y1': y + h, 'items': [e]})
    ordered = list(fundo)
    for row in sorted(rows, key=lambda r: r['y0']):
        ordered += sorted(row['items'], key=lambda e: e['bbox_visivel'][0])
    return ordered + hidden


def slide_version(im, info):
    """A imagem como aparece no slide: recorte visível + giro/espelho."""
    box = info.get('recorte')
    if box:
        im = im.crop(box)
    if info.get('espelhada'):
        im = ImageOps.flip(im)  # o eixo vertical da imagem está invertido na página
    g = info.get('giro', 0)
    if g:
        im = im.rotate(-g, expand=True, resample=Image.BICUBIC)
    return im


# ---------------------------------------------------------------- marca d'água (grade)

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
    Grade = ≥ 2 linhas paralelas em cada uma das duas diagonais."""
    if min(im.size) < MIN_CHECK_SIDE:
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


# ---------------------------------------------------------------- OCR (palavras com caixa)

def _tesseract_tsv(img, psm='11', lang=None):
    b = io.BytesIO()
    img.save(b, 'PNG')
    env = dict(os.environ, OMP_THREAD_LIMIT='1')
    lang = lang or OCR_LANG
    lang = ['-l', lang] if lang else []
    r = subprocess.run([TESSERACT, 'stdin', 'stdout', '--psm', psm] + lang + ['tsv'], input=b.getvalue(),
                       capture_output=True, env=env)
    return r.stdout.decode('utf-8', 'replace')


def _highpass(g, radius, gain):
    """Realce local (imagem − desfoque): texto translúcido sobre foto (marca d'água de banco,
    logotipo de curso a 20 % de opacidade) vira traço legível."""
    from PIL import ImageFilter
    bl = g.filter(ImageFilter.GaussianBlur(radius))
    d = np.asarray(g, dtype=np.float32) - np.asarray(bl, dtype=np.float32)
    return Image.fromarray(np.clip(d * gain + 128, 0, 255).astype('uint8'))


def ocr_lines(im, extra=True):
    """Linhas lidas pelo OCR: [{'text', 'conf', 'box': [x0, y0, x1, y1] na imagem, 'h', 'rot',
    'words': [(palavra, conf)], 'wboxes': [[x0, y0, x1, y1]]}].
    Variantes: cinza 0° (invertida se a imagem é escura: texto claro sobre radiografia),
    ±90° (créditos verticais) e saturação (texto colorido sobre radiografia). Com extra=True,
    também (rot em EXTRA_ROTS, usadas só para marca d'água, crédito e logotipo):
    'hp' = realce local (texto translúcido: logotipo de curso sobre a foto), 'hp-40' = realce
    girado 40° (marca d'água de banco em diagonal) e 'w' = só os pixels quase brancos (texto
    branco sobre foto clara: "Departamento de Odontologia PUC Minas")."""
    rgb = flatten(im)
    W0, H0 = rgb.size
    s = min(2.0, 1600 / max(rgb.size))
    if s > 1:
        rgb = scaled(rgb, s, Image.LANCZOS, up=True)
    elif s < 1:
        rgb = scaled(rgb, s, Image.LANCZOS)
    g = rgb.convert('L')
    if np is not None and float(np.asarray(g).mean()) < 100:
        g = ImageOps.invert(g)
    W, H = g.size
    variants = [(g, 0), (g.rotate(90, expand=True), 90), (g.rotate(-90, expand=True), -90)]
    if np is not None:
        a = np.asarray(rgb, dtype=np.int16)
        sat = a.max(-1) - a.min(-1)
        if (sat > 80).mean() < 0.5:
            variants.append((Image.fromarray((255 - np.clip(sat * 2, 0, 255)).astype('uint8')), 's'))
        if extra:
            g0 = rgb.convert('L')
            variants.append((_highpass(g0, 6 * max(s, 1), 4), 'hp'))
            g40 = scaled(g0, 1100 / max(g0.size), Image.BILINEAR)  # letra de marca d'água é grande
            hp40 = ImageOps.invert(_highpass(g40, 8 * g40.width / W0, 6)).rotate(-40, expand=True, fillcolor=127)
            variants.append((hp40, 'hp-40'))
            white = a.min(-1) > 225
            if 0.004 <= white.mean() <= 0.15:  # pouco branco: letreiro sobre a foto, não fundo
                variants.append((Image.fromarray(np.where(white, 0, 255).astype('uint8')), 'w'))

    R40 = math.radians(40)
    W40 = H40 = w40 = h40 = 1
    for img_, rot_ in variants:
        if rot_ == 'hp-40':
            W40, H40 = img_.size
            w40, h40 = g40.size

    def back(x, y, rot):  # ponto na variante → ponto na imagem original
        if rot == 90:      # rotate(90) é anti-horário: (x, y) → (y, W-1-x)
            x, y = W - 1 - y, x
        elif rot == -90:   # horário: (x, y) → (H-1-y, x)
            x, y = y, H - 1 - x
        elif rot == 'hp-40':  # rotate(-40, expand) é horário, centrado: desfaz o giro
            dx, dy = x - W40 / 2, y - H40 / 2
            k40 = W0 / w40  # a variante foi reduzida para w40 px de largura
            x = (dx * math.cos(R40) + dy * math.sin(R40) + w40 / 2) * k40
            y = (-dx * math.sin(R40) + dy * math.cos(R40) + h40 / 2) * k40
            return x, y
        return x / s, y / s

    out = []
    for img, rot in variants:
        lines = {}
        lang = OCR_LANG if rot in (0, 's', 'w') else OCR_LANG_FAST
        for row in _tesseract_tsv(img, '6' if rot == 's' else '11', lang).splitlines()[1:]:
            c = row.split('\t')
            if len(c) < 12 or not c[11].strip():
                continue
            try:
                conf = float(c[10])
            except ValueError:
                continue
            if conf < 30:
                continue
            x, y, w, h = map(int, c[6:10])
            key = (c[2], c[3], c[4])
            ln = lines.setdefault(key, {'words': [], 'boxes': [], 'confs': [], 'hs': []})
            ln['words'].append(c[11].strip())
            ln['confs'].append(conf)
            ln['hs'].append(h)
            pts = [back(x, y, rot), back(x + w, y + h, rot)]
            ln['boxes'].append([min(p[0] for p in pts), min(p[1] for p in pts),
                                max(p[0] for p in pts), max(p[1] for p in pts)])
        for ln in lines.values():
            bx = ln['boxes']
            out.append({'text': ' '.join(ln['words']), 'conf': sum(ln['confs']) / len(ln['confs']),
                        'box': [max(0, int(min(b[0] for b in bx))), max(0, int(min(b[1] for b in bx))),
                                min(W0, int(math.ceil(max(b[2] for b in bx)))),
                                min(H0, int(math.ceil(max(b[3] for b in bx))))],
                        'h': max(ln['hs']) / s, 'rot': rot, 'words': list(zip(ln['words'], ln['confs'])),
                        'wboxes': [[int(b[0]), int(b[1]), int(math.ceil(b[2])), int(math.ceil(b[3]))] for b in bx]})
    return out


def _clean_words(lines, minconf=60):
    """Palavras confiáveis da variante que mais leu (página de livro fotografada de lado
    só se lê girada)."""
    best = []
    for rot in (0, 90, -90, 's'):
        ws = [w for ln in lines if ln['rot'] == rot for w, c in ln['words']
              if c >= minconf and sum(ch.isalpha() for ch in w) >= 3]
        if len(ws) > len(best):
            best = ws
    return best


def _patient_boxes(lines, size):
    """Faixas da imagem com dado de paciente: as linhas que casaram, ampliadas para pegar o
    nome ao lado/acima/abaixo do rótulo (o OCR perde rótulos; o nome não tem padrão)."""
    W, H = size
    hits, found = [], []
    for ln in lines:
        t = ln['text']
        ft = _fold(t)
        m = PATIENT_KEYS.search(ft)
        kind = None
        if m:
            kind = m.group(0).strip(' :.')
        elif CPF_RE.search(t):
            kind = 'CPF'
        elif PHONE_RE.search(t) and ln['conf'] >= 50:
            kind = 'telefone'
        elif DATE_RE.search(t):
            kind = 'data'
        if kind:
            hits.append((ln, kind))
            found.append(f"{kind}: {t[:40]}")
    kinds = [k for _, k in hits]
    strong = [k for k in kinds if k != 'data']
    if not strong and len(kinds) < 2:
        return [], [], []
    bands, raw = [], [ln['box'] for ln, _ in hits]
    for ln, _ in hits:
        x0, y0, x1, y1 = ln['box']
        lh = max(8, ln['h'])
        band = [0, max(0, int(y0 - 2.5 * lh)), W, min(H, int(y1 + 2.5 * lh))]
        if ln['rot'] in (90, -90):  # texto vertical: faixa vertical
            lw = max(8, x1 - x0)
            band = [max(0, int(x0 - 2.5 * lw)), 0, min(W, int(x1 + 2.5 * lw)), H]
        for b in bands:
            if not (band[2] < b[0] or band[0] > b[2] or band[3] < b[1] or band[1] > b[3]):
                b[:] = [min(b[0], band[0]), min(b[1], band[1]), max(b[2], band[2]), max(b[3], band[3])]
                break
        else:
            bands.append(band)
    return bands, found, raw


def _plain_bg(im):
    """Fração da cor mais comum (fundo liso de logotipo/marca)."""
    if np is None:
        return 0.0
    a = np.asarray(flatten(scaled(im.convert('RGBA'), 200 / max(im.size)))).astype(int) // 16
    k = a[..., 0] * 256 + a[..., 1] * 16 + a[..., 2]
    return float(np.bincount(k.ravel()).max() / k.size)


def _overlap(a, b):
    ix = max(0, min(a[2], b[2]) - max(a[0], b[0]))
    iy = max(0, min(a[3], b[3]) - max(a[1], b[1]))
    return ix * iy / max(1, min((a[2] - a[0]) * (a[3] - a[1]), (b[2] - b[0]) * (b[3] - b[1])))


def text_alerts(im, lines, tipo='foto'):
    """Classifica o texto lido: dados de paciente, banco (marca d'água), crédito, logotipo,
    texto denso. Devolve um dicionário com as chaves encontradas. Dado de paciente, data e
    texto denso usam só as variantes de leitura normais; marca, crédito e logotipo usam
    também as de realce (EXTRA_ROTS)."""
    out = {}
    base = [ln for ln in lines if ln['rot'] not in EXTRA_ROTS]
    words = _clean_words(base)
    dense = len(words) >= 30
    if dense:
        out['texto_denso'] = len(words)
    bands, found, raw = _patient_boxes(base, im.size)
    if bands:
        out['dados_paciente'] = {'caixas': bands, 'linhas': raw, 'lido': found[:8]}
    else:  # data solta (exame? nascimento?): não é marca d'água; confira o que está ao lado
        dates = [m.group(0) for ln in base for m in DATE_RE.finditer(ln['text'])]
        if dates:
            out['data'] = list(dict.fromkeys(dates))[:4]
    stock, credit, logo, cboxes = [], [], [], []

    def cred(text, ln):
        credit.append(text)
        cboxes.append(ln['box'])

    for ln in lines:
        t = ln['text']
        if ln['conf'] < 45:
            continue
        ft = _fold(t)
        for m in STOCK_RE.finditer(t):
            stock.append(m.group(0))
        for m in CREDIT_RE.finditer(t):
            if dense and m.group(0).startswith('©'):
                continue  # tela/página: ícones viram "©" no OCR
            cred(m.group(0).strip(), ln)
        if not dense and not bands:
            for m in SITE_RE.finditer(t):
                cred(m.group(0), ln)
            if ln['conf'] >= 60:
                for m in PERSON_RE.finditer(t):  # Dr. Tiago Dedé Rosés
                    cred(m.group(0), ln)
                for m in INSTITUTION_RE.finditer(ft):  # Departamento de Odontologia PUC Minas
                    cred(t.strip()[:50], ln)
                    break
                for m in CLINIC_RE.finditer(t):  # Danti Odontologia, Fabio Hirata Education
                    cred(m.group(0), ln)
        if ln['rot'] in (90, -90) and ln['conf'] >= 70:  # nome na vertical, na borda: crédito
            letters = re.sub(r'[^A-Za-zÀ-ÿ ]', '', t).split()
            if 2 <= len(letters) <= 4 and all(w[0].isupper() and len(w) >= 3 for w in letters):
                cred(' '.join(letters), ln)
        for m in BRAND_RE.finditer(t):
            logo.append(m.group(0))
        m = re.search(r'([A-Z][A-Za-z-]{2,})\s?[®™]', t)  # Marca®
        if m and ln['conf'] >= 60:  # ® solto: o OCR lê pontos e círculos como ®
            logo.append(m.group(0))
        m = re.search(r'\b([A-Z][a-z]{4,})”(?=\s|$)', t)  # o modelo "por" lê o ® de "Lidostesim®" como ”
        if m and ln['conf'] >= 85 and ln['rot'] in (0, 's') and '“' not in t:
            logo.append(m.group(1) + '®')
    # banco lido torto (marca em diagonal, translúcida): "depositehotos", "Sepositphstos"
    stock += deteccoes.banco_aproximado([w for ln in lines for w, _ in ln['words']])
    if not dense and not bands:
        # o mesmo nome em 2+ lugares da imagem: assinatura do autor da foto (Marcel Caetano ×5)
        names = {}
        for ln in lines:
            t = re.sub(r'[^A-Za-zÀ-ÿ ]', '', ln['text']).strip()
            if ln['conf'] >= 75 and NAME_RE.match(t):
                spots = names.setdefault(t, [])
                if all(_overlap(ln['box'], b) < 0.3 for b in spots):
                    spots.append(ln['box'])
        for t, spots in names.items():
            if len(spots) >= 2:
                cred(f'{t} (×{len(spots)})', {'box': spots[0]})
                cboxes.extend(spots[1:])
        # texto que só o realce lê (translúcido sobre a foto): logotipo/assinatura de terceiro
        # (contraste baixo na caixa: letreiro branco sobre radiografia não conta)
        # e fundo com textura (letra clara sobre fundo branco liso é só texto claro)
        seen = {t for ln in base for w, _ in ln['words'] for t in re.split(r'[^a-z]+', _fold(w)) if len(t) >= 3}
        is_seen = lambda w: any(deteccoes.difflib.SequenceMatcher(None, _fold(w), t).ratio() >= 0.8 for t in seen)
        gray = None
        for ln in lines:
            if ln['rot'] != 'hp':
                continue
            ws = [re.sub(r'[^A-Za-zÀ-ÿ]', '', w) for w, c in ln['words'] if c >= 50]
            ws = [w for w in ws if len(w) >= 4 and not is_seen(w)]
            if len(ws) < 2 or np is None:
                continue
            if gray is None:
                gray = np.asarray(flatten(im).convert('L'), dtype=np.float32)
            x0, y0, x1, y1 = ln['box']
            b = gray[y0:y1, x0:x1]
            if not b.size or b.std() >= 25 or np.percentile(b, 98) - np.percentile(b, 2) >= 90:
                continue
            if np.bincount((b // 16).astype(int).ravel()).max() / b.size < 0.6:
                cred('translúcido: ' + ' '.join(ws[:4]), ln)
    # texto grande e isolado (poucas palavras, letra ≥ 8 % do lado menor): logotipo?
    if not dense and not bands and tipo == 'desenho' and _plain_bg(im) >= 0.5:
        big = [ln for ln in base if ln['rot'] in (0, 's') and ln['conf'] >= 80
               and ln['h'] >= 0.12 * min(im.size) and sum(ch.isalpha() for ch in ln['text']) >= 4]
        if big and len(words) <= 4:
            logo += [ln['text'][:30] for ln in big]
    dedup = lambda xs: list(dict.fromkeys(x for x in xs if x))
    if stock:
        out['banco'] = dedup(stock)
    if credit:
        uniq = []  # a mesma leitura em duas variantes ("Odontologii" × "Odontologia") conta uma vez
        for c in sorted(dedup(credit), key=lambda c: -len(c)):
            if not any(c.lower() in u.lower() or deteccoes.difflib.SequenceMatcher(None, c.lower(), u.lower()).ratio() > 0.85
                       for u in uniq):
                uniq.append(c)
        out['credito'] = [c for c in dedup(credit) if c in uniq][:6]
        out['credito_caixas'] = cboxes
    if logo:
        out['logotipo'] = dedup(logo)[:6]
    return out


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
    min_band = max(2, round(0.006 * n))
    parts, cur = [], None
    for is_uni, a, b in _runs(uni):
        if is_uni and (b - a) >= min_band:
            cur = None
        elif cur is not None:
            parts[-1] = (parts[-1][0], b)
        elif not is_uni:
            parts.append((a, b))
            cur = True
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
    x0, y0, x1, y1 = box
    sub_rgb, sub_a = rgb[y0:y1, x0:x1], alpha[y0:y1, x0:x1]
    cols = np.where(~_uniform_lines(sub_rgb, sub_a, 0))[0]
    rows = np.where(~_uniform_lines(sub_rgb, sub_a, 1))[0]
    if len(cols) == 0 or len(rows) == 0:
        return box
    return [x0 + int(cols[0]), y0 + int(rows[0]), x0 + int(cols[-1]) + 1, y0 + int(rows[-1]) + 1]


def _photo_like(rgb, alpha, box):
    """Foto/radiografia que PREENCHE a caixa (tons espalhados, ≥ 60 % opaca), não texto,
    logotipo ou objeto recortado sobre transparência (instrumentos lado a lado)."""
    x0, y0, x1, y1 = box
    a = alpha[y0:y1, x0:x1]
    if a.size == 0 or (a > 16).mean() < 0.6:
        return False
    g = rgb[y0:y1, x0:x1].astype(np.float32).mean(-1)[a > 16].astype(int) // 4
    h = np.sort(np.bincount(g, minlength=64))[::-1] / g.size
    return int((np.cumsum(h) < 0.8).sum()) + 1 >= 10 and h[0] < 0.5


def _seams(rgb, alpha, axis):
    """Divisas finas: colunas (axis=0) ou linhas (axis=1) onde uma borda reta atravessa ≥ 90 %
    da caixa (duas fotos encostadas, separadas por um filete de 1–3 px ou por nada).
    Devolve as partes [(ini, fim)] entre as divisas."""
    g = rgb.astype(np.float32).mean(-1)
    g = np.where(alpha > 16, g, 128.0)  # transparente conta como cor própria
    if axis == 1:
        g = g.T
    n = g.shape[1]
    frac = (np.abs(g[:, 2:] - g[:, :-2]) > 25).mean(0)
    cuts, run = [], []
    for c in (np.where(frac >= 0.9)[0] + 1):
        if not 0.08 * n < c < 0.92 * n:
            continue
        if run and c - run[-1] > 3:
            cuts.append(int(round(sum(run) / len(run))))
            run = []
        run.append(int(c))
    if run:
        cuts.append(int(round(sum(run) / len(run))))
    edges = [0] + cuts + [n]
    parts = [(edges[i], edges[i + 1]) for i in range(len(edges) - 1)]
    while len(parts) > 1 and min(b - a for a, b in parts) < 0.12 * n:  # tarja/filete: junta ao vizinho
        k = min(range(len(parts)), key=lambda i: parts[i][1] - parts[i][0])
        j = k - 1 if k == len(parts) - 1 else (k if k == 0 else (k - 1 if parts[k - 1][1] - parts[k - 1][0] <= parts[k + 1][1] - parts[k + 1][0] else k))
        parts[j:j + 2] = [(parts[j][0], parts[j + 1][1])]
    return parts


def _has_content(rgb, alpha, box):
    x0, y0, x1, y1 = box
    a = alpha[y0:y1, x0:x1]
    if a.size == 0 or min(x1 - x0, y1 - y0) < 60 or (a > 16).mean() < 0.5:
        return False
    return float(rgb[y0:y1, x0:x1].astype(np.float32).mean(-1)[a > 16].std()) >= 20


def collage_boxes(im, depth=2):
    """Caixas [x0, y0, x1, y1] das fotos de uma colagem, ou [] se não for colagem.
    1º) partes separadas por faixas lisas ou por divisas finas, todas com cara de foto;
    2º) mosaico sem faixa (fotos de produto sobre fundo branco encostadas numa foto): divisas
    finas nos DOIS sentidos (uma em pé e, dentro das partes, outras deitadas) e ≥ 3 partes
    com conteúdo. Uma foto com uma borda reta (porta, régua) não passa no 2º."""
    if min(im.size) < MIN_CHECK_SIDE:
        return []
    im = im.convert('RGBA')
    a = np.asarray(im)
    rgb, alpha = a[..., :3], a[..., 3]
    H, W = alpha.shape
    axes_used = set()

    def kids_of(box, axis, parts):
        x0, y0, x1, y1 = box
        return [_trim(rgb, alpha, [x0 + a_, y0, x0 + b_, y1] if axis == 0 else [x0, y0 + a_, x1, y0 + b_])
                for a_, b_ in parts]

    def split(box, d, loose):
        x0, y0, x1, y1 = box
        if d == 0 or min(x1 - x0, y1 - y0) < 60:
            return [box]
        sub_rgb, sub_a = rgb[y0:y1, x0:x1], alpha[y0:y1, x0:x1]
        best, best_axis = [], None
        for axis in (0, 1):
            cands = [kids_of(box, axis, _seams(sub_rgb, sub_a, axis))]
            if not loose:
                cands.insert(0, kids_of(box, axis, _split_axis(sub_rgb, sub_a, axis)))
            for kids in cands:
                if len(kids) <= max(1, len(best)) or not all(min(k[2] - k[0], k[3] - k[1]) >= 40 for k in kids):
                    continue
                ok = all(_has_content(rgb, alpha, k) for k in kids) if loose else \
                    all(_photo_like(rgb, alpha, k) for k in kids)
                if ok:
                    best, best_axis = kids, axis
        if not best:
            return [box]
        axes_used.add(best_axis)
        return [b for k in best for b in split(k, d - 1, loose)]

    boxes = split([0, 0, W, H], depth, False)
    if len(boxes) >= 2:
        return boxes
    axes_used.clear()
    boxes = split([0, 0, W, H], depth, True)
    return boxes if len(boxes) >= 3 and axes_used == {0, 1} else []


# ---------------------------------------------------------------- tipo e duplicatas

CHECKED = {'foto', 'desenho', 'indefinido'}
TIPO_LABEL = {
    'forma chapada': ('forma vetorial', 'formas vetoriais'), 'filete': ('filete', 'filetes'),
    'desenho': ('desenho', 'desenhos'), 'foto': ('foto', 'fotos'),
    'indefinido': ('sem classificação', 'sem classificação'),
    'camada': ("camada de marca d'água", "camadas de marca d'água"),
    'página inteira': ('página inteira', 'páginas inteiras'),
}


def _features(im):
    """Medidas de cor/textura (em ≤ 400 px, só pixels opacos):
    top6     fração coberta pelas 6 cores dominantes (RGB em 16 níveis)
    cfrac    fração fora da cor dominante ("conteúdo" sobre o fundo)
    ctop5    fração do conteúdo coberta pelas suas 5 cores principais
    cn90     nº de cores para cobrir 90 % do conteúdo
    gentle   fração de pixels com degradê suave (sombreado, tom contínuo, textura)
    busy     fração de vizinhos diferentes (em resolução cheia): ruído/textura de foto
    gray90   nº de níveis de cinza (de 64) para cobrir 90 % do conteúdo (metal, sombreado)."""
    full = im.convert('RGBA')
    im = scaled(full, 400 / max(full.size), Image.BILINEAR)
    a = np.asarray(im).astype(np.int32)
    op = a[..., 3] >= 250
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
    # textura em resolução cheia (o resize alisa o ruído): recorte central de até 600 px
    fa = np.asarray(full)
    H, W = fa.shape[:2]
    cy, cx = H // 2, W // 2
    sub = fa[max(0, cy - 300):cy + 300, max(0, cx - 300):cx + 300].astype(np.int32)
    sop = sub[..., 3] >= 250
    sg = sub[..., :3].mean(-1)
    d = np.abs(np.diff(sg, axis=1))
    m = sop[:, 1:] & sop[:, :-1]
    busy = float((d[m] >= 0.5).mean()) if m.any() else 0.0
    gg = g[op].astype(int) // 4
    dom = np.bincount(gg, minlength=64).argmax()
    cont = gg[np.abs(gg - dom) > 1]
    if cont.size >= 400:
        hc = np.sort(np.bincount(cont, minlength=64))[::-1] / cont.size
        gray90 = int((np.cumsum(hc) < 0.9).sum()) + 1
    else:
        gray90 = 0
    return dict(top6=top6, cfrac=cfrac, ctop5=ctop5, cn90=cn90, gentle=gentle, busy=busy, gray90=gray90)


def classify(im):
    """filete | forma chapada | desenho | foto (ou indefinido, sem numpy).
    Canva/PowerPoint exportam formas vetoriais (cartões, círculos, setas, faixas) como
    imagens; elas não precisam de checagem nem de lugar no contato.png. Mas bitmap com
    textura (radiografia escura, posterizada) ou objeto fotografado sobre fundo branco
    (broca, lima) é foto, mesmo com poucas cores dominantes."""
    w, h = im.size
    if min(w, h) < 16 or max(w, h) / min(w, h) > 30:
        return 'filete'
    if np is None:
        return 'indefinido'
    f = _features(im)
    if f is None:
        return 'forma chapada'
    drawn_on_bg = f['cfrac'] >= 0.05 and f['ctop5'] < 0.85
    textured = f['busy'] >= 0.25 or f['gray90'] >= 30
    if f['top6'] >= 0.95 and f['gentle'] < 0.15 and not drawn_on_bg:
        # parece forma; mas textura de pixel (radiografia escura/posterizada) ou objeto
        # metálico sobre fundo branco (broca, lima) é foto: nunca esconder do contato
        return 'foto' if textured else 'forma chapada'
    if f['gentle'] >= 0.2 or f['cn90'] >= 64 or f['top6'] < 0.5:
        return 'foto'
    return 'desenho'


def fingerprint(im):
    small = flatten(im.convert('RGBA').resize((16, 16), Image.BOX))
    g = list(small.convert('L').tobytes())
    m = sum(g) / len(g)
    bits = sum(1 << k for k, v in enumerate(g) if v > m)
    return im.width / im.height, bits, small.tobytes()


def same_image(a, b):
    (ra, ha, ta), (rb, hb, tb) = a, b
    if abs(ra / rb - 1) > 0.02 or bin(ha ^ hb).count('1') > 10:
        return False
    diff = sorted(max(abs(ta[k + c] - tb[k + c]) for c in range(3)) for k in range(0, len(ta), 3))
    return diff[int(0.95 * (len(diff) - 1))] <= 20


def summary(items):
    parts = []
    for t in ('página inteira', 'forma chapada', 'filete', 'desenho', 'foto', 'indefinido', 'camada'):
        group = [it for it in items if it['tipo'] == t]
        if t in ('indefinido', 'página inteira', 'camada') and not group:
            continue
        one, many = TIPO_LABEL[t]
        p = f"{len(group)} {one if len(group) == 1 else many}"
        dups = sum('duplicata_de' in it for it in group)
        if dups:
            p += f" ({dups} duplicata{'s' if dups > 1 else ''})"
        parts.append(p)
    return f"{len(items)} extraída{'s' if len(items) != 1 else ''}: " + ', '.join(parts)


# ---------------------------------------------------------------- principal

ALERT_KEYS = ('dados_paciente', 'rosto', 'marca_dagua', 'credito', 'logotipo', 'texto_denso', 'colagem',
              'quadro_video', 'data', 'tabela', 'captura_tela', 'camada', 'credito_escondido', 'camada_canva')


def is_small(it):
    return it['tipo'] in CHECKED and max(it['size']) < 400


def _inside(box, rec):
    """Fração da caixa [x0, y0, x1, y1] dentro do recorte visível."""
    if not rec:
        return 1.0
    ix = max(0, min(box[2], rec[2]) - max(box[0], rec[0]))
    iy = max(0, min(box[3], rec[3]) - max(box[1], rec[1]))
    a = max(1, (box[2] - box[0]) * (box[3] - box[1]))
    return ix * iy / a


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

    thumbs_proc = subprocess.Popen(['pdftoppm', '-r', '30', '-png', str(pdf), str(raw / 'pg')],
                                   stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)

    # 1. inventário: página, número, tipo (image/smask), objeto
    rows = []
    for line in run('pdfimages', '-list', str(pdf)).splitlines()[2:]:
        c = line.split()
        if len(c) > 5:
            try:
                obj = int(c[10])
            except (IndexError, ValueError):
                obj = None
            rows.append({'page': int(c[0]), 'num': int(c[1]), 'type': c[2], 'w': int(c[3]), 'h': int(c[4]),
                         'obj': obj})
    first_num = {}
    for r in rows:
        first_num.setdefault(r['page'], r['num'])

    def dump(page):
        run('pdfimages', '-png', '-f', str(page), '-l', str(page), str(pdf), str(raw / f'img{page:04d}'))
        return {first_num[page] + int(p.stem.split('-')[1]): p for p in raw.glob(f'img{page:04d}-*.png')}

    with ThreadPoolExecutor(max_workers=workers) as ex:
        fut_pl = ex.submit(placements, str(pdf))
        files = {}
        for got in ex.map(dump, sorted(first_num)):
            files.update(got)
        pls = fut_pl.result()

    # posição: casa cada linha do pdfimages com o desenho da imagem (mesmo objeto, mesma ordem)
    if pls:
        used = {}
        for r in rows:
            if r['type'] != 'image' or r['page'] not in pls:
                continue
            items = pls[r['page']]['items']
            k0 = used.get((r['page'], r['obj']), 0)
            for k in range(k0, len(items)):
                if items[k]['objid'] == r['obj'] or (r['obj'] is None and items[k]['objid'] is None):
                    r['pl'] = items[k]
                    used[(r['page'], r['obj'])] = k + 1
                    break

    # 2. imagem + smask seguinte → RGBA aparado; tipo, impressão digital e posição
    def extract(i):
        r = rows[i]
        im = Image.open(files[r['num']]).convert('RGB')
        raw_size = im.size
        trim = (0, 0) + im.size
        nxt = rows[i + 1] if i + 1 < len(rows) else None
        alpha = bool(nxt and nxt['type'] == 'smask' and nxt['page'] == r['page'])
        if alpha:
            im = im.convert('RGBA')
            im.putalpha(Image.open(files[nxt['num']]).convert('L').resize(im.size))
            bbox = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
            if bbox:
                im = im.crop(bbox)
                trim = (bbox[0], bbox[1], bbox[2] - bbox[0], bbox[3] - bbox[1])
        it = {'page': r['page'], 'pdfimages_num': r['num'], 'size': list(im.size), 'alpha': alpha,
              'tipo': classify(im)}
        if 'pl' in r:
            it.update(place_info(r['pl'], pls[r['page']]['size'], raw_size, trim))
        return it, im, fingerprint(im)

    with ThreadPoolExecutor(max_workers=workers) as ex:
        extracted = list(ex.map(extract, [i for i, r in enumerate(rows) if r['type'] == 'image']))

    # ordem de leitura por página → nomes na ordem de leitura (o número segue global)
    by_page = {}
    for e in extracted:
        by_page.setdefault(e[0]['page'], []).append(e)
    ordered, seq = [], 0
    for page in sorted(by_page):
        group = by_page[page]
        ents = [g[0] for g in group]
        if pls and page in pls:
            order = reading_order(ents, pls[page]['size'])
            rank = {id(e): k for k, e in enumerate(order)}
            group.sort(key=lambda g: rank[id(g[0])])
        for k, (it, im, fp) in enumerate(group, 1):
            if pls and page in pls:
                it['ordem'] = k
                it['pagina_pt'] = [round(v, 1) for v in pls[page]['size']]
            name = f"p{page:02d}-{seq:03d}.{'png' if it['alpha'] else 'jpg'}"
            seq += 1
            it['file'] = name
            (im.save(out / name) if it['alpha'] else im.convert('RGB').save(out / name, quality=92))
            ordered.append((it, im, fp))
    out_items = [it for it, _, _ in ordered]
    # a chave 'file' primeiro no JSON
    out_items[:] = [dict([('file', it.pop('file'))] + list(it.items())) for it in out_items]
    ordered = [(it, im, fp) for it, (_, im, fp) in zip(out_items, ordered)]

    # PDF achatado: em (quase) toda página, a ÚNICA imagem de conteúdo cobre a página inteira
    # (fundo repetido do Canva com fotos por cima não conta: a página tem outras imagens)
    flat_pages = set()
    full = lambda it: bool(it.get('bbox_visivel') and it.get('pagina_pt')) and \
        it['bbox_visivel'][2] * it['bbox_visivel'][3] >= 0.9 * it['pagina_pt'][0] * it['pagina_pt'][1]
    if pls:
        for page in by_page:
            content = [it for it in out_items if it['page'] == page and it['tipo'] in CHECKED]
            if len(content) == 1 and full(content[0]):
                flat_pages.add(page)
    n_pages = len(pls) if pls else 0
    achatado = bool(n_pages) and len(flat_pages) >= max(1, 0.8 * n_pages)
    if achatado:
        for it in out_items:
            if it['page'] in flat_pages and it['tipo'] in CHECKED and full(it):
                it['tipo'] = 'página inteira'

    # duplicatas
    # (16×16 parecido → confirma em resolução maior: caixas "M" e "FM" só diferem na letra)
    firsts = []
    for it, im, fp in ordered:
        orig = None
        for o, ofp, oim in firsts:
            if same_image(fp, ofp):
                if deteccoes.mesma_imagem_fina(im, oim):
                    orig = o
                    break
                it.setdefault('quase_duplicata_de', o['file'])
        if orig is None:
            firsts.append((it, fp, im))
        else:
            it['duplicata_de'] = orig['file']
            it['tipo'] = orig['tipo']
            it.pop('quase_duplicata_de', None)

    # versão "como no slide" (recorte visível + giro)
    for it, im, fp in ordered:
        if it.get('recorte') and (it.get('visivel', 1) < VISIVEL_MIN or it.get('giro') or it.get('espelhada')):
            if it.get('visivel', 1) < VISIVEL_MIN:
                it['area_escondida'] = round(1 - it['visivel'], 3)
            sv = slide_version(im, it)
            stem, ext = Path(it['file']).stem, Path(it['file']).suffix
            sname = f'{stem}-slide{ext}'
            (sv.save(out / sname) if ext == '.png' else sv.convert('RGB').save(out / sname, quality=92))
            it['arquivo_slide'] = sname

    # 3. alertas
    use_ocr = TESSERACT and '--sem-ocr' not in flags
    face_kind = rostos.detector()

    def check(pair):
        it, im = pair
        big = min(it['size']) >= CHECK_SIDE
        page_img = it['tipo'] == 'página inteira'
        if np is not None and big and not page_img and diagonal_lattice(im):
            it.setdefault('marca_dagua', []).append(LATTICE_LABEL)
            a = np.asarray(im.convert('RGBA'))[..., 3]
            if it['alpha'] and (a > 200).mean() < 0.2:  # só a grade, translúcida: camada sobre a página
                it['camada'] = True
        lines = None
        if use_ocr and big and not it.get('camada'):
            lines = ocr_lines(im)
            ta = text_alerts(im, lines, it['tipo'])
            if 'banco' in ta:
                it.setdefault('marca_dagua', []).extend(ta['banco'])
            for k in ('dados_paciente', 'credito', 'logotipo', 'data'):
                if k in ta:
                    it[k] = ta[k]
            if 'texto_denso' in ta and not page_img:
                it['texto_denso'] = ta['texto_denso']
            dp = it.get('dados_paciente')
            if dp and it.get('recorte'):  # o texto lido aparece no slide? (linha cortada = parcial)
                ins = [_inside(b, it['recorte']) for b in dp['linhas']]
                dp['no_slide'] = 'fora' if max(ins) < 0.05 else ('parcial' if min(ins) < 0.95 else 'dentro')
            if ta.get('credito_caixas') and it.get('recorte') and it.get('visivel', 1) < VISIVEL_MIN:
                ins = [_inside(b, it['recorte']) for b in ta['credito_caixas']]
                if min(ins) < 0.5:  # algum crédito na parte que o recorte esconde
                    it['credito_escondido'] = True
        if np is not None and big and not page_img and not it.get('camada'):
            words = None
            if lines is not None:
                words = [(w, b) for ln in lines if ln['rot'] == 0 for (w, c), b in zip(ln['words'], ln['wboxes'])
                         if c >= 50]
            grade = deteccoes.tabela(im, words)
            if grade:
                it['tabela'] = grade
                it.pop('texto_denso', None)  # a tabela é o conteúdo, não página de livro
                if use_ocr:
                    rows = deteccoes.tabela_rascunho(im, grade, OCR_LANG)
                    if rows:
                        tname = f"{Path(it['file']).stem}-tabela.txt"
                        (out / tname).write_text(
                            'RASCUNHO DO OCR: NÃO COPIE. Confira cada célula na imagem ampliada '
                            '(o OCR troca 4,5 por "45" sem avisar, 1,3 por "na"; "?" = leitura incerta, mas sem "?" também erra).\n'
                            'Uma linha por faixa da tabela; " | " separa as colunas.\n\n' + '\n'.join(rows) + '\n')
                        it['tabela']['rascunho'] = tname
        if np is not None and min(it['size']) >= MIN_CHECK_SIDE and not it.get('camada'):
            cur = deteccoes.cursores(im)
            if cur:
                it['captura_tela'] = {'cursor': cur}
        ui = [x for x in it.get('logotipo', []) if _fold(x) in SCREEN_BRANDS]
        if ui:  # logotipo de busca/rede social dentro da foto: captura de tela
            it.setdefault('captura_tela', {})['interface'] = ui
        if np is not None and big and not page_img and 'texto_denso' not in it and 'tabela' not in it \
                and not it.get('camada'):  # página de livro e tabela não são colagem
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
        if face_kind:
            fs = rostos.faces(im)
            if fs:
                it['rosto'] = [f['caixa'] for f in fs]
                it['rosto_detalhe'] = [{'caixa': f['caixa'], 'conf': f['conf'], 'faixa_olhos': f['faixa_olhos']}
                                       for f in fs]
                it['rosto_certeza'] = 'rosto' if max(f['conf'] for f in fs) >= rostos.ALTA else 'rosto?'
        if it['tipo'] == 'foto' and tuple(it['size']) in ((1280, 720), (1920, 1080)) and \
                'marca_dagua' not in it and 'rosto' not in it:
            it['quadro_video'] = True  # quadro de vídeo do Canva: foto de banco sem marca?

    todo = [(it, im) for it, im, _ in ordered
            if (it['tipo'] in CHECKED or it['tipo'] == 'página inteira') and 'duplicata_de' not in it
            and min(it['size']) >= MIN_CHECK_SIDE]
    with ThreadPoolExecutor(max_workers=workers) as ex:
        list(ex.map(check, todo))
    by_name = {it['file']: it for it in out_items}
    copies = {}
    for it in out_items:
        if 'duplicata_de' in it:
            orig = by_name[it['duplicata_de']]
            copies.setdefault(orig['file'], []).append(it['file'])
            for key in ALERT_KEYS + ('rosto_detalhe', 'rosto_certeza'):
                if key in orig:
                    it[key] = orig[key]
            it.pop('credito_escondido', None)  # depende do recorte de cada cópia
            if orig.get('credito_escondido') and it.get('recorte') == orig.get('recorte'):
                it['credito_escondido'] = True

    # camada de marca d'água do Canva (elemento translúcido só com a grade e o "Canva": sombra,
    # brilho, moldura de banco). O arquivo dela sai com a marca, mas as fotos montadas com ela
    # (por cima ou por baixo) saem limpas: são do mesmo conjunto de banco. Cada cópia marca as
    # imagens da mesma página cuja parte visível ela cobre. Fundo de página não conta.
    def _area(b):
        return max(0.0, b[2]) * max(0.0, b[3])

    def _inter(a, b):
        ix = min(a[0] + a[2], b[0] + b[2]) - max(a[0], b[0])
        iy = min(a[1] + a[3], b[1] + b[3]) - max(a[1], b[1])
        return max(0.0, ix) * max(0.0, iy)

    for lay in out_items:
        if not lay.get('camada'):
            continue
        lay.pop('marca_dagua', None)
        lay['tipo'] = 'camada'
        cov = []
        lb = lay.get('bbox_visivel')
        pw, ph = lay.get('pagina_pt') or (0, 0)
        if lb and pw and _area(lb) >= 0.8 * pw * ph:
            lay['fundo'] = True  # fundo de página com a marca: as imagens por cima não são dele
            lb = None
        for it in out_items:
            ib = it.get('bbox_visivel')
            if it is lay or it.get('camada') or not lb or not ib or it['page'] != lay['page'] \
                    or it['tipo'] in ('filete', 'página inteira'):
                continue
            inter = _inter(lb, ib)
            if inter >= 0.15 * _area(ib) or inter >= 0.3 * _area(lb):
                where_ = 'sob' if it['pdfimages_num'] < lay['pdfimages_num'] else 'sobre'
                it['camada_canva'] = {'camada': lay['file'], 'posicao': where_}
                cov.append(it['file'])
        lay['cobre'] = cov

    # 4. miniaturas das páginas
    if thumbs_proc.wait() != 0:
        raise subprocess.CalledProcessError(thumbs_proc.returncode, 'pdftoppm', stderr=thumbs_proc.stderr.read())
    pages = sorted(raw.glob('pg-*.png'))
    # texto que o pdftotext devolve e o slide não mostra (bloco escondido do modelo do Canva)
    invis = None if achatado else deteccoes.texto_invisivel(pdf, pages if len(pages) == n_pages else None)
    if invis:
        (out / 'texto-invisivel.json').write_text(json.dumps(
            {str(p): v for p, v in sorted(invis.items())}, indent=2, ensure_ascii=False))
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

    # 5. folha de contato
    todas = '--todas' in flags
    shown = [it for it in out_items if todas or ('duplicata_de' not in it and it['tipo'] != 'camada' and (
        it['tipo'] in CHECKED or it['tipo'] == 'página inteira' or any(k in it for k in ALERT_KEYS)))]
    resumo = summary(out_items)
    head = resumo + (f' · {len(shown)} na folha' + ('' if todas else ' (use --todas para ver tudo)'))
    if achatado:
        head = 'PDF ACHATADO (cada página é uma imagem) · ' + head
    T, LBL, TOP = 220, 62, 30
    cols = 6
    font, txt = label_font(12)
    rows_n = (len(shown) + cols - 1) // cols
    if achatado:  # páginas 16:9: células mais baixas
        T = 220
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
        rect = lambda b, color, w=2: d.rectangle(
            [x + 6 + b[0] * sc, y + 6 + b[1] * sc, x + 6 + b[2] * sc - 1, y + 6 + b[3] * sc - 1], outline=color, width=w)
        if it.get('area_escondida'):
            rect(it['recorte'], (60, 220, 90), 2)  # verde: a parte que o slide mostra
        for b in it.get('colagem', []):
            rect(b, (255, 200, 0))
        for b in it.get('rosto', []):
            rect((b[0], b[1], b[0] + b[2], b[1] + b[3]), (255, 60, 60))
        for b in (it.get('dados_paciente') or {}).get('caixas', []):
            rect(b, (255, 0, 255), 3)
        for c in (it.get('captura_tela') or {}).get('cursor', []):
            rect((c[0] - 6, c[1] - 6, c[0] + c[2] + 6, c[1] + c[3] + 6), (0, 220, 255), 2)
        pos = f" #{it['ordem']}" if 'ordem' in it else ''
        d.text((x + 6, y + T - 4), f"{it['file']}{pos} {it['size'][0]}x{it['size'][1]}", fill='white', font=font)
        warn = []
        if 'dados_paciente' in it:
            warn.append('DADO DE PACIENTE')
        if 'tabela' in it:
            warn.append('TABELA')
        if 'rosto' in it:
            warn.append(it.get('rosto_certeza', 'rosto?'))
        for w, key in (("marca d'água", 'marca_dagua'), ('crédito', 'credito'), ('logo', 'logotipo'),
                       ('texto denso', 'texto_denso'), ('colagem?', 'colagem'), ('vídeo/banco?', 'quadro_video'),
                       ('data?', 'data'), ('cursor: captura?', 'captura_tela'), ('crédito escondido', 'credito_escondido'),
                       ('Canva Pro?', 'camada_canva')):
            if key in it:
                warn.append(w)
        if it.get('area_escondida'):
            warn.append(f"slide mostra {round(100 * it['visivel'])}%")
        if is_small(it):
            warn.append('pequena')
        line, lines_ = '', []
        for w in warn:
            if len(line) + len(w) > 30 and line:
                lines_.append(line)
                line = ''
            line = f'{line}, {w}' if line else w
        if line:
            lines_.append(line)
        for j, ln in enumerate(lines_[:2]):
            d.text((x + 6, y + T + 12 + 14 * j), txt(ln), fill=(255, 90, 90), font=font)
        note = it['tipo']
        if 'duplicata_de' in it:
            note += f" · = {Path(it['duplicata_de']).stem}"
        elif 'quase_duplicata_de' in it:
            note += f" · ≈ {Path(it['quase_duplicata_de']).stem} (difere)"
        elif it['file'] in copies:
            n = len(copies[it['file']])
            note += f" · +1 cópia ({Path(copies[it['file']][0]).stem})" if n == 1 else f' · +{n} cópias'
        d.text((x + 6, y + T + 44), txt(note), fill=(170, 170, 170), font=font)
    sheet.save(out / 'contato.png')
    (out / 'imagens.json').write_text(json.dumps(out_items, indent=2, ensure_ascii=False))

    # 6. relatório
    if achatado:
        print(f'PDF ACHATADO: {len(flat_pages)} de {n_pages} páginas são uma imagem só, do tamanho da página. '
              'Não há imagens de conteúdo para extrair: o texto vem da camada de OCR '
              f'(pdftotext -layout {pdf} -) e cada figura se recorta da página renderizada '
              f'(pdftoppm -r 200 -f N -l N -x X -y Y -W L -H A -png {pdf} saida; caixa em px a 200 dpi).')
    print(resumo)
    print(f'  em {out}/ (contato.png: {len(shown)} imagens{"" if todas else ", desenhos e fotos"}; '
          'paginas.png; imagens.json com posição, ordem de leitura, tipo e alertas)')
    if invis:
        for p, lns in sorted(invis.items()):
            txt = ' / '.join(ln['texto'] for ln in lns)
            print(f"  !! TEXTO INVISÍVEL na página {p} ({lns[0]['motivo']}): \"{txt[:160]}{'…' if len(txt) > 160 else ''}\" "
                  '→ está no pdftotext mas NÃO no slide (bloco escondido do modelo): não é conteúdo, não '
                  'transcreva nem ponha nas notas')
        print('     (caixas em pt em texto-invisivel.json)')
    elif invis is None and not achatado:
        print('  Texto invisível NÃO verificado (falta pdfplumber ou pdftoppm): confira o pdftotext contra a página.')
    if pls is None:
        print('  Sem pdfminer (pip install pdfminer.six): a POSIÇÃO e a ORDEM de leitura não foram medidas; os '
              'nomes seguem a ordem de extração. Antes/depois e esquerda/direita: confira olhando a página.')
    else:
        print('  Nomes na ordem de leitura de cada página (de cima para baixo, da esquerda para a direita); '
              '"bbox" em pt na página; "recorte" = a parte que o slide mostra.')
    if not todas and len(shown) < len(out_items):
        left = []
        if any(it['tipo'] not in CHECKED and it['tipo'] != 'página inteira' for it in out_items):
            left.append('formas vetoriais e filetes (sem checagem)')
        if any('duplicata_de' in it for it in out_items):
            left.append('duplicatas (herdam os alertas da original)')
        print(f"  Fora do contato.png: {' e '.join(left)}; use --todas para ver tudo.")
    n_faces = 0
    for it in out_items:
        f = it['file']
        if 'duplicata_de' in it:
            continue
        also = f" (também: {', '.join(copies[f])})" if f in copies else ''
        where = f" [p{it['page']} #{it['ordem']}]" if 'ordem' in it else ''
        if 'dados_paciente' in it:
            dp = it['dados_paciente']
            boxes = ' '.join(','.join(map(str, b)) for b in dp['caixas'])
            ns = dp.get('no_slide', 'dentro')
            slide = it.get('arquivo_slide', 'o recorte visível')
            pos = {'fora': f' FORA da parte visível no slide (o Canva esconde, mas o arquivo tem tudo): use {slide}, '
                           'que já vem sem essa região, e confira olhando',
                   'parcial': f' PARCIALMENTE visível no slide (linha cortada pelo recorte do autor): mesmo em {slide} '
                              'sobra texto; recorte mais ou cubra no arquivo',
                   'dentro': ' DENTRO da parte visível: recorte ou cubra no arquivo (tarja)'}[ns]
            print(f"  !! {f}{where}{also}: DADO DE PACIENTE ({'; '.join(dp['lido'][:4])}) na região x0,y0,x1,y1 "
                  f"{boxes}.{pos}. Esconder com CSS não basta (o HTML embute o arquivo inteiro). Não é marca d'água.")
        if is_small(it):
            print(f"  ! {f}{where}{also} tem {it['size'][0]}x{it['size'][1]} px: vai borrar se ampliada; peça o original")
        if it.get('area_escondida'):
            print(f"  ! {f}{where}: o slide mostra só {round(100 * it['visivel'])}% da imagem (recorte "
                  f"{','.join(map(str, it['recorte']))}{', girada ' + str(it['giro']) + '°' if it.get('giro') else ''})"
                  f" → {it['arquivo_slide']} é o que o autor mostrou; o resto não entra no slide")
        elif it.get('arquivo_slide'):
            print(f"  ! {f}{where}: no slide aparece girada/espelhada → use {it['arquivo_slide']}")
        if 'tabela' in it:
            tb = it['tabela']
            dr = f"; rascunho do OCR (só para conferir, não copie) em {tb['rascunho']}" if tb.get('rascunho') else ''
            print(f"  !! {f}{where}{also}: TABELA em imagem (~{tb['linhas']} linhas × {tb['colunas']} colunas) → "
                  'transcreva com cuidado e confira CÉLULA A CÉLULA ampliando a imagem (dose, limite, valor: um '
                  f'número trocado é erro grave); no deck, refaça como tabela HTML (.sx-table), não como imagem{dr}')
        if 'camada_canva' in it:
            cc = it['camada_canva']
            pos = 'SOB' if cc['posicao'] == 'sob' else 'montada SOBRE'
            print(f"  ! {f}{where}{also}: está {pos} um elemento do Canva com marca d'água ({cc['camada']}: sombra/brilho "
                  'Canva Pro). O arquivo sai limpo, mas a imagem pode ser do mesmo banco (Canva Pro): CONFIRA A ORIGEM '
                  'olhando (foto/ilustração de banco → não projete; radiografia, foto clínica ou de fabricante → '
                  'decida pela origem). A sombra não entra.')
        if 'marca_dagua' in it:
            print(f"  ! {f}{where}{also}: marca d'água de banco de imagens ({', '.join(it['marca_dagua'])}) → não "
                  'projete; substitua por desenho/3D/simulação da mesma ideia ou peça o original')
        if 'credito' in it:
            hid = (f" — ATENÇÃO: está na parte que o recorte esconde; o {it.get('arquivo_slide', '-slide')} não o mostra: "
                   'ponha a atribuição na legenda') if it.get('credito_escondido') else ''
            print(f"  ! {f}{where}{also}: crédito de terceiro ({', '.join(it['credito'])}) → mantenha a atribuição "
                  f'visível e liste para permissão (não é marca d\'água; não apague){hid}')
        if 'data' in it:
            print(f"  ! {f}{where}{also}: data na imagem ({', '.join(it['data'])}): do exame? nascimento? confira se há "
                  'nome ou crédito ao lado (o OCR perde texto pequeno/vertical)')
        if 'logotipo' in it:
            print(f"  ! {f}{where}{also}: logotipo? ({', '.join(it['logotipo'])}) → do autor/curso/instituição fica; "
                  'de fabricante, só onde o autor pôs')
        if 'texto_denso' in it:
            print(f"  ! {f}{where}{also}: muito texto na imagem ({it['texto_denso']} palavras: página de livro, tela de "
                  'app?) → direitos; URL/interface que a imagem mostra de propósito é conteúdo, não marca')
        if 'colagem' in it:
            boxes = ' '.join(','.join(map(str, b)) for b in it['colagem'])
            done = f" → gravadas: {', '.join(it['partes'])}" if 'partes' in it else ' (use --split-collages para gravar as partes)'
            print(f"  ! {f}{where}{also}: colagem de {len(it['colagem'])} fotos? recortes x0,y0,x1,y1: {boxes}{done}")
        if 'rosto' in it:
            n_faces += 1
            det = ' '.join(f"{','.join(map(str, r['caixa']))} ({r['conf']:.2f})" for r in it['rosto_detalhe'])
            band = ' '.join(','.join(map(str, r['faixa_olhos'])) for r in it['rosto_detalhe'])
            kind = 'rosto' if it['rosto_certeza'] == 'rosto' else 'rosto? (pessoa provável, confiança baixa)'
            print(f"  ! {f}{where}{also}: {kind} x,y,w,h: {det}. Confirme OLHANDO. Paciente identificável → "
                  f"olhos desfocados (faixa sugerida: {band}; scripts/blur-region.py <in> <out> x,y,w,h); "
                  'professor, autor, equipe (cartaz, anúncio): mantenha e pergunte; pessoas ao fundo: desfoque')
        if 'captura_tela' in it:
            ct = it['captura_tela']
            what = []
            if ct.get('cursor'):
                what.append('cursor do mouse? em x,y ' + ' '.join(f"{c[0]},{c[1]} ({c[4]:.2f})" for c in ct['cursor']))
            if ct.get('interface'):
                what.append('interface de ' + ', '.join(ct['interface']))
            print(f"  ! {f}{where}{also}: {'; '.join(what)} → captura de tela ou quadro de vídeo: de onde veio (curso, "
                  'vídeo, site)? direito de uso incerto; se usar, tire o cursor/a interface no arquivo')
        if 'quase_duplicata_de' in it:
            print(f"  · {f}{where}: quase igual a {it['quase_duplicata_de']}, mas DIFERE num detalhe (letra, rótulo, "
                  'marcação): não é duplicata, as duas ficam')
        if it.get('quadro_video'):
            print(f"  ! {f}{where}: foto {it['size'][0]}x{it['size'][1]} (quadro de vídeo do Canva): banco de imagens "
                  'sem marca? direito de uso incerto')
    for lay in out_items:
        if lay.get('camada') and 'duplicata_de' not in lay:
            group = [lay] + [o for o in out_items if o.get('duplicata_de') == lay['file']]
            cov = [c for g in group for c in g.get('cobre', [])]
            pgs = sorted({g['page'] for g in group})
            if lay.get('fundo'):
                what = ('fundo de página com a marca d\'água do Canva (elemento de banco): não use o fundo; as imagens '
                        'por cima dele não são marcadas por isso')
            else:
                what = ('elemento translúcido com a marca d\'água do Canva (sombra, brilho, grade) → não é imagem de '
                        'conteúdo; as imagens montadas com ele podem ser do mesmo banco (confira a origem). Junto dele: '
                        + (', '.join(cov) if cov else 'nenhuma imagem extraída (vetor ou texto: olhe a página)'))
            print(f"  ! {lay['file']} (+{len(group) - 1} cópias, págs. {', '.join(map(str, pgs))}): {what}")
    if face_kind:
        print(f"  Rostos: {n_faces} imagem(ns) com rosto (detector {'YuNet' if face_kind == 'yunet' else 'Haar, MENOS sensível: perde perfil e rosto pequeno'}). "
              'O detector erra: procure pessoas no contato.png também.')
    else:
        print('  Sem OpenCV (pip install "opencv-python-headless<5"): rostos NÃO verificados; procure pessoas no '
              'contato.png (paciente identificável: olhos desfocados com scripts/blur-region.py).')
    if np is None:
        print('  Sem numpy: tipo, grade de marca d\'água e colagens não foram verificados (pip install numpy).')
    if not TESSERACT:
        print('  Sem tesseract: dado de paciente, crédito, logotipo e marca escrita NÃO verificados; abra cada laudo/'
              'ficha inteiro e confira a olho (apt-get install tesseract-ocr / brew install tesseract).')
    elif not use_ocr:
        print('  OCR pulado (--sem-ocr): dado de paciente, crédito, logotipo e marca escrita não foram verificados.')
    print('  Logo pequeno e assinatura sem texto legível escapam do OCR: passe o olho no contato.png.')


if __name__ == '__main__':
    main()
