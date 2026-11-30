import Card from '../common/Card.jsx';
import { formatRupiah } from '../../utils/formatCurrency.js';

const fx = (n, d = 1) => Number(n).toFixed(d);
const LABEL = { biaya: 'Biaya (Cnorm)', nutrisi: 'Nutrisi (Pnutrition)', variasi: 'Variasi (Pvariation)', anggaran: 'Anggaran (Pbudget)' };
const NILAI = { biaya: 'Cnorm', nutrisi: 'Pnutrition', variasi: 'Pvariation', anggaran: 'Pbudget' };

// Tabel solusi per hari, status evaluasi, rincian komponen fitness, dan ringkasan biaya.
export default function SolutionDetails({ res, weights, title = 'Hasil evaluasi' }) {
  return (<>
    <Card title={title}>
      <div className="table-wrap"><table>
        <thead><tr><th>Hari</th><th>Menu</th><th>Protein utama</th><th>Energi (kcal)</th><th>Protein (g)</th><th>Lemak (g)</th><th>Karbo (g)</th><th>Biaya/porsi</th></tr></thead>
        <tbody>{res.hari.map((r) => (
          <tr key={r.hari}><td>{r.hari}</td><td>{r.nama_menu}</td><td>{r.protein_utama}</td>
            <td>{fx(r.energi, 0)} ({fx(r.persen.energi, 0)}%)</td><td>{fx(r.protein)} ({fx(r.persen.protein, 0)}%)</td>
            <td>{fx(r.lemak)} ({fx(r.persen.lemak, 0)}%)</td><td>{fx(r.karbohidrat)} ({fx(r.persen.karbohidrat, 0)}%)</td><td>{formatRupiah(r.biaya)}</td></tr>))}</tbody>
      </table></div>
      <div className="chips">{res.status.map((s) => <span key={s.text} className={`badge ${s.tone}`}>{s.text}</span>)}</div>
    </Card>
    <div className="grid two">
      <Card title="Komponen fitness" subtitle="Semakin kecil semakin baik (minimisasi)">
        <div className="table-wrap"><table>
          <thead><tr><th>Komponen</th><th>Nilai (0–1)</th><th>Bobot</th><th>Kontribusi</th></tr></thead>
          <tbody>{Object.keys(LABEL).map((k) => <tr key={k}><td>{LABEL[k]}</td><td>{fx(res[NILAI[k]], 4)}</td><td>{fx(weights[k], 3)}</td><td>{fx(res.kontribusi[k], 4)}</td></tr>)}</tbody>
          <tfoot><tr><th colSpan={3}>Fitness F(X)</th><th>{fx(res.fitness, 4)}</th></tr></tfoot>
        </table></div>
      </Card>
      <Card title="Ringkasan">
        <dl className="dl">
          <dt>Biaya lima hari per penerima</dt><dd>{formatRupiah(res.biayaLimaHari)}</dd>
          <dt>Total seluruh penerima</dt><dd>{formatRupiah(res.totalBiayaSemua)}</dd>
          <dt>Rata-rata biaya per hari</dt><dd>{formatRupiah(res.rataBiayaHari)}</dd>
          <dt>Rata-rata pemenuhan nutrisi</dt><dd>{fx(res.pemenuhanRata, 1)}%</dd>
          <dt>Skor variasi</dt><dd>{fx(res.skorVariasi, 1)} / 100 ({res.menuUnik} menu unik)</dd>
        </dl>
      </Card>
    </div>
  </>);
}
