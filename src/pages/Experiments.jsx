import { useMemo, useRef, useState } from 'react';
import { Play, Square } from 'lucide-react';
import Card from '../components/common/Card.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Field from '../components/forms/Field.jsx';
import AlgorithmComparisonChart from '../components/charts/AlgorithmComparisonChart.jsx';
import SensitivityChart from '../components/charts/SensitivityChart.jsx';
import { useStored } from '../hooks/useStored.js';
import { KEYS } from '../services/storageService.js';
import { demoFoods } from '../data/demoFoods.js';
import { demoProfiles } from '../data/demoProfiles.js';
import { demoMenus } from '../data/demoMenus.js';
import { buildContext } from '../services/fitnessService.js';
import { getSettings } from '../services/settingsService.js';
import { compareAlgorithms, sweepParameter, SWEEPS } from '../services/experimentService.js';
import { toNum } from '../utils/validation.js';
import { formatRupiah } from '../utils/formatCurrency.js';

const DEF = { profileId: '', jumlah: '100', anggaran: '10000', runs: '5', seed: '1', swarm: '50', iter: '100', w: '0.7', c1: '2', c2: '2', param: 'swarmSize' };
const pm = (s, d = 4) => `${s.rata.toFixed(d)} ± ${s.sd.toFixed(d)}`;

export default function Experiments() {
  const [foods] = useStored(KEYS.foods, demoFoods);
  const [profiles] = useStored(KEYS.profiles, demoProfiles);
  const [menus] = useStored(KEYS.menus, demoMenus);
  const settings = useMemo(() => getSettings(), []);
  const [cfg, setCfg] = useState(DEF);
  const [running, setRunning] = useState(false); const [progress, setProgress] = useState(null);
  const [comp, setComp] = useState(null); const [sweeps, setSweeps] = useState({});
  const stopRef = useRef(false);
  const set = (k, v) => setCfg((c) => ({ ...c, [k]: v }));
  const profile = profiles.find((p) => p.profile_id === cfg.profileId) || profiles[0];

  const num = { jumlah: toNum(cfg.jumlah), anggaran: toNum(cfg.anggaran), runs: toNum(cfg.runs), seed: toNum(cfg.seed), swarm: toNum(cfg.swarm), iter: toNum(cfg.iter), w: toNum(cfg.w), c1: toNum(cfg.c1), c2: toNum(cfg.c2) };
  const err = {};
  if (!Number.isInteger(num.jumlah) || num.jumlah < 1) err.jumlah = 'Bilangan bulat ≥ 1';
  if (!(num.anggaran > 0)) err.anggaran = 'Isi angka > 0';
  if (!Number.isInteger(num.runs) || num.runs < 1 || num.runs > 30) err.runs = 'Bilangan bulat 1–30';
  if (!Number.isInteger(num.seed)) err.seed = 'Bilangan bulat';
  if (!Number.isInteger(num.swarm) || num.swarm < 2) err.swarm = 'Bilangan bulat ≥ 2';
  if (!Number.isInteger(num.iter) || num.iter < 1) err.iter = 'Bilangan bulat ≥ 1';
  if (!(num.w >= 0 && num.w <= 1.5)) err.w = '0–1,5';
  if (!(num.c1 >= 0)) err.c1 = 'Angka ≥ 0';
  if (!(num.c2 >= 0)) err.c2 = 'Angka ≥ 0';
  const valid = Object.keys(err).length === 0 && profile;
  const ctx = useMemo(() => (valid ? buildContext({ menus, foods, profile, budget: num.anggaran, jumlahPenerima: num.jumlah, hari: settings.hari, weights: settings.bobot, rules: settings.aturan }) : null),
    [menus, foods, profile, cfg]); // eslint-disable-line react-hooks/exhaustive-deps
  const canRun = ctx && ctx.pool.length > 0 && !running;
  const base = { swarmSize: num.swarm, maxIter: num.iter, inertia: num.w, c1: num.c1, c2: num.c2, stagnasi: 0 };

  async function exec(job) {
    if (!canRun) return;
    stopRef.current = false; setRunning(true); setProgress({ done: 0, total: 1, label: 'Memulai' });
    try { await job({ onProgress: setProgress, shouldStop: () => stopRef.current }); } finally { setRunning(false); }
  }
  const runCompare = () => exec(async (h) => setComp({ rows: await compareAlgorithms(ctx, { params: base, runs: num.runs, seed: num.seed }, h), runs: num.runs, base }));
  const runSweep = () => exec(async (h) => {
    const rows = await sweepParameter(ctx, base, cfg.param, SWEEPS[cfg.param].values, { runs: num.runs, seed: num.seed }, h);
    if (rows.length) setSweeps((s) => ({ ...s, [cfg.param]: { rows, runs: num.runs } }));
  });
  const F = (name, label, val, e, extra) => <Field f={{ name, label, type: 'number', ...extra }} value={val} error={e} onChange={set} disabled={running} />;

  return (
    <div className="stack">
      <Card title="Konfigurasi eksperimen" subtitle="PSO, Random Search, dan Greedy memakai kandidat menu, profil, anggaran, bobot, dan fungsi evaluasi yang sama. Random Search diberi jumlah evaluasi yang sama dengan PSO.">
        {profiles.length === 0 ? <EmptyState message="Belum ada profil penerima." actionTo="/profil" actionLabel="Tambah profil" /> : (<>
          <div className="form-grid">
            <Field f={{ name: 'profileId', label: 'Profil penerima', type: 'select', options: profiles.map((p) => p.profile_id) }} value={profile?.profile_id} onChange={set} disabled={running} />
            {F('jumlah', 'Jumlah penerima', cfg.jumlah, err.jumlah)}
            {F('anggaran', 'Anggaran per porsi per hari (Rp)', cfg.anggaran, err.anggaran)}
            {F('runs', 'Jumlah ulangan (seed berbeda)', cfg.runs, err.runs)}
            {F('seed', 'Seed awal', cfg.seed, err.seed)}
            {F('swarm', 'Swarm size', cfg.swarm, err.swarm)}
            {F('iter', 'Iterasi', cfg.iter, err.iter)}
            {F('w', 'Inertia weight (w)', cfg.w, err.w)}
            {F('c1', 'c1', cfg.c1, err.c1)}{F('c2', 'c2', cfg.c2, err.c2)}
          </div>
          <p className="muted small">Hari {settings.hari}, bobot dan aturan variasi mengikuti halaman Pengaturan. Ulangan ke-i memakai seed awal + i, sehingga hasil dapat diulang.</p>
          <div className="btn-row left">
            <button className="btn" onClick={runCompare} disabled={!canRun}><Play size={16} /> Bandingkan algoritma</button>
            <label className="inline-field">Parameter yang diuji
              <select value={cfg.param} onChange={(e) => set('param', e.target.value)} disabled={running}>{Object.entries(SWEEPS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select>
            </label>
            <button className="btn" onClick={runSweep} disabled={!canRun}><Play size={16} /> Jalankan uji parameter</button>
            {running && <button className="btn danger-btn" onClick={() => { stopRef.current = true; }}><Square size={16} /> Hentikan</button>}
          </div>
        </>)}
      </Card>
      {ctx && ctx.pool.length === 0 && <div className="notice error">Tidak ada kandidat menu lengkap. Eksperimen tidak bisa dijalankan.</div>}
      {progress && running && <Card title="Eksperimen berjalan"><progress value={progress.done} max={progress.total} aria-label="Progress eksperimen" /><p className="muted small">{progress.done} / {progress.total} proses selesai · {progress.label}</p></Card>}

      {comp && (<>
        <Card title="Perbandingan algoritma" subtitle={`Rata-rata ± simpangan baku dari ${comp.runs} ulangan. Greedy deterministik, sehingga simpangan bakunya 0.`}>
          <div className="table-wrap"><table>
            <thead><tr><th>Algoritma</th><th>Best fitness</th><th>Biaya 5 hari/penerima</th><th>Pemenuhan nutrisi (%)</th><th>Skor variasi</th><th>Runtime (ms)</th><th>Evaluasi</th></tr></thead>
            <tbody>{comp.rows.map((r) => (
              <tr key={r.nama}><td>{r.nama}</td><td>{pm(r.fitness)}</td><td>{formatRupiah(r.biaya.rata)} ± {Math.round(r.biaya.sd).toLocaleString('id-ID')}</td>
                <td>{pm(r.pemenuhan, 1)}</td><td>{pm(r.variasi, 1)}</td><td>{pm(r.runtimeMs, 1)}</td><td>{Math.round(r.evaluasi)}</td></tr>))}</tbody>
          </table></div>
        </Card>
        <Card title="Grafik perbandingan algoritma" subtitle="Best fitness rata-rata dengan error bar simpangan baku (lebih kecil lebih baik)">
          <AlgorithmComparisonChart data={comp.rows.map((r) => ({ nama: r.nama, rata: r.fitness.rata, sd: r.fitness.sd }))} />
        </Card>
      </>)}

      {Object.entries(sweeps).map(([k, s]) => (
        <Card key={k} title={`Uji parameter: ${SWEEPS[k].label}`} subtitle={`Parameter lain mengikuti konfigurasi di atas; ${s.runs} ulangan per nilai.`}>
          <SensitivityChart data={s.rows} xLabel={SWEEPS[k].label} />
          <div className="table-wrap"><table>
            <thead><tr><th>Nilai</th><th>Best fitness (rata-rata ± sd)</th><th>Runtime rata-rata (ms)</th></tr></thead>
            <tbody>{s.rows.map((r) => <tr key={r.nilai}><td>{r.nilai}</td><td>{r.rata.toFixed(4)} ± {r.sd.toFixed(4)}</td><td>{r.runtimeMs.toFixed(1)}</td></tr>)}</tbody>
          </table></div>
        </Card>))}
      {!comp && Object.keys(sweeps).length === 0 && !running && <EmptyState message="Belum ada hasil eksperimen. Jalankan perbandingan algoritma atau uji parameter." />}
    </div>
  );
}
