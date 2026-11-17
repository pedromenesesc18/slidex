#!/usr/bin/env python3
"""Extract text, speaker notes and images from a .pptx so it can be rebuilt as a Slidex deck.

    python3 scripts/extract_pptx.py deck.pptx [--assets out/assets]

Prints Markdown (one section per slide) to stdout. Requires: pip install python-pptx
"""
import argparse
import os
import sys

try:
    from pptx import Presentation
    from pptx.enum.shapes import MSO_SHAPE_TYPE
except ImportError:
    sys.exit("python-pptx não encontrado. Instale com: pip install python-pptx")


def shape_text(shape):
    lines = []
    if shape.has_text_frame:
        for p in shape.text_frame.paragraphs:
            text = "".join(r.text for r in p.runs).strip()
            if text:
                lines.append(("  " * p.level) + ("- " if p.level or len(shape.text_frame.paragraphs) > 1 else "") + text)
    if getattr(shape, "has_table", False) and shape.has_table:
        for row in shape.table.rows:
            lines.append("| " + " | ".join(c.text.strip() for c in row.cells) + " |")
    if shape.shape_type == MSO_SHAPE_TYPE.GROUP:
        for s in shape.shapes:
            lines.extend(shape_text(s))
    return lines


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("pptx")
    ap.add_argument("--assets", help="pasta para salvar as imagens dos slides")
    args = ap.parse_args()

    prs = Presentation(args.pptx)
    if args.assets:
        os.makedirs(args.assets, exist_ok=True)

    for i, slide in enumerate(prs.slides, 1):
        title = slide.shapes.title.text.strip() if slide.shapes.title is not None and slide.shapes.title.has_text_frame else ""
        print(f"\n## Slide {i}" + (f" — {title}" if title else ""))
        print(f"layout: {slide.slide_layout.name}")
        for shape in slide.shapes:
            if slide.shapes.title is not None and shape.shape_id == slide.shapes.title.shape_id:
                continue
            for line in shape_text(shape):
                print(line)
            if shape.shape_type == MSO_SHAPE_TYPE.PICTURE and args.assets:
                img = shape.image
                name = f"slide{i:02d}-{shape.shape_id}.{img.ext}"
                with open(os.path.join(args.assets, name), "wb") as fh:
                    fh.write(img.blob)
                print(f"![imagem]({os.path.join(args.assets, name)})")
            if getattr(shape, "has_chart", False):
                chart = shape.chart
                print(f"[gráfico: {chart.chart_type}]")
                for series in chart.plots[0].series if chart.plots else []:
                    cats = list(chart.plots[0].categories)
                    vals = list(series.values)
                    print(f"  série {series.name}: " + ", ".join(f"{c}={v}" for c, v in zip(cats, vals)))
        if slide.has_notes_slide:
            notes = slide.notes_slide.notes_text_frame.text.strip()
            if notes:
                print(f"\n> notas: {notes}")


if __name__ == "__main__":
    main()
