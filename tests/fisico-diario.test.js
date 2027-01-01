import {test} from 'node:test';
import assert from 'node:assert/strict';
import {esFecha, calendario, diasPara, semanasPara, partes, dosis, lineas, cambios, metas, consejo, ics, sumar, entre, semanal, lunes} from '../src/app/data/fisico-diario.js';
import {NIVELES, PRUEBAS_FIS, plan, fase} from '../src/app/data/fisico.js';

test('las fechas no se desplazan con el cambio de hora ni con el de año', () => {
  assert.equal(sumar('2026-12-31', 1), '2027-01-01'); assert.equal(sumar('2027-03-27', 2), '2027-03-29'); assert.equal(entre('2027-03-01', '2027-04-01'), 31);
  assert.equal(semanal('2026-12-28'), 0); assert.equal(lunes('2027-01-03'), '2026-12-28');
});
test('los días de entreno se ajustan a los que pide el nivel', () => {
  assert.deepEqual(diasPara([0, 2, 4], 3), [0, 2, 4]); assert.equal(diasPara([0, 2, 4], 4).length, 4); assert.equal(diasPara([0, 1, 2, 3, 4, 5], 3).length, 3); assert.deepEqual(diasPara([], 3).length, 3);
});
test('sin examen, el calendario trae todas las sesiones una vez y en los días elegidos', () => {
  for (const N of NIVELES) for (const ini of ['2026-12-28', '2026-12-31', '2027-01-03']) {
    const c = calendario({nivel: N.id, dias: [0, 2, 4], ini}), ses = c.filter(x => x.s), ids = ses.map(x => x.s.id);
    assert.equal(c.length, N.semanas * 7); assert.equal(c[0].f, ini); assert.equal(new Set(c.map(x => x.f)).size, c.length); assert.equal(new Set(ids).size, ids.length);
    const mios = diasPara([0, 2, 4], N.dias); assert.ok(ses.every(x => mios.includes(semanal(x.f))));
    const p = plan(N.id); for (const s of p.slice(0, -1).flatMap(w => w.s)) assert.ok(ids.includes(s.id), `${N.id} pierde ${s.id}`);
    if (N.id !== 'academia') assert.equal(ses.at(-1).s.tipo, 'test');
  }
});
test('con fecha de examen termina ese día, con dos días libres antes', () => {
  for (const n of [4, 6, 10, 20, 45, 80, 130, 200]) for (const N of NIVELES) {
    const ini = '2026-12-31', ex = sumar(ini, n), c = calendario({nivel: N.id, dias: [1, 3, 5], ini, examen: ex});
    assert.equal(c.at(-1).f, ex); assert.equal(c.at(-1).tipo, 'examen'); assert.equal(c[0].f, ini); assert.equal(c.length, n + 1);
    assert.ok(c.slice(-3, -1).every(x => !x.s), `${n} ${N.id}`);
    assert.equal(new Set(c.filter(x => x.s).map(x => x.s.id)).size, c.filter(x => x.s).length);
  }
  assert.deepEqual(semanasPara('principiante', 4).map(x => x.w), [1, 2, 3, 8]); assert.equal(semanasPara('principiante', 12)[8].nivel, 'intermedio');
});
test('repetir una semana la añade y no mezcla el progreso', () => {
  const c = calendario({nivel: 'principiante', dias: [0, 2, 4], ini: '2027-01-04', rep: {'principiante-2': 1}}), ids = c.filter(x => x.s).map(x => x.s.id);
  assert.equal(c.length, 63); assert.ok(ids.includes('principiante-2-0') && ids.includes('principiante-2-0~2')); assert.equal(new Set(ids).size, ids.length);
});
test('la semana de descarga baja de verdad la carga', () => {
  const km = w => w.s[0].bl[0].km, a = plan('academia'); assert.ok(km(a.at(-1)) < km(a.at(-2)));
  const min = w => w.s.find(s => /Rodaje/.test(s.t)).bl[0].min, i = plan('intermedio'); assert.ok(min(i.at(-1)) < min(i.at(-2)));
});
test('ritmos, duración, consejo y archivo de calendario', () => {
  const s = plan('intermedio')[0].s;
  assert.match(dosis(s[1].bl[0], {carrera: [['x', 600]]}).ritmo, /2:00/); assert.match(dosis(s[1].bl[0]).ritmo, /2:20/); assert.match(dosis(s[1].bl[0], {}, 'M').ritmo, /2:24/);
  assert.equal(dosis(s[0].bl[0], {flex: [['x', 20]]}).dosis, '5 × 11'); assert.match(dosis(s[0].bl[0]).ritmo, /la marca que piden/); assert.equal(dosis(s[0].bl[0], {}, 'M').dosis, '5 × 3');
  for (const N of NIVELES) for (const x of plan(N.id).flatMap(w => w.s)) { const m = partes(x).min; assert.ok(m >= 25 && m <= 160, `${x.id}: ${m}`); }
  const c = calendario({nivel: 'intermedio', dias: [0, 2, 4, 5], ini: '2027-01-04', examen: '2027-02-20'});
  assert.equal(consejo(c, 'intermedio-1', {'intermedio-1-0': 'duro', 'intermedio-1-1': 'duro'}).k, 'repetir'); assert.equal(consejo(c, 'intermedio-1', {}), null);
  const t = ics(c, {}, 'H', '20270101T000000Z'); assert.equal(t.match(/BEGIN:VEVENT/g).length, c.filter(x => x.s || x.tipo === 'examen').length); assert.ok(t.split('\r\n').every(l => new TextEncoder().encode(l).length <= 75)); assert.match(t, /DTSTART;VALUE=DATE:20270220/);
});
test('cada ejercicio trae cifras, descanso y esfuerzo, con las marcas de hombre y de mujer', () => {
  for (const N of NIVELES) for (const w of plan(N.id)) {
    assert.ok(w.fase.o.length > 20);
    for (const x of w.s) for (const sexo of ['H', 'M']) for (const b of x.bl) {
      const c = dosis(b, {}, sexo); assert.match(c.dosis, /\d/, `${x.id} ${b.n}`); assert.ok(c.seg > 0 && Number.isFinite(c.seg)); assert.ok(b.e >= 1 && b.e <= 10 && b.s >= 1 && b.d >= 0);
      assert.ok(!/undefined|NaN/.test(JSON.stringify(c)));
    }
    assert.ok(w.s.every(x => lineas(x).every(l => !/undefined|NaN/.test(l))));
  }
  assert.deepEqual([1, 4, 6, 8].map(w => fase('intermedio', w).n), ['Base', 'Carga', 'Específica', 'Descarga']);
});
test('la progresión sube antes de la descarga y se explica', () => {
  assert.deepEqual(cambios('intermedio', 1), []); for (const N of NIVELES) for (let w = 2; w < N.semanas; w++) assert.ok(Array.isArray(cambios(N.id, w)));
  assert.ok(cambios('principiante', 2).length); assert.ok(cambios('academia', 3).some(t => /km/.test(t)));
});
test('las marcas de referencia van de la tuya a la que piden y nunca empeoran', () => {
  const m = {flex: [['x', 3]], carrera: [['x', 800]]};
  for (const sexo of ['H', 'M']) { let f = 0, c = 1e9; for (let i = 1; i <= 8; i++) { const l = metas(m, sexo, i, 8), a = l.find(z => z.p.id === 'flex').meta, b = l.find(z => z.p.id === 'carrera').meta; assert.ok(a >= f && b <= c); f = a; c = b; } const p = PRUEBAS_FIS.find(z => z.id === 'flex'); assert.ok(f >= p.marca[sexo] && c <= PRUEBAS_FIS.find(z => z.id === 'carrera').marca[sexo]); }
  assert.equal(metas({}, 'M', 1, 8)[0].mia, null); assert.ok(metas({flex: [['x', 40]]}, 'M', 1, 8)[0].llega);
});
test('un registro estropeado no bloquea el calendario', () => {
  const n = calendario({nivel: 'avanzado', dias: [0], ini: '2026-12-28', rep: {'avanzado-1': 1e9, x: 'x', 'avanzado-2': -3}}).length;
  assert.ok(n > 0 && n < 400); assert.equal(calendario({nivel: 'avanzado', dias: [0], ini: '2026-12-28', rep: null}).length > 0, true);
  for (const f of ['2026-99-99', '2026-02-30', '0001-01-01', '9999-12-31', ['2026-12-28'], null]) assert.equal(esFecha(f), false); assert.equal(esFecha('2028-02-29'), true);
});
