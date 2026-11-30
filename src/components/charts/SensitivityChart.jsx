import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ErrorBar } from 'recharts';
import { COLORS, axisTick, axisLabel } from './chartKit.js';

// data: [{ nilai, rata, sd }] untuk satu parameter (swarm size, iterasi, w, c1, atau c2); dipasang di Tahap 6.
export default function SensitivityChart({ data, xLabel, height = 260 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 12, left: 8, bottom: 18 }}>
        <CartesianGrid stroke={COLORS.grid} />
        <XAxis dataKey="nilai" tick={axisTick} label={axisLabel(xLabel, { position: 'insideBottom', offset: -10 })} />
        <YAxis tick={axisTick} domain={['auto', 'auto']} tickFormatter={(v) => v.toFixed(3)} label={axisLabel('Best fitness (rata-rata)', { angle: -90, position: 'insideLeft', offset: 4 })} />
        <Tooltip formatter={(v) => Number(v).toFixed(4)} />
        <Line type="monotone" dataKey="rata" name="Rata-rata best fitness" stroke={COLORS.primary} strokeWidth={2}>
          <ErrorBar dataKey="sd" width={5} strokeWidth={1.5} stroke={COLORS.text} />
        </Line>
      </LineChart>
    </ResponsiveContainer>
  );
}
