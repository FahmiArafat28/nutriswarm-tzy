import test from 'node:test';
import assert from 'node:assert/strict';
import { demoFoods } from '../src/data/demoFoods.js';
import { demoMenus } from '../src/data/demoMenus.js';
import { demoProfiles } from '../src/data/demoProfiles.js';
import { buildContext, evaluate } from '../src/services/fitnessService.js';
import { runGreedy } from '../src/algorithms/greedy.js';
import { runRandomSearch } from '../src/algorithms/randomSearch.js';
import { isValid } from '../src/algorithms/discreteOperators.js';
import { compareAlgorithms, sweepParameter, sd, mean } from '../src/services/experimentService.js';

const ctx = buildContext({ menus: demoMenus, foods: demoFoods, profile: demoProfiles[1], budget: 10000, jumlahPenerima: 100 });
const params = { swarmSize: 10, maxIter: 10, inertia: 0.7, c1: 2, c2: 2, stagnasi: 0 };

test('statistik: rata-rata dan simpangan baku sampel', () => {
  assert.equal(mean([1, 2, 3]), 2); assert.equal(sd([1, 2, 3]), 1); assert.equal(sd([5]), 0);
});
test('greedy deterministik, valid, dan konsisten dengan evaluate', () => {
  const a = runGreedy(ctx), b = runGreedy(ctx);
  assert.deepEqual(a.bestParticle, b.bestParticle); assert.ok(isValid(a.bestParticle, ctx));
  assert.equal(a.bestFitness, evaluate(a.bestParticle, ctx).fitness);
});
test('random search reproducible dengan seed sama dan valid', () => {
  const a = runRandomSearch(ctx, { evaluasi: 200, seed: 3 }), b = runRandomSearch(ctx, { evaluasi: 200, seed: 3 });
  assert.deepEqual(a.bestParticle, b.bestParticle); assert.ok(isValid(a.bestParticle, ctx));
});
test('perbandingan algoritma menghasilkan tiga baris dengan statistik dari ulangan nyata', async () => {
  const rows = await compareAlgorithms(ctx, { params, runs: 3, seed: 1 });
  assert.deepEqual(rows.map((r) => r.nama), ['PSO', 'Random Search', 'Greedy']);
  assert.equal(rows[0].n, 3); assert.equal(rows[2].n, 1); assert.equal(rows[2].fitness.sd, 0);
  assert.equal(rows[0].evaluasi, rows[1].evaluasi);
  for (const r of rows) assert.ok(r.fitness.rata >= 0 && r.fitness.sd >= 0);
});
test('uji parameter mengembalikan satu baris per nilai dan bisa dibatalkan', async () => {
  const rows = await sweepParameter(ctx, params, 'swarmSize', [5, 10], { runs: 2, seed: 1 });
  assert.deepEqual(rows.map((r) => r.nilai), [5, 10]);
  let n = 0;
  const cut = await sweepParameter(ctx, params, 'maxIter', [5, 10, 20], { runs: 2, seed: 1 }, { shouldStop: () => n++ >= 2 });
  assert.ok(cut.length < 3);
});
