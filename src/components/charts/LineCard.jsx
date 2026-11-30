import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function LineCard({ data, xKey, yKey, xLabel, yLabel, height = 240 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 16 }}>
        <CartesianGrid stroke="#E4EAE3" />
        <XAxis dataKey={xKey} tick={{ fontSize: 12, fill: '#778176' }} label={{ value: xLabel, position: 'insideBottom', offset: -8, fontSize: 12, fill: '#778176' }} />
        <YAxis tick={{ fontSize: 12, fill: '#778176' }} label={{ value: yLabel, angle: -90, position: 'insideLeft', fontSize: 12, fill: '#778176' }} />
        <Tooltip />
        <Line type="monotone" dataKey={yKey} stroke="#244C3A" strokeWidth={2} dot={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
