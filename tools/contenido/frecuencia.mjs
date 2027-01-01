// Reparte entre los 30 temas oficiales de Ingenieros el recuento por materias de los exámenes anteriores (banco.json, S).
const M = {T1: [2, 3], T2: [2, 3], T3: [5], T4: [4], T5: [6], T6: [7], T7: [8], T8: [9], T9: [10, 11], T10: [12, 14], T11: [15], EDP: [15], T12: [13], T15: [1]};
const F = {CIN: [17], EST: [19], DIN: [20], TE: [21], SR: [22], GRAV: [23], FLU: [24], CAL: [25], TER: [26], OND: [27], ELE: [28], MAG: [29], EM: [30]};
const suma = o => Object.values(o).reduce((a, b) => a + b, 0);
export function frecuenciaIng(S) {
  const frec = {}, pon = (l, mapa, tabla, campo) => { for (const [k, v] of Object.entries(tabla)) { if (!mapa[k]) throw new Error(`Materia sin tema: ${k}`); for (const n of mapa[k]) { const x = frec[l + n] ??= {n: 0, p: 0}; x[campo] += v; const otro = mapa[k].find(z => z !== n); if (otro) x.con = otro; } } };
  pon('M', M, S.MT, 'n'); pon('M', M, S.MP, 'p'); pon('F', F, S.FT, 'n'); pon('F', F, S.FP, 'p');
  return {frec, test: suma(S.MT) + suma(S.FT), problemas: suma(S.MP) + suma(S.FP)};
}
