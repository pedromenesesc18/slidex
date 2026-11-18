#!/usr/bin/env python3
"""Geometria de desenhos anatômicos (e de qualquer forma alongada) a partir do contorno.

Regra que este script serve: a estrutura interna NASCE do contorno externo. Em vez de desenhar
o canal "no olho" e torcer para ficar dentro da raiz, derive-o do contorno; em vez de girar a
broca até "parecer certo", meça se ela cabe.

    python3 scripts/geometria.py listar  <arquivo.html|.svg>
    python3 scripts/geometria.py eixo    <CONTORNO> [--direcao baixo]
    python3 scripts/geometria.py interno <CONTORNO> [--fracao 0.35:0.15] [--parede 6] [--partes alongadas]
                                                    [--fracao-parte 2=0.5] [--trecho-parte 2=0.4:1] [--entrar 70] [--unir]
    python3 scripts/geometria.py broca   <CONTORNO> --entrada x,y [--ponta x,y] --angulo eixo|eixo+45|<graus> [--raio 4]
                                                    [--abertura CONTORNO] [--alvo CONTORNO] [--profundidade px]
    python3 scripts/geometria.py checar  <EXTERNO> <INTERNO> [--parede 6] [--suporte] [--longe-de CONTORNO]
                                                    [--exceto x,y,raio] [--estrito]

Comuns: --png prova.png (desenha o resultado para você OLHAR), --json saida.json (tudo em JSON;
--json - escreve só o JSON na saída padrão e o relatório vai para stderr),
--passo px (resolução do fatiamento), --direcao baixo|cima|direita|esquerda|auto|<graus>.

CONTORNO pode ser:
  - o próprio caminho:            'M230 120 C 230 60 280 40 … Z'   (M, L, H, V, C, S, Q, T, A, Z; absolutos e relativos)
  - um polígono:                  '10,10 200,10 200,300 10,300'
  - um <path>/<polygon> de arquivo: index.html::.dente  ·  index.html::.dente[3] (3ª ocorrência; os índices
                                  começam em 1, como no `listar`)  ·  desenho.svg::#raiz
  - uma chave de JSON:            assets/geo.json::incisivo.dente  (caminho aninhado: {"incisivo": {"dente": "M…"}};
                                  uma chave com ponto no nome, {"incisivo.dente": …}, também vale)
As coordenadas são as do próprio caminho (sem os transform dos pais): o resultado cola no mesmo <svg>.

O que cada comando faz:
  eixo     Linha central de cada parte do contorno: o meio de cada fatia perpendicular à --direcao,
           com as larguras medidas na perpendicular ao eixo local. Onde a forma se divide (furca),
           nasce uma parte por ramo (coroa → raiz M e raiz D). Para cada parte: comprimento, largura, alongamento
           (comprimento ÷ largura; ≥ 2 = "alongada", como uma raiz), o ângulo do longo eixo e o
           caminho d da linha central (com o ápice). No --json, cada parte traz também `pontos`: a
           linha central suavizada, reamostrada a cada --reamostrar px (padrão 4), com o comprimento
           de arco s e a largura em cada ponto, e `comprimento_arco` — para animar algo AO LONGO dela.
  interno  Estrutura interna (canal, polpa, núcleo, veia) como faixa em volta do eixo: largura =
           fração da largura local (perfil a:b vai de a no começo a b no fim), com PAREDE MÍNIMA dos
           dois lados. Onde a parede mínima não cabe, a faixa afina até fechar; o relatório diz
           onde ela termina (ex.: "a 9 px do ápice"). --entrar N leva o canal de uma raiz N px para
           dentro da câmara; --unir junta as faixas (câmara + canais) e suaviza (precisa de shapely). Confere de verdade: distância mínima até o contorno de cada
           lado e quanto sai dele.
  broca    Uma ferramenta reta (broca, lima, agulha, sonda) com a direção --angulo. Só --entrada:
           ela entra por esse ponto da superfície; a haste (atrás) atravessa o contorno em outro
           lugar? Com --ponta (dentro, ex.: na câmara) e --entrada: o desgaste atrás da ponta sai
           pela entrada pedida, sem atravessar a coroa? (ex.: a broca "paralela ao longo eixo"
           saindo pelo terço incisal.) Devolve o menor desvio, para cada lado, que cabe, e o
           caminho/transform para desenhar. Com --alvo, diz quanto a ponta precisa avançar para
           chegar lá. Sai com código 3 quando não cabe.
  checar   Para um desenho já feito à mão: quanto do INTERNO sai do EXTERNO, a menor parede e o
           julgamento do snapshot. O julgamento é o MESMO do svg-geometry (geoCriterio de
           lint-rules.mjs, rodado pelo node): saída pela ponta (forame, entrada pela coroa) e
           dente que emerge do osso são aceitos; saída pela parede lateral (perfuração, mesmo perto
           do ápice), para um vão (furca), canal encostado na parede e canal/pino FORA DO EIXO da
           parte (desvio da linha média ≥ 15% da largura local) reprovam. --parede exige parede
           mínima; --longe-de C, distância até outra estrutura (raiz × canal); --suporte, o externo
           é base (osso); --estrito, nada sai. Código 3 se falha.

Ângulos: graus no sentido do SVG (0° = para a direita, 90° = para baixo, positivo = horário na
tela, igual a rotate()). 'eixo' = paralelo ao longo eixo, apontando para dentro do contorno;
'eixo+45' = 45° horário a partir dele. Uma ferramenta desenhada com a ponta na origem apontando
para a direita (+x) fica certa com transform="translate(px py) rotate(ângulo)".

Quando a resposta é "não cabe" (a broca pedida atravessa a coroa, o canal com parede mínima não
chega ao ápice), isso é uma PERGUNTA AO AUTOR, não uma decisão sua: liste o ângulo pedido, o mínimo
possível e o que você desenhou.

Sem dependências obrigatórias. shapely (pip install shapely) liga --unir, a suavização e a área
exata em `checar`; Pillow liga --png.
"""
import argparse
import json
import math
import re
import shutil
import subprocess
import sys
from pathlib import Path

try:  # opcional
    from shapely.geometry import Polygon as _SPoly
    from shapely.ops import unary_union as _sunion
    HAS_SHAPELY = True
except Exception:  # pragma: no cover
    HAS_SHAPELY = False


def die(msg, code=1):
    print(f'erro: {msg}', file=sys.stderr)
    sys.exit(code)


_REAL_STDOUT = sys.stdout


def _write_json(dest, obj):
    """--json arquivo.json grava o arquivo; --json - escreve o JSON na saída padrão (o texto vai para stderr)."""
    text = json.dumps(obj, ensure_ascii=False, indent=1)
    if dest == '-':
        _REAL_STDOUT.write(text + '\n')
        _REAL_STDOUT.flush()
    else:
        Path(dest).write_text(text, encoding='utf-8')
        print(f'json: {dest}')


# ------------------------------------------------------------------ leitura do caminho SVG

class _Scan:
    NUM = re.compile(r'[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?')

    def __init__(self, s):
        self.s, self.i = s, 0

    def _skip(self):
        while self.i < len(self.s) and self.s[self.i] in ' \t\r\n,':
            self.i += 1

    def done(self):
        self._skip()
        return self.i >= len(self.s)

    def peek_cmd(self):
        self._skip()
        if self.i < len(self.s) and self.s[self.i].isalpha():
            return self.s[self.i]
        return None

    def cmd(self):
        c = self.peek_cmd()
        self.i += 1
        return c

    def num(self):
        self._skip()
        m = self.NUM.match(self.s, self.i)
        if not m:
            raise ValueError(f'número esperado em …{self.s[self.i:self.i + 20]!r}')
        self.i = m.end()
        return float(m.group())

    def flag(self):
        self._skip()
        c = self.s[self.i]
        if c not in '01':
            raise ValueError(f'flag de arco inválida em …{self.s[self.i:self.i + 20]!r}')
        self.i += 1
        return c == '1'


def _cubic(p0, p1, p2, p3):
    L = math.dist(p0, p1) + math.dist(p1, p2) + math.dist(p2, p3)
    n = max(6, min(200, int(L / 3)))
    out = []
    for k in range(1, n + 1):
        t = k / n
        a, b, c, d = (1 - t) ** 3, 3 * (1 - t) ** 2 * t, 3 * (1 - t) * t * t, t ** 3
        out.append((a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]))
    return out


def _quad(p0, p1, p2):
    return _cubic(p0, (p0[0] + 2 / 3 * (p1[0] - p0[0]), p0[1] + 2 / 3 * (p1[1] - p0[1])),
                  (p2[0] + 2 / 3 * (p1[0] - p2[0]), p2[1] + 2 / 3 * (p1[1] - p2[1])), p2)


def _arc(p0, rx, ry, phi, large, sweep, p1):
    if p0 == p1:
        return []
    rx, ry = abs(rx), abs(ry)
    if rx == 0 or ry == 0:
        return [p1]
    ph = math.radians(phi)
    cp, sp = math.cos(ph), math.sin(ph)
    dx, dy = (p0[0] - p1[0]) / 2, (p0[1] - p1[1]) / 2
    x1, y1 = cp * dx + sp * dy, -sp * dx + cp * dy
    lam = x1 * x1 / (rx * rx) + y1 * y1 / (ry * ry)
    if lam > 1:
        rx, ry = rx * math.sqrt(lam), ry * math.sqrt(lam)
    num = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1
    den = rx * rx * y1 * y1 + ry * ry * x1 * x1
    co = math.sqrt(max(0.0, num / den)) if den else 0.0
    if large == sweep:
        co = -co
    cx1, cy1 = co * rx * y1 / ry, -co * ry * x1 / rx
    cx = cp * cx1 - sp * cy1 + (p0[0] + p1[0]) / 2
    cy = sp * cx1 + cp * cy1 + (p0[1] + p1[1]) / 2

    def ang(ux, uy, vx, vy):
        a = math.atan2(ux * vy - uy * vx, ux * vx + uy * vy)
        return a
    t1 = ang(1, 0, (x1 - cx1) / rx, (y1 - cy1) / ry)
    dt = ang((x1 - cx1) / rx, (y1 - cy1) / ry, (-x1 - cx1) / rx, (-y1 - cy1) / ry)
    if not sweep and dt > 0:
        dt -= 2 * math.pi
    elif sweep and dt < 0:
        dt += 2 * math.pi
    n = max(6, int(abs(dt) * max(rx, ry) / 3))
    out = []
    for k in range(1, n + 1):
        t = t1 + dt * k / n
        x, y = rx * math.cos(t), ry * math.sin(t)
        out.append((cp * x - sp * y + cx, sp * x + cp * y + cy))
    out[-1] = p1
    return out


def parse_path(d):
    """Caminho SVG → lista de anéis (listas de (x, y)); curvas viram polilinhas finas."""
    sc = _Scan(d)
    rings, cur = [], []
    pos = (0.0, 0.0)
    start = pos
    last_c = None  # último ponto de controle (S/T)
    last_cmd = None
    cmd = None
    while not sc.done():
        c = sc.peek_cmd()
        if c:
            cmd = sc.cmd()
        elif cmd is None:
            raise ValueError('o caminho tem de começar com M')
        elif cmd in 'Mm':
            cmd = 'L' if cmd == 'M' else 'l'
        rel = cmd.islower()
        C = cmd.upper()
        ox, oy = pos if rel else (0.0, 0.0)
        if C == 'Z':
            if cur:
                rings.append(cur)
            cur = []
            pos = start
            last_c, last_cmd = None, 'Z'
            continue
        if C == 'M':
            if len(cur) > 1:
                rings.append(cur)
            pos = (ox + sc.num(), oy + sc.num())
            start = pos
            cur = [pos]
            last_c = None
        elif C == 'L':
            pos = (ox + sc.num(), oy + sc.num())
            cur.append(pos)
            last_c = None
        elif C == 'H':
            pos = (ox + sc.num() if rel else sc.num(), pos[1])
            cur.append(pos)
            last_c = None
        elif C == 'V':
            pos = (pos[0], (pos[1] + sc.num()) if rel else sc.num())
            cur.append(pos)
            last_c = None
        elif C == 'C':
            p1 = (ox + sc.num(), oy + sc.num())
            p2 = (ox + sc.num(), oy + sc.num())
            p3 = (ox + sc.num(), oy + sc.num())
            cur += _cubic(pos, p1, p2, p3)
            last_c, pos = p2, p3
        elif C == 'S':
            p1 = (2 * pos[0] - last_c[0], 2 * pos[1] - last_c[1]) if last_cmd in ('C', 'S') and last_c else pos
            p2 = (ox + sc.num(), oy + sc.num())
            p3 = (ox + sc.num(), oy + sc.num())
            cur += _cubic(pos, p1, p2, p3)
            last_c, pos = p2, p3
        elif C == 'Q':
            p1 = (ox + sc.num(), oy + sc.num())
            p2 = (ox + sc.num(), oy + sc.num())
            cur += _quad(pos, p1, p2)
            last_c, pos = p1, p2
        elif C == 'T':
            p1 = (2 * pos[0] - last_c[0], 2 * pos[1] - last_c[1]) if last_cmd in ('Q', 'T') and last_c else pos
            p2 = (ox + sc.num(), oy + sc.num())
            cur += _quad(pos, p1, p2)
            last_c, pos = p1, p2
        elif C == 'A':
            rx, ry, phi = sc.num(), sc.num(), sc.num()
            large, sweep = sc.flag(), sc.flag()
            p1 = (ox + sc.num(), oy + sc.num())
            cur += _arc(pos, rx, ry, phi, large, sweep, p1)
            pos = p1
            last_c = None
        else:
            raise ValueError(f'comando de caminho não suportado: {cmd}')
        last_cmd = C
    if len(cur) > 2:
        rings.append(cur)
    out = []
    for r in rings:
        rr = [r[0]]
        for p in r[1:]:
            if math.dist(p, rr[-1]) > 1e-6:
                rr.append(p)
        if len(rr) > 2 and math.dist(rr[0], rr[-1]) < 1e-6:
            rr.pop()
        if len(rr) >= 3:
            out.append(rr)
    return out


POLY_RE = re.compile(r'^\s*[-+\d.]+\s*,\s*[-+\d.]+(\s+[-+\d.]+\s*,\s*[-+\d.]+)+\s*$')


def _attr(tag, name):
    m = re.search(r'\s' + name + r'\s*=\s*(["\'])(.*?)\1', tag, re.S)
    return m.group(2) if m else None


def _svg_elements(text):
    """(tag, kind, d-ou-points) de cada <path>/<polygon>/<polyline> do arquivo."""
    out = []
    for m in re.finditer(r'<(path|polygon|polyline)\b[^>]*>', text, re.S | re.I):
        tag, kind = m.group(0), m.group(1).lower()
        geo = _attr(tag, 'd') if kind == 'path' else _attr(tag, 'points')
        if geo:
            out.append((tag, kind, geo, m.start()))
    return out


def load_contour(spec, quiet=False):
    """Interpreta CONTORNO (ver ajuda) e devolve (anéis, descrição)."""
    s = spec.strip()
    if '::' in s:
        fn, sel = s.split('::', 1)
        p = Path(fn)
        if not p.exists():
            die(f'arquivo não encontrado: {fn}')
        if p.suffix.lower() == '.json':
            obj = json.loads(p.read_text(encoding='utf-8'))
            if isinstance(obj, dict) and sel in obj:  # chave com ponto no nome ("inc.canal": …)
                obj = obj[sel]
            else:
                path = []
                for k in sel.split('.'):
                    try:
                        obj = obj[int(k)] if isinstance(obj, list) else obj[k]
                    except (KeyError, IndexError, TypeError, ValueError):
                        onde = '.'.join(path) or '(raiz)'
                        tem = ', '.join(list(obj)[:12]) if isinstance(obj, dict) else (f'lista de {len(obj)}' if isinstance(obj, list) else type(obj).__name__)
                        die(f'chave {sel!r} não existe em {fn}: o seletor é um caminho aninhado ({" → ".join(sel.split("."))}, '
                            f'isto é, {{"{sel.split(".")[0]}": {{…}}}}); em {onde} não há {k!r} — há: {tem}')
                    path.append(k)
            if not isinstance(obj, str):
                die(f'{sel!r} em {fn} não é um caminho (texto)')
            return load_contour(obj, quiet)[0], f'{fn}::{sel}'
        text = p.read_text(encoding='utf-8', errors='replace')
        m = re.match(r'^([#.])([\w-]+)(?:\[(\d+)\])?$', sel)
        if not m:
            die(f'seletor inválido {sel!r}: use #id, .classe ou .classe[n]')
        kind, name = m.group(1), m.group(2)
        nth = int(m.group(3)) if m.group(3) is not None else 1
        if nth < 1:
            die(f'{sel}: os índices começam em 1 ({kind}{name}[1] é a primeira ocorrência, como em `geometria.py listar {fn}`)')
        hits = []
        for tag, k, geo, at in _svg_elements(text):
            if kind == '#' and _attr(tag, 'id') == name:
                hits.append((tag, k, geo, at))
            elif kind == '.' and name in (_attr(tag, 'class') or '').split():
                hits.append((tag, k, geo, at))
        if len(hits) < nth:
            die(f'{sel} não encontrado em {fn} ({len(hits)} ocorrência(s)); veja `geometria.py listar {fn}`')
        tag, k, geo, at = hits[nth - 1]
        if _attr(tag, 'transform') and not quiet:
            print(f'aviso: {sel} tem transform="{_attr(tag, "transform")}"; as coordenadas usadas são as do caminho, '
                  'sem o transform', file=sys.stderr)
        rings = parse_path(geo) if k == 'path' else [_parse_points(geo)]
        return rings, f'{fn}::{sel}' + (f' ({len(hits)} ocorrências; usei a {nth}ª)' if len(hits) > 1 else '')
    if POLY_RE.match(s):
        return [_parse_points(s)], 'polígono'
    if s[:1] in 'Mm':
        return parse_path(s), 'caminho'
    die(f'não entendi o contorno {s[:40]!r}: caminho (M…), polígono (x,y x,y …) ou arquivo::seletor')


def _parse_points(s):
    nums = [float(v) for v in re.findall(r'[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?', s)]
    return [(nums[i], nums[i + 1]) for i in range(0, len(nums) - 1, 2)]


def _ensure(rings):
    if isinstance(rings, tuple):
        rings = rings[0]
    if not rings:
        die('o contorno não tem nenhuma forma fechada')
    return rings


# ------------------------------------------------------------------ geometria básica (sem dependências)

def edges(rings):
    for r in rings:
        n = len(r)
        for i in range(n):
            yield r[i], r[(i + 1) % n]


def inside(pt, rings):
    """Par-ímpar sobre todos os anéis (furos contam)."""
    x, y = pt
    c = False
    for (x1, y1), (x2, y2) in edges(rings):
        if (y1 > y) != (y2 > y):
            xi = x1 + (y - y1) * (x2 - x1) / (y2 - y1)
            if xi > x:
                c = not c
    return c


def ray_hits(o, d, rings):
    """Parâmetros t (o + t·d, d unitário) onde a reta cruza o contorno."""
    ts = []
    ox, oy = o
    dx, dy = d
    for (x1, y1), (x2, y2) in edges(rings):
        ex, ey = x2 - x1, y2 - y1
        den = dx * ey - dy * ex
        if abs(den) < 1e-12:
            continue
        wx, wy = x1 - ox, y1 - oy
        t = (wx * ey - wy * ex) / den
        u = (wx * dy - wy * dx) / den
        if 0 <= u < 1:
            ts.append(t)
    return sorted(ts)


def seg_dist(p, a, b):
    ax, ay = a
    bx, by = b
    px, py = p
    ex, ey = bx - ax, by - ay
    L2 = ex * ex + ey * ey
    t = 0 if L2 == 0 else max(0, min(1, ((px - ax) * ex + (py - ay) * ey) / L2))
    return math.hypot(px - ax - t * ex, py - ay - t * ey)


def boundary_dist(p, rings):
    return min(seg_dist(p, a, b) for a, b in edges(rings))


def area(ring):
    return 0.5 * sum(ring[i][0] * ring[(i + 1) % len(ring)][1] - ring[(i + 1) % len(ring)][0] * ring[i][1]
                     for i in range(len(ring)))


def bbox(rings):
    xs = [p[0] for r in rings for p in r]
    ys = [p[1] for r in rings for p in r]
    return min(xs), min(ys), max(xs), max(ys)


def resample_ring(ring, step):
    out = []
    n = len(ring)
    for i in range(n):
        a, b = ring[i], ring[(i + 1) % n]
        L = math.dist(a, b)
        k = max(1, int(L / step))
        for j in range(k):
            out.append((a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k))
    return out


def unit(v):
    L = math.hypot(*v)
    return (v[0] / L, v[1] / L) if L else (0.0, 0.0)


def ang_of(v):
    return math.degrees(math.atan2(v[1], v[0]))


def fmt(v, p=1):
    s = f'{v:.{p}f}'
    return s.rstrip('0').rstrip('.') if '.' in s else s


def simplify(pts, tol=0.3):
    """Douglas-Peucker: tira pontos que não mudam o desenho mais que tol px."""
    if len(pts) < 3:
        return list(pts)
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        dm, im = 0.0, None
        for i in range(a + 1, b):
            d = seg_dist(pts[i], pts[a], pts[b])
            if d > dm:
                dm, im = d, i
        if im is not None and dm > tol:
            keep[im] = True
            stack += [(a, im), (im, b)]
    return [q for q, k in zip(pts, keep) if k]


def d_line(pts, p=1, tol=0.3):
    pts = simplify(pts, tol) if tol else pts
    return 'M' + ' L'.join(f'{fmt(x, p)} {fmt(y, p)}' for x, y in pts)


def d_poly(rings, p=1, tol=0.3):
    out = []
    for r in rings:
        if len(r) < 3:
            continue
        # fecha o anel para simplificar sem perder o ponto de junção
        q = simplify(list(r) + [r[0]], tol)[:-1] if tol else r
        out.append(d_line(q, p, 0) + ' Z')
    return ' '.join(out)


def pca_dir(pts):
    n = len(pts)
    mx = sum(p[0] for p in pts) / n
    my = sum(p[1] for p in pts) / n
    sxx = sum((p[0] - mx) ** 2 for p in pts) / n
    syy = sum((p[1] - my) ** 2 for p in pts) / n
    sxy = sum((p[0] - mx) * (p[1] - my) for p in pts) / n
    th = 0.5 * math.atan2(2 * sxy, sxx - syy)
    return (math.cos(th), math.sin(th)), (mx, my)


# ------------------------------------------------------------------ eixo médio (fatias + refino)

DIRS = {'baixo': (0, 1), 'cima': (0, -1), 'direita': (1, 0), 'esquerda': (-1, 0)}


def direction(spec, rings):
    if spec in DIRS:
        return DIRS[spec]
    if spec == 'auto':
        u, _ = pca_dir(resample_ring(max(rings, key=lambda r: abs(area(r))), 2))
        if abs(u[1]) >= abs(u[0]):
            return u if u[1] > 0 else (-u[0], -u[1])
        return u if u[0] > 0 else (-u[0], -u[1])
    try:
        a = math.radians(float(spec))
    except ValueError:
        die(f'--direcao inválida: {spec} (baixo, cima, direita, esquerda, auto ou graus)')
    return (math.cos(a), math.sin(a))


def slices(rings, u, step):
    v = (-u[1], u[0])
    proj = [(p[0] * u[0] + p[1] * u[1], p[0] * v[0] + p[1] * v[1]) for r in rings for p in r]
    s0 = min(q[0] for q in proj)
    s1 = max(q[0] for q in proj)
    E = []
    for a, b in edges(rings):
        E.append((a[0] * u[0] + a[1] * u[1], a[0] * v[0] + a[1] * v[1], b[0] * u[0] + b[1] * u[1], b[0] * v[0] + b[1] * v[1]))
    out = []
    n = max(2, int((s1 - s0) / step))
    for k in range(n + 1):
        s = s0 + (s1 - s0) * (k + 0.5) / (n + 1)
        ws = []
        for sa, wa, sb, wb in E:
            if (sa <= s < sb) or (sb <= s < sa):
                ws.append(wa + (s - sa) / (sb - sa) * (wb - wa))
        ws.sort()
        iv = [(ws[i], ws[i + 1]) for i in range(0, len(ws) - 1, 2) if ws[i + 1] - ws[i] > 0.5]
        out.append((s, iv))
    return out, v


def chains_from(slc):
    active, done = [], []
    for s, ivs in slc:
        cont = {}
        hits_iv = {j: [] for j in range(len(ivs))}
        for ci, ch in enumerate(active):
            lo, hi = ch['iv'][-1][1:]
            m = [j for j, (a, b) in enumerate(ivs) if a < hi and b > lo]
            ch['_m'] = m
            for j in m:
                hits_iv[j].append(ci)
        new_active = []
        for ci, ch in enumerate(active):
            m = ch['_m']
            if len(m) == 1 and len(hits_iv[m[0]]) == 1:
                a, b = ivs[m[0]]
                ch['iv'].append((s, a, b))
                cont[m[0]] = ch
                new_active.append(ch)
            else:
                ch['fim'] = 'termina' if not m else ('divide' if len(m) > 1 else 'junta')
                done.append(ch)
        for j, (a, b) in enumerate(ivs):
            if j in cont:
                continue
            src = hits_iv[j]
            new_active.append({'iv': [(s, a, b)], 'inicio': 'nasce' if not src else ('divide' if len(src) == 1 else 'junta')})
        active = new_active
    for ch in active:
        ch['fim'] = 'termina'
        done.append(ch)
    return [c for c in done if len(c['iv']) >= 3]


def _smooth(pts, k=2):
    n = len(pts)
    out = []
    for i in range(n):
        a, b = max(0, i - k), min(n, i + k + 1)
        out.append((sum(p[0] for p in pts[a:b]) / (b - a), sum(p[1] for p in pts[a:b]) / (b - a)))
    out[0], out[-1] = pts[0], pts[-1]
    return out


def _tangents(pts):
    n = len(pts)
    T = []
    for i in range(n):
        a, b = pts[max(0, i - 2)], pts[min(n - 1, i + 2)]
        T.append(unit((b[0] - a[0], b[1] - a[1])))
    return T


def _perp_widths(p, t, rings):
    n = (-t[1], t[0])
    ts = ray_hits(p, n, rings)
    pos = [x for x in ts if x > 1e-9]
    neg = [x for x in ts if x < -1e-9]
    if not pos or not neg:
        return None
    return min(pos), -max(neg)


def compute_axes(rings, dir_spec='auto', step=None):
    rings = _ensure(rings)
    x0, y0, x1, y1 = bbox(rings)
    if step is None:
        step = max(1.0, max(x1 - x0, y1 - y0) / 220)
    u = direction(dir_spec, rings)
    slc, v = slices(rings, u, step)
    parts = []
    for ch in chains_from(slc):
        pts = [(s * u[0] + (a + b) / 2 * v[0], s * u[1] + (a + b) / 2 * v[1]) for s, a, b in ch['iv']]
        # o ponto médio de cada fatia já cai na linha central (vale para raiz inclinada ou curva);
        # as larguras, porém, são medidas na perpendicular ao eixo local, não na fatia
        pts = _smooth(pts, 2)
        # perto de uma divisão/junção (furca, colo) o meio da fatia segue a curva do teto da furca,
        # não a raiz: nesse trecho (meia largura) o eixo continua reto, na direção do resto da parte
        widths0 = sorted(b - a for _, a, b in ch['iv'])
        half = widths0[len(widths0) // 2] / 2
        for end in ('inicio', 'fim'):
            if ch[end] not in ('divide', 'junta') or len(pts) < 6:
                continue
            seq = pts if end == 'inicio' else pts[::-1]
            acc, k = 0.0, 0
            while k < len(seq) - 3 and acc < half:
                acc += math.dist(seq[k], seq[k + 1])
                k += 1
            if k < 1 or k > len(seq) - 4:
                continue
            j = min(len(seq) - 1, k + max(2, k // 2))
            t = unit((seq[k][0] - seq[j][0], seq[k][1] - seq[j][1]))
            for i in range(k):
                dd = math.dist(seq[i], seq[k]) if i == 0 else sum(math.dist(seq[m], seq[m + 1]) for m in range(i, k))
                seq[i] = (seq[k][0] + t[0] * dd, seq[k][1] + t[1] * dd)
            pts = seq if end == 'inicio' else seq[::-1]
        T = _tangents(pts)
        W = []
        cap = 0.75 * widths0[len(widths0) // 2] + step  # perpendicular que escapa pela furca não vale
        for p, t in zip(pts, T):
            w = _perp_widths(p, t, rings)
            W.append((min(w[0], cap), min(w[1], cap)) if w else (0.0, 0.0))
        # pontas livres (ápice, cúspide): estende o eixo até o contorno
        if ch['fim'] == 'termina':
            ts = [x for x in ray_hits(pts[-1], T[-1], rings) if x > 1e-6]
            if ts and ts[0] < 4 * step + max(W[-1]) * 2:
                pts.append((pts[-1][0] + T[-1][0] * ts[0], pts[-1][1] + T[-1][1] * ts[0]))
                T.append(T[-1])
                W.append((0.0, 0.0))
        if ch['inicio'] == 'nasce':
            t0 = T[0]
            ts = [x for x in ray_hits(pts[0], (-t0[0], -t0[1]), rings) if x > 1e-6]
            if ts and ts[0] < 4 * step + max(W[0]) * 2:
                pts.insert(0, (pts[0][0] - t0[0] * ts[0], pts[0][1] - t0[1] * ts[0]))
                T.insert(0, t0)
                W.insert(0, (0.0, 0.0))
        L = sum(math.dist(pts[i], pts[i + 1]) for i in range(len(pts) - 1))
        widths = sorted(l + r for l, r in W if l + r > 0)
        wmed = widths[len(widths) // 2] if widths else 0
        dvec, _ = pca_dir(pts)
        tot = (pts[-1][0] - pts[0][0], pts[-1][1] - pts[0][1])
        if dvec[0] * tot[0] + dvec[1] * tot[1] < 0:
            dvec = (-dvec[0], -dvec[1])
        parts.append({
            'pontos': pts, 'tangentes': T, 'larguras': W, 'comprimento': L, 'largura_mediana': wmed,
            'alongamento': (L / wmed) if wmed else 0, 'inicio': ch['inicio'], 'fim': ch['fim'],
            'angulo_eixo': ang_of(dvec), 'direcao_eixo': dvec, 'cap': cap,
        })
    for i, p in enumerate(parts):
        p['id'] = i
        p['alongada'] = p['alongamento'] >= 2.0
    return parts, u, step


def describe_part(p):
    ends = {'nasce': 'ponta livre', 'termina': 'ponta livre', 'divide': 'divisão', 'junta': 'junção'}
    a, b = p['pontos'][0], p['pontos'][-1]
    return (f"parte {p['id']}: comprimento {p['comprimento']:.0f} px · largura mediana {p['largura_mediana']:.0f} px · "
            f"alongamento {p['alongamento']:.1f}{' (alongada)' if p['alongada'] else ''} · longo eixo a {p['angulo_eixo']:.1f}° · "
            f"de ({a[0]:.0f}, {a[1]:.0f}) [{ends[p['inicio']]}] até ({b[0]:.0f}, {b[1]:.0f}) [{ends[p['fim']]}]")


# ------------------------------------------------------------------ estrutura interna (faixa em volta do eixo)

def _profile(spec):
    if spec is None:
        return None
    a, _, b = str(spec).partition(':')
    a = float(a)
    b = float(b) if b else a
    return a, b


def _resample_axis(p, step):
    pts, W = p['pontos'], p['larguras']
    cum = [0.0]
    for i in range(len(pts) - 1):
        cum.append(cum[-1] + math.dist(pts[i], pts[i + 1]))
    L = cum[-1]
    n = max(4, int(L / step))
    out = []
    j = 0
    for k in range(n + 1):
        s = L * k / n
        while j < len(cum) - 2 and cum[j + 1] < s:
            j += 1
        seg = cum[j + 1] - cum[j] or 1
        f = (s - cum[j]) / seg
        P = (pts[j][0] + (pts[j + 1][0] - pts[j][0]) * f, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * f)
        Wl = W[j][0] + (W[j + 1][0] - W[j][0]) * f
        Wr = W[j][1] + (W[j + 1][1] - W[j][1]) * f
        out.append((s / L if L else 0, P, Wl, Wr))
    return out


def band(p, rings, frac, wall, trecho=(0.0, 1.0), minimum=0.8, step=2.0, enter=0.0):
    """Faixa em volta do eixo da parte p. Devolve (anel, relatório).
    enter: px que o eixo avança, reto, para dentro da parte vizinha (raiz → câmara)."""
    samp = _resample_axis(p, step)
    if enter > 0 and p['inicio'] in ('divide', 'junta'):
        P0, P1 = samp[0][1], samp[min(3, len(samp) - 1)][1]
        t0 = unit((P0[0] - P1[0], P0[1] - P1[1]))
        k = int(enter / step)
        samp = [(0.0, (P0[0] + t0[0] * step * j, P0[1] + t0[1] * step * j), 'ext', 0) for j in range(k, 0, -1)] + samp
    pts = [s[1] for s in samp]
    T = _tangents(pts)
    L, R, note = [], [], {}
    keep = []
    first_real = None
    for i, (t, P, tag, _) in enumerate(samp):
        if tag != 'ext':
            w = _perp_widths(P, T[i], rings)
            if w:
                first_real = (min(w[0], p['cap']), min(w[1], p['cap']))
                break
    for (t, P, tag, _), tg in zip(samp, T):
        if t < trecho[0] - 1e-9 or t > trecho[1] + 1e-9:
            continue
        w = _perp_widths(P, tg, rings)
        if w is None:
            continue
        hl, hr = min(w[0], p['cap']), min(w[1], p['cap'])
        if tag == 'ext' and first_real:  # dentro da vizinha, o canal continua com a largura do começo da raiz
            hl, hr = min(hl, first_real[0]), min(hr, first_real[1])
        f = frac[0] + (frac[1] - frac[0]) * t
        wl = min(f * hl, hl - wall)
        wr = min(f * hr, hr - wall)
        keep.append((t, P, tg, wl, wr, hl, hr))
    # a perpendicular superestima a parede onde a forma afina (ápice) ou curva: mede a distância
    # real de cada borda da faixa até o contorno e estreita onde ela fica abaixo da parede
    keep = [list(k) for k in keep]
    if wall > 0:
        for _ in range(5):
            changed = False
            for k in keep:
                t, P, tg = k[0], k[1], k[2]
                n = (-tg[1], tg[0])
                for idx, sgn in ((3, 1), (4, -1)):
                    if k[idx] < minimum:
                        continue
                    q = (P[0] + sgn * n[0] * k[idx], P[1] + sgn * n[1] * k[idx])
                    dq = boundary_dist(q, rings) if inside(q, rings) else -1.0
                    if dq < wall - 0.05:
                        k[idx] -= (wall - dq) + 0.2
                        changed = True
            if not changed:
                break
    # a faixa vale enquanto a parede mínima cabe dos dois lados; para onde não cabe
    run = []
    for k in keep:
        if k[3] >= minimum and k[4] >= minimum:
            run.append(k)
        elif run:
            note['parou_em'] = k[0]
            note['ponto_parada'] = k[1]
            break
    if len(run) < 2:
        return None, {'erro': 'a parede mínima não cabe em nenhum trecho desta parte'}
    for t, P, tg, wl, wr, hl, hr in run:
        n = (-tg[1], tg[0])
        L.append((P[0] + n[0] * wl, P[1] + n[1] * wl))
        R.append((P[0] - n[0] * wr, P[1] - n[1] * wr))
    ring = L + R[::-1]
    note['de'] = run[0][1]
    note['ate'] = run[-1][1]
    note['t_fim'] = run[-1][0]
    # distância do fim da faixa até a ponta do eixo (ex.: até o ápice)
    j = next(i for i, sm in enumerate(samp) if sm[1] == run[-1][1])
    note['falta_ate_ponta'] = sum(math.dist(samp[i][1], samp[i + 1][1]) for i in range(j, len(samp) - 1))
    return ring, note


def verify(inner_rings, outer_rings, wall=0.0, step=1.5):
    """Mede o INTERNO contra o EXTERNO: fração fora, menor parede, pontos que violam."""
    pts = [q for r in inner_rings for q in resample_ring(r, step)]
    out = [q for q in pts if not inside(q, outer_rings)]
    dists = [(boundary_dist(q, outer_rings), q) for q in pts]
    dmin, qmin = min(dists) if dists else (0, (0, 0))
    bad = [q for d, q in dists if d < wall - 0.25 and inside(q, outer_rings)] if wall else []
    res = {'pontos_contorno_fora': len(out) / max(1, len(pts)), 'parede_min': dmin, 'onde_min': qmin,
           'abaixo_da_parede': bad, 'fora': out}
    if HAS_SHAPELY:
        try:
            a = _SPoly(inner_rings[0], inner_rings[1:]).buffer(0)
            b = _SPoly(outer_rings[0], outer_rings[1:]).buffer(0)
            res['area_fora'] = a.difference(b).area / a.area if a.area else 0
        except Exception:
            pass
    else:
        x0, y0, x1, y1 = bbox(inner_rings)
        g = max(1.0, max(x1 - x0, y1 - y0) / 120)
        tot = fo = 0
        y = y0 + g / 2
        while y < y1:
            x = x0 + g / 2
            while x < x1:
                if inside((x, y), inner_rings):
                    tot += 1
                    fo += not inside((x, y), outer_rings)
                x += g
            y += g
        res['area_fora'] = fo / tot if tot else 0
    return res


def _side_walls(ring, outer, n_left):
    """Menor distância ao contorno de cada lado da faixa (L = primeiros n_left pontos)."""
    Lp, Rp = ring[:n_left], ring[n_left:]
    dl = min((boundary_dist(q, outer) for q in Lp[1:-1] or Lp), default=0)
    dr = min((boundary_dist(q, outer) for q in Rp[1:-1] or Rp), default=0)
    return dl, dr


# ------------------------------------------------------------------ ferramenta reta (broca, lima)

def _intervals(o, d, t0, t1, rings, open_rings):
    """Trechos (a, b) de o + t·d, t0..t1, que ficam dentro do contorno e fora da abertura."""
    ts = [t0, t1] + [t for t in ray_hits(o, d, rings) if t0 < t < t1]
    if open_rings:
        ts += [t for t in ray_hits(o, d, open_rings) if t0 < t < t1]
    ts = sorted(set(ts))
    out = []
    for a, b in zip(ts, ts[1:]):
        m = (a + b) / 2
        q = (o[0] + d[0] * m, o[1] + d[1] * m)
        if inside(q, rings) and not (open_rings and inside(q, open_rings)):
            if out and abs(out[-1][1] - a) < 1e-6:
                out[-1] = (out[-1][0], b)
            else:
                out.append((a, b))
    return out


def shank_eval(O, ang, rings, radius, open_rings, far, from_tip=False, entrada=None, folga=6.0):
    """Avalia a haste, que fica ATRÁS de O no sentido do avanço.
    Modo entrada (from_tip=False): O é o ponto da superfície por onde a ferramenta entra; tudo o que a
      haste cruza de contorno (fora de um disco de 2·raio+2 px em volta de O) é atravessar.
    Modo ponta (from_tip=True): O é a ponta, dentro do contorno; o 1º trecho atrás dela é o desgaste
      (por onde ela entrou); atravessar = voltar a entrar no contorno depois de sair, ou sair longe
      da --entrada pedida.
    Devolve dict(cruza px, onde, saida, desgaste px)."""
    d = (math.cos(math.radians(ang)), math.sin(math.radians(ang)))
    back = (-d[0], -d[1])
    n = (-d[1], d[0])
    offs = [0.0] if radius <= 0 else [-radius, -radius / 2, 0.0, radius / 2, radius]
    res = {'cruza': 0.0, 'onde': None, 'saida': None, 'desgaste': 0.0}
    for off in offs:
        o = (O[0] + n[0] * off, O[1] + n[1] * off)
        if from_tip:
            iv = _intervals(o, back, 0.0, far, rings, open_rings)
            if iv and iv[0][0] < radius + 2:
                first = iv.pop(0)
                if off == 0.0:
                    res['desgaste'] = first[1]
                    res['saida'] = (o[0] + back[0] * first[1], o[1] + back[1] * first[1])
            elif off == 0.0:
                res['saida'] = O
        else:
            excl = 2 * radius + 2
            t0 = math.sqrt(max(0.0, excl * excl - off * off))
            iv = _intervals(o, back, t0, far, rings, open_rings)
        tot = sum(b - a for a, b in iv)
        if tot > res['cruza']:
            res['cruza'] = tot
            res['onde'] = (o[0] + back[0] * iv[0][0], o[1] + back[1] * iv[0][0])
    if from_tip and entrada is not None and res['saida'] is not None:
        dist = math.dist(res['saida'], entrada)
        res['longe_da_entrada'] = dist
        if dist > folga:
            res['cruza'] += dist - folga
            res['onde'] = res['onde'] or res['saida']
    return res


def tool_report(O, ang, rings, radius, open_rings, far, tol=1.0, span=90, res=0.5, **kw):
    r0 = shank_eval(O, ang, rings, radius, open_rings, far, **kw)
    best = {}
    for sign, nome in ((1, 'horario'), (-1, 'anti_horario')):
        k = 0.0
        while k <= span:
            if shank_eval(O, ang + sign * k, rings, radius, open_rings, far, **kw)['cruza'] <= tol:
                best[nome] = k
                break
            k += res
    return r0, best


# ------------------------------------------------------------------ prova visual (PNG)

def draw_png(path, layers, size=900):
    try:
        from PIL import Image, ImageDraw
    except ImportError:
        print('aviso: --png precisa de Pillow (pip install Pillow)', file=sys.stderr)
        return
    allpts = [q for lay in layers for r in lay['rings'] for q in r]
    if not allpts:
        return
    x0 = min(p[0] for p in allpts)
    y0 = min(p[1] for p in allpts)
    x1 = max(p[0] for p in allpts)
    y1 = max(p[1] for p in allpts)
    pad = 20
    sc = (size - 2 * pad) / max(x1 - x0, y1 - y0, 1)
    W, H = int((x1 - x0) * sc + 2 * pad), int((y1 - y0) * sc + 2 * pad)
    im = Image.new('RGB', (W, H), (250, 250, 248))
    dr = ImageDraw.Draw(im)

    def T(p):
        return ((p[0] - x0) * sc + pad, (p[1] - y0) * sc + pad)
    for lay in layers:
        for r in lay['rings']:
            q = [T(p) for p in r]
            if lay.get('fill') and len(q) > 2:
                dr.polygon(q, fill=lay['fill'])
            if lay.get('stroke'):
                if lay.get('closed', True) and len(q) > 2:
                    q = q + [q[0]]
                dr.line(q, fill=lay['stroke'], width=lay.get('width', 2), joint='curve')
        for p in lay.get('dots', []):
            x, y = T(p)
            rr = lay.get('r', 4)
            dr.ellipse([x - rr, y - rr, x + rr, y + rr], fill=lay.get('dot', (220, 120, 0)))
    im.save(path)
    print(f'prova visual: {path} ({W}×{H}) — olhe antes de usar')


# ------------------------------------------------------------------ comandos

def cmd_listar(a):
    p = Path(a.arquivo)
    if not p.exists():
        die(f'arquivo não encontrado: {p}')
    text = p.read_text(encoding='utf-8', errors='replace')
    seen = {}
    for tag, kind, geo, at in _svg_elements(text):
        slide = text.count('class="sx-slide', 0, at) + text.count("class='sx-slide", 0, at)
        cls, id_ = _attr(tag, 'class'), _attr(tag, 'id')
        key = f'#{id_}' if id_ else (f'.{cls.split()[0]}' if cls else None)
        if key:
            seen[key] = seen.get(key, 0) + 1
            sel = key + (f'[{seen[key]}]' if key.startswith('.') else '')
        else:
            sel = '(sem id/classe)'
        try:
            rings = parse_path(geo) if kind == 'path' else [_parse_points(geo)]
            x0, y0, x1, y1 = bbox(rings)
            box = f'{x1 - x0:.0f}×{y1 - y0:.0f} em ({x0:.0f}, {y0:.0f})'
        except Exception as e:  # noqa
            box = f'não lido: {e}'
        tr = ' transform!' if _attr(tag, 'transform') else ''
        print(f'slide {slide:>2}  {p.name}::{sel:<22} <{kind}> {box}{tr}  {geo[:40]}…')


def _layers_base(rings):
    return [{'rings': rings, 'fill': (236, 230, 220), 'stroke': (60, 60, 60), 'width': 2}]


def cmd_eixo(a):
    rings, desc = load_contour(a.contorno)
    parts, u, step = compute_axes(rings, a.direcao, a.passo)
    print(f'contorno: {desc} · {len(rings)} anel(is) · fatias de {step:.1f} px na direção ({u[0]:.2f}, {u[1]:.2f})')
    out = []
    for p in parts:
        print(describe_part(p))
        print(f'  eixo d: {d_line(p["pontos"][::max(1, len(p["pontos"]) // 40)] + [p["pontos"][-1]])}')
        # pontos reamostrados a cada --reamostrar px ao longo da linha central suavizada, com o
        # comprimento de arco s de cada um: para animar algo AO LONGO do canal (lima, agulha, fluxo)
        sm = dict(p, pontos=_smooth(p['pontos'], 3) if len(p['pontos']) > 8 else p['pontos'])
        rs = _resample_axis(sm, max(0.5, a.reamostrar))
        L = rs[-1][0] and sum(math.dist(rs[i][1], rs[i + 1][1]) for i in range(len(rs) - 1))
        out.append({k: p[k] for k in ('id', 'comprimento', 'largura_mediana', 'alongamento', 'alongada', 'angulo_eixo', 'inicio', 'fim')}
                   | {'d': d_line(p['pontos']), 'inicio_xy': p['pontos'][0], 'fim_xy': p['pontos'][-1],
                      'comprimento_arco': round(L, 2),
                      'pontos': [{'s': round(f * L, 2), 'x': round(P[0], 2), 'y': round(P[1], 2), 'largura': round(wl + wr, 2)}
                                 for f, P, wl, wr in rs]})
    if not any(p['alongada'] for p in parts):
        print('nenhuma parte alongada (comprimento ≥ 2× largura): confira a --direcao (o fatiamento é perpendicular a ela)')
    if a.png:
        lay = _layers_base(rings) + [{'rings': [p['pontos']], 'stroke': (200, 30, 30), 'closed': False, 'width': 3,
                                      'dots': [p['pontos'][0], p['pontos'][-1]]} for p in parts]
        draw_png(a.png, lay)
    if a.json:
        _write_json(a.json, {'contorno': desc, 'partes': out})


def _parse_kv(items, conv):
    out = {}
    for it in items or []:
        k, _, v = it.partition('=')
        try:
            out[int(k)] = conv(v)
        except ValueError:
            die(f'esperado parte=valor, recebi {it!r}')
    return out


def cmd_interno(a):
    rings, desc = load_contour(a.contorno)
    parts, u, step = compute_axes(rings, a.direcao, a.passo)
    if a.partes == 'alongadas':
        sel = [p for p in parts if p['alongada']]
    elif a.partes == 'todas':
        sel = parts
    else:
        ids = {int(x) for x in a.partes.split(',')}
        sel = [p for p in parts if p['id'] in ids]
    if not sel:
        for p in parts:
            print(describe_part(p))
        die('nenhuma parte selecionada (veja as partes acima e use --partes 0,2 ou --partes todas)')
    frac_all = _profile(a.fracao)
    frac_p = _parse_kv(a.fracao_parte, _profile)
    tre_p = _parse_kv(a.trecho_parte, _profile)
    tre_all = _profile(a.trecho)
    print(f'contorno: {desc} · parede mínima {a.parede:g} px · fração {a.fracao}')
    bands, out = [], []
    for p in sel:
        fr = frac_p.get(p['id'], frac_all)
        tr = tre_p.get(p['id'], tre_all)
        ring, note = band(p, rings, fr, a.parede, tr, a.minimo, max(1.0, step / 2), a.entrar)
        print(describe_part(p))
        if ring is None:
            print(f"  ✗ {note['erro']} (largura mediana {p['largura_mediana']:.0f} px; parede {a.parede:g} px de cada lado)")
            continue
        dl, dr = _side_walls(ring, rings, len(ring) // 2)
        v = verify([ring], rings, a.parede)
        line = (f"  faixa: fração {fr[0]:g}→{fr[1]:g} · parede mín. medida: {dl:.1f} px de um lado, {dr:.1f} px do outro · "
                f"fora do contorno: {v['area_fora'] * 100:.2f}%")
        print(line)
        if 'parou_em' in note:
            q = note['ponto_parada']
            print(f"  ⚠ a parede mínima de {a.parede:g} px deixa de caber em ({q[0]:.0f}, {q[1]:.0f}): a faixa termina "
                  f"a {note['falta_ate_ponta']:.0f} px da ponta da parte. Se o desenho pede que ela chegue lá (canal até o "
                  'forame), isso é decisão de desenho: reduza --parede ou pergunte ao autor.')
        elif note['falta_ate_ponta'] > 1:
            print(f"  a faixa termina a {note['falta_ate_ponta']:.0f} px da ponta (pelo --trecho)")
        bands.append(ring)
        out.append({'parte': p['id'], 'd': d_poly([ring]), 'parede_lados': [dl, dr], 'area_fora': v['area_fora'],
                    'eixo_d': d_line(p['pontos']), 'falta_ate_ponta': note['falta_ate_ponta']})
        print(f"  d: {d_poly([ring])}")
    union_d = None
    bands_draw = bands
    if a.unir and bands:
        if not HAS_SHAPELY:
            print('aviso: --unir precisa de shapely (pip install shapely); as faixas saíram separadas acima')
        else:
            outer = _SPoly(rings[0], rings[1:]).buffer(0)
            g = _sunion([_SPoly(b).buffer(0) for b in bands])
            if a.suavizar > 0:
                r = a.suavizar
                # fechamento (cresce e volta): arredonda a junção câmara-canal sem comer o canal fino
                g = g.buffer(r, join_style=1).buffer(-r, join_style=1)
            if a.parede > 0:
                g = g.intersection(outer.buffer(-a.parede, join_style=1))
            g = g.simplify(0.2)
            geoms = [g] if g.geom_type == 'Polygon' else [x for x in getattr(g, 'geoms', []) if x.geom_type == 'Polygon']
            urings = []
            for x in geoms:
                urings.append(list(x.exterior.coords)[:-1])
                urings += [list(i.coords)[:-1] for i in x.interiors]
            union_d = d_poly(urings)
            v = verify(urings, rings, a.parede)
            print(f"unido ({len(geoms)} peça(s)), suavizado {a.suavizar:g} px: parede mín. {v['parede_min']:.1f} px · fora "
                  f"{v['area_fora'] * 100:.2f}%")
            print(f'  d: {union_d}')
            bands_draw = urings
    if a.png:
        lay = _layers_base(rings)
        lay.append({'rings': bands_draw, 'fill': (225, 95, 95), 'stroke': (150, 30, 30), 'width': 1})
        lay += [{'rings': [p['pontos']], 'stroke': (40, 90, 200), 'closed': False, 'width': 1} for p in sel]
        draw_png(a.png, lay)
    if a.json:
        _write_json(a.json, {'contorno': desc, 'faixas': out, 'unido': union_d})


def _parse_xy(s, nome):
    try:
        x, y = (float(v) for v in s.replace(' ', '').split(','))
        return (x, y)
    except ValueError:
        die(f'{nome} precisa de x,y (recebi {s!r})')


def cmd_broca(a):
    rings, desc = load_contour(a.contorno)
    if not a.entrada and not a.ponta:
        die('broca precisa de --entrada (ponto da superfície) e/ou --ponta (onde a ponta fica, dentro)')
    E = _parse_xy(a.entrada, '--entrada') if a.entrada else None
    Pt = _parse_xy(a.ponta, '--ponta') if a.ponta else None
    O = Pt or E
    open_rings = load_contour(a.abertura)[0] if a.abertura else None
    x0, y0, x1, y1 = bbox(rings)
    far = 3 * math.hypot(x1 - x0, y1 - y0)
    spec = a.angulo.replace(' ', '')
    axis_ang = None
    if spec.startswith('eixo'):
        parts, _, _ = compute_axes(rings, a.direcao, a.passo)
        if a.parte is not None:
            cand = [p for p in parts if p['id'] == a.parte]
            if not cand:
                die(f'parte {a.parte} não existe (há {len(parts)})')
            p = cand[0]
        else:
            p = max(parts, key=lambda q: q['comprimento'])
        dv = p['direcao_eixo']
        # "paralelo ao eixo" avança para dentro: da entrada (ou da superfície mais perto) para o centro da parte
        ref = E or O
        cx = sum(q[0] for q in p['pontos']) / len(p['pontos'])
        cy = sum(q[1] for q in p['pontos']) / len(p['pontos'])
        if Pt and not E:  # só a ponta: avança para o lado em que a parte é mais longa a partir dela
            ref = (2 * Pt[0] - cx, 2 * Pt[1] - cy)
        if dv[0] * (cx - ref[0]) + dv[1] * (cy - ref[1]) < 0:
            dv = (-dv[0], -dv[1])
        axis_ang = ang_of(dv)
        extra = spec[4:]
        ang = axis_ang + (float(extra) if extra else 0.0)
        print(f'longo eixo (parte {p["id"]}, {p["comprimento"]:.0f} px): {axis_ang:.1f}°')
    else:
        try:
            ang = float(spec)
        except ValueError:
            die('--angulo: use eixo, eixo+N, eixo-N ou um número em graus')
    from_tip = Pt is not None
    if not from_tip and inside(E, rings) and boundary_dist(E, rings) > a.raio + 2 and not open_rings:
        print(f'aviso: a entrada está DENTRO do contorno, a {boundary_dist(E, rings):.1f} px da superfície. Dê o ponto na '
              'superfície, use --ponta para uma ponta já lá dentro, ou passe --abertura com o que já foi desgastado.')
    if from_tip and not inside(Pt, rings):
        print('aviso: a --ponta está fora do contorno')
    folga = a.folga if a.folga is not None else a.raio + 6
    kw = dict(from_tip=from_tip, entrada=E if from_tip else None, folga=folga)
    r0, best = tool_report(O, ang, rings, a.raio, open_rings, far, a.tolerancia, **kw)
    cross = r0['cruza']
    rel = f' (eixo {ang - axis_ang:+.1f}°)' if axis_ang is not None else ''
    quem = f'ponta ({Pt[0]:g}, {Pt[1]:g})' if from_tip else f'entrada ({E[0]:g}, {E[1]:g})'
    print(f'contorno: {desc} · {quem} · raio da haste {a.raio:g} px')
    if from_tip and r0['saida']:
        s_ = r0['saida']
        extra = f", a {r0['longe_da_entrada']:.0f} px da entrada pedida" if 'longe_da_entrada' in r0 else ''
        print(f"  atrás da ponta a broca desgasta {r0['desgaste']:.0f} px e sai pela superfície em ({s_[0]:.0f}, {s_[1]:.0f}){extra}")
    if cross <= a.tolerancia:
        print(f'✓ a {ang:.1f}°{rel}: a haste NÃO atravessa o contorno' + (' e sai pela entrada' if from_tip and E else ''))
    else:
        w = r0['onde']
        motivo = (f"sai longe da entrada pedida" if from_tip and r0.get('longe_da_entrada', 0) > folga and
                  cross - (r0['longe_da_entrada'] - folga) <= a.tolerancia else
                  f"atravessa o contorno (a partir de ({w[0]:.0f}, {w[1]:.0f}))")
        print(f'✗ a {ang:.1f}°{rel}: a haste {motivo}')
    for nome, lab in (('horario', 'horário (+)'), ('anti_horario', 'anti-horário (−)')):
        if nome in best:
            k = best[nome]
            ab = ang + (k if nome == 'horario' else -k)
            rr = f' = eixo {ab - axis_ang:+.1f}°' if axis_ang is not None else ''
            print(f'  menor desvio que cabe, sentido {lab}: {k:.1f}° → {ab:.1f}°{rr}')
        else:
            print(f'  sentido {lab}: nenhum ângulo até 90° cabe')
    if cross > a.tolerancia:
        print('  → o ângulo pedido não cabe no desenho. Isso é PERGUNTA AO AUTOR (diga o pedido, o mínimo possível e o '
              'que você desenhou), não um ajuste silencioso.')
    d = (math.cos(math.radians(ang)), math.sin(math.radians(ang)))
    tip = O
    if a.alvo and not from_tip:
        alvo = load_contour(a.alvo)[0]
        hit = None
        for t in [t for t in ray_hits(E, d, alvo) if t > 0]:
            if inside((E[0] + d[0] * (t + 0.5), E[1] + d[1] * (t + 0.5)), alvo):
                hit = t
                break
        if hit is None:
            print('  ✗ nessa direção a ponta não chega ao --alvo (a reta passa ao lado)')
        else:
            print(f'  a ponta chega ao --alvo depois de {hit:.0f} px (em ({E[0] + d[0] * hit:.0f}, {E[1] + d[1] * hit:.0f}))')
            tip = (E[0] + d[0] * (hit + a.raio), E[1] + d[1] * (hit + a.raio))
    if a.profundidade and not from_tip:
        tip = (E[0] + d[0] * a.profundidade, E[1] + d[1] * a.profundidade)
    back = (tip[0] - d[0] * a.haste, tip[1] - d[1] * a.haste)
    print(f'  haste d: {d_line([back, tip])}')
    print(f'  ferramenta desenhada com a ponta na origem apontando para +x: transform="translate({tip[0]:.1f} {tip[1]:.1f}) '
          f'rotate({ang:.1f})"')
    if a.png:
        lay = _layers_base(rings)
        if open_rings:
            lay.append({'rings': open_rings, 'fill': (255, 255, 255), 'stroke': (120, 120, 120), 'width': 1})
        if a.alvo:
            lay.append({'rings': load_contour(a.alvo)[0], 'fill': (235, 150, 150), 'stroke': (150, 40, 40), 'width': 1})
        nrm = (-d[1], d[0])
        rr = max(a.raio, 1.5)
        dots = [q for q in (E, Pt, r0['onde']) if q]
        lay.append({'rings': [[(back[0] + nrm[0] * rr, back[1] + nrm[1] * rr), (tip[0] + nrm[0] * rr, tip[1] + nrm[1] * rr),
                               (tip[0] - nrm[0] * rr, tip[1] - nrm[1] * rr), (back[0] - nrm[0] * rr, back[1] - nrm[1] * rr)]],
                    'fill': (60, 110, 220) if cross <= a.tolerancia else (220, 60, 60), 'dots': dots})
        for nome in best:
            ab = ang + (best[nome] if nome == 'horario' else -best[nome])
            dd = (math.cos(math.radians(ab)), math.sin(math.radians(ab)))
            lay.append({'rings': [[(O[0] - dd[0] * a.haste, O[1] - dd[1] * a.haste), O]], 'stroke': (40, 160, 90),
                        'closed': False, 'width': 2})
        draw_png(a.png, lay)
    if a.json:
        _write_json(a.json, {'contorno': desc, 'entrada': E, 'ponta_pedida': Pt, 'angulo': ang,
                             'angulo_eixo': axis_ang, 'atravessa_px': cross, 'primeiro_ponto': r0['onde'],
                             'saida': r0['saida'], 'menor_desvio': best, 'ponta': tip,
                             'haste_d': d_line([back, tip])})
    return 0 if cross <= a.tolerancia else 3


LINT_RULES = Path(__file__).resolve().parent / 'lint-rules.mjs'


def criterio_snapshot(inner, outer, opts=None):
    """O MESMO critério do snapshot (regra svg-geometry): geoCriterio de lint-rules.mjs, via node.

    Devolve {'par', 'achados': [{tipo, texto, conselho, …}], 'aceitos': [{tipo, texto}], 'dbg'} ou
    None quando o node não está disponível (aí só a contenção é medida)."""
    node = shutil.which('node')
    if not node or not LINT_RULES.exists():
        return None
    code = ("import { geoCriterioJSON } from " + json.dumps(LINT_RULES.as_uri()) + ";"
            "let s='';process.stdin.on('data',(d)=>{s+=d;}).on('end',()=>{"
            "process.stdout.write(JSON.stringify(geoCriterioJSON(JSON.parse(s))));});")
    payload = {'A': {'rings': [[list(p) for p in r] for r in inner]},
               'B': {'rings': [[list(p) for p in r] for r in outer]}, 'opts': opts or {}}
    try:
        out = subprocess.run([node, '--input-type=module', '-e', code], input=json.dumps(payload),
                             capture_output=True, text=True, timeout=120)
        if out.returncode:
            print(f'aviso: critério do snapshot falhou: {out.stderr.strip()[:300]}', file=sys.stderr)
            return None
        return json.loads(out.stdout)
    except (OSError, ValueError, subprocess.SubprocessError) as e:
        print(f'aviso: critério do snapshot indisponível ({e})', file=sys.stderr)
        return None


def _ring_dist(r1, r2):
    """Menor distância entre dois conjuntos de anéis (0 se se tocam ou se sobrepõem)."""
    if HAS_SHAPELY:
        try:
            return _SPoly(r1[0], r1[1:]).buffer(0).distance(_SPoly(r2[0], r2[1:]).buffer(0))
        except Exception:
            pass
    pts = [q for r in r1 for q in resample_ring(r, 1.5)]
    if any(inside(q, r2) for q in pts):
        return 0.0
    return min(boundary_dist(q, r2) for q in pts)


def cmd_checar(a):
    outer, d1 = load_contour(a.externo)
    inner, d2 = load_contour(a.interno, quiet=True)
    v = verify(inner, outer, a.parede)
    zones = []
    for z in a.exceto or []:
        try:
            x, y, r = (float(t) for t in z.split(','))
        except ValueError:
            die(f'--exceto precisa de x,y,raio (recebi {z!r})')
        zones.append((x, y, r))
    if zones:  # saída de propósito (forame, entrada da cavidade): não conta ali
        def ok_pt(q):
            return not any(math.dist(q, (x, y)) <= r for x, y, r in zones)
        v['fora'] = [q for q in v['fora'] if ok_pt(q)]
        v['abaixo_da_parede'] = [q for q in v['abaixo_da_parede'] if ok_pt(q)]
        pts = [q for r_ in inner for q in resample_ring(r_, 1.5) if ok_pt(q)]
        if pts:
            v['parede_min'], v['onde_min'] = min((boundary_dist(q, outer), q) for q in pts)
        tot = len([q for r_ in inner for q in resample_ring(r_, 1.5)])
        v['pontos_contorno_fora'] = len(v['fora']) / max(1, tot)
        if not v['fora']:
            v['area_fora'] = 0.0
        print(f'ignorando {len(zones)} zona(s) de saída intencional (--exceto)')
    q = v['onde_min']
    print(f'externo: {d1} · interno: {d2}')
    print(f"fora do externo: {v['area_fora'] * 100:.2f}% da área · {v['pontos_contorno_fora'] * 100:.1f}% do contorno")
    print(f"parede mínima: {v['parede_min']:.1f} px em ({q[0]:.0f}, {q[1]:.0f})")
    bad = v['abaixo_da_parede']
    contido = v['area_fora'] < 0.002 and v['pontos_contorno_fora'] < 0.01
    if bad:
        xs = [p[0] for p in bad]
        ys = [p[1] for p in bad]
        print(f'✗ {len(bad)} ponto(s) com parede < {a.parede:g} px, na região x {min(xs):.0f}–{max(xs):.0f}, '
              f'y {min(ys):.0f}–{max(ys):.0f}')
    if v['fora']:
        xs = [p[0] for p in v['fora']]
        ys = [p[1] for p in v['fora']]
        print(f'{"✗" if a.estrito else "·"} sai do externo na região x {min(xs):.0f}–{max(xs):.0f}, y {min(ys):.0f}–{max(ys):.0f}'
              + ('' if a.estrito else ' (julgado abaixo pelo critério do snapshot)'))
    # O critério do snapshot (svg-geometry): a mesma função, os mesmos limiares.
    crit = criterio_snapshot(inner, outer, {'exceto': [list(z) for z in zones], 'suporte': bool(a.suporte)})
    crit_ok = True
    if crit is None:
        print('critério do snapshot: indisponível (precisa de node); medida só a contenção')
        crit_ok = contido
    else:
        def nomes(t):
            for pat, rep in ((r'\bde B\b', 'do externo'), (r'\bem B\b', 'no externo'), (r'\bB\b', 'o externo'),
                             (r'\bde A\b', 'do interno'), (r'\bA\b', 'o interno')):
                t = re.sub(pat, rep, t)
            return t
        for x in crit.get('aceitos', []):
            print(f'✓ aceito pelo critério do snapshot: o interno {nomes(x["texto"])}')
        for x in crit.get('achados', []):
            crit_ok = False
            print(f'✗ critério do snapshot (svg-geometry): o interno {nomes(x["texto"])} — {nomes(x["conselho"])}')
        if crit_ok:
            dbg = crit.get('dbg') or {}
            eix = [c for d in (dbg if isinstance(dbg, list) else [dbg]) for c in (d.get('eixo') or [])]
            if eix:
                rel = sorted(abs(c[2]) for c in eix)
                print(f'✓ no eixo: desvio da linha média do externo de {rel[len(rel) // 2]:.0f}% da largura local (mediana; '
                      f'máx. {rel[-1]:.0f}%) em {len(eix)} cortes — "fora do eixo" é ≥ 15% em pelo menos metade dos cortes')
            print('✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)')
    if crit is not None and crit_ok and crit.get('aceitos') and v['fora'] and bad:
        # where the interno crosses the externo on purpose (forame, the crown out of the bone) the
        # wall is 0 by definition: --parede is measured away from that crossing
        perto = max(2 * a.parede, 4.0)
        bad = [p for p in bad if min(math.dist(p, q) for q in v['fora']) > perto]
        print(f'(parede: os pontos a ≤ {perto:g} px da saída aceita não contam)'
              + ('' if bad else f' ✓ parede ≥ {a.parede:g} px no resto'))
    longe = []
    for spec in a.longe_de or []:
        other, d3 = load_contour(spec, quiet=True)
        dist = _ring_dist(inner, other)
        okd = dist > max(a.parede, 0.0) - 0.25 if a.parede else dist > 0
        longe.append({'contorno': d3, 'distancia': dist, 'ok': okd})
        print(f'{"✓" if okd else "✗"} distância até {d3}: {dist:.1f} px' + (f' (mínimo {a.parede:g})' if a.parede else ' (não pode tocar)'))
    ok = crit_ok and not bad and all(x['ok'] for x in longe) and (contido or not a.estrito)
    if ok:
        print('✓ dentro, com a parede pedida' if contido else '✓ aceito (a saída é a que o critério aceita)')
    if a.png:
        draw_png(a.png, _layers_base(outer) + [{'rings': inner, 'fill': (225, 95, 95), 'stroke': (150, 30, 30), 'width': 1,
                                                 'dots': (v['fora'] + bad)[:400], 'r': 2}])
    if a.json:
        _write_json(a.json, {'externo': d1, 'interno': d2, 'area_fora': v['area_fora'], 'contorno_fora': v['pontos_contorno_fora'],
                             'parede_min': v['parede_min'], 'onde_min': v['onde_min'], 'abaixo_da_parede': len(bad),
                             'criterio': crit, 'longe_de': longe, 'ok': ok})
    return 0 if ok else 3


def main(argv=None):
    ap = argparse.ArgumentParser(prog='geometria.py', description=__doc__.split('\n')[0],
                                 formatter_class=argparse.RawDescriptionHelpFormatter, epilog=__doc__)
    sub = ap.add_subparsers(dest='cmd')

    def common(p, direcao=True):
        if direcao:
            p.add_argument('--direcao', default='auto', help='baixo, cima, direita, esquerda, auto (padrão) ou graus')
            p.add_argument('--passo', type=float, default=None, help='espaço entre fatias (px)')
        p.add_argument('--png', help='grava a prova visual (PNG)')
        p.add_argument('--json', metavar='ARQUIVO', help='grava o resultado em JSON nesse arquivo; - escreve o JSON na saída padrão')

    p = sub.add_parser('listar', help='lista os <path>/<polygon> de um HTML/SVG com o seletor de cada um')
    p.add_argument('arquivo')

    p = sub.add_parser('eixo', help='linha central de cada parte (raízes) com comprimento e largura')
    p.add_argument('contorno')
    p.add_argument('--reamostrar', type=float, default=4.0,
                   help='no --json, pontos da linha central suavizada a cada N px, com o comprimento de arco s (padrão 4)')
    common(p)

    p = sub.add_parser('interno', help='canal/polpa/núcleo: faixa em volta do eixo com parede mínima')
    p.add_argument('contorno')
    p.add_argument('--fracao', default='0.3', help='fração da largura local, a ou a:b (do começo ao fim do eixo)')
    p.add_argument('--fracao-parte', action='append', help='fração só de uma parte: N=a[:b] (repita)')
    p.add_argument('--parede', type=float, default=4.0, help='parede mínima de cada lado (px), padrão 4')
    p.add_argument('--partes', default='alongadas', help='alongadas (padrão), todas, ou ids: 0,2')
    p.add_argument('--trecho', default='0:1', help='trecho do eixo (0 = começo, 1 = fim), ex.: 0.1:1')
    p.add_argument('--trecho-parte', action='append', help='trecho só de uma parte: N=t0:t1 (repita)')
    p.add_argument('--minimo', type=float, default=0.8, help='meia-largura mínima da faixa (px)')
    p.add_argument('--entrar', type=float, default=0.0,
                   help='px que o eixo de uma parte que nasce numa divisão (raiz na furca) avança reto para dentro da '
                        'vizinha, para o canal chegar à câmara')
    p.add_argument('--unir', action='store_true', help='une as faixas numa peça só (shapely)')
    p.add_argument('--suavizar', type=float, default=3.0, help='raio de suavização ao unir (px)')
    common(p)

    p = sub.add_parser('broca', help='a ferramenta reta atravessa o contorno? menor ângulo que não atravessa')
    p.add_argument('contorno')
    p.add_argument('--entrada', help='x,y onde a ferramenta entra (na superfície)')
    p.add_argument('--ponta', help='x,y onde a ponta deve ficar (dentro: a câmara); a haste gira em volta dela')
    p.add_argument('--folga', type=float, help='com --ponta e --entrada: px que a saída pode ficar da entrada (padrão raio+6)')
    p.add_argument('--angulo', required=True, help='direção de avanço: graus (0 = direita, 90 = baixo), eixo, eixo+N, eixo-N')
    p.add_argument('--raio', type=float, default=0.0, help='meia-largura da haste (px)')
    p.add_argument('--abertura', help='CONTORNO do que já foi desgastado (a haste pode passar por ali)')
    p.add_argument('--alvo', help='CONTORNO onde a ponta deve chegar (ex.: a câmara)')
    p.add_argument('--profundidade', type=float, help='quanto a ponta avança a partir da entrada (px)')
    p.add_argument('--haste', type=float, default=260.0, help='comprimento da haste desenhada (px)')
    p.add_argument('--parte', type=int, help='parte cujo eixo vale para "eixo" (padrão: a mais longa)')
    p.add_argument('--tolerancia', type=float, default=1.0, help='px de contorno atravessado tolerados')
    common(p)

    p = sub.add_parser('checar', help='o INTERNO fica dentro do EXTERNO com parede mínima?')
    p.add_argument('externo')
    p.add_argument('interno')
    p.add_argument('--parede', type=float, default=0.0)
    p.add_argument('--exceto', action='append',
                   help='x,y,raio onde o interno sai de propósito e o critério não reconhece; repita')
    p.add_argument('--suporte', action='store_true',
                   help='o externo é base/suporte (osso, gengiva): o interno pode emergir pelo contorno (data-geo="suporte" no SVG)')
    p.add_argument('--estrito', action='store_true',
                   help='exige o interno inteiro dentro (nem a saída pela ponta é aceita)')
    p.add_argument('--longe-de', action='append', metavar='CONTORNO',
                   help='outra estrutura (interno × interno: raiz × canal) que o interno não pode tocar; distância mínima = --parede')
    common(p, direcao=False)

    a = ap.parse_args(argv)
    if not a.cmd:
        ap.print_help()
        return 1
    try:
        sys.stdout.reconfigure(errors='replace')
    except Exception:
        pass
    if getattr(a, 'json', None) == '-':  # só o JSON na saída padrão; o relatório vai para stderr
        sys.stdout = sys.stderr
    try:
        return {'listar': cmd_listar, 'eixo': cmd_eixo, 'interno': cmd_interno, 'broca': cmd_broca,
                'checar': cmd_checar}[a.cmd](a) or 0
    except ValueError as e:
        die(str(e))
    except BrokenPipeError:  # saída cortada por | head
        sys.stderr.close()
        return 0


if __name__ == '__main__':
    sys.exit(main())
