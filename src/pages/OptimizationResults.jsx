import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Eye, Download, Wallet, Banknote, CalendarDays, Salad, Shuffle, Target, Timer } from 'lucide-react';
import Card from '../components/common/Card.jsx';
import StatCard from '../components/common/StatCard.jsx';
import Modal from '../components/common/Modal.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ConvergenceChart from '../components/charts/ConvergenceChart.jsx';
import NutritionChart from '../components/charts/NutritionChart.jsx';
import DailyCostChart from '../components/charts/DailyCostChart.jsx';
import VarietyChart from '../components/charts/VarietyChart.jsx';
import { useStored } from '../hooks/useStored.js';
import { KEYS, load } from '../services/storageService.js';
import { demoFoods } from '../data/demoFoods.js';
import { demoMenus } from '../data/demoMenus.js';
import { menuParts } from '../services/menuService.js';
import { nutrientsOf } from '../services/nutritionService.js';
import { costOf } from '../services/costService.js';
import { NUTRIENTS } from '../services/fitnessService.js';
import { exportCSV, exportResultPDF } from '../utils/export.js';
import { formatRupiah } from '../utils/formatCurrency.js';

const fx = (n, d = 1) => Number(n).toFixed(d);
const mean = (a) => a.reduce((s, x) => s + x, 0) / (a.length || 1);

export default function OptimizationResults() {
  const [foods] = useStored(KEYS.foods, demoFoods);
  const [menus] = useStored(KEYS.menus, demoMenus);
  const history = useMemo(() => [...load(KEYS.history, [])].reverse(), []);
  const [params, setParams] = useSearchParams();
  const [detail, setDetail] = useState(null);
  const entry = history.find((h) => h.id === params.get('id')) || history[0];

  if (!entry) return <Card title="Hasil optimasi"><EmptyState message="Belum ada hasil optimasi. Jalankan PSO terlebih dahulu." actionTo="/optimasi" actionLabel="Buka halaman optimasi" /></Card>;

  const h = entry.hasil; const rows = h.hari;
  const byMenu = new Map(menus.map((m) => [m.menu_id, m]));
  const parts = (r) => r.parts || (byMenu.get(r.menu_id) ? menuParts(byMenu.get(r.menu_id), foods) : { karbohidrat: '–', sayuran: '–', buah: '–' });
  // Target per nutrien dipulihkan dari aktual dan persen pemenuhan tiap hari.
  const target = Object.fromEntries(NUTRIENTS.map((k) => [k, mean(rows.filter((r) => r.persen[k] > 0).map((r) => r[k] / (r.persen[k] / 100)))]));
  const aktual = Object.fromEntries(NUTRIENTS.map((k) => [k, mean(rows.map((r) => r[k]))]));
  const tableRows = () => rows.map((r) => ({ Hari: r.hari, Menu: r.nama_menu, Karbohidrat: parts(r).karbohidrat, 'Protein utama': r.protein_utama, Sayuran: parts(r).sayuran, Buah: parts(r).buah,
    'Energi (kcal)': +fx(r.energi, 1), 'Protein (g)': +fx(r.protein, 1), 'Lemak (g)': +fx(r.lemak, 1), 'Karbohidrat (g)': +fx(r.karbohidrat, 1), 'Biaya per porsi (Rp)': Math.round(r.biaya) }));
  const detailMenu = detail && byMenu.get(detail.menu_id);

  return (
    <div className="stack">
      <Card>
        <div className="toolbar" style={{ marginBottom: 0 }}>
          <label className="inline-field">Hasil yang ditampilkan
            <select value={entry.id} onChange={(e) => setParams({ id: e.target.value })}>
              {history.map((x) => <option key={x.id} value={x.id}>{new Date(x.tanggal).toLocaleString('id-ID')} · {x.profilNama} · fitness {x.hasil.bestFitness.toFixed(4)}</option>)}
            </select>
          </label>
          <div className="btn-row"><button className="btn ghost" onClick={() => exportCSV(tableRows(), 'hasil_optimasi')}><Download size={16} /> Ekspor CSV</button><button className="btn ghost" onClick={() => exportResultPDF(entry)}><Download size={16} /> Ekspor PDF</button></div>
        </div>
      </Card>

      <div className="grid stats">
        <StatCard icon={Wallet} label="Biaya lima hari per penerima" value={formatRupiah(h.biayaLimaHari)} />
        <StatCard icon={Banknote} label="Total seluruh penerima" value={formatRupiah(h.totalBiayaSemua)} hint={`${entry.jumlahPenerima ?? '–'} penerima`} />
        <StatCard icon={CalendarDays} label="Rata-rata biaya per hari" value={formatRupiah(h.biayaPerPorsi)} />
        <StatCard icon={Salad} label="Rata-rata pemenuhan nutrisi" value={`${fx(h.pemenuhanRata ?? mean(Object.values(h.pemenuhanNutrisi || {})), 1)}%`} />
        <StatCard icon={Shuffle} label="Skor variasi" value={`${fx(h.skorVariasi ?? 0, 1)} / 100`} />
        <StatCard icon={Target} label="Best fitness" value={h.bestFitness.toFixed(4)} />
        <StatCard icon={Timer} label="Runtime" value={`${fx(h.runtimeMs ?? 0, 0)} ms`} />
      </div>

      <Card title="Solusi terbaik yang ditemukan" subtitle={`${entry.profilNama} · anggaran ${formatRupiah(entry.anggaran)} per porsi per hari`}>
        <div className="table-wrap"><table>
          <thead><tr><th>Hari</th><th>Menu</th><th>Karbohidrat</th><th>Protein utama</th><th>Sayuran</th><th>Buah</th><th>Energi (kcal)</th><th>Protein (g)</th><th>Lemak (g)</th><th>Karbo (g)</th><th>Biaya/porsi</th><th /></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.hari}><td>{r.hari}</td><td>{r.nama_menu}</td><td>{parts(r).karbohidrat}</td><td>{r.protein_utama}</td><td>{parts(r).sayuran}</td><td>{parts(r).buah}</td>
              <td>{fx(r.energi, 0)}</td><td>{fx(r.protein)}</td><td>{fx(r.lemak)}</td><td>{fx(r.karbohidrat)}</td><td>{formatRupiah(r.biaya)}</td>
              <td className="actions"><button className="icon-btn" aria-label={`Detail ${r.hari}`} onClick={() => setDetail(r)}><Eye size={16} /></button></td></tr>))}</tbody>
        </table></div>
        <div className="chips">{(h.status || []).map((s) => <span key={s.text} className={`badge ${s.tone}`}>{s.text}</span>)}</div>
      </Card>

      <div className="grid two">
        <Card title="Kurva konvergensi" subtitle="Fitness terbaik per iterasi" className="span-2">
          <ConvergenceChart best={h.riwayatFitness} avg={h.riwayatRata} />
        </Card>
        <Card title="Target vs aktual nutrisi" subtitle="Rata-rata per hari dibandingkan target satu kali makan" className="span-2">
          <NutritionChart target={target} aktual={aktual} />
        </Card>
        <Card title="Biaya menu per hari" subtitle="Dibandingkan batas anggaran per porsi">
          <DailyCostChart rows={rows} budget={entry.anggaran} />
        </Card>
        <Card title="Variasi protein utama" subtitle="Jumlah hari tiap protein utama dipakai">
          <VarietyChart freq={h.frekuensiProtein} />
        </Card>
      </div>

      <Card title="Parameter dan proses">
        <dl className="dl">
          <dt>Partikel terbaik</dt><dd>[{h.bestParticle?.join(', ')}] = {(h.bestMenuIds || []).join(', ')}</dd>
          <dt>Fitness</dt><dd>{h.fitnessAwal?.toFixed(4)} (awal) menjadi {h.bestFitness.toFixed(4)} (terbaik)</dd>
          <dt>Proses</dt><dd>{h.iterasi} iterasi, {h.evaluasi} evaluasi, berhenti karena {h.stopReason}</dd>
          <dt>Parameter</dt><dd>swarm {entry.params.swarmSize}, iterasi maks {entry.params.maxIter}, w {entry.params.inertia}, c1 {entry.params.c1}, c2 {entry.params.c2}, seed {h.seed}</dd>
        </dl>
        <p className="muted small">Perbandingan dengan Random Search dan Greedy ada di halaman <Link to="/eksperimen">Eksperimen Algoritma</Link>.</p>
      </Card>

      {detail && (
        <Modal wide title={`${detail.hari}: ${detail.nama_menu}`} onClose={() => setDetail(null)}>
          {!detailMenu ? <p className="muted">Menu {detail.menu_id} sudah tidak ada di daftar kandidat, jadi rincian bahan tidak tersedia.</p> : (
            <div className="table-wrap"><table>
              <thead><tr><th>Bahan</th><th>Gram</th><th>Energi</th><th>Protein</th><th>Lemak</th><th>Karbo</th><th>Biaya</th></tr></thead>
              <tbody>{detailMenu.items.map(([id, g]) => {
                const f = foods.find((x) => x.food_id === id); if (!f) return <tr key={id}><td colSpan={7}>Bahan {id} tidak ditemukan</td></tr>;
                const n = nutrientsOf(f, g);
                return <tr key={id}><td>{f.nama_bahan}</td><td>{g}</td><td>{fx(n.energi, 0)}</td><td>{fx(n.protein)}</td><td>{fx(n.lemak)}</td><td>{fx(n.karbohidrat)}</td><td>{formatRupiah(costOf(f, g))}</td></tr>;
              })}</tbody>
            </table></div>)}
          <p className="muted small">Pemenuhan target: energi {fx(detail.persen.energi, 0)}%, protein {fx(detail.persen.protein, 0)}%, lemak {fx(detail.persen.lemak, 0)}%, karbohidrat {fx(detail.persen.karbohidrat, 0)}%.</p>
        </Modal>)}
    </div>
  );
}
