import { nutrientsOf } from './nutritionService.js';
import { costOf } from './costService.js';

// Hitung total nutrisi dan biaya satu menu dari komposisi bahan.
export function computeMenu(menu, foods) {
  const byId = new Map(foods.map((f) => [f.food_id, f]));
  const total = { energi: 0, protein: 0, lemak: 0, karbohidrat: 0, biaya: 0 };
  let missing = 0;
  for (const [id, gram] of menu.items) {
    const food = byId.get(id);
    if (!food) { missing++; continue; }
    const n = nutrientsOf(food, gram);
    total.energi += n.energi; total.protein += n.protein;
    total.lemak += n.lemak; total.karbohidrat += n.karbohidrat;
    total.biaya += costOf(food, gram);
  }
  return { ...menu, ...total, valid: missing === 0 && menu.items.length > 0 };
}
export const computeAllMenus = (menus, foods) => menus.map((m) => computeMenu(m, foods));

// Cek kelengkapan komposisi: karbohidrat, protein (hewani/nabati), sayuran, buah.
export function checkMenu(menu, foods) {
  const byId = new Map(foods.map((f) => [f.food_id, f]));
  const cats = new Set(); const pesan = [];
  for (const [id] of menu.items) {
    const food = byId.get(id);
    if (food) cats.add(food.kategori); else pesan.push(`Bahan ${id} tidak ada di dataset`);
  }
  if (!cats.has('Karbohidrat')) pesan.push('Belum ada karbohidrat');
  if (!cats.has('Protein Hewani') && !cats.has('Protein Nabati')) pesan.push('Belum ada sumber protein');
  if (!cats.has('Sayuran')) pesan.push('Belum ada sayuran');
  if (!cats.has('Buah')) pesan.push('Belum ada buah');
  return { lengkap: pesan.length === 0, pesan };
}
// Protein utama = bahan protein hewani pertama, jika tidak ada maka protein nabati pertama.
export function mainProtein(items, foods) {
  const byId = new Map(foods.map((f) => [f.food_id, f]));
  const list = items.map(([id]) => byId.get(id)).filter(Boolean);
  return (list.find((f) => f.kategori === 'Protein Hewani') || list.find((f) => f.kategori === 'Protein Nabati'))?.nama_bahan || '';
}

// Nama bahan per peran dalam menu, untuk kolom tabel hasil.
export function menuParts(menu, foods) {
  const byId = new Map(foods.map((f) => [f.food_id, f]));
  const g = (cats) => menu.items.map(([id]) => byId.get(id)).filter((f) => f && cats.includes(f.kategori)).map((f) => f.nama_bahan).join(', ') || '–';
  return { karbohidrat: g(['Karbohidrat']), protein: g(['Protein Hewani', 'Protein Nabati']), sayuran: g(['Sayuran']), buah: g(['Buah']) };
}
