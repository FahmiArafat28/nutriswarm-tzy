import { useState } from 'react';
import Card from '../components/common/Card.jsx';
import Notice from '../components/common/Notice.jsx';
import Field from '../components/forms/Field.jsx';
import { getSettings, saveSettings, DEFAULT_SETTINGS } from '../services/settingsService.js';
import { KEYS, save, clearAll } from '../services/storageService.js';
import { demoFoods } from '../data/demoFoods.js';
import { demoProfiles } from '../data/demoProfiles.js';
import { demoMenus } from '../data/demoMenus.js';
import { toNum } from '../utils/validation.js';

const toForm = (s) => ({ hari: String(s.hari), biaya: String(s.bobot.biaya), nutrisi: String(s.bobot.nutrisi), variasi: String(s.bobot.variasi), anggaran: String(s.bobot.anggaran),
  maksUlangProtein: String(s.aturan.maksUlangProtein), maksUlangMenu: String(s.aturan.maksUlangMenu), rentangMin: String(s.aturan.rentangMin), rentangMax: String(s.aturan.rentangMax) });

export default function Settings() {
  const [f, setF] = useState(() => toForm(getSettings()));
  const [errors, setErrors] = useState({}); const [notice, setNotice] = useState(null);
  const set = (k, v) => { setF((x) => ({ ...x, [k]: v })); setErrors((e) => ({ ...e, [k]: undefined })); };
  const N = (name, label, extra) => <Field f={{ name, label, type: 'number', ...extra }} value={f[name]} error={errors[name]} onChange={set} />;

  function onSave() {
    const n = Object.fromEntries(Object.keys(f).map((k) => [k, toNum(f[k])])); const e = {};
    if (!Number.isInteger(n.hari) || n.hari < 1 || n.hari > 5) e.hari = 'Jumlah hari 1–5';
    for (const k of ['biaya', 'nutrisi', 'variasi', 'anggaran']) if (!(n[k] >= 0)) e[k] = 'Angka ≥ 0';
    if (!e.biaya && !e.nutrisi && !e.variasi && !e.anggaran && n.biaya + n.nutrisi + n.variasi + n.anggaran <= 0) e.biaya = 'Total bobot harus > 0';
    for (const k of ['maksUlangProtein', 'maksUlangMenu']) if (!Number.isInteger(n[k]) || n[k] < 1) e[k] = 'Bilangan bulat ≥ 1';
    if (!(n.rentangMin > 0 && n.rentangMin <= 1)) e.rentangMin = 'Antara 0 dan 1';
    if (!(n.rentangMax >= 1)) e.rentangMax = 'Minimal 1';
    setErrors(e);
    if (Object.keys(e).length) return;
    saveSettings({ hari: n.hari, bobot: { biaya: n.biaya, nutrisi: n.nutrisi, variasi: n.variasi, anggaran: n.anggaran },
      aturan: { maksUlangProtein: n.maksUlangProtein, maksUlangMenu: n.maksUlangMenu, rentangMin: n.rentangMin, rentangMax: n.rentangMax } });
    setNotice({ type: 'success', text: 'Pengaturan tersimpan.' });
  }
  function resetDefaults() { setF(toForm(DEFAULT_SETTINGS)); setErrors({}); saveSettings(DEFAULT_SETTINGS); setNotice({ type: 'success', text: 'Pengaturan dikembalikan ke nilai awal.' }); }
  function resetDemo() {
    if (!window.confirm('Kembalikan bahan, profil, dan kandidat menu ke data demo? Perubahan Anda pada data tersebut hilang (riwayat tetap).')) return;
    save(KEYS.foods, demoFoods); save(KEYS.profiles, demoProfiles); save(KEYS.menus, demoMenus);
    setNotice({ type: 'success', text: 'Data demo dipulihkan.' });
  }
  function wipe() {
    if (!window.confirm('Hapus SELURUH data lokal NutriSwarm (bahan, profil, menu, riwayat, pengaturan)? Tindakan ini tidak dapat dibatalkan.')) return;
    clearAll(); window.location.reload();
  }

  return (
    <div className="stack">
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <Card title="Perencanaan dan fungsi fitness" subtitle="Menjadi nilai awal di halaman Optimasi dan Eksperimen.">
        <div className="form-grid">
          {N('hari', 'Jumlah hari default (1–5)', { })}
          <div />
          {N('biaya', 'Bobot biaya')}{N('nutrisi', 'Bobot nutrisi')}{N('variasi', 'Bobot variasi')}{N('anggaran', 'Bobot anggaran')}
        </div>
        <p className="muted small">Bobot dinormalisasi otomatis agar total 1 saat optimasi dijalankan.</p>
        <h3 className="sub">Aturan variasi dan rentang target</h3>
        <div className="form-grid">
          {N('maksUlangMenu', 'Maksimum satu menu dipakai (hari)')}{N('maksUlangProtein', 'Maksimum satu protein utama dipakai (hari)')}
          {N('rentangMin', 'Batas bawah rentang target (rasio, 0,9 = 90%)')}{N('rentangMax', 'Batas atas rentang target (rasio, 1,1 = 110%)')}
        </div>
        <div className="btn-row left">
          <button className="btn" onClick={onSave}>Simpan pengaturan</button>
          <button className="btn ghost" onClick={resetDefaults}>Kembalikan ke nilai awal</button>
        </div>
      </Card>
      <Card title="Mata uang dan satuan">
        <dl className="dl">
          <dt>Mata uang</dt><dd>Rupiah (IDR), tetap. Harga bahan dalam Rp per kg.</dd>
          <dt>Satuan nutrisi</dt><dd>Energi dalam kcal; protein, lemak, karbohidrat dalam gram; nilai bahan per 100 g. Dikunci agar perhitungan biaya dan nutrisi konsisten.</dd>
        </dl>
      </Card>
      <Card title="Data lokal">
        <div className="btn-row left" style={{ marginTop: 0 }}>
          <button className="btn ghost" onClick={resetDemo}>Reset data demo</button>
          <button className="btn danger-btn" onClick={wipe}>Hapus seluruh data lokal</button>
        </div>
      </Card>
    </div>
  );
}
