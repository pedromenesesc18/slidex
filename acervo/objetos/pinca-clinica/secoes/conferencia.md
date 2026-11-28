# Conferência automática · pinca-clinica

Gerado por `node acervo/objetos/pinca-clinica/conferir.mjs` em 2026-11-28 (qualidade ultra; preset "pinca-clinica" do gerador `instrumental-mao`). Mede a MALHA gerada.

## API comum

| Campo | Presente |
|---|---|
| grupo | OK |
| partes | OK |
| poses | OK |
| pose | OK |
| atualizar | OK |
| materiais | OK |
| ancoras | OK |
| medidas | OK |
| info | OK |
| dispose | OK |
| enquadramento | OK |
| apontar | OK |

## Poses

- inteiro: OK
- ponta: OK
- uso: OK
- fechada: OK

## Medidas declaradas (origem de cada número)

| Medida | Valor | Origem | |
|---|---|---|---|
| comprimento | 150 ± 5 | tabela: ISO 15098-3:2000 (pinça tipo College), 4.2–4.5 e tabela 1 (tipo 1, angulada) — retirada em 2020; a ISO 15098:2024 que a substitui não foi conferida (l) | OK |
| larguraLamina | 1.3 ± 0.2 | tabela: ISO 15098-3:2000 (pinça tipo College), 4.2–4.5 e tabela 1 (tipo 1, angulada) — retirada em 2020; a ISO 15098:2024 que a substitui não foi conferida (b1, a 3 mm da ponta) | OK |
| espessuraLamina | 1.1 ± 0.2 | tabela: ISO 15098-3:2000 (pinça tipo College), 4.2–4.5 e tabela 1 (tipo 1, angulada) — retirada em 2020; a ISO 15098:2024 que a substitui não foi conferida (b2, a 3 mm da ponta) | OK |
| comprimentoLamina | 10 ± 1 | tabela: ISO 15098-3:2000 (pinça tipo College), 4.2–4.5 e tabela 1 (tipo 1, angulada) — retirada em 2020; a ISO 15098:2024 que a substitui não foi conferida (b3) | OK |
| alturaLamina | 8 ± 1 | tabela: ISO 15098-3:2000 (pinça tipo College), 4.2–4.5 e tabela 1 (tipo 1, angulada) — retirada em 2020; a ISO 15098:2024 que a substitui não foi conferida (h1) | OK |
| anguloLamina | 40 ± 5 | tabela: ISO 15098-3:2000 (pinça tipo College), 4.2–4.5 e tabela 1 (tipo 1, angulada) — retirada em 2020; a ISO 15098:2024 que a substitui não foi conferida (α, tipo 1 angulada) | OK |
| pinoGuia | {"presente":true,"distanciaDaPonta":47} | tabela: ISO 15098-3:2000 (pinça tipo College), 4.2–4.5 e tabela 1 (tipo 1, angulada) — retirada em 2020; a ISO 15098:2024 que a substitui não foi conferida, 4.5 (obrigatório); posição pela foto de produto (referencias.md); diâmetro: forma desenhada | OK |
| serrilhas | {"cabo":[52,87],"pontas":[0.4,5]} | tabela: ISO 15098-3:2000 (pinça tipo College), 4.2–4.5 e tabela 1 (tipo 1, angulada) — retirada em 2020; a ISO 15098:2024 que a substitui não foi conferida, 4.3–4.4 (exigência); zona do cabo pela foto de produto (referencias.md); passo e profundidade: forma desenhada | OK |
| larguraCabo | 6.4 | forma desenhada | OK |
| abertura | 8 | forma desenhada | OK |

## Malha medida

447552 triângulos · 360 ms · caixa no referencial do modelo 11,7 × 150,0 × 9,9 mm (eixo do cabo = y)

| Medida | Malha | Faixa | Origem | |
|---|---|---|---|---|
| l: comprimento (fechada, da extremidade da lâmina ao fim) | 150,000 mm | 145,00 – 155,00 | tabela: ISO 15098-3 | OK |
| h1: altura da lâmina (eixo → extremidade) | 8,320 mm | 7,00 – 9,00 | tabela: ISO 15098-3 | OK |
| α: ângulo da lâmina | 39,977 ° | 35,00 – 45,00 | tabela: ISO 15098-3 | OK |
| b1: largura da lâmina a 3 mm da ponta | 1,267 mm | 1,10 – 1,50 | tabela: ISO 15098-3 | OK |
| b2: espessura da lâmina a 3 mm da ponta | 1,136 mm | 0,90 – 1,30 | tabela: ISO 15098-3 | OK |
| b3: comprimento da lâmina (extremidade → vértice do ângulo) | 10,113 mm | 9,00 – 11,00 | tabela: ISO 15098-3 | OK |
| pino-guia | presente | — | tabela: ISO 15098-3, 4.5 | OK |
| abertura (inteiro: aberta) | 8,0 mm entre as pontas | — | forma desenhada | — |

Todas as conferências passaram.
