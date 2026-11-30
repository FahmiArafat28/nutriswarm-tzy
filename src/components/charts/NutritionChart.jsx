import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { COLORS, axisTick, axisLabel } from './chartKit.js';

// Target vs rata-rata aktual per hari. Energi (kcal) dan makronutrien (g) dipisah karena skalanya berbeda.
export default function NutritionChart({ target, aktual, height = 260 }) {
  const energi = [{ nama: 'Energi', target: target.energi, aktual: aktual.energi }];
  const makro = ['protein', 'lemak', 'karbohidrat'].map((k) => ({ nama: k[0].toUpperCase() + k.slice(1), target: target[k], aktual: aktual[k] }));
  const chart = (data, unit, flex) => (
    <div style={{ flex, minWidth: 0 }}>
      <ResponsiveContainer width="100%" height={height}>
        <BarChart data={data} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
          <CartesianGrid stroke={COLORS.grid} vertical={false} />
          <XAxis dataKey="nama" tick={axisTick} />
          <YAxis tick={axisTick} label={axisLabel(unit, { angle: -90, position: 'insideLeft', offset: 4 })} />
          <Tooltip formatter={(v) => `${Number(v).toFixed(1)} ${unit}`} />
          <Legend verticalAlign="top" height={28} />
          <Bar dataKey="target" name="Target" fill={COLORS.accent} radius={[3, 3, 0, 0]} />
          <Bar dataKey="aktual" name="Aktual (rata-rata/hari)" fill={COLORS.primary} radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
  return <div className="chart-pair">{chart(energi, 'kcal', 1)}{chart(makro, 'gram', 2)}</div>;
}
