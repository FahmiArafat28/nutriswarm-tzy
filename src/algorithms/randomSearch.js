// Random Search: bangkitkan solusi valid acak sebanyak `evaluasi`, simpan yang terbaik. Fungsi evaluasi sama dengan PSO.
import { evaluate } from '../services/fitnessService.js';
import { randomSolution } from './discreteOperators.js';
import { createRng } from '../utils/random.js';

export function runRandomSearch(ctx, { evaluasi, seed }) {
  const rng = createRng(seed); const t0 = performance.now(); let best = null;
  for (let i = 0; i < evaluasi; i++) {
    const X = randomSolution(ctx, rng); const f = evaluate(X, ctx).fitness;
    if (!best || f < best.fitness) best = { position: X, fitness: f };
  }
  return { bestParticle: best.position, bestFitness: best.fitness, evaluasi, runtimeMs: performance.now() - t0, seed };
}
