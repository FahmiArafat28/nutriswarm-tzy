// Operator PSO diskrit. Posisi X = daftar indeks menu (satu per hari); tidak ada kecepatan kontinu.
// Pembaruan posisi mengikuti gaya Pan et al. (2008): mutasi (peran inertia), lalu persilangan dengan
// pBest (peran c1) dan dengan gBest (peran c2).

// Mengganti n hari (dipilih acak) dengan menu acak dari pool.
export function mutate(X, ctx, rng, n) {
  const R = X.slice();
  for (let k = 0; k < n; k++) R[rng.int(R.length)] = rng.int(ctx.pool.length);
  return R;
}
// Per hari, ambil menu milik guide dengan peluang p.
export function crossoverWith(X, guide, p, rng) {
  return X.map((v, d) => (rng.next() < p ? guide[d] : v));
}

// Repair: perbaiki indeks tidak valid dan pengulangan yang melampaui aturan (menu dan protein utama).
// Bila tidak ada pengganti yang memenuhi kedua aturan, aturan menu didahulukan.
export function repair(X, ctx, rng) {
  const { pool, hari, rules } = ctx; const n = pool.length;
  const R = Array.from({ length: hari }, (_, d) => (Number.isInteger(X[d]) && X[d] >= 0 && X[d] < n ? X[d] : rng.int(n)));
  const mc = new Map(); const pc = new Map();
  const inc = (m, k) => m.set(k, (m.get(k) || 0) + 1);
  for (let d = 0; d < hari; d++) {
    const ok = (i) => (mc.get(i) || 0) < rules.maksUlangMenu && (pc.get(pool[i].proteinLabel) || 0) < rules.maksUlangProtein;
    if (!ok(R[d])) {
      let c = []; for (let i = 0; i < n; i++) if (ok(i)) c.push(i);
      if (!c.length) for (let i = 0; i < n; i++) if ((mc.get(i) || 0) < rules.maksUlangMenu) c.push(i);
      if (c.length) R[d] = c[rng.int(c.length)];
    }
    inc(mc, R[d]); inc(pc, pool[R[d]].proteinLabel);
  }
  return R;
}

// Solusi awal acak yang valid (menu berbeda bila pool cukup besar, lalu direpair).
export function randomSolution(ctx, rng) {
  const n = ctx.pool.length; const X = [];
  if (n >= ctx.hari) {
    const idx = Array.from({ length: n }, (_, i) => i);
    for (let d = 0; d < ctx.hari; d++) { const j = d + rng.int(n - d); [idx[d], idx[j]] = [idx[j], idx[d]]; X.push(idx[d]); }
  } else for (let d = 0; d < ctx.hari; d++) X.push(rng.int(n));
  return repair(X, ctx, rng);
}

// Cek solusi memenuhi indeks valid dan batas pengulangan.
export function isValid(X, ctx) {
  if (X.length !== ctx.hari || X.some((i) => !Number.isInteger(i) || i < 0 || i >= ctx.pool.length)) return false;
  const mc = {}, pc = {};
  for (const i of X) { mc[i] = (mc[i] || 0) + 1; const l = ctx.pool[i].proteinLabel; pc[l] = (pc[l] || 0) + 1; }
  return Math.max(...Object.values(mc)) <= ctx.rules.maksUlangMenu && Math.max(...Object.values(pc)) <= ctx.rules.maksUlangProtein;
}
