// Greedy: hari demi hari pilih menu yang membuat fitness solusi parsial paling kecil, dengan aturan
// pengulangan menu dan protein yang sama seperti repair PSO. Deterministik (tanpa seed).
import { evaluate } from '../services/fitnessService.js';

export function runGreedy(ctx) {
  const t0 = performance.now(); const { pool, hari, rules } = ctx;
  const X = []; const mc = new Map(); const pc = new Map(); let evaluasi = 0;
  for (let d = 0; d < hari; d++) {
    const sub = { ...ctx, hari: d + 1 };
    const all = pool.map((_, i) => i);
    let cands = all.filter((i) => (mc.get(i) || 0) < rules.maksUlangMenu && (pc.get(pool[i].proteinLabel) || 0) < rules.maksUlangProtein);
    if (!cands.length) cands = all.filter((i) => (mc.get(i) || 0) < rules.maksUlangMenu);
    if (!cands.length) cands = all;
    let bi = -1, bf = Infinity;
    for (const i of cands) { const f = evaluate([...X, i], sub).fitness; evaluasi++; if (f < bf) { bf = f; bi = i; } }
    X.push(bi); mc.set(bi, (mc.get(bi) || 0) + 1);
    const l = pool[bi].proteinLabel; pc.set(l, (pc.get(l) || 0) + 1);
  }
  return { bestParticle: X, bestFitness: evaluate(X, ctx).fitness, evaluasi, runtimeMs: performance.now() - t0 };
}
