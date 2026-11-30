import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ErrorBar } from 'recharts';
import { COLORS, axisTick, axisLabel } from './chartKit.js';

// data: [{ nama, rata, sd }] hasil eksekusi nyata tiap algoritma (dipasang di halaman Eksperimen, Tahap 6).
export default function AlgorithmComparisonChart({ data, yLabel = 'Best fitness (lebih kecil lebih baik)', height = 280 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 12, left: 8, bottom: 0 }}>
        <CartesianGrid stroke={COLORS.grid} vertical={false} />
        <XAxis dataKey="nama" tick={axisTick} />
        <YAxis tick={axisTick} label={axisLabel(yLabel, { angle: -90, position: 'insideLeft', offset: 4 })} />
        <Tooltip formatter={(v) => Number(v).toFixed(4)} />
        <Bar dataKey="rata" name="Rata-rata" fill={COLORS.primary} radius={[3, 3, 0, 0]}>
          <ErrorBar dataKey="sd" width={5} strokeWidth={2} stroke={COLORS.text} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
