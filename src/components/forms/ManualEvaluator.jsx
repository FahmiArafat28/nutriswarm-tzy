import { useState } from 'react';
import Card from '../common/Card.jsx';
import SolutionDetails from '../tables/SolutionDetails.jsx';
import { describeSolution, DAYS } from '../../services/fitnessService.js';

// Uji manual: pilih menu tiap hari dan lihat fitness serta rinciannya (untuk memeriksa hitungan).
export default function ManualEvaluator({ ctx }) {
  const [pick, setPick] = useState([0, 1, 2, 3, 4]);
  const X = DAYS.slice(0, ctx.hari).map((_, i) => Math.min(pick[i] ?? i, ctx.pool.length - 1));
  const res = describeSolution(X, ctx);
  return (<>
    <Card title="Evaluator manual" subtitle="Pilih menu tiap hari untuk menguji fungsi fitness tanpa menjalankan PSO.">
      <div className="day-grid">
        {DAYS.slice(0, ctx.hari).map((d, i) => (
          <div className="field" key={d}>
            <label htmlFor={`day-${i}`}>{d}</label>
            <select id={`day-${i}`} value={X[i]} onChange={(e) => setPick(DAYS.map((_, j) => (j === i ? Number(e.target.value) : pick[j] ?? j)))}>
              {ctx.pool.map((m, idx) => <option key={m.menu_id} value={idx}>{m.menu_id} {m.nama_menu}</option>)}
            </select>
          </div>))}
      </div>
    </Card>
    <SolutionDetails res={res} weights={ctx.weights} title="Hasil evaluasi manual" />
  </>);
}
