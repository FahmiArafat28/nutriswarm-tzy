// DATA DEMO — 30 kandidat menu dibangkitkan dari kombinasi bahan demo. Gramasi = asumsi demo per porsi.
import { demoFoods } from './demoFoods.js';
const by = Object.fromEntries(demoFoods.map((f) => [f.food_id, f]));
const carbs = ['F001', 'F002'], prots = ['F003', 'F004', 'F005', 'F006', 'F007'];
const vegs = ['F008', 'F009', 'F010', 'F011'], fruits = ['F012', 'F013', 'F014', 'F015'];
const GRAM = { Karbohidrat: 150, 'Protein Hewani': 55, 'Protein Nabati': 65, Sayuran: 50, Buah: 80 };

export const demoMenus = Array.from({ length: 30 }, (_, i) => {
  const ids = [carbs[i % 2], prots[i % 5], vegs[i % 4], fruits[(i + Math.floor(i / 4)) % 4]];
  return {
    menu_id: `M${String(i + 1).padStart(3, '0')}`,
    nama_menu: ids.map((id) => by[id].nama_bahan).join(' + '),
    items: ids.map((id) => [id, GRAM[by[id].kategori]]),
    kategori_protein_utama: by[ids[1]].nama_bahan,
  };
});
