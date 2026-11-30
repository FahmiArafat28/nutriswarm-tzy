// Eksperimen: PSO vs Random Search vs Greedy (konteks, profil, anggaran, dan fungsi evaluasi sama) dan uji parameter PSO.
// Semua angka berasal dari eksekusi algoritma; ulangan memakai seed berbeda (seed awal + i).
import { runPSO } from '../algorithms/pso.js';
import { runRandomSearch } from '../algorithms/randomSearch.js';
import { runGreedy } from '../algorithms/greedy.js';
import { describeSolution } from './fitnessService.js';

const tick = () => new Promise((r) => setTimeout(r, 0));
export const mean = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : 0);
export const sd = (a) => { if (a.length < 2) return 0; const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
const stat = (list, k) => ({ rata: mean(list.map((x) => x[k])), sd: sd(list.map((x) => x[k])) });
const metric = (X, ctx, runtimeMs, evaluasi) => {
  const d = describeSolution(X, ctx);
  return { fitness: d.fitness, biaya: d.biayaLimaHari, pemenuhan: d.pemenuhanRata, variasi: d.skorVariasi, runtimeMs, evaluasi };
};
export const SWEEPS = {
  swarmSize: { label: 'Swarm size', values: [20, 50, 100] },
  maxIter: { label: 'Iterasi maksimum', values: [50, 100, 200, 300] },
  inertia: { label: 'Inertia weight (w)', values: [0.4, 0.7, 0.9] },
  c1: { label: 'Cognitive coefficient (c1)', values: [1, 1.5, 2, 2.5] },
  c2: { label: 'Social coefficient (c2)', values: [1, 1.5, 2, 2.5] },
};

export async function compareAlgorithms(ctx, { params, runs, seed }, { onProgress, shouldStop } = {}) {
  const total = runs * 2 + 1; let done = 0;
  const acc = { PSO: [], 'Random Search': [], Greedy: [] };
  const step = async (label) => { done++; onProgress?.({ done, total, label }); await tick(); };
  for (let i = 0; i < runs; i++) {
    if (shouldStop?.()) break;
    const s = seed + i;
    const p = await runPSO(ctx, { ...params, seed: s }, { yieldEvery: 0 });
    acc.PSO.push(metric(p.bestParticle, ctx, p.runtimeMs, p.evaluasi)); await step(`PSO, seed ${s}`);
    const r = runRandomSearch(ctx, { evaluasi: p.evaluasi, seed: s });
    acc['Random Search'].push(metric(r.bestParticle, ctx, r.runtimeMs, r.evaluasi)); await step(`Random Search, seed ${s}`);
  }
  if (!shouldStop?.()) { const g = runGreedy(ctx); acc.Greedy.push(metric(g.bestParticle, ctx, g.runtimeMs, g.evaluasi)); await step('Greedy'); }
  return Object.entries(acc).filter(([, l]) => l.length).map(([nama, l]) => ({
    nama, n: l.length, fitness: stat(l, 'fitness'), biaya: stat(l, 'biaya'), pemenuhan: stat(l, 'pemenuhan'),
    variasi: stat(l, 'variasi'), runtimeMs: stat(l, 'runtimeMs'), evaluasi: mean(l.map((x) => x.evaluasi)),
  }));
}

export async function sweepParameter(ctx, base, param, values, { runs, seed }, { onProgress, shouldStop } = {}) {
  const rows = []; let done = 0; const total = values.length * runs;
  for (const v of values) {
    const fits = [], rts = [];
    for (let i = 0; i < runs; i++) {
      if (shouldStop?.()) return rows;
      const r = await runPSO(ctx, { ...base, [param]: v, seed: seed + i }, { yieldEvery: 0 });
      fits.push(r.bestFitness); rts.push(r.runtimeMs); done++;
      onProgress?.({ done, total, label: `${SWEEPS[param].label} = ${v}` }); await tick();
    }
    rows.push({ nilai: v, rata: mean(fits), sd: sd(fits), runtimeMs: mean(rts) });
  }
  return rows;
}
