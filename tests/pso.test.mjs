import test from 'node:test';
import assert from 'node:assert/strict';
import { demoFoods } from '../src/data/demoFoods.js';
import { demoMenus } from '../src/data/demoMenus.js';
import { demoProfiles } from '../src/data/demoProfiles.js';
import { buildContext, evaluate } from '../src/services/fitnessService.js';
import { runPSO } from '../src/algorithms/pso.js';
import { randomSolution, repair, isValid } from '../src/algorithms/discreteOperators.js';
import { createRng } from '../src/utils/random.js';

const ctx = buildContext({ menus: demoMenus, foods: demoFoods, profile: demoProfiles[1], budget: 10000, jumlahPenerima: 100 });
const P = { swarmSize: 20, maxIter: 40, inertia: 0.7, c1: 2, c2: 2, seed: 7, stagnasi: 0 };
const fast = { yieldEvery: 0 };

test('seed sama menghasilkan hasil identik; seed berbeda menghasilkan lintasan berbeda', async () => {
  const a = await runPSO(ctx, P, fast), b = await runPSO(ctx, P, fast), c = await runPSO(ctx, { ...P, seed: 8 }, fast);
  assert.deepEqual(a.bestParticle, b.bestParticle); assert.deepEqual(a.riwayatFitness, b.riwayatFitness); assert.deepEqual(a.riwayatRata, b.riwayatRata);
  assert.notDeepEqual(a.riwayatRata, c.riwayatRata);
});
test('solusi terbaik valid dan fitness cocok dengan evaluate', async () => {
  const r = await runPSO(ctx, P, fast);
  assert.ok(isValid(r.bestParticle, ctx));
  assert.equal(r.bestFitness, evaluate(r.bestParticle, ctx).fitness);
  assert.equal(r.evaluasi, P.swarmSize * (P.maxIter + 1));
  for (const pb of r.pBest) assert.ok(isValid(pb.position, ctx));
});
test('riwayat gBest tidak pernah naik dan tidak lebih buruk dari fitness awal', async () => {
  const r = await runPSO(ctx, P, fast);
  for (let i = 1; i < r.riwayatFitness.length; i++) assert.ok(r.riwayatFitness[i] <= r.riwayatFitness[i - 1]);
  assert.ok(r.bestFitness <= r.fitnessAwal);
});
test('pembatalan menghentikan proses', async () => {
  let stop = false;
  const r = await runPSO(ctx, { ...P, maxIter: 100 }, { yieldEvery: 0, onProgress: (p) => { if (p.iterasi >= 3) stop = true; }, shouldStop: () => stop });
  assert.equal(r.iterasiBerjalan, 3); assert.equal(r.stopReason, 'dibatalkan');
});
test('kriteria stagnasi menghentikan proses lebih awal', async () => {
  const r = await runPSO(ctx, { ...P, maxIter: 1000, stagnasi: 5 }, fast);
  assert.equal(r.stopReason, 'stagnasi'); assert.ok(r.iterasiBerjalan < 1000);
});
test('repair memperbaiki indeks tidak valid dan pengulangan menu', () => {
  const rng = createRng(1);
  for (const bad of [[99, -1, 2, 2, 2], [0, 0, 0, 0, 0], [0, 5, 10, 15, 20]]) assert.ok(isValid(repair(bad, ctx, rng), ctx), JSON.stringify(bad));
  for (let i = 0; i < 100; i++) assert.ok(isValid(randomSolution(ctx, rng), ctx));
});
test('PSO rata-rata lebih baik dari random search dengan jumlah evaluasi sama (5 seed)', async () => {
  let pso = 0, rs = 0;
  for (let s = 1; s <= 5; s++) {
    const r = await runPSO(ctx, { ...P, seed: s }, fast); pso += r.bestFitness;
    const rng = createRng(s + 100); let best = Infinity;
    for (let i = 0; i < r.evaluasi; i++) best = Math.min(best, evaluate(randomSolution(ctx, rng), ctx).fitness);
    rs += best;
  }
  console.log(`rata-rata best fitness: PSO ${(pso / 5).toFixed(5)} vs Random ${(rs / 5).toFixed(5)}`);
  assert.ok(pso <= rs);
});
