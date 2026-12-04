import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { elimination } from '../../src/generators/matrices.js';
import { random } from '../../src/core/rng.js';

const temp = mkdtempSync(join(tmpdir(), 'calculo-rust-'));
try {
  const wasm = join(temp, 'determinant.wasm');
  const source = fileURLToPath(new URL('./determinant.rs', import.meta.url));
  execFileSync('rustc', [
    '--edition=2021', '--crate-type=cdylib', '--target=wasm32-unknown-unknown',
    '-C', 'opt-level=3', '-C', 'panic=abort', '-C', 'strip=symbols',
    '-o', wasm, source,
  ], { stdio: 'inherit' });

  const bytes = readFileSync(wasm);
  const { instance } = await WebAssembly.instantiate(bytes);
  const { determinant } = instance.exports;
  const emptyRow = [];
  function rustDet(matrix) {
    const [a, b, c = emptyRow, d = emptyRow, e = emptyRow, f = emptyRow] = matrix;
    return determinant(matrix.length,
      a[0], a[1], a[2] ?? 0, a[3] ?? 0, a[4] ?? 0, a[5] ?? 0,
      b[0], b[1], b[2] ?? 0, b[3] ?? 0, b[4] ?? 0, b[5] ?? 0,
      c[0] ?? 0, c[1] ?? 0, c[2] ?? 0, c[3] ?? 0, c[4] ?? 0, c[5] ?? 0,
      d[0] ?? 0, d[1] ?? 0, d[2] ?? 0, d[3] ?? 0, d[4] ?? 0, d[5] ?? 0,
      e[0] ?? 0, e[1] ?? 0, e[2] ?? 0, e[3] ?? 0, e[4] ?? 0, e[5] ?? 0,
      f[0] ?? 0, f[1] ?? 0, f[2] ?? 0, f[3] ?? 0, f[4] ?? 0, f[5] ?? 0,
    );
  }

  function jsDet(matrix) {
    const a = matrix.map(row => [...row]);
    const size = a.length;
    let det = 1;
    for (let column = 0; column < size; column++) {
      let pivot = column;
      for (let row = column + 1; row < size; row++) {
        if (Math.abs(a[row][column]) > Math.abs(a[pivot][column])) pivot = row;
      }
      if (Math.abs(a[pivot][column]) < 1e-10) return 0;
      if (pivot !== column) {
        [a[column], a[pivot]] = [a[pivot], a[column]];
        det = -det;
      }
      const divisor = a[column][column];
      det *= divisor;
      for (let index = column + 1; index < size; index++) a[column][index] /= divisor;
      for (let row = column + 1; row < size; row++) {
        const factor = a[row][column];
        for (let index = column + 1; index < size; index++) {
          a[row][index] -= factor * a[column][index];
        }
      }
    }
    return det;
  }

  const rng = random('rust-determinant-benchmark');
  const matrices = Array.from({ length: 10_000 }, (_, i) => {
    const size = 2 + i % 5;
    const a = Array.from({ length: size }, (_, row) =>
      Array.from({ length: size }, (_, column) => row === column
        ? rng.pick([-3, -2, -1, 1, 2, 3]) : 0));
    if (i % 7 === 0) a[0][0] = 0;
    for (let k = 0; k < (size - 1) * 2 + 1; k++) {
      const row = rng.int(0, size - 1);
      const other = (row + rng.int(1, size - 1)) % size;
      const scale = rng.pick([-2, -1, 1, 2]);
      for (let col = 0; col < size; col++) a[row][col] += scale * a[other][col];
    }
    return a;
  });
  // Dense fractional inputs also exercise numerical parity away from exact integers.
  matrices.push(...Array.from({ length: 1_000 }, (_, i) =>
    Array.from({ length: 2 + i % 5 }, () =>
      Array.from({ length: 2 + i % 5 }, () => rng.next() * 2 - 1))));
  matrices.push([[1e-12, 0], [0, 1]], [[0, 1], [1, 0]], [[1, 2], [1, 2]]);

  const methods = [
    ['JS actual (determinante e inversa)', m => elimination(m).det],
    ['JS (solo determinante)', jsDet],
    ['Rust/Wasm (solo determinante)', rustDet],
  ];
  for (const matrix of matrices) {
    const expected = methods[0][1](matrix);
    for (const [name, run] of methods.slice(1)) {
      const actual = run(matrix);
      assert.ok(Math.abs(actual - expected) < 1e-7, `${name}: ${actual} ≠ ${expected}`);
    }
  }
  assert.ok(Number.isNaN(determinant(7)));
  console.log(`Paridad: ${matrices.length} matrices. Wasm: ${bytes.length} bytes.`);

  let checksum = 0;
  function batch(run) {
    for (let repeat = 0; repeat < 10; repeat++) {
      for (const matrix of matrices) checksum += run(matrix);
    }
  }
  for (const [, run] of methods) batch(run);
  const samples = methods.map(() => []);
  for (let round = 0; round < 9; round++) {
    for (let offset = 0; offset < methods.length; offset++) {
      const index = (round + offset) % methods.length;
      const start = performance.now();
      batch(methods[index][1]);
      samples[index].push(performance.now() - start);
    }
  }
  for (const [index, [name]] of methods.entries()) {
    const median = samples[index].sort((a, b) => a - b)[4];
    console.log(`${name}: ${median.toFixed(2)} ms / ${10 * matrices.length} matrices`);
  }
  assert.ok(Number.isFinite(checksum));
} finally {
  rmSync(temp, { force: true, recursive: true });
}
