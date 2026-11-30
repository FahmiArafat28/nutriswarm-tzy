import { useMemo, useRef, useState } from 'react';
import { Play, RotateCcw, Square } from 'lucide-react';
import Card from '../components/common/Card.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Field from '../components/forms/Field.jsx';
import ManualEvaluator from '../components/forms/ManualEvaluator.jsx';
import SolutionDetails from '../components/tables/SolutionDetails.jsx';
import { useStored } from '../hooks/useStored.js';
import { KEYS, load, save } from '../services/storageService.js';
import { demoFoods } from '../data/demoFoods.js';
import { demoProfiles } from '../data/demoProfiles.js';
import { demoMenus } from '../data/demoMenus.js';
import { buildContext, describeSolution } from '../services/fitnessService.js';
import { runPSO } from '../algorithms/pso.js';
import { getSettings } from '../services/settingsService.js';
import { validateOptimizationConfig, validateContext, toNum } from '../utils/validation.js';

const DEF_CFG = { profileId: '', jumlah: '100', anggaran: '10000', hari: '5', biaya: '0.25', nutrisi: '0.35', variasi: '0.2', anggaranW: '0.2' };
const DEF_PAR = { swarm: '50', iter: '100', w: '0.7', c1: '2', c2: '2', seed: '42', stagn: '0' };
const PLAN_KEYS = ['profileId', 'jumlahPenerima', 'anggaran', 'hari', 'weights'];
const STATUS = { 'iterasi maksimum': 'Selesai', dibatalkan: 'Dibatalkan', stagnasi: 'Selesai (stagnasi)' };

export default function Optimization() {
  const [foods] = useStored(KEYS.foods, demoFoods);
  const [profiles] = useStored(KEYS.profiles, demoProfiles);
  const [menus] = useStored(KEYS.menus, demoMenus);
  const settings = useMemo(() => getSettings(), []);
  const initCfg = { ...DEF_CFG, hari: String(settings.hari), biaya: String(settings.bobot.biaya), nutrisi: String(settings.bobot.nutrisi), variasi: String(settings.bobot.variasi), anggaranW: String(settings.bobot.anggaran) };
  const [cfg, setCfg] = useState(initCfg); const [par, setPar] = useState(DEF_PAR);
  const [running, setRunning] = useState(false); const [progress, setProgress] = useState(null); const [last, setLast] = useState(null);
  const stopRef = useRef(false);
  const setC = (k, v) => setCfg((c) => ({ ...c, [k]: v }));
  const setP = (k, v) => setPar((c) => ({ ...c, [k]: v }));

  const profile = profiles.find((p) => p.profile_id === cfg.profileId) || profiles[0];
  const weights = { biaya: toNum(cfg.biaya), nutrisi: toNum(cfg.nutrisi), variasi: toNum(cfg.variasi), anggaran: toNum(cfg.anggaranW) };
  const seedBlank = par.seed.trim() === '';
  const errors = validateOptimizationConfig({
    profileId: profile?.profile_id, jumlahPenerima: toNum(cfg.jumlah), anggaran: toNum(cfg.anggaran), hari: toNum(cfg.hari), weights,
    swarmSize: toNum(par.swarm), maxIter: toNum(par.iter), inertia: toNum(par.w), c1: toNum(par.c1), c2: toNum(par.c2),
    seed: seedBlank ? undefined : toNum(par.seed), stagnasi: toNum(par.stagn),
  });
  const planOk = !PLAN_KEYS.some((k) => errors[k]);
  const ctx = useMemo(() => (profile && planOk
    ? buildContext({ menus, foods, profile, budget: toNum(cfg.anggaran), jumlahPenerima: toNum(cfg.jumlah), hari: toNum(cfg.hari), weights, rules: settings.aturan })
    : null), [menus, foods, profile, cfg]); // eslint-disable-line react-hooks/exhaustive-deps
  const warnings = ctx ? validateContext(ctx) : [];
  const canRun = ctx && ctx.pool.length > 0 && Object.keys(errors).length === 0 && !running;

  async function run() {
    if (!canRun) return;
    const params = { swarmSize: toNum(par.swarm), maxIter: toNum(par.iter), inertia: toNum(par.w), c1: toNum(par.c1), c2: toNum(par.c2),
      seed: seedBlank ? Math.floor(Math.random() * 1e9) : toNum(par.seed), stagnasi: toNum(par.stagn) };
    const snap = ctx;
    stopRef.current = false; setRunning(true); setLast(null); setProgress({ iterasi: 0, maxIter: params.maxIter, bestFitness: null });
    try {
      const out = await runPSO(snap, params, { onProgress: setProgress, shouldStop: () => stopRef.current });
      const res = describeSolution(out.bestParticle, snap);
      setLast({ out, res, ctx: snap });
      const entry = {
        id: Date.now().toString(36), tanggal: new Date().toISOString(), profilId: profile.profile_id, profilNama: profile.nama_kelompok,
        anggaran: snap.budget, jumlahPenerima: snap.jumlahPenerima, hariJumlah: snap.hari, bobot: snap.weights, params: out.params,
        status: STATUS[out.stopReason],
        hasil: { bestFitness: out.bestFitness, biayaPerPorsi: res.biayaPerPorsi, biayaLimaHari: res.biayaLimaHari, totalBiayaSemua: res.totalBiayaSemua,
          hari: res.hari, frekuensiProtein: res.frekuensiProtein, riwayatFitness: out.riwayatFitness, riwayatRata: out.riwayatRata,
          bestParticle: out.bestParticle, bestMenuIds: out.bestParticle.map((i) => snap.pool[i].menu_id), pBest: out.pBest, runtimeMs: out.runtimeMs,
          iterasi: out.iterasiBerjalan, evaluasi: out.evaluasi, fitnessAwal: out.fitnessAwal, stopReason: out.stopReason, seed: out.seed,
          komponen: { Cnorm: res.Cnorm, Pnutrition: res.Pnutrition, Pvariation: res.Pvariation, Pbudget: res.Pbudget }, kontribusi: res.kontribusi,
          pemenuhanRata: res.pemenuhanRata, pemenuhanNutrisi: res.pemenuhanNutrisi, skorVariasi: res.skorVariasi, status: res.status },
      };
      save(KEYS.history, [...load(KEYS.history, []), entry].slice(-50));
    } finally { setRunning(false); }
  }
  const reset = () => { setPar(DEF_PAR); setCfg((c) => ({ ...c, biaya: initCfg.biaya, nutrisi: initCfg.nutrisi, variasi: initCfg.variasi, anggaranW: initCfg.anggaranW })); };
  const F = (name, label, val, set, err, extra = {}) => <Field f={{ name, label, type: 'number', ...extra }} value={val} error={err} onChange={set} disabled={running} />;

  return (
    <div className="stack">
      <Card title="Konfigurasi optimasi" subtitle="PSO diskrit: tiap partikel = lima indeks menu (satu per hari). Anggaran adalah batas biaya per porsi per hari.">
        {profiles.length === 0 ? <EmptyState message="Belum ada profil penerima." actionTo="/profil" actionLabel="Tambah profil" /> : (<>
          <h3 className="sub">Perencanaan</h3>
          <div className="form-grid">
            <Field f={{ name: 'profileId', label: 'Profil penerima', type: 'select', options: profiles.map((p) => p.profile_id) }} value={profile?.profile_id} onChange={setC} disabled={running} />
            {F('jumlah', 'Jumlah penerima', cfg.jumlah, setC, errors.jumlahPenerima)}
            {F('anggaran', 'Anggaran per porsi per hari (Rp)', cfg.anggaran, setC, errors.anggaran)}
            <Field f={{ name: 'hari', label: 'Jumlah hari (Senin dst.)', type: 'select', options: ['1', '2', '3', '4', '5'] }} value={cfg.hari} onChange={setC} disabled={running} />
          </div>
          <h3 className="sub">Parameter PSO</h3>
          <div className="form-grid">
            {F('swarm', 'Swarm size', par.swarm, setP, errors.swarmSize)}
            {F('iter', 'Maximum iteration', par.iter, setP, errors.maxIter)}
            {F('w', 'Inertia weight (w)', par.w, setP, errors.inertia)}
            {F('c1', 'Cognitive coefficient (c1)', par.c1, setP, errors.c1)}
            {F('c2', 'Social coefficient (c2)', par.c2, setP, errors.c2)}
            {F('seed', 'Random seed (kosong = acak)', par.seed, setP, errors.seed)}
            {F('stagn', 'Stagnasi: berhenti setelah n iterasi tanpa perbaikan (0 = nonaktif)', par.stagn, setP, errors.stagnasi, { wide: true })}
          </div>
          <h3 className="sub">Bobot fungsi fitness</h3>
          <div className="form-grid">
            {F('biaya', 'Bobot biaya', cfg.biaya, setC)}{F('nutrisi', 'Bobot nutrisi', cfg.nutrisi, setC)}
            {F('variasi', 'Bobot variasi', cfg.variasi, setC)}{F('anggaranW', 'Bobot anggaran', cfg.anggaranW, setC)}
            {errors.weights && <span className="err field wide">{errors.weights}</span>}
          </div>
          <p className="muted small">Bobot dinormalisasi otomatis agar total 1{ctx ? ` (biaya ${ctx.weights.biaya.toFixed(2)}, nutrisi ${ctx.weights.nutrisi.toFixed(2)}, variasi ${ctx.weights.variasi.toFixed(2)}, anggaran ${ctx.weights.anggaran.toFixed(2)})` : ''}.</p>
          <div className="btn-row left">
            <button className="btn" onClick={run} disabled={!canRun}><Play size={16} /> Jalankan optimasi</button>
            {running && <button className="btn danger-btn" onClick={() => { stopRef.current = true; }}><Square size={16} /> Hentikan optimasi</button>}
            <button className="btn ghost" onClick={reset} disabled={running}><RotateCcw size={16} /> Reset parameter</button>
          </div>
        </>)}
      </Card>

      {warnings.map((w) => <div key={w} className="notice error">{w}</div>)}
      {ctx?.excluded.length > 0 && <div className="notice error">{ctx.excluded.length} menu tidak lengkap dan dikeluarkan dari pool: {ctx.excluded.map((e) => e.menu_id).join(', ')}.</div>}

      {progress && (running || last) && (
        <Card title={running ? 'Optimasi berjalan' : 'Optimasi selesai'}>
          <progress value={progress.iterasi} max={progress.maxIter} aria-label="Progress optimasi" />
          <p className="muted small">Iterasi {progress.iterasi} / {progress.maxIter}{progress.bestFitness != null && ` · fitness terbaik ${progress.bestFitness.toFixed(4)}`}</p>
        </Card>)}

      {last && (<>
        <Card title="Ringkasan proses PSO">
          <dl className="dl">
            <dt>Solusi terbaik yang ditemukan</dt><dd>[{last.out.bestParticle.join(', ')}] = {last.out.bestParticle.map((i) => last.ctx.pool[i].menu_id).join(', ')}</dd>
            <dt>Fitness</dt><dd>{last.out.fitnessAwal.toFixed(4)} (awal) menjadi {last.out.bestFitness.toFixed(4)} (terbaik)</dd>
            <dt>Berhenti karena</dt><dd>{last.out.stopReason} setelah {last.out.iterasiBerjalan} iterasi, {last.out.evaluasi} evaluasi</dd>
            <dt>Runtime</dt><dd>{last.out.runtimeMs.toFixed(0)} ms</dd>
            <dt>Parameter</dt><dd>swarm {last.out.params.swarmSize}, w {last.out.params.inertia}, c1 {last.out.params.c1}, c2 {last.out.params.c2}, seed {last.out.seed}</dd>
          </dl>
          <p className="muted small">Hasil tersimpan ke riwayat. Ini solusi terbaik yang ditemukan PSO pada proses ini, bukan jaminan optimum global.</p>
        </Card>
        <SolutionDetails res={last.res} weights={last.ctx.weights} title="Solusi terbaik yang ditemukan" />
      </>)}

      {ctx && ctx.pool.length > 0 && <ManualEvaluator key={ctx.hari} ctx={ctx} />}
    </div>
  );
}
