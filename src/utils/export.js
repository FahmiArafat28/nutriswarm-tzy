import Papa from 'papaparse';
import * as XLSX from 'xlsx';

function download(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}
export const exportCSV = (rows, name) =>
  download(new Blob([Papa.unparse(rows)], { type: 'text/csv;charset=utf-8' }), `${name}.csv`);
export function exportXLSX(rows, name, sheet = 'Data') {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(rows), sheet);
  XLSX.writeFile(wb, `${name}.xlsx`);
}
const clean = (r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [String(k).replace(/^\uFEFF/, '').trim().toLowerCase(), typeof v === 'string' ? v.trim() : v]));
// Baca file CSV / Excel menjadi array baris (kunci kolom huruf kecil).
export async function readTable(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (ext === 'csv' || ext === 'txt') {
    return Papa.parse(await file.text(), { header: true, skipEmptyLines: true }).data.map(clean);
  }
  if (ext === 'xlsx' || ext === 'xls') {
    const wb = XLSX.read(await file.arrayBuffer());
    return XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { defval: '' }).map(clean);
  }
  throw new Error('Format file harus .csv, .xlsx, atau .xls');
}

export const downloadJSON = (obj, name) => download(new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' }), `${name}.json`);

const rp = (n) => `Rp ${Math.round(n).toLocaleString('id-ID')}`;
// Laporan PDF satu hasil optimasi (jsPDF dimuat saat dibutuhkan).
export async function exportResultPDF(entry) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' }); const h = entry.hasil; let y = 18;
  const text = (t, size = 10, gap = 5.5, x = 15) => { doc.setFontSize(size); const p = doc.splitTextToSize(t, 180); doc.text(p, x, y); y += gap * p.length; };
  doc.setFont('helvetica', 'bold'); text('NutriSwarm - Laporan Hasil Optimasi Menu MBG', 15, 8);
  doc.setFont('helvetica', 'normal');
  text(`Tanggal: ${new Date(entry.tanggal).toLocaleString('id-ID')}   Profil: ${entry.profilNama}`);
  text(`Anggaran per porsi per hari: ${rp(entry.anggaran)}   Jumlah penerima: ${entry.jumlahPenerima ?? '-'}`);
  text(`Parameter PSO: swarm ${entry.params.swarmSize}, iterasi maks ${entry.params.maxIter}, w ${entry.params.inertia}, c1 ${entry.params.c1}, c2 ${entry.params.c2}, seed ${h.seed}`, 10, 5.5);
  text(`Best fitness: ${h.bestFitness.toFixed(4)}   Runtime: ${Math.round(h.runtimeMs ?? 0)} ms   Iterasi: ${h.iterasi}`, 10, 8);
  doc.setFont('helvetica', 'bold');
  const cols = [['Hari', 15], ['Menu', 32], ['Energi', 100], ['Protein', 119], ['Lemak', 137], ['Karbo', 153], ['Biaya', 170]];
  cols.forEach(([t, x]) => doc.text(t, x, y)); y += 6; doc.setFont('helvetica', 'normal');
  for (const r of h.hari) {
    if (y > 270) { doc.addPage(); y = 18; }
    const v = [r.hari, doc.splitTextToSize(r.nama_menu, 64)[0], r.energi.toFixed(0), r.protein.toFixed(1), r.lemak.toFixed(1), r.karbohidrat.toFixed(1), rp(r.biaya)];
    cols.forEach(([, x], i) => doc.text(String(v[i]), x, y)); y += 6;
  }
  y += 4; doc.setFont('helvetica', 'bold');
  text(`Biaya lima hari per penerima: ${rp(h.biayaLimaHari)}   Total seluruh penerima: ${rp(h.totalBiayaSemua)}`, 10, 5.5);
  text(`Rata-rata pemenuhan nutrisi: ${(h.pemenuhanRata ?? 0).toFixed(1)}%   Skor variasi: ${(h.skorVariasi ?? 0).toFixed(1)} / 100`, 10, 7);
  doc.setFont('helvetica', 'normal');
  text(`Status evaluasi: ${(h.status || []).map((s) => s.text).join('; ')}`, 10, 6);
  text('Catatan: solusi terbaik yang ditemukan PSO pada proses ini, bukan jaminan optimum global. Aplikasi ini simulasi akademik, bukan sistem resmi dan bukan pengganti penilaian ahli gizi.', 9, 5);
  doc.save('hasil_optimasi.pdf');
}
