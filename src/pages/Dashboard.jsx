import { useMemo } from 'react';
import { Wheat, UtensilsCrossed, Users, Bird, Target, Wallet } from 'lucide-react';
import Card from '../components/common/Card.jsx';
import StatCard from '../components/common/StatCard.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import BarCard from '../components/charts/BarCard.jsx';
import LineCard from '../components/charts/LineCard.jsx';
import { loadOrSeed, load, KEYS } from '../services/storageService.js';
import { demoFoods } from '../data/demoFoods.js';
import { demoProfiles } from '../data/demoProfiles.js';
import { demoMenus } from '../data/demoMenus.js';
import { computeAllMenus } from '../services/menuService.js';
import { formatRupiah } from '../utils/formatCurrency.js';

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'];

export default function Dashboard() {
  const { foods, profiles, menus, history } = useMemo(() => ({
    foods: loadOrSeed(KEYS.foods, demoFoods),
    profiles: loadOrSeed(KEYS.profiles, demoProfiles),
    menus: loadOrSeed(KEYS.menus, demoMenus),
    history: load(KEYS.history, []),
  }), []);

  const computed = useMemo(() => computeAllMenus(menus, foods), [menus, foods]);
  const last = history[history.length - 1];

  // Nutrisi & biaya kandidat menu dihitung dari komposisi bahan.
  const menuChart = computed.map((m) => ({ nama: m.menu_id, energi: Math.round(m.energi), biaya: Math.round(m.biaya) }));
  const dailyCost = last ? last.hasil.hari.map((h, i) => ({ hari: DAYS[i], biaya: Math.round(h.biaya) })) : [];
  const proteinRep = last ? Object.entries(last.hasil.frekuensiProtein || {}).map(([k, v]) => ({ protein: k, jumlah: v })) : [];
  const fitnessHist = last ? (last.hasil.riwayatFitness || []).map((f, i) => ({ iterasi: i + 1, fitness: f })) : [];

  return (
    <div className="stack">
      <p className="muted">Overview of MBG menu optimization and nutritional planning.</p>

      <div className="grid stats">
        <StatCard icon={Wheat} label="Total bahan makanan" value={foods.length} hint="Termasuk data demo" />
        <StatCard icon={UtensilsCrossed} label="Total kandidat menu" value={menus.length} />
        <StatCard icon={Users} label="Total profil penerima" value={profiles.length} />
        <StatCard icon={Bird} label="Optimasi dijalankan" value={history.length} />
        <StatCard icon={Target} label="Best fitness terakhir" value={last ? last.hasil.bestFitness.toFixed(4) : '–'} />
        <StatCard icon={Wallet} label="Biaya per porsi (terakhir)" value={last ? formatRupiah(last.hasil.biayaPerPorsi) : '–'} />
      </div>

      <div className="grid two">
        <Card title="Nutrisi kandidat menu" subtitle="Energi (kcal) per porsi, dihitung dari komposisi bahan">
          <BarCard data={menuChart} xKey="nama" bars={[{ key: 'energi', name: 'Energi (kcal)', color: '#244C3A' }]} yLabel="kcal" />
        </Card>
        <Card title="Biaya kandidat menu" subtitle="Rupiah per porsi">
          <BarCard data={menuChart} xKey="nama" bars={[{ key: 'biaya', name: 'Biaya (Rp)', color: '#D9A441' }]} yLabel="Rp" />
        </Card>
        <Card title="Biaya menu lima hari" subtitle="Dari hasil optimasi terakhir">
          {last ? <BarCard data={dailyCost} xKey="hari" bars={[{ key: 'biaya', name: 'Biaya (Rp)', color: '#3F7657' }]} yLabel="Rp" />
            : <EmptyState message="Belum ada hasil optimasi." actionTo="/optimasi" actionLabel="Jalankan optimasi" />}
        </Card>
        <Card title="Pengulangan protein utama" subtitle="Dari hasil optimasi terakhir">
          {last ? <BarCard data={proteinRep} xKey="protein" bars={[{ key: 'jumlah', name: 'Jumlah hari', color: '#438B62' }]} yLabel="hari" />
            : <EmptyState message="Belum ada hasil optimasi." />}
        </Card>
        <Card title="Riwayat fitness terbaik" subtitle="Konvergensi optimasi terakhir" className="span-2">
          {last ? <LineCard data={fitnessHist} xKey="iterasi" yKey="fitness" xLabel="Iterasi" yLabel="Best fitness" />
            : <EmptyState message="Grafik muncul setelah optimasi pertama selesai." actionTo="/optimasi" actionLabel="Buka halaman optimasi" />}
        </Card>
      </div>

      <Card title="Optimasi terbaru">
        {history.length === 0 ? <EmptyState message="Belum ada riwayat optimasi." /> : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Tanggal</th><th>Profil</th><th>Anggaran</th><th>Fitness terbaik</th><th>Biaya/porsi</th><th>Status</th></tr></thead>
              <tbody>
                {[...history].reverse().slice(0, 5).map((h) => (
                  <tr key={h.id}>
                    <td>{new Date(h.tanggal).toLocaleString('id-ID')}</td>
                    <td>{h.profilNama}</td>
                    <td>{formatRupiah(h.anggaran)}</td>
                    <td>{h.hasil.bestFitness.toFixed(4)}</td>
                    <td>{formatRupiah(h.hasil.biayaPerPorsi)}</td>
                    <td>{h.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
