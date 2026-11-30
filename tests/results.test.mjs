import test from 'node:test';
import assert from 'node:assert/strict';
import { demoFoods } from '../src/data/demoFoods.js';
import { demoMenus } from '../src/data/demoMenus.js';
import { demoProfiles } from '../src/data/demoProfiles.js';
import { menuParts } from '../src/services/menuService.js';
import { buildContext, describeSolution } from '../src/services/fitnessService.js';

test('menuParts memisahkan bahan menurut peran', () => {
  assert.deepEqual(menuParts(demoMenus[0], demoFoods), { karbohidrat: 'Nasi putih', protein: 'Ayam', sayuran: 'Bayam', buah: 'Pisang' });
});
test('baris hasil memuat komposisi bahan dan persen pemenuhan', () => {
  const ctx = buildContext({ menus: demoMenus, foods: demoFoods, profile: demoProfiles[0], budget: 10000, jumlahPenerima: 10 });
  const d = describeSolution([0, 1, 2, 3, 4], ctx);
  assert.equal(d.hari.length, 5);
  for (const r of d.hari) { assert.ok(r.parts.karbohidrat && r.parts.sayuran && r.parts.buah); assert.ok(r.persen.energi > 0); }
});
