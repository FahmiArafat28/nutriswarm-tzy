import { useMemo, useState } from 'react';
import { Pencil, Trash2, Search } from 'lucide-react';
import Card from '../components/common/Card.jsx';
import Modal from '../components/common/Modal.jsx';
import Notice from '../components/common/Notice.jsx';
import ImportExportButtons from '../components/common/Toolbar.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import RecordForm from '../components/forms/RecordForm.jsx';
import { useStored } from '../hooks/useStored.js';
import { KEYS } from '../services/storageService.js';
import { demoFoods } from '../data/demoFoods.js';
import { demoMenus } from '../data/demoMenus.js';
import { CATEGORIES, normalizeFood, validateFood } from '../utils/validation.js';
import { exportCSV, exportXLSX, readTable } from '../utils/export.js';
import { formatRupiah } from '../utils/formatCurrency.js';

const FIELDS = [
  { name: 'food_id', label: 'ID bahan' }, { name: 'nama_bahan', label: 'Nama bahan' },
  { name: 'kategori', label: 'Kategori', type: 'select', options: CATEGORIES },
  { name: 'energi_kcal', label: 'Energi (kcal / 100 g)', type: 'number' },
  { name: 'protein_g', label: 'Protein (g / 100 g)', type: 'number' },
  { name: 'lemak_g', label: 'Lemak (g / 100 g)', type: 'number' },
  { name: 'karbohidrat_g', label: 'Karbohidrat (g / 100 g)', type: 'number' },
  { name: 'harga', label: 'Harga (Rp / kg)', type: 'number' },
  { name: 'sumber_data', label: 'Sumber data' }, { name: 'tanggal_data', label: 'Tanggal data', type: 'date' },
];
const today = () => new Date().toISOString().slice(0, 10);
const blank = () => ({ food_id: '', nama_bahan: '', kategori: CATEGORIES[0], energi_kcal: '', protein_g: '', lemak_g: '', karbohidrat_g: '', harga: '', sumber_data: '', tanggal_data: today() });
const SORTS = {
  nama: ['Nama (A–Z)', (a, b) => a.nama_bahan.localeCompare(b.nama_bahan)],
  hargaAsc: ['Harga termurah', (a, b) => a.harga - b.harga],
  hargaDesc: ['Harga termahal', (a, b) => b.harga - a.harga],
  energi: ['Energi tertinggi', (a, b) => b.energi_kcal - a.energi_kcal],
  protein: ['Protein tertinggi', (a, b) => b.protein_g - a.protein_g],
};

export default function FoodDataset() {
  const [foods, setFoods] = useStored(KEYS.foods, demoFoods);
  const [menus] = useStored(KEYS.menus, demoMenus);
  const [q, setQ] = useState(''); const [cat, setCat] = useState('Semua'); const [sort, setSort] = useState('nama');
  const [form, setForm] = useState(null); const [notice, setNotice] = useState(null);

  const rows = useMemo(() => foods
    .filter((f) => (cat === 'Semua' || f.kategori === cat) && f.nama_bahan.toLowerCase().includes(q.toLowerCase()))
    .sort(SORTS[sort][1]), [foods, q, cat, sort]);

  function save() {
    const data = normalizeFood(form.values);
    const errors = validateFood(data, foods, form.editingId);
    if (Object.keys(errors).length) return setForm({ ...form, errors });
    setFoods(form.editingId ? foods.map((f) => (f.food_id === form.editingId ? data : f)) : [...foods, data]);
    setNotice({ type: 'success', text: `Bahan "${data.nama_bahan}" tersimpan.` });
    setForm(null);
  }
  function remove(f) {
    const used = menus.filter((m) => m.items.some(([id]) => id === f.food_id)).length;
    if (used) return setNotice({ type: 'error', text: `"${f.nama_bahan}" dipakai di ${used} kandidat menu. Lepas dulu dari menu tersebut.` });
    if (window.confirm(`Hapus ${f.nama_bahan}?`)) { setFoods(foods.filter((x) => x.food_id !== f.food_id)); setNotice({ type: 'success', text: 'Bahan dihapus.' }); }
  }
  async function onImport(e) {
    const file = e.target.files[0]; e.target.value = '';
    if (!file) return;
    try {
      const raw = await readTable(file);
      if (!raw.length) throw new Error('File tidak berisi baris data.');
      const ok = new Map(); const details = [];
      raw.forEach((r, i) => {
        const d = normalizeFood(r); const err = validateFood(d);
        if (Object.keys(err).length) details.push(`Baris ${i + 2}: ${Object.values(err).join('; ')}`); else ok.set(d.food_id, d);
      });
      if (ok.size) {
        const merged = new Map(foods.map((f) => [f.food_id, f]));
        ok.forEach((v, k) => merged.set(k, v));
        setFoods([...merged.values()]);
      }
      setNotice({ type: details.length ? 'error' : 'success', text: `${ok.size} bahan diimpor (ID yang sama diperbarui), ${details.length} baris ditolak.`, details });
    } catch (err) { setNotice({ type: 'error', text: `Impor gagal: ${err.message}` }); }
  }

  return (
    <div className="stack">
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <Card title="Dataset bahan makanan" subtitle="Nutrisi per 100 g, harga per kg. Baris berlabel DATA DEMO bukan data resmi TKPI.">
        <div className="toolbar">
          <label className="search"><Search size={16} aria-hidden /><input placeholder="Cari nama bahan" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari nama bahan" /></label>
          <select value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Filter kategori"><option>Semua</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Urutkan">{Object.entries(SORTS).map(([k, [l]]) => <option key={k} value={k}>{l}</option>)}</select>
          <ImportExportButtons addLabel="Tambah bahan" onAdd={() => setForm({ values: blank(), errors: {}, editingId: null })} onImport={onImport}
            onCsv={() => exportCSV(foods, 'dataset_bahan')} onXlsx={() => exportXLSX(foods, 'dataset_bahan', 'Bahan')} />
        </div>
        {rows.length === 0 ? <EmptyState message={foods.length ? 'Tidak ada bahan yang cocok dengan pencarian.' : 'Dataset kosong. Tambah bahan atau impor file CSV/Excel.'} /> : (
          <div className="table-wrap"><table>
            <thead><tr><th>ID</th><th>Bahan</th><th>Kategori</th><th>Energi (kcal)</th><th>Protein (g)</th><th>Lemak (g)</th><th>Karbo (g)</th><th>Harga/kg</th><th>Sumber</th><th /></tr></thead>
            <tbody>{rows.map((f) => (
              <tr key={f.food_id}>
                <td>{f.food_id}</td><td>{f.nama_bahan}</td><td>{f.kategori}</td><td>{f.energi_kcal}</td><td>{f.protein_g}</td><td>{f.lemak_g}</td><td>{f.karbohidrat_g}</td>
                <td>{formatRupiah(f.harga)}</td>
                <td>{f.sumber_data.includes('DEMO') ? <span className="badge demo">DATA DEMO</span> : f.sumber_data}</td>
                <td className="actions">
                  <button className="icon-btn" aria-label={`Edit ${f.nama_bahan}`} onClick={() => setForm({ values: { ...f }, errors: {}, editingId: f.food_id })}><Pencil size={16} /></button>
                  <button className="icon-btn danger" aria-label={`Hapus ${f.nama_bahan}`} onClick={() => remove(f)}><Trash2 size={16} /></button>
                </td>
              </tr>))}</tbody>
          </table></div>)}
        <p className="muted small">Kolom impor: food_id, nama_bahan, kategori, energi_kcal, protein_g, lemak_g, karbohidrat_g, harga, sumber_data, tanggal_data (satuan opsional: "per 100 g" dan "per kg").</p>
      </Card>
      {form && (
        <Modal title={form.editingId ? 'Edit bahan' : 'Tambah bahan'} onClose={() => setForm(null)}
          footer={<><button className="btn ghost" onClick={() => setForm(null)}>Batal</button><button className="btn" onClick={save}>Simpan bahan</button></>}>
          <RecordForm fields={FIELDS} values={form.values} errors={form.errors} lockedFields={form.editingId ? ['food_id'] : []}
            onChange={(k, v) => setForm({ ...form, values: { ...form.values, [k]: v }, errors: { ...form.errors, [k]: undefined } })} />
        </Modal>)}
    </div>
  );
}
