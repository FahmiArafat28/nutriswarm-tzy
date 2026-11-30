import { useState } from 'react';
import { Pencil, Trash2, Eye } from 'lucide-react';
import Card from '../components/common/Card.jsx';
import Modal from '../components/common/Modal.jsx';
import Notice from '../components/common/Notice.jsx';
import ImportExportButtons from '../components/common/Toolbar.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import RecordForm from '../components/forms/RecordForm.jsx';
import { useStored } from '../hooks/useStored.js';
import { KEYS } from '../services/storageService.js';
import { demoProfiles } from '../data/demoProfiles.js';
import { normalizeProfile, validateProfile } from '../utils/validation.js';
import { exportCSV, exportXLSX, readTable } from '../utils/export.js';

const FIELDS = [
  { name: 'profile_id', label: 'ID profil' }, { name: 'nama_kelompok', label: 'Nama kelompok' },
  { name: 'rentang_usia', label: 'Rentang usia' },
  { name: 'cakupan', label: 'Jenis kelamin / cakupan', type: 'select', options: ['Campuran', 'Laki-laki', 'Perempuan'] },
  { name: 'target_energi', label: 'Target energi per makan (kcal)', type: 'number' },
  { name: 'target_protein', label: 'Target protein per makan (g)', type: 'number' },
  { name: 'target_lemak', label: 'Target lemak per makan (g)', type: 'number' },
  { name: 'target_karbohidrat', label: 'Target karbohidrat per makan (g)', type: 'number' },
  { name: 'sumber_referensi', label: 'Sumber referensi', wide: true },
  { name: 'catatan', label: 'Catatan asumsi', type: 'textarea', wide: true },
];
const blank = () => ({ profile_id: '', nama_kelompok: '', rentang_usia: '', cakupan: 'Campuran', target_energi: '', target_protein: '', target_lemak: '', target_karbohidrat: '', sumber_referensi: '', catatan: '' });

export default function RecipientProfiles() {
  const [profiles, setProfiles] = useStored(KEYS.profiles, demoProfiles);
  const [form, setForm] = useState(null); const [detail, setDetail] = useState(null); const [notice, setNotice] = useState(null);

  function save() {
    const data = normalizeProfile(form.values);
    const errors = validateProfile(data, profiles, form.editingId);
    if (Object.keys(errors).length) return setForm({ ...form, errors });
    setProfiles(form.editingId ? profiles.map((p) => (p.profile_id === form.editingId ? data : p)) : [...profiles, data]);
    setNotice({ type: 'success', text: `Profil "${data.nama_kelompok}" tersimpan.` });
    setForm(null);
  }
  function remove(p) {
    if (window.confirm(`Hapus profil ${p.nama_kelompok}?`)) { setProfiles(profiles.filter((x) => x.profile_id !== p.profile_id)); setNotice({ type: 'success', text: 'Profil dihapus.' }); }
  }
  async function onImport(e) {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    try {
      const raw = await readTable(file);
      if (!raw.length) throw new Error('File tidak berisi baris data.');
      const ok = new Map(); const details = [];
      raw.forEach((r, i) => {
        const d = normalizeProfile(r); const err = validateProfile(d);
        if (Object.keys(err).length) details.push(`Baris ${i + 2}: ${Object.values(err).join('; ')}`); else ok.set(d.profile_id, d);
      });
      if (ok.size) { const m = new Map(profiles.map((p) => [p.profile_id, p])); ok.forEach((v, k) => m.set(k, v)); setProfiles([...m.values()]); }
      setNotice({ type: details.length ? 'error' : 'success', text: `${ok.size} profil diimpor, ${details.length} baris ditolak.`, details });
    } catch (err) { setNotice({ type: 'error', text: `Impor gagal: ${err.message}` }); }
  }

  return (
    <div className="stack">
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <Card title="Profil penerima" subtitle="Target gizi untuk satu kali makan, bukan kebutuhan harian penuh. Nilai demo hanya placeholder.">
        <div className="toolbar"><ImportExportButtons addLabel="Tambah profil" onAdd={() => setForm({ values: blank(), errors: {}, editingId: null })} onImport={onImport}
          onCsv={() => exportCSV(profiles, 'profil_penerima')} onXlsx={() => exportXLSX(profiles, 'profil_penerima', 'Profil')} /></div>
        {profiles.length === 0 ? <EmptyState message="Belum ada profil. Tambah profil atau impor file." /> : (
          <div className="table-wrap"><table>
            <thead><tr><th>ID</th><th>Kelompok</th><th>Usia</th><th>Energi (kcal)</th><th>Protein (g)</th><th>Lemak (g)</th><th>Karbo (g)</th><th>Referensi</th><th /></tr></thead>
            <tbody>{profiles.map((p) => (
              <tr key={p.profile_id}>
                <td>{p.profile_id}</td><td>{p.nama_kelompok}</td><td>{p.rentang_usia}</td><td>{p.target_energi}</td><td>{p.target_protein}</td><td>{p.target_lemak}</td><td>{p.target_karbohidrat}</td>
                <td>{p.sumber_referensi.includes('DEMO') ? <span className="badge demo">DATA DEMO</span> : p.sumber_referensi}</td>
                <td className="actions">
                  <button className="icon-btn" aria-label={`Detail ${p.nama_kelompok}`} onClick={() => setDetail(p)}><Eye size={16} /></button>
                  <button className="icon-btn" aria-label={`Edit ${p.nama_kelompok}`} onClick={() => setForm({ values: { ...p }, errors: {}, editingId: p.profile_id })}><Pencil size={16} /></button>
                  <button className="icon-btn danger" aria-label={`Hapus ${p.nama_kelompok}`} onClick={() => remove(p)}><Trash2 size={16} /></button>
                </td>
              </tr>))}</tbody>
          </table></div>)}
        <p className="muted small">Kolom impor: profile_id, nama_kelompok, rentang_usia, cakupan, target_energi, target_protein, target_lemak, target_karbohidrat, sumber_referensi, catatan.</p>
      </Card>
      {form && (
        <Modal title={form.editingId ? 'Edit profil' : 'Tambah profil'} onClose={() => setForm(null)}
          footer={<><button className="btn ghost" onClick={() => setForm(null)}>Batal</button><button className="btn" onClick={save}>Simpan profil</button></>}>
          <RecordForm fields={FIELDS} values={form.values} errors={form.errors} lockedFields={form.editingId ? ['profile_id'] : []}
            onChange={(k, v) => setForm({ ...form, values: { ...form.values, [k]: v }, errors: { ...form.errors, [k]: undefined } })} />
        </Modal>)}
      {detail && (() => {
        const macro = 4 * detail.target_protein + 9 * detail.target_lemak + 4 * detail.target_karbohidrat;
        return (
          <Modal title={`Detail: ${detail.nama_kelompok}`} onClose={() => setDetail(null)}>
            <dl className="dl">
              <dt>Usia</dt><dd>{detail.rentang_usia}</dd><dt>Cakupan</dt><dd>{detail.cakupan}</dd>
              <dt>Target per satu kali makan</dt><dd>{detail.target_energi} kcal · protein {detail.target_protein} g · lemak {detail.target_lemak} g · karbohidrat {detail.target_karbohidrat} g</dd>
              <dt>Energi dari makronutrien</dt><dd>{Math.round(macro)} kcal (4×protein + 9×lemak + 4×karbo), selisih {Math.round(macro - detail.target_energi)} kcal dari target energi</dd>
              <dt>Sumber referensi</dt><dd>{detail.sumber_referensi}</dd><dt>Catatan asumsi</dt><dd>{detail.catatan || '–'}</dd>
            </dl>
          </Modal>);
      })()}
    </div>
  );
}
