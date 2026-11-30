import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';

export default function BarCard({ data, xKey, bars, yLabel, height = 240 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="#E4EAE3" vertical={false} />
        <XAxis dataKey={xKey} tick={{ fontSize: 12, fill: '#778176' }} />
        <YAxis tick={{ fontSize: 12, fill: '#778176' }} label={{ value: yLabel, angle: -90, position: 'insideLeft', fontSize: 12, fill: '#778176' }} />
        <Tooltip />
        {bars.length > 1 && <Legend />}
        {bars.map((b) => <Bar key={b.key} dataKey={b.key} name={b.name} fill={b.color} radius={[3, 3, 0, 0]} />)}
      </BarChart>
    </ResponsiveContainer>
  );
}
