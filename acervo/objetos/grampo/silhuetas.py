#!/usr/bin/env python3
"""Slidex · acervo 3D · grampo/silhuetas.py — vetoriza a SILHUETA de cada grampo numerado a partir da
foto de catalogo Golgran (decisao do autor, 2026-11-28: "os meus sao todos golgran") e grava o bloco
de dados SILHUETAS dentro de grampo.js (entre os marcadores "silhuetas:inicio" e "silhuetas:fim").

  python3 -I acervo/objetos/grampo/silhuetas.py <pasta-das-fotos> [--debug <pasta>]

<pasta-das-fotos> tem grampo-<n>/golgran-0.jpg (n = 200…212, 26, W8A, 00): as fotos de produto da
Golgran (golgran.com.br/produto/grampo-de-isolamento-<n>), fundo branco puro, todas na mesma vista
(de cima, arco no alto; os de dois arcos, com os arcos a esquerda e a direita). As fotos NAO ficam no
repositorio (direitos do fabricante): so o poligono e as medidas que saem delas.

Metodo:
 1. mascara: pixel com min(R,G,B) < 246 e primeiro plano (fundo = 255); fecho 5 px; regioes de fundo
    fechadas que nao sao de branco puro (reflexo, gravacao do numero e do lote) ou pequenas sao
    preenchidas; as que sao (furo da pinca, fenda, o vao entre os arcos) ficam furos.
 2. eixo de simetria (coluna que maximiza mascara ∩ espelho / mascara ∪ espelho) e simetrizacao (uniao
    com o espelho: tira a gravacao de um lado so). O par 203/204: a foto do 204 e o espelho da do 203
    (e tem as garras encostadas, o reflexo esconde o contorno); no referencial anatomico os dois sao o
    MESMO desenho (o 203 no 46 e o espelho do 204 no 36): a foto do 203 espelhada, com a garra larga
    em +z (vestibular no lado indicado: forma desenhada). Entalhes da gravacao na borda de fora do
    arco preenchidos ate o casco convexo (so os rasos); abertura 11 px (tira as "farpas" das asas
    dobradas, vistas de lado).
 3. ESCALA: o furo da pinca. Todos os grampos usam a mesma pinca porta-grampo (as pontas da pinca
    do acervo tem Ø 1,3 mm), entao o furo e do mesmo tamanho em todos os numeros: Ø 1,9 mm (forma
    desenhada; ficha). mm/px = 1,9 / (diametro medio dos furos redondos, px). O 212 nao tem furo: a
    largura da fita dos arcos do 211 (mesma familia, mesma fita) em mm da a escala dele.
 4. CENTRO (o eixo do dente): o meio do "C" que as duas laminas de ancoragem desenham (o vao entre as
    garras, por linha, tem um vale: canto distal -> meio do C -> canto mesial; o centro fica a meio caminho entre os dois cantos). Nos de dois arcos, o
    centro em u e o eixo de simetria e, em z, o meio do vao entre as duas garras no eixo.
 5. contornos (externo e furos), simplificados (approxPolyDP 6 px na foto ampliada 4x ≈ 1,5 px da
    foto; furo e fenda, 2 px), em mm, com o centro na origem: u = distal (+), z = vestibular (+). Nos de um arco: u para
    cima na foto, z para a direita. Nos de dois arcos: u para a direita, z para baixo (a garra de
    baixo e a vestibular: forma desenhada, ficha).
A foto e tratada como vista de cima (ortografica): a perspectiva da camera do catalogo nao e
corrigida. A foto mostra o grampo em REPOUSO (garras mais fechadas que o dente); grampo.js abre as
garras ate o colo do dente (a mesma deformacao da abertura) — a pose "parado" volta a forma da foto.
"""
import sys, os, json, math, re
import numpy as np
import cv2
from PIL import Image

NUMS = ['200', '201', '202', '203', '204', '205', '206', '207', '208', '209', '210', '211', '212', '26', 'W8A', '00']
DOIS = {'210', '211', '212'}
FURO_MM = 1.9
AMPL = 4

args = sys.argv[1:]
FOTOS = args[0]
DEBUG = args[args.index('--debug') + 1] if '--debug' in args else None
REG = args[args.index('--registro') + 1] if '--registro' in args else None   # JSON: escala e origem na foto (para as folhas)
AQUI = os.path.dirname(os.path.abspath(__file__))


def mascara(n):
    im = np.asarray(Image.open(f'{FOTOS}/grampo-{n}/golgran-0.jpg').convert('RGB')).astype(np.uint8)
    big = cv2.resize(im, None, fx=AMPL, fy=AMPL, interpolation=cv2.INTER_CUBIC)
    mn = big.min(2)
    fg = (mn < 246).astype(np.uint8)
    fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    k, lab, st, _ = cv2.connectedComponentsWithStats(1 - fg, connectivity=4)
    borda = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])))
    for i in range(1, k):
        if i in borda:
            continue
        reg = lab == i
        if st[i, cv2.CC_STAT_AREA] < 2500 or (mn[reg] >= 254).mean() < 0.88:
            fg[reg] = 1
    k2, lab2, st2, _ = cv2.connectedComponentsWithStats(fg, connectivity=8)
    keep = np.zeros_like(fg)
    for i in range(1, k2):
        if st2[i, cv2.CC_STAT_AREA] > 0.02 * fg.sum():
            keep[lab2 == i] = 1
    return keep, big


def espelhar(m, c):
    H, W = m.shape
    return cv2.warpAffine(m, np.float32([[-1, 0, 2 * c], [0, 1, 0]]), (W, H), flags=cv2.INTER_NEAREST)


def eixo_simetria(m):
    cols = np.where(m.any(0))[0]
    c0 = (cols[0] + cols[-1]) / 2
    best, bc = -1, c0
    for c in np.arange(c0 - 40, c0 + 40, 0.5):
        r = espelhar(m, c)
        s = (m & r).sum() / max(1, (m | r).sum())
        if s > best:
            best, bc = s, c
    return bc, best


def preencher_topo(m, prof=90):
    hull = cv2.convexHull(cv2.findNonZero(m))
    hm = np.zeros_like(m)
    cv2.fillPoly(hm, [hull], 1)
    out = m.copy()
    for c in range(m.shape[1]):
        if not hm[:, c].any():
            continue
        top = int(np.argmax(hm[:, c]))
        fg = np.where(m[:, c])[0]
        if len(fg) and 0 < fg[0] - top < prof:
            out[top:fg[0], c] = 1
    return out


def bordas(m, xc):
    H, W = m.shape
    xi = int(round(xc))
    L = np.full(H, np.nan)
    R = np.full(H, np.nan)
    for r in range(H):
        row = m[r]
        if row[xi]:
            L[r] = R[r] = xc
            continue
        rr = np.where(row[xi:])[0]
        ll = np.where(row[:xi][::-1])[0]
        if len(rr):
            R[r] = xi + rr[0]
        if len(ll):
            L[r] = xi - 1 - ll[0]
    return L, R


def vale(L, R, xc):
    g = np.minimum(R - xc, xc - L)
    H = len(g)
    gf = np.full(H, np.inf)
    for i in range(H):
        if np.isnan(g[i]):
            continue
        w = g[max(0, i - 9):i + 10]
        w = w[~np.isnan(w)]
        gf[i] = max(0.5, w.mean())
    mins = [i for i in range(1, H - 1) if np.isfinite(gf[i]) and gf[i] <= gf[i - 1] and gf[i] <= gf[i + 1]]
    fin = np.where(np.isfinite(gf))[0]
    mins = sorted(set(mins + [int(fin[-1])]))
    best = None
    for a in range(len(mins)):
        for b in range(a + 1, len(mins)):
            i, j = mins[a], mins[b]
            seg = gf[i:j + 1]
            if j - i < 40 or not np.all(np.isfinite(seg)):
                continue
            prof = seg.max() - max(gf[i], gf[j])
            sc = prof * (j - i)
            if best is None or sc > best[0]:
                best = (sc, i, i + int(np.argmax(seg)), j)
    return best


def furos_redondos(m):
    cs, hier = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    out = []
    for i, c in enumerate(cs):
        if hier[0][i][3] < 0:
            continue
        x, y, w, h = cv2.boundingRect(c)
        a = cv2.contourArea(c)
        if max(w, h) / min(w, h) < 1.35 and a < 30000:
            out.append(2 * math.sqrt(a / math.pi))
    return out


res = {}
dbg = []
for n in NUMS:
    m, big = mascara('203' if n == '204' else n)
    if n in ('203', '204'):
        # o par: a foto do 204 e o espelho da do 203; no referencial anatomico (u distal, z vestibular)
        # os dois sao o MESMO desenho (o 203 no 46 e o espelho do 204 no 36), com a garra larga na
        # vestibular (forma desenhada; a foto do 203, espelhada, poe a garra larga em +z)
        m = np.ascontiguousarray(m[:, ::-1])
        big = np.ascontiguousarray(big[:, ::-1])
    xc, sim = eixo_simetria(m)
    fr = furos_redondos(m)          # antes da simetrizacao (a uniao deforma o furo se os dois lados nao coincidem)
    if n not in ('203', '204'):
        m = m | espelhar(m, xc)
    if n not in DOIS:
        m = preencher_topo(m)
    else:
        t = np.ascontiguousarray(m.T)
        t = preencher_topo(t)
        t = preencher_topo(t[::-1].copy())[::-1].copy()
        m = np.ascontiguousarray(t.T)
    m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11)))
    H, W = m.shape
    if n in DOIS:
        # vao entre as garras no eixo (o trecho do maior fundo fechado)
        bg = (1 - m).astype(np.uint8)
        k, lab, st, _ = cv2.connectedComponentsWithStats(bg, connectivity=4)
        borda = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]])))
        big_i = max([i for i in range(1, k) if i not in borda], key=lambda i: st[i, cv2.CC_STAT_AREA])
        rows = np.where(lab[:, int(round(xc))] == big_i)[0]
        # pode haver mais de um trecho (furos ligados ao vao): o mais perto do meio da altura
        runs = np.split(rows, np.where(np.diff(rows) > 1)[0] + 1)
        run = min(runs, key=lambda r: abs((r[0] + r[-1]) / 2 - H / 2))
        zc = (run[0] + run[-1]) / 2
        meioVaoPx = (run[-1] - run[0] + 1) / 2
        uc = xc
        # fita dos arcos: largura no meio da altura (linha zc), do lado esquerdo
        lin = m[int(zc)]
        fgc = np.where(lin)[0]
        fita = int(np.argmax(lin[fgc[0]:] == 0))
        dentroPx = abs(uc - (fgc[0] + fita))
        foraPx = abs(uc - fgc[0])
        def uz(x, y, uc=uc, zc=zc):
            return (x - uc, y - zc)
        # o C das duas garras (borda de cima e de baixo do vao), por coluna (u), perto do eixo
        t = np.ascontiguousarray(m.T)
        Lt, Rt = bordas(t, zc)
        lim = int(0.12 * W)
        Lt[:int(xc) - lim] = np.nan; Rt[:int(xc) - lim] = np.nan
        Lt[int(xc) + lim:] = np.nan; Rt[int(xc) + lim:] = np.nan
        _, r1, _, r2 = vale(Lt, Rt, zc)
        lam = {'V': [], 'L': []}
        for r in range(r1, r2 + 1, 6):
            if np.isnan(Rt[r]) or np.isnan(Lt[r]):
                continue
            lam['V'].append([r - uc, Rt[r] - zc]); lam['L'].append([r - uc, zc - Lt[r]])
        cantosPx = {'V': [r2 - uc, r1 - uc], 'L': [r2 - uc, r1 - uc]}   # [distal (u +), mesial]
    else:
        L, R = bordas(m, xc)
        # o C fica na altura das garras (onde estao os furos), nao no vao do arco: comeca no furo
        # mais alto menos um diametro
        cs_, hi_ = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
        topo_furo = min(cv2.boundingRect(c)[1] for i, c in enumerate(cs_) if hi_[0][i][3] >= 0 and cv2.boundingRect(c)[3] < 0.2 * H)
        Lr, Rr = L.copy(), R.copy()
        Lr[:max(0, topo_furo - 60)] = np.nan
        Rr[:max(0, topo_furo - 60)] = np.nan
        _, r1, rc, r2 = vale(Lr, Rr, xc)
        rc = (r1 + r2) // 2           # meio do C: entre os dois cantos (as pontas)
        # o C de cada garra (a lamina de ancoragem vista de cima), linha a linha entre os cantos
        lam = {'V': [], 'L': []}
        for r in range(r1, r2 + 1, 6):
            if np.isnan(R[r]) or np.isnan(L[r]):
                continue
            lam['V'].append([rc - r, R[r] - xc]); lam['L'].append([rc - r, xc - L[r]])
        cantosPx = {'V': [rc - r1, rc - r2], 'L': [rc - r1, rc - r2]}
        meioVaoPx = (R[rc] - L[rc]) / 2
        col = m[:, int(round(xc))]
        a0 = int(np.where(col)[0][0])
        a1 = a0 + int(np.argmax(col[a0:] == 0))
        dentroPx, foraPx = rc - a1, rc - a0
        fita = a1 - a0
        uFixPx = rc - r1
        def uz(x, y, rc=rc, xc=xc):
            return (rc - y, x - xc)
    res[n] = {'m': m, 'big': big, 'xc': xc, 'uz': uz, 'furosPx': fr, 'meioVaoPx': meioVaoPx, 'dentroPx': dentroPx,
              'foraPx': foraPx, 'fitaPx': fita, 'uFixPx': None if n in DOIS else uFixPx, 'sim': sim,
              'lam': lam, 'cantosPx': cantosPx}

# escala: furo da pinca Ø 1,9 mm; o 212 pela fita dos arcos do 211
for n in NUMS:
    r = res[n]
    if r['furosPx']:
        r['k'] = FURO_MM / float(np.mean(r['furosPx']))
for n in NUMS:
    if 'k' not in res[n]:
        res[n]['k'] = res['211']['fitaPx'] * res['211']['k'] / res[n]['fitaPx']
        res[n]['escala'] = 'fita do arco do 211'
    else:
        res[n]['escala'] = f'furo Ø {FURO_MM} mm'

dados = {}
for n in NUMS:
    r = res[n]
    k = r['k']
    m = r['m']
    uz = r['uz']
    cs, hier = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    aneis = []
    furos = []
    for i, c in enumerate(cs):
        if cv2.contourArea(c) < 400:
            continue
        ap = cv2.approxPolyDP(c, 2.0 if hier[0][i][3] >= 0 and cv2.contourArea(c) < 30000 else 6.0, True)[:, 0, :]   # furos e fendas mais finos (redondos)
        pts = []
        for x, y in ap:
            u, z = uz(float(x), float(y))
            pts += [round(u * k, 2), round(z * k, 2)]
        buraco = hier[0][i][3] >= 0
        aneis.append(pts)
        if buraco:
            x, y, w, h = cv2.boundingRect(c)
            M = cv2.moments(c)
            u, z = uz(M['m10'] / M['m00'], M['m01'] / M['m00'])
            # nos de um arco a foto tem z na horizontal; nos de dois, u na horizontal
            ext_u, ext_z = (w, h) if n in DOIS else (h, w)
            if ext_u * k > 9 or ext_z * k > 9:
                continue      # o vao entre os arcos (W8A, 204, 210–212), nao e furo
            redondo = n in DOIS or max(w, h) / min(w, h) < 1.5
            furos.append({'u': round(u * k, 2), 'z': round(z * k, 2), 'du': round(ext_u * k, 2), 'dz': round(ext_z * k, 2), 'tipo': 'furo' if redondo else 'fenda'})
    q = lambda v: round(v * k, 2)
    # C limpo: do meio (u ~ 0) para os dois lados, para no primeiro salto (> 0,6 mm: a varredura caiu
    # num furo ou no arco); os cantos (pontas) sao as pontas do trecho que sobra
    lamC = {}
    for lado in ('V', 'L'):
        P = sorted(r['lam'][lado], key=lambda p: p[0])
        i0 = min(range(len(P)), key=lambda i: abs(P[i][0]))
        a = i0
        while a > 0 and abs(P[a - 1][1] - P[a][1]) * k < 0.6:
            a -= 1
        b = i0
        while b < len(P) - 1 and abs(P[b + 1][1] - P[b][1]) * k < 0.6:
            b += 1
        P = P[a:b + 1]
        lamC[lado] = (P, [P[-1][0], P[0][0]])
    dados[n] = {
        'escala': f"{r['escala']} ({round(k * AMPL * 1000, 1)} µm/px da foto)",
        'meioVao': q(r['meioVaoPx']), 'arcoDentro': q(r['dentroPx']), 'arcoFora': q(r['foraPx']), 'fita': q(r['fitaPx']),
        'uFix': q(r['uFixPx']) if r['uFixPx'] is not None else None,
        # o C (borda de baixo da lamina) de cada garra, em repouso: [u, |z|, ...] do canto distal ao mesial
        # (nos de dois arcos, do mesial ao distal); cantos = u das pontas [distal, mesial]
        'cantos': {k: [q(v) for v in lamC[k][1]] for k in ('V', 'L')},
        'lamina': {k: [q(v) for p in lamC[k][0] for v in p] for k in ('V', 'L')},
        'furos': furos, 'aneis': aneis,
    }
    us = [p for a in aneis for p in a[0::2]]
    zs = [p for a in aneis for p in a[1::2]]
    print(f"{n:>4}: {r['escala']:<22} largura {max(zs) - min(zs) if n not in DOIS else max(us) - min(us):5.1f} mm  altura {max(us) - min(us) if n not in DOIS else max(zs) - min(zs):5.1f} mm  meio vao {dados[n]['meioVao']:4.2f}  arco dentro/fora {dados[n]['arcoDentro']:5.2f}/{dados[n]['arcoFora']:5.2f}  fita {dados[n]['fita']:4.2f}  furos {len([f for f in furos if f['tipo'] == 'furo'])} fendas {len([f for f in furos if f['tipo'] == 'fenda'])}  pontos {sum(len(a) // 2 for a in aneis)}")
    if DEBUG:
        vis = cv2.cvtColor(r['big'], cv2.COLOR_RGB2BGR).copy()
        inv = []
        for a in aneis:
            P = []
            for j in range(0, len(a), 2):
                u, z = a[j] / k, a[j + 1] / k
                # inversa numerica de uz (afim)
                u0, z0 = uz(0.0, 0.0)
                ux, zx = uz(1.0, 0.0)
                uy, zy = uz(0.0, 1.0)
                A = np.array([[ux - u0, uy - u0], [zx - z0, zy - z0]])
                x, y = np.linalg.solve(A, np.array([u - u0, z - z0]))
                P.append([int(x), int(y)])
            inv.append(np.array(P, np.int32))
        cv2.polylines(vis, inv, True, (0, 0, 255), 3)
        u0, z0 = uz(0.0, 0.0); ux, zx = uz(1.0, 0.0); uy, zy = uz(0.0, 1.0)
        A = np.array([[ux - u0, uy - u0], [zx - z0, zy - z0]])
        cx, cy = np.linalg.solve(A, np.array([-u0, -z0]))
        cv2.circle(vis, (int(cx), int(cy)), 12, (0, 200, 0), -1)
        mv = dados[n]['meioVao'] / k
        cv2.line(vis, (int(cx - (mv if n not in DOIS else 0)), int(cy - (mv if n in DOIS else 0))), (int(cx + (mv if n not in DOIS else 0)), int(cy + (mv if n in DOIS else 0))), (0, 200, 0), 4)
        cv2.putText(vis, n, (10, 70), cv2.FONT_HERSHEY_SIMPLEX, 2.4, (255, 0, 0), 5)
        dbg.append(cv2.resize(vis, (400, int(400 * vis.shape[0] / vis.shape[1]))))

if DEBUG:
    hmax = max(t.shape[0] for t in dbg)
    rows = [np.concatenate([np.pad(t, ((0, hmax - t.shape[0]), (0, 0), (0, 0)), constant_values=255) for t in dbg[i:i + 4]], 1) for i in range(0, 16, 4)]
    cv2.imwrite(os.path.join(DEBUG, 'silhuetas-contorno.jpg'), np.concatenate(rows, 0))

if REG:
    reg = {}
    for n in NUMS:
        r = res[n]
        u0, z0 = r['uz'](0.0, 0.0)
        ux, zx = r['uz'](1.0, 0.0)
        uy, zy = r['uz'](0.0, 1.0)
        A = np.array([[ux - u0, uy - u0], [zx - z0, zy - z0]])
        cx, cy = np.linalg.solve(A, np.array([-u0, -z0]))
        reg[n] = {'mmPorPx': r['k'] * AMPL, 'origem': [cx / AMPL, cy / AMPL], 'dois': n in DOIS, 'foto': '203' if n == '204' else n, 'espelhada': n in ('203', '204')}
    json.dump(reg, open(REG, 'w'), indent=1)

# grava o bloco em grampo.js
alvo = os.path.join(AQUI, 'grampo.js')
src = open(alvo, encoding='utf-8').read()
linhas = ['  // silhuetas:inicio — GERADO por objetos/grampo/silhuetas.py a partir das fotos Golgran (não edite à mão)',
          '  // por número: escala, meioVao (meia abertura entre as lâminas no meio do C, em repouso), arcoDentro/arcoFora',
          '  // (u da borda de dentro/fora do arco no eixo), fita (largura da fita do arco no eixo), uFix (u do canto distal',
          '  // do C), furos [{u, z, du, dz, tipo}], aneis (contornos em mm: [u0, z0, u1, z1, …]; o primeiro de fora, os',
          '  // outros furos/vãos; sinal pela regra par-ímpar). u = distal (+), z = vestibular (+), origem no eixo do dente.',
          '  const SILHUETAS = {']
for n in NUMS:
    d = dados[n]
    linhas.append(f"    '{n}': {json.dumps(d, ensure_ascii=False, separators=(',', ':'))},")
linhas.append('  };')
linhas.append('  // silhuetas:fim')
bloco = '\n'.join(linhas)
if 'silhuetas:inicio' in src:
    src = re.sub(r'  // silhuetas:inicio.*?// silhuetas:fim', lambda _: bloco, src, flags=re.S)
else:
    src = src.replace("  // ---------------------------------------------------------------- tipos", bloco + "\n\n  // ---------------------------------------------------------------- tipos", 1)
open(alvo, 'w', encoding='utf-8').write(src)
print(f'→ {alvo} (bloco SILHUETAS)')
