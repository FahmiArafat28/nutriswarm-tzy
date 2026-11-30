import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine, Legend } from 'recharts';
import { COLORS, axisTick, axisLabel } from './chartKit.js';
import { formatRupiah } from '../../utils/formatCurrency.js';

export default function DailyCostChart({ rows, budget, height = 260 }) {
  const data = rows.map((r) => ({ hari: r.hari, biaya: Math.round(r.biaya) }));
  const top = Math.max(budget, ...data.map((d) => d.biaya)) * 1.15;
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 12, left: 8, bottom: 0 }}>
        <CartesianGrid stroke={COLORS.grid} vertical={false} />
        <XAxis dataKey="hari" tick={axisTick} />
        <YAxis tick={axisTick} domain={[0, top]} tickFormatter={(v) => `${Math.round(v / 1000)}rb`} label={axisLabel('Rupiah per porsi (rb = ribu)', { angle: -90, position: 'insideLeft', offset: 4 })} />
        <Tooltip formatter={(v) => formatRupiah(v)} />
        <Legend verticalAlign="top" height={28} />
        <Bar dataKey="biaya" name="Biaya menu" fill={COLORS.secondary} radius={[3, 3, 0, 0]} />
        <ReferenceLine y={budget} stroke={COLORS.danger} strokeDasharray="5 4" label={{ value: 'Anggaran', fill: COLORS.danger, fontSize: 12, position: 'insideTopRight' }} />
      </BarChart>
    </ResponsiveContainer>
  );
}
