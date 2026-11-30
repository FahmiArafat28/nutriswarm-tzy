import { useRef } from 'react';
import { Plus, Upload, Download } from 'lucide-react';
// Tombol Tambah / Impor / Ekspor yang dipakai bersama oleh halaman dataset dan profil.
export default function ImportExportButtons({ onAdd, onImport, onCsv, onXlsx, addLabel }) {
  const ref = useRef();
  return (
    <div className="btn-row">
      <button className="btn" onClick={onAdd}><Plus size={16} /> {addLabel}</button>
      <button className="btn ghost" onClick={() => ref.current.click()}><Upload size={16} /> Impor</button>
      <input ref={ref} type="file" accept=".csv,.xlsx,.xls" hidden onChange={onImport} />
      <button className="btn ghost" onClick={onCsv}><Download size={16} /> CSV</button>
      <button className="btn ghost" onClick={onXlsx}><Download size={16} /> Excel</button>
    </div>
  );
}
