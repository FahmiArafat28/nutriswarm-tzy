import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { COLORS, axisTick, axisLabel } from './chartKit.js';

// Kurva konvergensi: fitness terbaik (gBest) dan rata-rata fitness swarm tiap iterasi.
export default function ConvergenceChart({ best, avg, height = 280 }) {
  const data = best.map((b, i) => ({ iterasi: i + 1, terbaik: b, rata: avg?.[i] }));
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 12, left: 8, bottom: 18 }}>
        <CartesianGrid stroke={COLORS.grid} />
        <XAxis dataKey="iterasi" tick={axisTick} label={axisLabel('Iterasi', { position: 'insideBottom', offset: -10 })} />
        <YAxis tick={axisTick} domain={['auto', 'auto']} tickFormatter={(v) => v.toFixed(3)} label={axisLabel('Fitness (lebih kecil lebih baik)', { angle: -90, position: 'insideLeft', offset: 4 })} />
        <Tooltip formatter={(v) => Number(v).toFixed(4)} labelFormatter={(l) => `Iterasi ${l}`} />
        <Legend verticalAlign="top" height={28} />
        <Line type="monotone" dataKey="terbaik" name="Best fitness (gBest)" stroke={COLORS.primary} strokeWidth={2} dot={false} />
        {avg && <Line type="monotone" dataKey="rata" name="Rata-rata swarm" stroke={COLORS.accent} strokeWidth={1.5} strokeDasharray="4 3" dot={false} />}
      </LineChart>
    </ResponsiveContainer>
  );
}
