export const CATEGORIES = ['Karbohidrat', 'Protein Hewani', 'Protein Nabati', 'Sayuran', 'Buah', 'Pelengkap'];
export const toNum = (v) => {
  if (typeof v === 'number') return v;
  if (v == null) return NaN;
  const s = String(v).trim().replace(',', '.');
  return s === '' ? NaN : Number(s);
};
const str = (v) => String(v ?? '').trim();
const okNum = (x, min = 0) => Number.isFinite(x) && x >= min;

export function normalizeFood(r) {
  const kat = str(r.kategori);
  return {
    food_id: str(r.food_id), nama_bahan: str(r.nama_bahan),
    kategori: CATEGORIES.find((c) => c.toLowerCase() === kat.toLowerCase()) || kat,
    satuan: str(r.satuan) || 'per 100 g',
    energi_kcal: toNum(r.energi_kcal), protein_g: toNum(r.protein_g), lemak_g: toNum(r.lemak_g), karbohidrat_g: toNum(r.karbohidrat_g),
    harga: toNum(r.harga), satuan_harga: str(r.satuan_harga) || 'per kg',
    sumber_data: str(r.sumber_data) || 'Belum dicatat', tanggal_data: str(r.tanggal_data),
  };
}
export function validateFood(f, existing = [], editingId = null) {
  const e = {};
  if (!f.food_id) e.food_id = 'ID wajib diisi';
  else if (existing.some((x) => x.food_id === f.food_id && x.food_id !== editingId)) e.food_id = 'ID sudah dipakai';
  if (!f.nama_bahan) e.nama_bahan = 'Nama wajib diisi';
  if (!CATEGORIES.includes(f.kategori)) e.kategori = 'Kategori tidak dikenal';
  if (f.satuan !== 'per 100 g') e.satuan = 'Basis nutrisi harus "per 100 g"';
  if (f.satuan_harga !== 'per kg') e.satuan_harga = 'Basis harga harus "per kg"';
  for (const k of ['energi_kcal', 'protein_g', 'lemak_g', 'karbohidrat_g', 'harga']) if (!okNum(f[k])) e[k] = 'Isi angka ≥ 0';
  return e;
}

export function normalizeProfile(r) {
  return {
    profile_id: str(r.profile_id), nama_kelompok: str(r.nama_kelompok), rentang_usia: str(r.rentang_usia),
    cakupan: str(r.cakupan) || 'Campuran',
    target_energi: toNum(r.target_energi), target_protein: toNum(r.target_protein),
    target_lemak: toNum(r.target_lemak), target_karbohidrat: toNum(r.target_karbohidrat),
    sumber_referensi: str(r.sumber_referensi) || 'Belum dicatat', catatan: str(r.catatan),
  };
}
export function validateProfile(p, existing = [], editingId = null) {
  const e = {};
  if (!p.profile_id) e.profile_id = 'ID wajib diisi';
  else if (existing.some((x) => x.profile_id === p.profile_id && x.profile_id !== editingId)) e.profile_id = 'ID sudah dipakai';
  if (!p.nama_kelompok) e.nama_kelompok = 'Nama kelompok wajib diisi';
  if (!p.rentang_usia) e.rentang_usia = 'Rentang usia wajib diisi';
  for (const k of ['target_energi', 'target_protein', 'target_lemak', 'target_karbohidrat']) if (!okNum(p[k], 0.0001)) e[k] = 'Isi angka > 0';
  return e;
}

// values.items = [{food_id, gram}]
export function validateMenu(v, foods, existing = [], editingId = null) {
  const e = {};
  if (!v.menu_id.trim()) e.menu_id = 'ID wajib diisi';
  else if (existing.some((x) => x.menu_id === v.menu_id.trim() && x.menu_id !== editingId)) e.menu_id = 'ID sudah dipakai';
  if (v.items.length === 0) e.items = 'Tambahkan minimal satu bahan';
  const seen = new Set();
  for (const it of v.items) {
    if (!foods.some((f) => f.food_id === it.food_id)) { e.items = 'Pilih bahan untuk setiap baris'; break; }
    if (!okNum(toNum(it.gram), 0.0001)) { e.items = 'Gramasi harus angka > 0'; break; }
    if (seen.has(it.food_id)) { e.items = 'Bahan yang sama tidak boleh muncul dua kali'; break; }
    seen.add(it.food_id);
  }
  return e;
}

// Validasi konfigurasi optimasi. Parameter PSO divalidasi hanya bila diberikan (undefined = dilewati).
export function validateOptimizationConfig(c) {
  const e = {};
  if (!c.profileId) e.profileId = 'Pilih profil penerima';
  if (!Number.isInteger(c.jumlahPenerima) || c.jumlahPenerima < 1) e.jumlahPenerima = 'Isi bilangan bulat ≥ 1';
  if (!okNum(c.anggaran, 1)) e.anggaran = 'Isi angka > 0';
  if (!Number.isInteger(c.hari) || c.hari < 1 || c.hari > 5) e.hari = 'Jumlah hari 1–5';
  const w = c.weights || {};
  const ws = ['biaya', 'nutrisi', 'variasi', 'anggaran'].map((k) => toNum(w[k]));
  if (ws.some((x) => !okNum(x)) || ws.reduce((a, b) => a + b, 0) <= 0) e.weights = 'Bobot harus angka ≥ 0 dan totalnya > 0 (akan dinormalisasi otomatis)';
  if (c.swarmSize !== undefined && (!Number.isInteger(c.swarmSize) || c.swarmSize < 2)) e.swarmSize = 'Swarm size bilangan bulat ≥ 2';
  if (c.maxIter !== undefined && (!Number.isInteger(c.maxIter) || c.maxIter < 1)) e.maxIter = 'Iterasi bilangan bulat ≥ 1';
  if (c.inertia !== undefined && !(okNum(c.inertia) && c.inertia <= 1.5)) e.inertia = 'Inertia 0–1,5';
  for (const k of ['c1', 'c2']) if (c[k] !== undefined && !okNum(c[k])) e[k] = 'Isi angka ≥ 0';
  if (c.seed !== undefined && !Number.isInteger(c.seed)) e.seed = 'Seed bilangan bulat';
  if (c.stagnasi !== undefined && (!Number.isInteger(c.stagnasi) || c.stagnasi < 0)) e.stagnasi = 'Bilangan bulat ≥ 0 (0 = nonaktif)';
  return e;
}
// Peringatan konteks: pool kosong atau lebih kecil dari jumlah hari (pengulangan tak terhindarkan).
export function validateContext(ctx) {
  const msgs = [];
  if (ctx.pool.length === 0) msgs.push('Tidak ada kandidat menu lengkap. Optimasi tidak bisa dijalankan.');
  else if (ctx.pool.length < ctx.hari) msgs.push(`Hanya ${ctx.pool.length} menu lengkap untuk ${ctx.hari} hari; pengulangan menu tak terhindarkan.`);
  if (!ctx.target || Object.values(ctx.target).some((t) => !(t > 0))) msgs.push('Target nutrisi profil tidak valid.');
  return msgs;
}
