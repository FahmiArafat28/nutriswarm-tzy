import test from 'node:test';
import assert from 'node:assert/strict';
import { demoFoods } from '../src/data/demoFoods.js';
import { demoMenus } from '../src/data/demoMenus.js';
import { demoProfiles } from '../src/data/demoProfiles.js';
import { nutrientsOf } from '../src/services/nutritionService.js';
import { costOf } from '../src/services/costService.js';
import { computeMenu } from '../src/services/menuService.js';
import { buildContext, evaluate, describeSolution, normalizeWeights, DEFAULT_WEIGHTS } from '../src/services/fitnessService.js';
import { validateOptimizationConfig } from '../src/utils/validation.js';

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);
const mk = (over = {}) => buildContext({ menus: demoMenus, foods: demoFoods, profile: demoProfiles[0], budget: 10000, jumlahPenerima: 100, ...over });
const nasi = demoFoods.find((f) => f.food_id === 'F001');

test('nutrisi dan biaya bahan dihitung dari gramasi', () => {
  const n = nutrientsOf(nasi, 150);
  near(n.energi, 195); near(n.protein, 4.05); near(costOf(nasi, 150), 2100);
});
test('total menu M001 sesuai hitungan manual', () => {
  const m = computeMenu(demoMenus[0], demoFoods);
  near(m.energi, 195 + 131.45 + 11.5 + 71.2); near(m.biaya, 2100 + 2090 + 500 + 1440);
});
test('bobot dinormalisasi jadi total 1; semua nol kembali ke default', () => {
  near(Object.values(normalizeWeights({ biaya: 2, nutrisi: 2, variasi: 1, anggaran: 1 })).reduce((a, b) => a + b), 1);
  assert.deepEqual(normalizeWeights({ biaya: 0, nutrisi: 0, variasi: 0, anggaran: 0 }), DEFAULT_WEIGHTS);
});
test('fitness dan semua komponen berada di 0–1 untuk 500 solusi acak', () => {
  const ctx = mk(); let s = 12345;
  const rnd = () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
  for (let t = 0; t < 500; t++) {
    const r = evaluate(Array.from({ length: 5 }, () => Math.floor(rnd() * ctx.pool.length)), ctx);
    for (const k of ['fitness', 'Cnorm', 'Pnutrition', 'Pvariation', 'Pbudget']) assert.ok(r[k] >= 0 && r[k] <= 1, `${k}=${r[k]}`);
  }
});
test('menu yang sama lima kali memiliki penalti variasi lebih besar daripada lima menu berbeda', () => {
  const ctx = mk();
  assert.ok(evaluate([0, 0, 0, 0, 0], ctx).Pvariation > evaluate([0, 1, 2, 3, 4], ctx).Pvariation);
  near(evaluate([0, 0, 0, 0, 0], ctx).Pvariation, 1);
});
test('penalti anggaran 0 bila anggaran longgar dan 1 bila sangat ketat', () => {
  assert.equal(evaluate([0, 1, 2, 3, 4], mk({ budget: 1e6 })).Pbudget, 0);
  assert.equal(evaluate([0, 1, 2, 3, 4], mk({ budget: 1 })).Pbudget, 1);
});
test('penalti nutrisi 0 bila target persis sama dengan nutrisi menu', () => {
  const m = computeMenu(demoMenus[0], demoFoods);
  const profile = { target_energi: m.energi, target_protein: m.protein, target_lemak: m.lemak, target_karbohidrat: m.karbohidrat };
  near(evaluate([0, 0, 0, 0, 0], mk({ profile })).Pnutrition, 0);
});
test('describeSolution konsisten dengan evaluate', () => {
  const ctx = mk(); const X = [3, 7, 11, 15, 22];
  const d = describeSolution(X, ctx); const e = evaluate(X, ctx);
  near(d.fitness, e.fitness);
  near(d.biayaLimaHari, d.hari.reduce((s, r) => s + r.biaya, 0));
  near(d.totalBiayaSemua, d.biayaLimaHari * 100);
  near(d.kontribusi.biaya + d.kontribusi.nutrisi + d.kontribusi.variasi + d.kontribusi.anggaran, d.fitness);
});
test('menu tidak lengkap dikeluarkan dari pool', () => {
  const bad = { menu_id: 'MX', nama_menu: 'hanya nasi', items: [['F001', 150]], kategori_protein_utama: '' };
  const ctx = mk({ menus: [...demoMenus, bad] });
  assert.equal(ctx.pool.length, 30); assert.equal(ctx.excluded[0].menu_id, 'MX');
});
test('validasi konfigurasi menolak input tidak valid', () => {
  const e = validateOptimizationConfig({ profileId: '', jumlahPenerima: 0, anggaran: -1, hari: 9, weights: { biaya: 0, nutrisi: 0, variasi: 0, anggaran: 0 }, swarmSize: 1, maxIter: 0, seed: 1.5 });
  for (const k of ['profileId', 'jumlahPenerima', 'anggaran', 'hari', 'weights', 'swarmSize', 'maxIter', 'seed']) assert.ok(e[k], k);
});
