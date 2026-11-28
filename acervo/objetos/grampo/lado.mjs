// Slidex · acervo 3D · grampo/lado.mjs — regra do LADO do grampo (o arco passa pela distal).
// Usada por objetos/grampo/conferir.mjs e pela cena pronta cenas/isolamento/conferir.mjs.
//   import { ladoDoDente } from '../../ferramentas/encaixe.mjs';   // distal pela anatomia do dente
//   import { conferirLadoDoArco } from '../../objetos/grampo/lado.mjs';
//   const R = conferirLadoDoArco(grampo, ladoDoDente(D));   // grampo assentado, coordenadas do modelo do dente
//   R → { ok, n (vértices do arco), errados (do lado mesial), minAlem (mm além da face distal), xMedio, nomesErrados }
// Regra do lado do arco: todos os vértices do arco do lado distal, além da face distal; pontas e furos
// nomeados do lado certo. g = grampo assentado, pendurado no modelo do dente (coordenadas do modelo).
export function conferirLadoDoArco(g, L) {
  const P = g.partes.grampo.geometry.attributes.position.array;
  let n = 0; let errados = 0; let minAlem = Infinity; let soma = 0;
  for (let i = 0; i < P.length; i += 3) {
    if (Math.abs(P[i + 2]) > 2) continue;                    // o arco cruza z = 0 longe das garras
    n++; const s = P[i] * L.distal; soma += P[i];
    if (s <= 0) errados++;
    minAlem = Math.min(minAlem, s - Math.abs(L.xDistal));
  }
  const pos = (k) => g.ancoras[k].position;
  const nomes = {
    pontaMV: [-1, 1], pontaDV: [1, 1], pontaML: [-1, -1], pontaDL: [1, -1],   // [mesial −1 / distal +1, V +1 / L −1]
  };
  const nomesErrados = Object.entries(nomes).filter(([k, [md, vl]]) => !(Math.sign(pos(k).x) === md * L.distal && Math.sign(pos(k).z) === vl)).map(([k]) => k);
  if (!(pos('furoV').z > 0 && pos('furoL').z < 0)) nomesErrados.push('furoV/furoL');
  if (Math.sign(pos('arco').x) !== L.distal) nomesErrados.push('arco (âncora)');
  return { n, errados, minAlem, xMedio: n ? soma / n : 0, nomesErrados, ok: n > 50 && errados === 0 && minAlem > 0 && nomesErrados.length === 0 };
}

