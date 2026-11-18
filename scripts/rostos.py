"""Detecção de rostos para extract-pdf-images.py e blur-region.py (módulo, não é comando).

Detector principal: YuNet (cv2.FaceDetectorYN, OpenCV ≥ 4.8) com o modelo em
scripts/modelos/face_detection_yunet_2023mar.onnx (MIT, opencv_zoo). Acha rosto de frente,
de perfil, de máscara e pequeno (pessoas ao fundo, ~10 px), e devolve a posição dos olhos.
Sem ele, cai para as cascatas Haar (frontal + perfil, sem equalização), menos sensíveis.

Cada candidato passa por filtros contra os falsos positivos do material odontológico:
- cor de dente/dentina (matiz mediano amarelado ≥ 30°): corte de dente, cavidade de acesso,
  foto intraoral (os condutos viram "olhos");
  com confiança baixa, também dente + gengiva (matiz espalhado entre rosa e amarelo);
- cinza (radiografia, tomografia): só passa com confiança muito alta;
- desenho chapado (cartum): poucas variações de tom dentro da caixa;
- olhos no limite da imagem (só queixo/testa no quadro: não identifica).
Limiares medidos nas imagens de 6 PDFs de aula (183 imagens, 15 com pessoas): YuNet acertou
15/15 com 0 falsos; a reserva Haar perde perfil/máscara e confunde mais.

Saída: [{'caixa': [x, y, w, h], 'conf': 0–1, 'olhos': [[x, y], [x, y]] ou None,
         'faixa_olhos': [x, y, w, h], 'fonte': 'yunet' | 'haar'}]
conf ≥ ALTA → "rosto"; entre BAIXA e ALTA → "rosto?" (pessoa provável, confira).
"""
from pathlib import Path

try:
    import numpy as np
    import cv2
    if not hasattr(cv2, 'CascadeClassifier'):
        cv2 = None
except ImportError:  # sem numpy/OpenCV: detector indisponível
    np = cv2 = None

from PIL import Image

MODELO = Path(__file__).resolve().parent / 'modelos' / 'face_detection_yunet_2023mar.onnx'
BAIXA = 0.6   # abaixo disso o candidato é descartado
ALTA = 0.75   # a partir disso: "rosto" (abaixo: "rosto?")
_TOOTH_HUE = 30  # graus (0–360): pele fica em 0–28°, dentina/esmalte amarelado ≥ 30°


def detector():
    """'yunet', 'haar' ou None (sem OpenCV)."""
    if cv2 is None:
        return None
    if hasattr(cv2, 'FaceDetectorYN') and MODELO.exists():
        try:
            cv2.FaceDetectorYN.create(str(MODELO), '', (64, 64))
            return 'yunet'
        except cv2.error:  # OpenCV antigo demais para o modelo de 2023
            pass
    return 'haar'


def _rgb(im):
    if isinstance(im, Image.Image):
        im = im.convert('RGBA')
        base = Image.new('RGBA', im.size, (255, 255, 255, 255))
        base.alpha_composite(im)
        return np.asarray(base.convert('RGB'))
    return im


def _iou(a, b):
    ax, ay, aw, ah = a
    bx, by, bw, bh = b
    ix = max(0, min(ax + aw, bx + bw) - max(ax, bx))
    iy = max(0, min(ay + ah, by + bh) - max(ay, by))
    inter = ix * iy
    return inter / float(aw * ah + bw * bh - inter or 1)


def _scales(h, w):
    """Escalas de busca: a imagem inteira (até ~2600 px) e 2× nas pequenas (rosto ao fundo)."""
    s1 = min(1.0, 2600 / max(h, w))
    return [s1] + ([2.0] if max(h, w) < 1000 else [])


def _yunet(rgb):
    h, w = rgb.shape[:2]
    out = []
    for s in _scales(h, w):
        img = rgb if s == 1 else cv2.resize(rgb, (max(1, int(w * s)), max(1, int(h * s))),
                                            interpolation=cv2.INTER_CUBIC if s > 1 else cv2.INTER_AREA)
        d = cv2.FaceDetectorYN.create(str(MODELO), '', (img.shape[1], img.shape[0]), BAIXA, 0.3, 5000)
        _, f = d.detect(cv2.cvtColor(img, cv2.COLOR_RGB2BGR))
        for r in (f if f is not None else []):
            r = [float(v) / s for v in r[:14]] + [float(r[14])]
            out.append({'caixa': [r[0], r[1], r[2], r[3]], 'conf': r[14],
                        'olhos': [[r[4], r[5]], [r[6], r[7]]], 'fonte': 'yunet'})
    return out


def _haar(rgb):
    """Reserva sem YuNet: frontal (2 cascatas) + perfil (dos dois lados), sem equalização."""
    path = cv2.data.haarcascades
    h, w = rgb.shape[:2]
    out = []
    for s in _scales(h, w):
        g = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
        if s != 1:
            g = cv2.resize(g, (max(1, int(w * s)), max(1, int(h * s))))
        ms = max(20, int(0.03 * min(g.shape)))
        found = {}
        for key, name in (('def', 'frontalface_default'), ('alt2', 'frontalface_alt2'), ('prof', 'profileface')):
            cc = cv2.CascadeClassifier(path + f'haarcascade_{name}.xml')
            rects = [tuple(r) for r in cc.detectMultiScale(g, 1.1, 4, minSize=(ms, ms))]
            if key == 'prof':  # perfil voltado para o outro lado
                W = g.shape[1]
                rects += [(W - x - rw, y, rw, rh) for x, y, rw, rh in
                          cc.detectMultiScale(cv2.flip(g, 1), 1.1, 4, minSize=(ms, ms))]
            found[key] = rects
        allr = [(k, r) for k, rs in found.items() for r in rs]
        for k, r in allr:
            agree = sum(1 for k2, r2 in allr if k2 != k and _iou(r, r2) > 0.3)
            out.append({'caixa': [v / s for v in r], 'conf': 0.8 if agree else 0.65,
                        'olhos': None, 'fonte': 'haar'})
    return out


def _reject(rgb, f):
    """Motivo para descartar o candidato (ou None)."""
    x, y, w, h = (int(round(v)) for v in f['caixa'])
    H, W = rgb.shape[:2]
    c = rgb[max(0, y):min(H, y + h), max(0, x):min(W, x + w)]
    if c.size < 12:
        return 'fora da imagem'
    if f.get('olhos') and any(not (2 < ex < W - 3 and 2 < ey < H - 3) for ex, ey in f['olhos']):
        return 'olhos fora do quadro'  # rosto cortado pela borda: queixo, testa (não identifica)
    hsv = cv2.cvtColor(c, cv2.COLOR_RGB2HSV).reshape(-1, 3).astype(np.float32)
    sat = float(np.median(hsv[:, 1])) / 255
    if sat < 0.08:  # radiografia/tomografia: o detector "vê" rostos em ossos e cortes
        return None if f['conf'] >= 0.9 else 'cinza (radiografia/tomografia)'
    hue = hsv[:, 0] * 2
    hue = hue[hsv[:, 1] > 20]  # matiz só onde há cor
    if hue.size:
        hue = np.where(hue > 300, hue - 360, hue)  # vermelho-arroxeado conta como 0°
        h25, h50, h75 = (float(v) for v in np.percentile(hue, [25, 50, 75]))
        if h50 >= _TOOTH_HUE and f['conf'] < 0.92:
            return 'cor de dente/dentina'
        if f['conf'] < ALTA and h50 >= _TOOTH_HUE - 4 and _TOOTH_HUE + 2 <= h75 < 60:  # dente + gengiva
            return 'cor de dente/dentina'
    if w >= 40:  # cartum: tons chapados (rosto pequeno ampliado também fica liso)
        s = 64 / max(c.shape[:2])
        sm = cv2.resize(c, (max(2, int(c.shape[1] * s)), max(2, int(c.shape[0] * s))),
                        interpolation=cv2.INTER_AREA).astype(np.float32).mean(-1)
        gm = np.maximum(np.abs(np.diff(sm, axis=1))[:-1], np.abs(np.diff(sm, axis=0))[:, :-1])
        if float((gm < 1.0).mean()) > 0.45:
            return 'desenho chapado'
    return None


def eye_band(f):
    """Faixa (x, y, w, h) que cobre os dois olhos do rosto, com folga."""
    x, y, w, h = f['caixa']
    if f.get('olhos'):
        (ax, ay), (bx, by) = f['olhos']
        iod = ((ax - bx) ** 2 + (ay - by) ** 2) ** 0.5
        cy = (ay + by) / 2
        half = max(0.5 * iod, 0.2 * h) / 2 + 0.04 * h
        if iod >= 0.3 * w:  # de frente: acompanha os olhos
            x0, x1 = min(ax, bx) - 0.55 * iod, max(ax, bx) + 0.55 * iod
        else:  # virado/perfil: a largura toda do rosto
            x0, x1 = x + 0.04 * w, x + 0.96 * w
        x0, x1 = max(x0, x - 0.05 * w), min(x1, x + 1.05 * w)
    else:  # Haar: olhos entre 22 % e 50 % da altura
        cy, half = y + 0.36 * h, 0.14 * h
        x0, x1 = x + 0.06 * w, x + 0.94 * w
    return [round(x0), round(cy - half), round(x1 - x0), round(2 * half)]


def faces(im, keep_rejected=False):
    """Rostos de uma imagem PIL (ou array RGB). Ordenados por confiança."""
    if cv2 is None or np is None:
        return []
    rgb = _rgb(im)
    if min(rgb.shape[:2]) < 24:
        return []
    kind = detector()
    cands = _yunet(rgb) if kind == 'yunet' else _haar(rgb)
    cands.sort(key=lambda f: -f['conf'])
    out, rejected = [], []
    for f in cands:
        if any(_iou(f['caixa'], o['caixa']) > 0.3 for o in out + rejected):
            continue
        why = _reject(rgb, f)
        f['caixa'] = [int(round(v)) for v in f['caixa']]
        f['conf'] = round(f['conf'], 2)
        if f['olhos']:
            f['olhos'] = [[int(round(a)), int(round(b))] for a, b in f['olhos']]
        f['faixa_olhos'] = eye_band(f)
        if why:
            f['descartado'] = why
            rejected.append(f)
        else:
            out.append(f)
    return out + rejected if keep_rejected else out
