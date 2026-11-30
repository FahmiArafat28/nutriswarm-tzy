import { LayoutDashboard, Wheat, Users, UtensilsCrossed, Bird, ClipboardCheck, FlaskConical, History, Settings } from 'lucide-react';
export const navItems = [
  { to: '/', label: 'Dashboard', title: 'Dashboard NutriSwarm', icon: LayoutDashboard },
  { to: '/dataset', label: 'Dataset Bahan Makanan', title: 'Dataset Bahan Makanan', icon: Wheat },
  { to: '/profil', label: 'Profil Penerima', title: 'Profil Penerima', icon: Users },
  { to: '/kandidat', label: 'Kandidat Menu', title: 'Kandidat Menu', icon: UtensilsCrossed },
  { to: '/optimasi', label: 'Optimasi PSO', title: 'Optimasi PSO', icon: Bird },
  { to: '/hasil', label: 'Hasil Optimasi', title: 'Hasil Optimasi', icon: ClipboardCheck },
  { to: '/eksperimen', label: 'Eksperimen Algoritma', title: 'Eksperimen Algoritma', icon: FlaskConical },
  { to: '/riwayat', label: 'Riwayat Optimasi', title: 'Riwayat Optimasi', icon: History },
  { to: '/pengaturan', label: 'Pengaturan', title: 'Pengaturan', icon: Settings },
];
