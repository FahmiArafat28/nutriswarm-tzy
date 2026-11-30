// PSO diskrit untuk perencanaan menu. BUKAN PSO kontinu standar: posisi adalah indeks menu per hari,
// dan pembaruan posisi memakai operator diskrit (lihat discreteOperators.js):
//   1) inertia  : mutasi floor(w) hari, ditambah satu hari lagi dengan peluang w - floor(w)
//   2) kognitif : tiap hari disalin dari pBest dengan peluang c1·r1/(c1+c2)
//   3) sosial   : tiap hari disalin dari gBest dengan peluang c2·r2/(c1+c2)
//   4) repair   : perbaiki indeks tidak valid dan pengulangan melampaui aturan, lalu evaluasi ulang
// r1, r2 ~ U(0,1) diambil sekali per partikel per iterasi. Pembaruan sinkron (gBest iterasi lalu dipakai).
import { evaluate } from '../services/fitnessService.js';
import { randomSolution, mutate, crossoverWith, repair } from './discreteOperators.js';
import { createRng } from '../utils/random.js';

export const DEFAULT_PARAMS = { swarmSize: 50, maxIter: 100, inertia: 0.7, c1: 2, c2: 2, seed: 42, stagnasi: 0 };
const tick = () => new Promise((r) => setTimeout(r, 0));

// opts: onProgress({iterasi,maxIter,bestFitness}), shouldStop() => boolean, yieldEvery (0 = tidak memberi jeda ke UI)
export async function runPSO(ctx, params, opts = {}) {
  const p = { ...DEFAULT_PARAMS, ...params };
  const { onProgress, shouldStop, yieldEvery = 1 } = opts;
  const rng = createRng(p.seed);
  const t0 = performance.now();
  let evaluasi = 0;
  const fit = (X) => { evaluasi++; return evaluate(X, ctx).fitness; };

  const swarm = []; let gBest = null;
  for (let i = 0; i < p.swarmSize; i++) {
    const X = randomSolution(ctx, rng); const f = fit(X);
    swarm.push({ X, f, pBest: X.slice(), pBestFit: f });
    if (!gBest || f < gBest.fitness) gBest = { position: X.slice(), fitness: f };
  }
  const fitnessAwal = gBest.fitness;
  const riwayatFitness = []; const riwayatRata = [];
  let stagn = 0, it = 0, stopReason = 'iterasi maksimum';

  while (it < p.maxIter) {
    if (shouldStop?.()) { stopReason = 'dibatalkan'; break; }
    const before = gBest.fitness; const guide = gBest.position;
    const base = Math.floor(p.inertia);
    const nMut = base + (rng.next() < p.inertia - base ? 1 : 0);
    const cs = p.c1 + p.c2;
    for (const s of swarm) {
      const r1 = rng.next(), r2 = rng.next();
      let X = mutate(s.X, ctx, rng, nMut);
      X = crossoverWith(X, s.pBest, cs > 0 ? (p.c1 * r1) / cs : 0, rng);
      X = crossoverWith(X, guide, cs > 0 ? (p.c2 * r2) / cs : 0, rng);
      X = repair(X, ctx, rng);
      s.X = X; s.f = fit(X);
      if (s.f < s.pBestFit) { s.pBest = X.slice(); s.pBestFit = s.f; }
      if (s.f < gBest.fitness) gBest = { position: X.slice(), fitness: s.f };
    }
    it++;
    riwayatFitness.push(gBest.fitness);
    riwayatRata.push(swarm.reduce((a, s) => a + s.f, 0) / swarm.length);
    stagn = gBest.fitness < before - 1e-12 ? 0 : stagn + 1;
    onProgress?.({ iterasi: it, maxIter: p.maxIter, bestFitness: gBest.fitness });
    if (p.stagnasi > 0 && stagn >= p.stagnasi) { stopReason = 'stagnasi'; break; }
    if (yieldEvery > 0 && it % yieldEvery === 0) await tick();
  }
  return {
    bestParticle: gBest.position, bestFitness: gBest.fitness,
    gBest: { position: gBest.position, fitness: gBest.fitness },
    pBest: swarm.map((s) => ({ position: s.pBest, fitness: s.pBestFit })),
    fitnessAwal, riwayatFitness, riwayatRata, iterasiBerjalan: it, evaluasi,
    runtimeMs: performance.now() - t0, params: p, seed: p.seed, stopReason,
  };
}
