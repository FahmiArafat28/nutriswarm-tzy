# NutriSwarm – MBG Menu Optimizer

Smart Menu Planning Powered by Particle Swarm Optimization.
Simulasi optimasi menu Makan Bergizi Gratis (MBG) lima hari dengan PSO diskrit. Proyek akademik: bukan sistem resmi pemerintah dan bukan pengganti penilaian ahli gizi. Berjalan penuh di browser (React + Vite + JavaScript, LocalStorage), tanpa backend.

## Menjalankan
    npm install
    npm run dev        # buka http://localhost:5173
    npm run build      # build produksi
    npm run test:all   # 24 tes algoritma + 9 tes UI

## Halaman
Dashboard, Dataset Bahan Makanan, Profil Penerima, Kandidat Menu, Optimasi PSO, Hasil Optimasi, Eksperimen Algoritma, Riwayat Optimasi, Pengaturan.

## Struktur folder
- `src/pages/` satu file per halaman.
- `src/components/` layout, common (Card, Modal, Notice...), charts (Recharts), forms, tables.
- `src/algorithms/` `pso.js`, `discreteOperators.js`, `randomSearch.js`, `greedy.js`.
- `src/services/` `nutritionService`, `costService`, `menuService`, `fitnessService`, `experimentService`, `settingsService`, `storageService`.
- `src/utils/` validasi, RNG berbenih, format Rupiah, impor/ekspor (CSV, Excel, JSON, PDF).
- `src/data/` data demo. `tests/` tes algoritma (node:test) dan UI (vitest + jsdom).

## Data demo dan data asli
Bahan (15), profil (4), dan kandidat menu (30) adalah DATA DEMO berlabel jelas: nutrisi per 100 g, harga per kg, target per satu kali makan. Bukan data resmi TKPI/AKG. Untuk memakai data asli:
1. Siapkan file CSV atau Excel dengan kolom `food_id, nama_bahan, kategori, energi_kcal, protein_g, lemak_g, karbohidrat_g, harga, sumber_data, tanggal_data` (kategori: Karbohidrat, Protein Hewani, Protein Nabati, Sayuran, Buah, Pelengkap).
2. Halaman Dataset, tombol Impor. Baris tidak valid ditolak dengan alasan per baris; ID yang sama diperbarui.
3. Profil diimpor dengan kolom `profile_id, nama_kelompok, rentang_usia, cakupan, target_energi, target_protein, target_lemak, target_karbohidrat, sumber_referensi, catatan`.
4. Susun ulang kandidat menu di halaman Kandidat Menu (hanya menu berkomposisi lengkap yang masuk PSO). Reset ke demo: Pengaturan.

## Fungsi fitness (minimisasi, komponen 0–1)
F(X) = wc·Cnorm + wn·Pnutrition + wv·Pvariation + wb·Pbudget. Bobot dinormalisasi otomatis agar total 1.
- Cnorm: biaya lima hari, min-max terhadap menu termurah dan termahal di pool.
- Pnutrition: simpangan di luar rentang target (default 90–110%) untuk energi, protein, lemak, karbohidrat per hari.
- Pvariation: rata-rata pengulangan menu, kelebihan pengulangan protein utama, dan kurangnya ragam protein.
- Pbudget: kelebihan biaya per hari terhadap anggaran per porsi per hari.

## PSO diskrit
Bukan PSO kontinu standar. Partikel X = [m1..m5], indeks menu per hari. Pembaruan posisi (gaya Pan et al., 2008):
1. Inertia (w): mutasi floor(w) hari acak, ditambah satu hari dengan peluang w − floor(w).
2. Kognitif (c1): tiap hari disalin dari pBest dengan peluang c1·r1/(c1+c2).
3. Sosial (c2): tiap hari disalin dari gBest dengan peluang c2·r2/(c1+c2).
4. Repair: indeks tidak valid dan pengulangan menu (batas 1) atau protein utama (batas 2) yang melampaui aturan diganti, lalu fitness dievaluasi ulang.

Berhenti saat iterasi maksimum, dibatalkan, atau stagnasi n iterasi. RNG berbenih (mulberry32): seed sama menghasilkan hasil identik. Hasil disebut "solusi terbaik yang ditemukan", bukan optimum mutlak.

## Eksperimen
PSO, Random Search (jumlah evaluasi sama dengan PSO), dan Greedy memakai kandidat, profil, anggaran, bobot, dan fungsi evaluasi yang sama. Ulangan memakai seed awal + i; ditampilkan rata-rata ± simpangan baku. Uji parameter: swarm 20/50/100, iterasi 50/100/200/300, w 0,4/0,7/0,9, c1 dan c2 1/1,5/2/2,5. Semua angka berasal dari eksekusi nyata.

## Pengujian
`npm test` (algoritma: perhitungan nutrisi/biaya, fitness, PSO, reproduktibilitas seed, pembatalan, stagnasi, repair, Random Search, Greedy, statistik) dan `npm run test:ui` (navigasi 9 halaman, CRUD, validasi, alur PSO sampai hasil/riwayat/dashboard, eksperimen, pengaturan).

## Catatan asumsi
Anggaran = batas biaya per porsi per hari. Target gizi = per satu kali makan. Mata uang Rupiah dan satuan nutrisi dikunci agar perhitungan konsisten.

## Data resmi (profil MBG) dan cara melengkapi data bahan

- Profil P101–P105 (TK/PAUD, SD kelas 1–3, SD kelas 4–6, SMP, SMA) adalah target gizi RESMI satu kali makan dari Juknis MBG TA 2026 (Kep. Kepala BGN 401.1/2025, Tabel 2, dasar AKG Permenkes 28/2019). Nilai = titik tengah rentang resmi. Profil P001–P004 tetap data demo.
- Folder `data_asli/` berisi `profil_penerima_MBG_resmi.csv`, `TEMPLATE_bahan_isi_dari_TKPI.csv` (isi dari TKPI 2017 dan survei harga), dan `Sumber_Data_Asli.md` (tautan sumber dan cara pakai).
- Bahan makanan (nilai gizi dan harga) dan kandidat menu MASIH DATA DEMO. Nilai TKPI dan harga belum diisi karena harus diambil langsung dari sumbernya.
- Aplikasi yang sudah pernah dibuka menyimpan data di LocalStorage. Agar profil resmi muncul: Pengaturan -> "Reset data demo" (riwayat tetap), atau impor `data_asli/profil_penerima_MBG_resmi.csv` di halaman Profil Penerima.
