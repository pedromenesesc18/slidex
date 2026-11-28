// Slidex · acervo 3D · grampo/arcada.mjs — um dente da ARCADA do acervo como hospedeiro do grampo
// (conferência auxiliar dos grampos de pré-molar e anterior: o acervo não tem esses dentes como
// objeto; a arcada tem a forma EXTERNA deles pela tabela de Wheeler, sem estrutura interna).
//   import { denteDaArcada } from './arcada.mjs';
//   const d = denteDaArcada(A, 'inf', 'PM2', -1, 'pre-molar');   // 35 (lado −1, como o 36) ou 45 (+1)
//   GR.criar(THREE, { numero: '207', dente: d });                 // o grampo se ajusta ao colo dele
// Referencial: o do gerador de dente (x = m·lado, y oclusal com a JAC vestibular em y = 0, z vestibular).
const FDI = { 'inf-PM1': [34, 44], 'inf-PM2': [35, 45], 'inf-C': [33, 43], 'inf-I1': [31, 41], 'sup-I1': [21, 11], 'sup-C': [23, 13], 'sup-PM1': [24, 14], 'sup-PM2': [25, 15] };
export function denteDaArcada(A, arc, tipo, lado, tipoGrampo) {
  const Da = A.objetos.arcada.denteTipo(arc, tipo);
  const fdi = (FDI[`${arc}-${tipo}`] || [])[lado < 0 ? 0 : 1];
  return {
    id: `arcada-${fdi || `${arc}-${tipo}`}`, fdi, tipoGrampo, NCAMPOS: 2,
    nome: Da.t && Da.t.nome,
    campo: (x, y, z, out) => { Da.campo(lado * x, y, z, out); return out; },
    internos: { LADO: lado, jac: (m, b) => Da.jac(m, b) },
  };
}
