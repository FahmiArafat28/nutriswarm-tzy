// DATA DEMO — target per SATU KALI MAKAN (bukan kebutuhan harian). Placeholder, wajib diverifikasi.
import { officialProfiles } from './officialProfiles.js';
const p = (id, nama, usia, e, pr, l, k) => ({
  profile_id: id, nama_kelompok: nama, rentang_usia: usia, cakupan: 'Campuran',
  target_energi: e, target_protein: pr, target_lemak: l, target_karbohidrat: k,
  sumber_referensi: 'DATA DEMO (placeholder, ganti dengan AKG/pedoman resmi)',
  catatan: 'Target per satu kali makan. Dapat diedit.',
});
// 4 profil demo (placeholder) lebih dulu, lalu 5 profil resmi MBG (P101–P105) dari Juknis BGN.
export const demoProfiles = [
  p('P001', 'SD kelas rendah', '6–9 tahun', 450, 15, 15, 65),
  p('P002', 'SD kelas tinggi', '10–12 tahun', 600, 20, 20, 90),
  p('P003', 'SMP', '13–15 tahun', 700, 25, 23, 105),
  p('P004', 'SMA', '16–18 tahun', 750, 28, 25, 112),
  ...officialProfiles,
];
