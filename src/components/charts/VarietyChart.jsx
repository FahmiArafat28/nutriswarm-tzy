import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { COLORS, axisTick, axisLabel } from './chartKit.js';

// Frekuensi penggunaan tiap protein utama selama periode perencanaan.
export default function VarietyChart({ freq, height = 260 }) {
  const data = Object.entries(freq).map(([protein, hari]) => ({ protein, hari }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 12, left: 8, bottom: 0 }}>
        <CartesianGrid stroke={COLORS.grid} vertical={false} />
        <XAxis dataKey="protein" tick={axisTick} />
        <YAxis tick={axisTick} allowDecimals={false} label={axisLabel('Jumlah hari', { angle: -90, position: 'insideLeft', offset: 4 })} />
        <Tooltip formatter={(v) => `${v} hari`} />
        <Bar dataKey="hari" name="Jumlah hari" fill={COLORS.secondary} radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
