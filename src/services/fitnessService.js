// Fungsi fitness NutriSwarm (minimisasi, semua komponen dinormalisasi ke 0–1):
//   F(X) = wc·Cnorm + wn·Pnutrition + wv·Pvariation + wb·Pbudget
// X = [i1..in], i = indeks kandidat menu di pool (satu indeks per hari).
// Anggaran dipahami sebagai batas biaya per porsi per hari.
import { computeMenu, checkMenu, mainProtein, menuParts } from './menuService.js';

export const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];
export const NUTRIENTS = ['energi', 'protein', 'lemak', 'karbohidrat'];
const TARGET_KEY = { energi: 'target_energi', protein: 'target_protein', lemak: 'target_lemak', karbohidrat: 'target_karbohidrat' };
export const DEFAULT_WEIGHTS = { biaya: 0.25, nutrisi: 0.35, variasi: 0.2, anggaran: 0.2 };
// Rentang target dianggap terpenuhi bila aktual/target ada di [rentangMin, rentangMax].
export const DEFAULT_RULES = { rentangMin: 0.9, rentangMax: 1.1, maksUlangProtein: 2, maksUlangMenu: 1 };

export function normalizeWeights(w = {}) {
  const keys = ['biaya', 'nutrisi', 'variasi', 'anggaran'];
  const v = keys.map((k) => Math.max(0, Number(w[k]) || 0));
  const s = v.reduce((a, b) => a + b, 0);
  if (s === 0) return { ...DEFAULT_WEIGHTS };
  return Object.fromEntries(keys.map((k, i) => [k, v[i] / s]));
}

// Siapkan konteks evaluasi. Hanya menu berkomposisi lengkap yang masuk pool (kandidat valid untuk PSO).
export function buildContext({ menus, foods, profile, budget, jumlahPenerima = 1, hari = 5, weights = DEFAULT_WEIGHTS, rules = {} }) {
  const pool = []; const excluded = [];
  for (const m of menus) {
    const cek = checkMenu(m, foods); const cm = computeMenu(m, foods);
    if (cek.lengkap && cm.valid) pool.push({ ...cm, proteinLabel: mainProtein(m.items, foods) || '(tanpa protein)', parts: menuParts(m, foods) });
    else excluded.push({ menu_id: m.menu_id, alasan: cek.pesan });
  }
  const costs = pool.map((m) => m.biaya);
  const target = Object.fromEntries(NUTRIENTS.map((k) => [k, Number(profile[TARGET_KEY[k]])]));
  return {
    pool, excluded, target, budget, jumlahPenerima, hari,
    cmin: costs.length ? Math.min(...costs) : 0, cmax: costs.length ? Math.max(...costs) : 0,
    proteinTypes: [...new Set(pool.map((m) => m.proteinLabel))],
    weights: normalizeWeights(weights), rules: { ...DEFAULT_RULES, ...rules },
  };
}

// Evaluasi cepat (dipakai PSO). Indeks di luar pool menghasilkan fitness Infinity.
export function evaluate(X, ctx) {
  const { pool, target, budget, hari, rules, weights } = ctx;
  let cost = 0, nutDev = 0, budgetPen = 0;
  const seen = new Set(); const prot = {};
  for (let d = 0; d < hari; d++) {
    const m = pool[X[d]];
    if (!m) return { fitness: Infinity, Cnorm: NaN, Pnutrition: NaN, Pvariation: NaN, Pbudget: NaN, biayaTotal: NaN };
    cost += m.biaya;
    for (const k of NUTRIENTS) {
      const r = m[k] / target[k];
      nutDev += Math.min(1, Math.max(0, rules.rentangMin - r) + Math.max(0, r - rules.rentangMax));
    }
    budgetPen += Math.min(1, Math.max(0, m.biaya - budget) / budget);
    seen.add(X[d]); prot[m.proteinLabel] = (prot[m.proteinLabel] || 0) + 1;
  }
  const Cnorm = ctx.cmax > ctx.cmin ? (cost - hari * ctx.cmin) / (hari * (ctx.cmax - ctx.cmin)) : 0;
  const Pnutrition = nutDev / (hari * NUTRIENTS.length);
  const Pbudget = budgetPen / hari;
  // Variasi: pengulangan menu, kelebihan pengulangan protein utama, dan kurangnya ragam protein.
  const menuRep = hari > 1 ? (hari - seen.size) / (hari - 1) : 0;
  let excess = 0; for (const c of Object.values(prot)) excess += Math.max(0, c - rules.maksUlangProtein);
  const denom = hari - rules.maksUlangProtein;
  const protRep = denom > 0 ? Math.min(1, excess / denom) : 0;
  const maxTypes = Math.min(hari, ctx.proteinTypes.length);
  const lack = maxTypes > 1 ? (maxTypes - Object.keys(prot).length) / (maxTypes - 1) : 0;
  const Pvariation = (menuRep + protRep + lack) / 3;
  const fitness = weights.biaya * Cnorm + weights.nutrisi * Pnutrition + weights.variasi * Pvariation + weights.anggaran * Pbudget;
  return { fitness, Cnorm, Pnutrition, Pvariation, Pbudget, biayaTotal: cost };
}

// Rincian lengkap satu solusi untuk halaman hasil: biaya, nutrisi vs target, variasi, status evaluasi.
export function describeSolution(X, ctx) {
  const { pool, target, budget, hari, rules, weights, jumlahPenerima } = ctx;
  const ev = evaluate(X, ctx);
  const rows = []; const prot = {};
  for (let d = 0; d < hari; d++) {
    const m = pool[X[d]];
    const persen = Object.fromEntries(NUTRIENTS.map((k) => [k, (m[k] / target[k]) * 100]));
    rows.push({ hari: DAYS[d], menu_id: m.menu_id, nama_menu: m.nama_menu, protein_utama: m.proteinLabel, parts: m.parts, biaya: m.biaya,
      energi: m.energi, protein: m.protein, lemak: m.lemak, karbohidrat: m.karbohidrat, persen });
    prot[m.proteinLabel] = (prot[m.proteinLabel] || 0) + 1;
  }
  const avgPersen = Object.fromEntries(NUTRIENTS.map((k) => [k, rows.reduce((s, r) => s + r.persen[k], 0) / hari]));
  const pemenuhanRata = NUTRIENTS.reduce((s, k) => s + avgPersen[k], 0) / NUTRIENTS.length;
  const uniqueMenus = new Set(X.slice(0, hari)).size;
  const overDays = rows.filter((r) => r.biaya > budget).length;
  const below = NUTRIENTS.filter((k) => avgPersen[k] < rules.rentangMin * 100);
  const above = NUTRIENTS.filter((k) => avgPersen[k] > rules.rentangMax * 100);
  const protExcess = Object.values(prot).some((c) => c > rules.maksUlangProtein);
  const status = [
    overDays === 0 ? { tone: 'ok', text: 'Memenuhi batas anggaran' } : { tone: 'bad', text: `Melebihi anggaran pada ${overDays} hari` },
    ...(below.length ? [{ tone: 'warn', text: `Nutrisi di bawah target: ${below.join(', ')}` }] : []),
    ...(above.length ? [{ tone: 'warn', text: `Nutrisi melebihi target: ${above.join(', ')}` }] : []),
    ...(!below.length && !above.length ? [{ tone: 'ok', text: 'Nutrisi dalam rentang target' }] : []),
    ...(uniqueMenus < hari ? [{ tone: 'warn', text: 'Terdapat pengulangan menu' }] : []),
    ...(protExcess ? [{ tone: 'warn', text: 'Pengulangan protein utama melebihi batas' }] : []),
  ];
  return {
    ...ev, hari: rows, frekuensiProtein: prot, pemenuhanNutrisi: avgPersen, status,
    biayaLimaHari: ev.biayaTotal, biayaPerPorsi: ev.biayaTotal / hari, totalBiayaSemua: ev.biayaTotal * jumlahPenerima,
    rataBiayaHari: ev.biayaTotal / hari, pemenuhanRata, skorVariasi: (1 - ev.Pvariation) * 100, menuUnik: uniqueMenus,
    kontribusi: { biaya: weights.biaya * ev.Cnorm, nutrisi: weights.nutrisi * ev.Pnutrition, variasi: weights.variasi * ev.Pvariation, anggaran: weights.anggaran * ev.Pbudget },
  };
}
