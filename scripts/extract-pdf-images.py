#!/usr/bin/env python3
"""Extrai as imagens de um PDF (Canva, PowerPoint exportado…) prontas para o deck.

    python3 scripts/extract-pdf-images.py <arquivo.pdf> <pasta-saida>

- Junta cada imagem à sua máscara de transparência (smask) → PNG com fundo transparente
  (recortes de produto, instrumentos, ícones).
- Apara a borda transparente.
- Gera paginas.png (miniatura de cada página, para saber de onde veio cada imagem)
  e contato.png (todas as imagens com nome, página e tamanho em px).
- Lista no terminal: imagens pequenas (< 400 px: vão borrar se ampliadas) e possíveis
  marcas d'água (confira no contato.png; não use imagem com marca de banco de imagens).

Requer poppler-utils (pdfimages, pdftoppm) e Pillow.
"""
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw


def run(*cmd):
    return subprocess.run(cmd, check=True, capture_output=True, text=True).stdout


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        sys.exit(1)
    pdf, out = Path(sys.argv[1]), Path(sys.argv[2])
    raw = out / '_bruto'
    raw.mkdir(parents=True, exist_ok=True)

    # 1. inventário: página, número, tipo (image/smask)
    rows = []
    for line in run('pdfimages', '-list', str(pdf)).splitlines()[2:]:
        c = line.split()
        if len(c) > 5:
            rows.append({'page': int(c[0]), 'num': int(c[1]), 'type': c[2], 'w': int(c[3]), 'h': int(c[4])})
    run('pdfimages', '-png', '-p', str(pdf), str(raw / 'img'))
    files = {int(p.stem.split('-')[2]): p for p in raw.glob('img-*.png')}

    # 2. imagem + smask seguinte → RGBA aparado
    out_items = []
    for i, r in enumerate(rows):
        if r['type'] != 'image':
            continue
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
            im = im.convert('RGB')
        dst = out / name
        im.save(dst, quality=92) if name.endswith('.jpg') else im.save(dst)
        out_items.append({'file': name, 'page': r['page'], 'size': im.size, 'alpha': name.endswith('.png')})

    # 3. miniaturas das páginas
    run('pdftoppm', '-r', '30', '-png', str(pdf), str(raw / 'pg'))
    pages = sorted(raw.glob('pg-*.png'))
    if pages:
        thumbs = [Image.open(p) for p in pages]
        tw, th = thumbs[0].size
        cols = 5
        sheet = Image.new('RGB', (tw * cols, (th + 20) * ((len(thumbs) + cols - 1) // cols)), 'white')
        d = ImageDraw.Draw(sheet)
        for k, t in enumerate(thumbs):
            x, y = (k % cols) * tw, (k // cols) * (th + 20)
            sheet.paste(t, (x, y + 20))
            d.text((x + 4, y + 4), f'página {k + 1}', fill='black')
        sheet.save(out / 'paginas.png')

    # 4. folha de contato das imagens
    T = 220
    cols = 6
    sheet = Image.new('RGB', (T * cols, (T + 30) * ((len(out_items) + cols - 1) // cols)), (60, 60, 60))
    d = ImageDraw.Draw(sheet)
    for k, it in enumerate(out_items):
        im = Image.open(out / it['file']).convert('RGBA')
        im.thumbnail((T - 12, T - 12))
        x, y = (k % cols) * T, (k // cols) * (T + 30)
        sheet.paste(im, (x + 6, y + 6), im)
        d.text((x + 6, y + T), f"{it['file']} {it['size'][0]}×{it['size'][1]}", fill='white')
    sheet.save(out / 'contato.png')
    (out / 'imagens.json').write_text(json.dumps(out_items, indent=2, ensure_ascii=False))

    print(f'{len(out_items)} imagens em {out}/ (contato.png, paginas.png, imagens.json)')
    for it in out_items:
        if max(it['size']) < 400:
            print(f"  ! {it['file']} tem {it['size'][0]}×{it['size'][1]} px: vai borrar se ampliada; peça o original")
    print('  Confira marcas d\'água (Canva, bancos de imagem) no contato.png: substitua por desenho/3D/simulação.')
    print('  Ao recortar, não corte o objeto: recorte só o que é claramente separado (e confira o resultado).')


if __name__ == '__main__':
    main()
