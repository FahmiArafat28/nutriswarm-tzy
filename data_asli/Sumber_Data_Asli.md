SUMBER DATA ASLI UNTUK NUTRISWARM
(daftar tautan, apa yang bisa diambil, dan cara memakainya)

1. TARGET GIZI SATU KALI MAKAN (profil penerima)  -> SUDAH SAYA ISI di profil_penerima_MBG_resmi.csv
   Sumber resmi: Keputusan Kepala Badan Gizi Nasional Nomor 401.1 Tahun 2025 tentang Petunjuk Teknis
   Penyelenggaraan Program MBG Tahun Anggaran 2026, Tabel 2 "Rujukan Angka Kecukupan Gizi Satu Kali MBG".
   Unduh: https://jdih.bgn.go.id/jdih/57/download/file_peraturan
   Dasar AKG: Permenkes No. 28 Tahun 2019 (30-35% AKG untuk makan siang, 20-25% untuk makan pagi).
   Teks: https://regulasi.bkpk.kemkes.go.id/detail/bbfd26ce-c56d-40e1-9071-7c64f9be4ea0/unduh
   Halaman peraturan: https://peraturan.bpk.go.id/Details/138621/permenkes-no-28-tahun-2019
   Catatan: Juknis memberi RENTANG (mis. SD kelas 4-6: 585-683 kkal). Aplikasi memakai satu angka target
   dengan toleransi 90-110%, jadi CSV memakai TITIK TENGAH rentang (32,5% AKG). Toleransi +-7,7% rentang resmi
   masih berada di dalam toleransi aplikasi +-10%.

2. NILAI GIZI BAHAN (energi, protein, lemak, karbohidrat per 100 g) -> perlu Anda salin
   Sumber resmi: Tabel Komposisi Pangan Indonesia (TKPI) 2017, Kementerian Kesehatan, 135 halaman.
   Unduh/baca: https://repository.kemkes.go.id/book/777  (klik "Lihat PDF")
   Pencarian online TKPI: https://www.panganku.org
   Cara pakai: cari 15 bahan di template, salin energi (kkal), protein (g), lemak (g), karbohidrat (g)
   per 100 g bagian yang dapat dimakan (BDD). Isi kolom sumber_data = "TKPI 2017", tanggal_data = tanggal Anda
   mengambil data. Pilih entri yang sesuai kondisi masak (mis. "nasi" = sudah dimasak; ayam = daging segar atau
   goreng, tulis jelas).
   PERINGATAN: nilai TKPI untuk bahan yang sama bisa berbeda antar entri (mentah vs matang, bagian tubuh),
   dan kutipan di skripsi/jurnal kadang tidak sama dengan TKPI asli. Selalu ambil dari TKPI-nya langsung.

3. HARGA BAHAN
   a) Harga pangan strategis resmi (beras, daging ayam ras, telur ayam ras, daging sapi, bawang, cabai,
      gula, minyak goreng): PIHPS Nasional, Bank Indonesia. Bisa dilihat per provinsi (Sumatera Utara)
      dan diunduh tabelnya di https://www.bi.go.id/hargapangan  (menu Tabel Harga / Grafik Harga).
      Harga berubah-ubah: contoh PIHPS Sumut daging ayam ras segar tercatat sekitar Rp39.550/kg (11 Juni 2026)
      dan sekitar Rp46.800/kg (7 Agustus 2026). Karena itu CATAT TANGGAL pengambilan harga.
   b) Bahan yang TIDAK ada di PIHPS (tempe, tahu, sayuran, buah, ikan): pakai survei pasar lokal sendiri.
      Juknis MBG sendiri memakai cara ini: survei harga pasar lokal dari minimal tiga penyedia per komoditas.
      Simpan foto/catatan survei sebagai bukti, dan tulis sumber_data = "Survei pasar [nama pasar], [tanggal]".
   c) Kolom harga di aplikasi = Rupiah per kilogram.

4. ANGGARAN PER PORSI (untuk isian "Anggaran per porsi per hari")  -> dari Juknis MBG TA 2026, bagian 4.7
   Acuan belanja bahan baku: Rp8.000 per penerima (Balita/PAUD/TK/SD kelas 1-3) dan Rp10.000 per penerima
   (SD kelas 4-6, SMP, SMA, SLB, pendidik, santri, dll). Biaya operasional acuan Rp3.000 per penerima (di luar
   bahan baku). Ini sesuai nilai bawaan aplikasi (Rp10.000), tetapi untuk TK/PAUD/SD kelas 1-3 gunakan Rp8.000.

5. STANDAR MENU (untuk aturan komposisi)
   Juknis: menu lengkap terdiri dari makanan pokok, lauk pauk, sayuran, dan buah. Sama dengan aturan
   "menu lengkap" di aplikasi.

CARA MEMASUKKAN KE APLIKASI
- Halaman Profil Penerima -> Impor -> pilih profil_penerima_MBG_resmi.csv (ID P101-P105 sengaja berbeda dari
  data demo P001-P004 agar tidak menimpa).
- Halaman Dataset Bahan Makanan -> Impor -> pilih TEMPLATE_bahan_isi_dari_TKPI.csv setelah semua kolom terisi
  (baris dengan kolom kosong akan ditolak).
- Halaman Kandidat Menu -> Tambah menu dengan bahan baru (ID F101 dst).
- Kemungkinan perlu menaikkan gramasi menu agar energi mendekati target. Pada data demo, menu terbesar hanya
  409 kkal, padahal target SD kelas 4-6 sekitar 634 kkal.
