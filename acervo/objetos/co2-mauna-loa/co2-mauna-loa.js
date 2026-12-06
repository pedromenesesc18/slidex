/* Slidex · acervo 3D · co2-mauna-loa — CO₂ do ar em Mauna Loa, médias mensais (NOAA GML / Scripps).

   Domínio: climatologia · natureza: DADO DO MUNDO (a verdade é o arquivo da NOAA, com versão e sha256;
   a conferência lê a malha de volta em ppm e compara com o arquivo original). Primeiro objeto feito
   pela esteira (skills/slidex-esteira), nível piloto.

   Objeto FINO: escolhe o dado (co2-mauna-loa.dados.js, gerado por dados.mjs) e chama a primitiva
   universal de série temporal (acervo/geradores/serie-temporal.js). Carregue depois do núcleo, do
   gerador e do .dados.js (usar.mjs faz isso pela entrada do catálogo).

     const o = SlidexAcervo.objetos['co2-mauna-loa'].criar(THREE, { qualidade });
     scene.add(o.grupo);
     o.pose('crescendo');                    // a série se desenha de 1958 até o último mês
     o.pose('espiral');                      // o tempo enrola: uma volta por ano (a sazonalidade é a ondulação)
     o.pose('tendencia');                    // a coluna dessazonalizada da NOAA aparece em laranja
     o.destacar([[1959, 1960], [2025, 2026]]); // comparar trechos (anos decimais, inclusive)
     api.label(el, o.ancoras['eixo-1960'])   // âncoras: inicio, fim, ano-1960 … ano-2020 (na curva), eixo-1960 … (embaixo), grade-320 … grade-420
     onFrame((t, now, dt) => o.atualizar(dt));

   O acervo guarda o objeto e o dado com a fonte; o que se DIZ do dado (causa, projeção, comparação
   com outra época) é da aula e do autor. Meses medidos fora do Mauna Loa (Maunakea, dez/2022–jul/2023)
   e meses interpolados pela NOAA saem em cinza (opts.marcar = false desliga). */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  const ID = 'co2-mauna-loa';
  const MARCADOS = new Set(['interpolado', 'maunakea', 'maunakea-interpolado']);

  function dados() {
    const D = A.dados && A.dados[ID];
    if (!D) throw new Error('[acervo] ' + ID + ': carregue co2-mauna-loa.dados.js antes (usar.mjs faz isso)');
    return D;
  }
  // a série que o gerador recebe: t = data decimal da NOAA, v = média mensal, tendência = dessazonalizada
  function serie(opts = {}) {
    const D = dados();
    return D.meses.map((m, i) => ({ t: m[2], v: m[3], tendencia: m[4], marca: opts.marcar === false ? null : (MARCADOS.has(D.origens[i]) ? D.origens[i] : null), ano: m[0], mes: m[1] }));
  }
  const MEDIDAS = {
    unidade: 'mm (escala do gráfico) · ppm (valores)',
    valores: { valor: 'média mensal (coluna 4) e dessazonalizada (coluna 5)', origem: 'tabela: NOAA GML, co2_mm_mlo.txt (versão e sha256 em co2-mauna-loa.dados.js)' },
    tempo: { valor: 'data decimal (coluna 3)', origem: 'tabela: NOAA GML, co2_mm_mlo.txt' },
    escala: { valor: 'linha 120 × 50 mm; espiral raio 10–40 mm, altura 70 mm, uma volta por ano', origem: 'forma desenhada (proporção do gráfico; não é dado)' },
    grade: { valor: '320 a 420 ppm de 20 em 20', origem: 'forma desenhada (linhas de referência; o valor de cada linha é exato no mapa)' },
  };

  function criar(THREE, opts = {}) {
    const G = A.geradores && A.geradores.serieTemporal;
    if (!G) throw new Error('[acervo] ' + ID + ': carregue geradores/serie-temporal.js antes');
    const D = dados();
    const decadas = [];
    const vmin = Math.min(...D.meses.map((m) => Math.min(m[3], m[4])));
    // por década: no ponto da série (ano-1960) e no eixo do tempo, embaixo da curva (eixo-1960)
    for (let a = 1960; a <= D.meses.at(-1)[0]; a += 10) decadas.push({ nome: 'ano-' + a, t: a + 0.04 }, { nome: 'eixo-' + a, t: a + 0.04, v: vmin });
    const o = G.criar(THREE, {
      id: ID, serie: serie(opts), ciclo: 1, fase0: 0,
      grade: [320, 340, 360, 380, 400, 420], ancorasEm: decadas, qualidade: opts.qualidade, escala: opts.escala,
    });
    o.medidas = MEDIDAS;
    o.fonte = D.meta;
    o.id = ID;
    return o;
  }

  A.objetos[ID] = { id: ID, nome: 'CO₂ em Mauna Loa (NOAA GML / Scripps), médias mensais', medidas: MEDIDAS, serie, dados, criar };
})(typeof window !== 'undefined' ? window : globalThis);
