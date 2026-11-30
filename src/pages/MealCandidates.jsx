import { useMemo, useState } from 'react';
import { Pencil, Trash2, Eye, Plus, Search } from 'lucide-react';
import Card from '../components/common/Card.jsx';
import Modal from '../components/common/Modal.jsx';
import Notice from '../components/common/Notice.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import Field from '../components/forms/Field.jsx';
import { useStored } from '../hooks/useStored.js';
import { KEYS } from '../services/storageService.js';
import { demoFoods } from '../data/demoFoods.js';
import { demoMenus } from '../data/demoMenus.js';
import { computeMenu, checkMenu, mainProtein } from '../services/menuService.js';
import { nutrientsOf } from '../services/nutritionService.js';
import { costOf } from '../services/costService.js';
import { validateMenu, toNum, CATEGORIES } from '../utils/validation.js';
import { formatRupiah } from '../utils/formatCurrency.js';

const nextId = (menus) => `M${String(Math.max(0, ...menus.map((m) => Number(m.menu_id.slice(1)) || 0)) + 1).padStart(3, '0')}`;
const fx = (n, d = 1) => Number(n).toFixed(d);

export default function MealCandidates() {
  const [foods] = useStored(KEYS.foods, demoFoods);
  const [menus, setMenus] = useStored(KEYS.menus, demoMenus);
  const [q, setQ] = useState(''); const [form, setForm] = useState(null); const [detail, setDetail] = useState(null); const [notice, setNotice] = useState(null);
  const byId = useMemo(() => new Map(foods.map((f) => [f.food_id, f])), [foods]);
  const rows = useMemo(() => menus.map((m) => ({ ...computeMenu(m, foods), ...checkMenu(m, foods) }))
    .filter((m) => m.nama_menu.toLowerCase().includes(q.toLowerCase()) || m.menu_id.toLowerCase().includes(q.toLowerCase())), [menus, foods, q]);

  const asItems = (v) => v.items.map((i) => [i.food_id, toNum(i.gram)]);
  const preview = form ? { items: asItems(form.values).filter(([id, g]) => byId.has(id) && Number.isFinite(g)) } : null;
  const pc = preview ? computeMenu(preview, foods) : null;
  const pcheck = form ? checkMenu({ items: asItems(form.values) }, foods) : null;

  const setItem = (idx, patch) => setForm({ ...form, errors: { ...form.errors, items: undefined }, values: { ...form.values, items: form.values.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)) } });

  function save() {
    const v = form.values; const errors = validateMenu(v, foods, menus, form.editingId);
    if (Object.keys(errors).length) return setForm({ ...form, errors });
    const items = asItems(v);
    const record = { menu_id: v.menu_id.trim(), nama_menu: v.nama_menu.trim() || items.map(([id]) => byId.get(id).nama_bahan).join(' + '), items, kategori_protein_utama: mainProtein(items, foods) };
    setMenus(form.editingId ? menus.map((m) => (m.menu_id === form.editingId ? record : m)) : [...menus, record]);
    const status = checkMenu(record, foods);
    setNotice({ type: status.lengkap ? 'success' : 'error', text: status.lengkap ? `Menu "${record.nama_menu}" tersimpan.` : `Menu "${record.nama_menu}" tersimpan tetapi belum lengkap dan tidak akan dipakai PSO.`, details: status.pesan });
    setForm(null);
  }
  function remove(m) {
    if (window.confirm(`Hapus menu ${m.menu_id}?`)) { setMenus(menus.filter((x) => x.menu_id !== m.menu_id)); setNotice({ type: 'success', text: 'Menu dihapus.' }); }
  }
  const openForm = (m) => setForm({ editingId: m?.menu_id || null, errors: {}, values: m
    ? { menu_id: m.menu_id, nama_menu: m.nama_menu, items: m.items.map(([food_id, gram]) => ({ food_id, gram })) }
    : { menu_id: nextId(menus), nama_menu: '', items: [{ food_id: '', gram: '' }] } });

  return (
    <div className="stack">
      <Notice notice={notice} onClose={() => setNotice(null)} />
      <Card title="Kandidat menu" subtitle="Nutrisi dan biaya dihitung dari bahan dan gramasi per porsi. Hanya menu berkomposisi lengkap yang boleh masuk PSO.">
        <div className="toolbar">
          <label className="search"><Search size={16} aria-hidden /><input placeholder="Cari menu" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Cari menu" /></label>
          <div className="btn-row"><button className="btn" onClick={() => openForm(null)}><Plus size={16} /> Tambah menu</button></div>
        </div>
        {rows.length === 0 ? <EmptyState message={menus.length ? 'Tidak ada menu yang cocok.' : 'Belum ada kandidat menu. Tambah menu baru.'} /> : (
          <div className="table-wrap"><table>
            <thead><tr><th>ID</th><th>Menu</th><th>Energi (kcal)</th><th>Protein (g)</th><th>Lemak (g)</th><th>Karbo (g)</th><th>Biaya/porsi</th><th>Protein utama</th><th>Status</th><th /></tr></thead>
            <tbody>{rows.map((m) => (
              <tr key={m.menu_id}>
                <td>{m.menu_id}</td><td>{m.nama_menu}</td><td>{fx(m.energi, 0)}</td><td>{fx(m.protein)}</td><td>{fx(m.lemak)}</td><td>{fx(m.karbohidrat)}</td><td>{formatRupiah(m.biaya)}</td><td>{m.kategori_protein_utama || '–'}</td>
                <td>{m.lengkap ? <span className="badge ok">Lengkap</span> : <span className="badge bad" title={m.pesan.join('; ')}>Tidak lengkap</span>}</td>
                <td className="actions">
                  <button className="icon-btn" aria-label={`Detail ${m.menu_id}`} onClick={() => setDetail(m)}><Eye size={16} /></button>
                  <button className="icon-btn" aria-label={`Edit ${m.menu_id}`} onClick={() => openForm(m)}><Pencil size={16} /></button>
                  <button className="icon-btn danger" aria-label={`Hapus ${m.menu_id}`} onClick={() => remove(m)}><Trash2 size={16} /></button>
                </td>
              </tr>))}</tbody>
          </table></div>)}
      </Card>

      {form && (
        <Modal wide title={form.editingId ? 'Edit kandidat menu' : 'Tambah kandidat menu'} onClose={() => setForm(null)}
          footer={<><button className="btn ghost" onClick={() => setForm(null)}>Batal</button><button className="btn" onClick={save}>Simpan menu</button></>}>
          <div className="form-grid">
            <Field f={{ name: 'menu_id', label: 'ID menu' }} value={form.values.menu_id} error={form.errors.menu_id} disabled={Boolean(form.editingId)} onChange={(k, v) => setForm({ ...form, values: { ...form.values, [k]: v }, errors: { ...form.errors, [k]: undefined } })} />
            <Field f={{ name: 'nama_menu', label: 'Nama menu (kosongkan untuk otomatis)' }} value={form.values.nama_menu} onChange={(k, v) => setForm({ ...form, values: { ...form.values, [k]: v } })} />
          </div>
          <h3 className="sub">Komposisi bahan</h3>
          {form.values.items.map((it, idx) => (
            <div className="item-row" key={idx}>
              <select aria-label="Bahan" value={it.food_id} onChange={(e) => setItem(idx, { food_id: e.target.value })}>
                <option value="">Pilih bahan</option>
                {CATEGORIES.map((c) => <optgroup key={c} label={c}>{foods.filter((f) => f.kategori === c).map((f) => <option key={f.food_id} value={f.food_id}>{f.nama_bahan}</option>)}</optgroup>)}
              </select>
              <input aria-label="Gramasi (g)" type="number" step="any" placeholder="Gram" value={it.gram} onChange={(e) => setItem(idx, { gram: e.target.value })} />
              <button className="icon-btn danger" aria-label="Hapus bahan" onClick={() => setForm({ ...form, values: { ...form.values, items: form.values.items.filter((_, i) => i !== idx) } })}><Trash2 size={16} /></button>
            </div>))}
          {form.errors.items && <span className="err">{form.errors.items}</span>}
          <button className="btn ghost" onClick={() => setForm({ ...form, values: { ...form.values, items: [...form.values.items, { food_id: '', gram: '' }] } })}><Plus size={16} /> Tambah bahan</button>
          <div className="preview">
            <strong>Perhitungan otomatis:</strong> {fx(pc.energi, 0)} kcal · protein {fx(pc.protein)} g · lemak {fx(pc.lemak)} g · karbohidrat {fx(pc.karbohidrat)} g · biaya {formatRupiah(pc.biaya)}
            <div className={pcheck.lengkap ? 'ok-text' : 'err'}>{pcheck.lengkap ? 'Komposisi lengkap.' : pcheck.pesan.join('; ')}</div>
          </div>
        </Modal>)}

      {detail && (
        <Modal wide title={`${detail.menu_id}: ${detail.nama_menu}`} onClose={() => setDetail(null)}>
          <div className="table-wrap"><table>
            <thead><tr><th>Bahan</th><th>Kategori</th><th>Gram</th><th>Energi</th><th>Protein</th><th>Lemak</th><th>Karbo</th><th>Biaya</th></tr></thead>
            <tbody>{detail.items.map(([id, g]) => {
              const f = byId.get(id); if (!f) return <tr key={id}><td colSpan={8}>Bahan {id} tidak ditemukan</td></tr>;
              const n = nutrientsOf(f, g);
              return <tr key={id}><td>{f.nama_bahan}</td><td>{f.kategori}</td><td>{g}</td><td>{fx(n.energi, 0)}</td><td>{fx(n.protein)}</td><td>{fx(n.lemak)}</td><td>{fx(n.karbohidrat)}</td><td>{formatRupiah(costOf(f, g))}</td></tr>;
            })}</tbody>
            <tfoot><tr><th colSpan={3}>Total</th><th>{fx(detail.energi, 0)}</th><th>{fx(detail.protein)}</th><th>{fx(detail.lemak)}</th><th>{fx(detail.karbohidrat)}</th><th>{formatRupiah(detail.biaya)}</th></tr></tfoot>
          </table></div>
          <p className="muted small">{detail.lengkap ? 'Komposisi lengkap.' : `Belum lengkap: ${detail.pesan.join('; ')}.`}</p>
        </Modal>)}
    </div>
  );
}
