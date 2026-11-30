import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Trash2, Download, GitCompare } from 'lucide-react';
import Card from '../components/common/Card.jsx';
import Modal from '../components/common/Modal.jsx';
import Notice from '../components/common/Notice.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { useStored } from '../hooks/useStored.js';
import { KEYS } from '../services/storageService.js';
import { exportCSV, exportXLSX, downloadJSON } from '../utils/export.js';
import { formatRupiah } from '../utils/formatCurrency.js';

const fx = (n, d = 1) => Number(n ?? 0).toFixed(d);
const flat = (h) => ({ tanggal: h.tanggal, profil: h.profilNama, anggaran: h.anggaran, jumlah_penerima: h.jumlahPenerima, hari: h.hariJumlah ?? h.hasil.hari.length,
  swarm: h.params.swarmSize, iterasi_maks: h.params.maxIter, w: h.params.inertia, c1: h.params.c1, c2: h.params.c2, seed: h.hasil.seed,
  best_fitness: h.hasil.bestFitness, biaya_lima_hari: Math.round(h.hasil.biayaLimaHari), total_biaya: Math.round(h.hasil.totalBiayaSemua),
  pemenuhan_nutrisi_persen: +fx(h.hasil.pemenuhanRata), skor_variasi: +fx(h.hasil.skorVariasi), runtime_ms: Math.round(h.hasil.runtimeMs), status: h.status });

export default function History() {
  const [history, setHistory] = useStored(KEYS.history, []);
  const rows = useMemo(() => [...history].reverse(), [history]);
  const [sel, setSel] = useState([]); const [cmp, setCmp] = useState(false); const [notice, setNotice] = useState(null);
  const toggle = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length < 2 ? [...s, id] : [s[1], id]));
  const pair = sel.map((id) => history.find((h) => h.id === id)).filter(Boolean);

  function remove(h) { if (window.confirm('Hapus hasil optimasi ini?')) { setHistory(history.filter((x) => x.id !== h.id)); setSel((s) => s.filter((x) => x !== h.id)); setNotice({ type: 'success', text: 'Riwayat dihapus.' }); } }
  function clearAll() { if (window.confirm('Hapus seluruh riwayat optimasi?')) { setHistory([]); setSel([]); setNotice({ type: 'success', text: 'Seluruh riwayat dihapus.' }); } }

  const metrics = [
    ['Tanggal', (h) => new Date(h.tanggal).toLocaleString('id-ID')], ['Profil', (h) => h.profilNama], ['Anggaran/porsi/hari', (h) => formatRupiah(h.anggaran)],
    ['Parameter', (h) => `swarm ${h.params.swarmSize}, iter ${h.params.maxIter}, w ${h.params.inertia}, c1 ${h.params.c1}, c2 ${h.params.c2}, seed ${h.hasil.seed}`],
    ['Best fitness', (h) => h.hasil.bestFitness.toFixed(4)], ['Biaya lima hari/penerima', (h) => formatRupiah(h.hasil.biayaLimaHari)], ['Total seluruh penerima', (h) => formatRupiah(h.hasil.totalBiayaSemua)],
    ['Pemenuhan nutrisi rata-rata', (h) => `${fx(h.hasil.pemenuhanRata)}%`], ['Skor variasi', (h) => `${fx(h.hasil.skorVariasi)} / 100`], ['Runtime', (h) => `${fx(h.hasil.runtimeMs, 0)} ms`],
    ['Menu terpilih', (h) => (h.hasil.bestMenuIds || []).join(', ')],
  ];

  return (
    <div className="stack">
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <Card title="Riwayat optimasi" subtitle="Tersimpan di LocalStorage browser ini (maksimal 50 hasil terakhir). Pilih dua hasil untuk dibandingkan.">
        {rows.length === 0 ? <EmptyState message="Belum ada riwayat. Jalankan PSO di halaman Optimasi." actionTo="/optimasi" actionLabel="Buka halaman optimasi" /> : (<>
          <div className="toolbar">
            <div className="btn-row left" style={{ margin: 0 }}>
              <button className="btn" disabled={pair.length !== 2} onClick={() => setCmp(true)}><GitCompare size={16} /> Bandingkan</button>
              <button className="btn ghost" onClick={() => exportCSV(history.map(flat), 'riwayat_optimasi')}><Download size={16} /> CSV</button>
              <button className="btn ghost" onClick={() => exportXLSX(history.map(flat), 'riwayat_optimasi', 'Riwayat')}><Download size={16} /> Excel</button>
              <button className="btn ghost" onClick={() => downloadJSON(history, 'riwayat_optimasi')}><Download size={16} /> JSON lengkap</button>
              <button className="btn ghost" onClick={clearAll}><Trash2 size={16} /> Hapus semua</button>
            </div>
          </div>
          <div className="table-wrap"><table>
            <thead><tr><th /><th>Tanggal</th><th>Profil</th><th>Anggaran</th><th>Parameter PSO</th><th>Fitness</th><th>Total biaya</th><th>Runtime</th><th>Status</th><th /></tr></thead>
            <tbody>{rows.map((h) => (
              <tr key={h.id}>
                <td><input type="checkbox" aria-label={`Pilih ${new Date(h.tanggal).toLocaleString('id-ID')}`} checked={sel.includes(h.id)} onChange={() => toggle(h.id)} /></td>
                <td>{new Date(h.tanggal).toLocaleString('id-ID')}</td><td>{h.profilNama}</td><td>{formatRupiah(h.anggaran)}</td>
                <td>swarm {h.params.swarmSize}, iter {h.params.maxIter}, w {h.params.inertia}, c1 {h.params.c1}, c2 {h.params.c2}</td>
                <td>{h.hasil.bestFitness.toFixed(4)}</td><td>{formatRupiah(h.hasil.totalBiayaSemua)}</td><td>{fx(h.hasil.runtimeMs, 0)} ms</td><td>{h.status}</td>
                <td className="actions">
                  <Link className="icon-btn" to={`/hasil?id=${h.id}`} aria-label="Buka detail hasil"><Eye size={16} /></Link>
                  <button className="icon-btn" aria-label="Ekspor hasil JSON" onClick={() => downloadJSON(h, `hasil_${h.id}`)}><Download size={16} /></button>
                  <button className="icon-btn danger" aria-label="Hapus hasil" onClick={() => remove(h)}><Trash2 size={16} /></button>
                </td>
              </tr>))}</tbody>
          </table></div>
        </>)}
      </Card>
      {cmp && pair.length === 2 && (
        <Modal wide title="Perbandingan hasil" onClose={() => setCmp(false)}>
          <div className="table-wrap"><table>
            <thead><tr><th>Metrik</th><th>Hasil A</th><th>Hasil B</th></tr></thead>
            <tbody>{metrics.map(([label, f]) => <tr key={label}><td>{label}</td><td>{f(pair[0])}</td><td>{f(pair[1])}</td></tr>)}
              {pair[0].hasil.hari.map((r, i) => <tr key={r.hari}><td>{r.hari}</td><td>{r.nama_menu}</td><td>{pair[1].hasil.hari[i]?.nama_menu ?? '–'}</td></tr>)}</tbody>
          </table></div>
          <p className="muted small">{pair[0].hasil.bestFitness === pair[1].hasil.bestFitness ? 'Kedua hasil memiliki fitness yang sama.' : `Fitness lebih kecil (lebih baik): Hasil ${pair[0].hasil.bestFitness < pair[1].hasil.bestFitness ? 'A' : 'B'}. Perbandingan hanya bermakna bila profil, anggaran, dan bobot sama.`}</p>
        </Modal>)}
    </div>
  );
}
