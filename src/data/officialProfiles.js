// DATA RESMI — target gizi per SATU KALI MAKAN untuk program MBG.
// Sumber: Keputusan Kepala Badan Gizi Nasional No. 401.1 Tahun 2025 (Juknis MBG TA 2026), Tabel 2;
// dasar perhitungan AKG: Permenkes No. 28 Tahun 2019.
// Juknis memberi RENTANG; nilai di bawah = titik tengah rentang (rentang resmi ada di kolom catatan).
// Toleransi aplikasi 90–110% target mencakup rentang resmi (+-7,7% dari titik tengah).
const SUMBER = 'Juknis MBG TA 2026 (Kep. Kepala BGN 401.1/2025) Tabel 2; AKG Permenkes 28/2019';
const o = (id, nama, usia, waktu, e, pr, l, k, rentang) => ({
  profile_id: id, nama_kelompok: nama, rentang_usia: usia, cakupan: 'Campuran',
  target_energi: e, target_protein: pr, target_lemak: l, target_karbohidrat: k,
  sumber_referensi: SUMBER,
  catatan: `${waktu}. Nilai = titik tengah rentang resmi (${rentang}).`,
});
export const officialProfiles = [
  o('P101', 'TK/PAUD', '4–6 tahun', 'Pagi 20–25% AKG', 315, 5.65, 11.25, 49.5, '280–350 kkal; 5,0–6,3 g; 10,0–12,5 g; 44,0–55,0 g'),
  o('P102', 'SD kelas 1–3', '7–9 tahun', 'Pagi 20–25% AKG', 371.5, 9, 12.4, 56.25, '330–413 kkal; 8,0–10,0 g; 11,0–13,8 g; 50,0–62,5 g'),
  o('P103', 'SD kelas 4–6', '10–12 tahun', 'Siang 30–35% AKG', 634, 17.1, 21.15, 94.25, '585–683 kkal; 15,8–18,4 g; 19,5–22,8 g; 87,0–101,5 g'),
  o('P104', 'SMP/MTs', '13–15 tahun', 'Siang 30–35% AKG', 723.5, 21.95, 24.4, 105.65, '668–779 kkal; 20,3–23,6 g; 22,5–26,3 g; 97,5–113,8 g'),
  o('P105', 'SMA/SMK/MA', '16–18 tahun', 'Siang 30–35% AKG', 772, 22.75, 24.4, 113.75, '713–831 kkal; 21,0–24,5 g; 22,5–26,3 g; 105,0–122,5 g'),
];
