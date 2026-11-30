// DATA DEMO — nilai nutrisi per 100 g, harga per kg. Bukan data resmi TKPI.
// Ganti dengan data asli lewat halaman Dataset (impor CSV/Excel).
const d = '2026-01-01';
const f = (id, nama, kategori, kcal, p, l, k, harga) => ({
  food_id: id, nama_bahan: nama, kategori, satuan: 'per 100 g',
  energi_kcal: kcal, protein_g: p, lemak_g: l, karbohidrat_g: k,
  harga, satuan_harga: 'per kg', sumber_data: 'DATA DEMO', tanggal_data: d,
});
export const demoFoods = [
  f('F001', 'Nasi putih', 'Karbohidrat', 130, 2.7, 0.3, 28, 14000),
  f('F002', 'Kentang', 'Karbohidrat', 77, 2, 0.1, 17, 15000),
  f('F003', 'Ayam', 'Protein Hewani', 239, 27, 14, 0, 38000),
  f('F004', 'Telur', 'Protein Hewani', 143, 13, 9.5, 0.7, 28000),
  f('F005', 'Ikan', 'Protein Hewani', 105, 18, 3, 0, 35000),
  f('F006', 'Tempe', 'Protein Nabati', 192, 20, 11, 9, 16000),
  f('F007', 'Tahu', 'Protein Nabati', 76, 8, 4.8, 1.9, 12000),
  f('F008', 'Bayam', 'Sayuran', 23, 2.9, 0.4, 3.6, 10000),
  f('F009', 'Wortel', 'Sayuran', 41, 0.9, 0.2, 10, 14000),
  f('F010', 'Kangkung', 'Sayuran', 19, 2.6, 0.2, 3.1, 9000),
  f('F011', 'Brokoli', 'Sayuran', 34, 2.8, 0.4, 7, 30000),
  f('F012', 'Pisang', 'Buah', 89, 1.1, 0.3, 23, 18000),
  f('F013', 'Pepaya', 'Buah', 43, 0.5, 0.3, 11, 10000),
  f('F014', 'Jeruk', 'Buah', 47, 0.9, 0.1, 12, 20000),
  f('F015', 'Semangka', 'Buah', 30, 0.6, 0.2, 7.6, 8000),
];
