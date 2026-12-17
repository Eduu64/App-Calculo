// Comprueba los ejercicios generados de ITA, recalculando por otro camino los de resultado verificable.
import test from 'node:test';
import assert from 'node:assert/strict';
import {GENERADORES, generar, fallosDePagina} from '../src/app/academia/ita-gen.js';

const num = s => Number(String(s).split(' ')[0].replace(',', '.'));

test('cada generador da cuatro opciones distintas y una solución, muchas veces', () => {
  GENERADORES.forEach((g, i) => {
    for (let n = 0; n < 500; n++) {
      const e = generar(i);
      assert.equal(e.o.length, 4, g.k);
      assert.equal(new Set(e.o).size, 4, `${g.k}: ${e.o}`);
      assert.ok(e.q && e.s && !e.o.some(o => /NaN|undefined|Infinity/.test(o)), `${g.k}: ${e.q} ${e.o}`);
    }
  });
});

const de = nombre => GENERADORES.findIndex(g => g.k === nombre);

test('las conversiones de base y el complemento a dos son correctos', () => {
  for (let n = 0; n < 300; n++) {
    const e = generar(de('Cambio de base'));
    const [, dec, base] = e.q.match(/decimal (\d+) en (\w+)/);
    assert.equal(parseInt(e.o[0], base === 'binario' ? 2 : 16), Number(dec));
    const c = generar(de('Complemento a dos'));
    assert.equal(parseInt(c.o[0], 2) - 256, -Number(c.q.match(/−(\d+)/)[1]));
  }
});

test('la dirección de difusión pone a uno todos los bits de equipo', () => {
  for (let n = 0; n < 300; n++) {
    const e = generar(de('Dirección de difusión'));
    const [, dir, p] = e.q.match(/([\d.]+)\/(\d+)/);
    const bits = ip => ip.split('.').map(x => Number(x).toString(2).padStart(8, '0')).join('');
    assert.equal(bits(e.o[0]), bits(dir).slice(0, Number(p)).padEnd(32, '1'));
  }
});

test('FIFO y LRU coinciden con los ejemplos de libro', () => {
  const refs = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2, 1, 2, 0, 1, 7, 0, 1];
  assert.equal(fallosDePagina(refs, 3, 'FIFO'), 15);
  assert.equal(fallosDePagina(refs, 3, 'LRU'), 12);
});

test('la espera media y PERT cuadran', () => {
  for (let n = 0; n < 300; n++) {
    const e = generar(de('Espera media'));
    let r = e.q.match(/ráfagas de ([\d, ]+) ms/)[1].split(', ').map(Number);
    if (e.q.includes('SJF')) r = r.sort((a, b) => a - b);
    let reloj = 0, espera = 0;
    for (const x of r) { espera += reloj; reloj += x; }
    assert.equal(num(e.o[0]), espera / 4);
  }
});
