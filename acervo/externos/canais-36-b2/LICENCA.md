# canais-36-b2 — licença e origem

**Item externo**: a forma é de terceiros. Fica separado do núcleo aberto do acervo (`acervo/externos/`) para poder sair se o plugin um dia for aberto.

| | |
|---|---|
| Nome | Sistema de canais de um 36 real (micro-CT): 3 canais — tipo B2 (Jonker) |
| Fonte | https://doi.org/10.25403/UPresearchdata.25922332 |
| Autor / crédito | Casper Jonker (University of Pretoria) |
| Licença | CC BY 4.0 |
| Arquivo de origem | `B2_36.glb` (gerado por Microsoft GLTF Exporter 2.8.3.55) |
| Data do download / importação | 2026-11-27 |

## Crédito a exibir

Casper Jonker (University of Pretoria) — "New classification system for complex root canal morphology first molars — B2 Tooth 36". https://doi.org/10.25403/UPresearchdata.25922332 — CC BY 4.0. Alterado (veja abaixo).

## O que foi alterado

- solda de vértices; polpa: 0 triângulo(s) degenerado(s) e 0 duplicado(s) tirados; 1 componente(s) solto(s) com < 0.2% da área tirado(s) (0.04% da área)
- escala ×1.000 para mm; centralizado; girado para o eixo longo em +y (PCA, + rotação para o referencial do dente-36 (alinhamento ICP do comparar-36.mjs))
- convertido em campo de distância com sinal (grade 0.05 mm, faixa ±0.8 mm, 8 bits, suavização gaussiana σ = 0.02 mm); a superfície exibida é a do campo, interpolada por B-spline cúbica (suaviza ~0.03 mm) e malhada pelo núcleo do acervo (passos 0.05 e 0.08 mm)
- fidelidade: polpa |d| médio 0.0033 mm, p95 0.0084 mm, máximo 0.495 mm
- materiais, luz e render do acervo (nenhuma textura ou cor do arquivo de origem)

## Do dado de origem

- **polpa**: 83.017 triângulos na origem, 6 borda(s) aberta(s) depois da limpeza, 79 aresta(s) não-manifold, aresta média 0.071 mm
- Estruturas presentes no dado: polpa. Nenhuma estrutura interna foi inventada: o corte mostra só o que o dado tem.
