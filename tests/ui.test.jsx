import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, within } from '@testing-library/react';
import { HashRouter } from 'react-router-dom';
import App from '../src/App.jsx';

globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
const go = (name) => fireEvent.click(screen.getByRole('link', { name }));
const h1 = (name) => screen.findByRole('heading', { level: 1, name });
const setup = () => render(<HashRouter><App /></HashRouter>);

beforeEach(() => { cleanup(); localStorage.clear(); window.location.hash = '#/'; window.confirm = vi.fn(() => true); vi.spyOn(console, 'error').mockImplementation(() => {}); });

describe('navigasi', () => {
  it('semua 9 halaman dapat dibuka tanpa error', async () => {
    setup(); await h1('Dashboard NutriSwarm');
    for (const [link, title] of [['Dataset Bahan Makanan', 'Dataset Bahan Makanan'], ['Profil Penerima', 'Profil Penerima'], ['Kandidat Menu', 'Kandidat Menu'], ['Optimasi PSO', 'Optimasi PSO'],
      ['Hasil Optimasi', 'Hasil Optimasi'], ['Eksperimen Algoritma', 'Eksperimen Algoritma'], ['Riwayat Optimasi', 'Riwayat Optimasi'], ['Pengaturan', 'Pengaturan']]) {
      go(link); await h1(title);
    }
  });
  it('sidebar dapat diperkecil dan diperluas', async () => {
    setup(); fireEvent.click(screen.getByRole('button', { name: 'Perkecil sidebar' }));
    expect(screen.getByRole('button', { name: 'Perluas sidebar' })).toBeTruthy();
  });
});

describe('CRUD dataset', () => {
  it('validasi menolak form kosong, lalu tambah dan hapus bahan', async () => {
    setup(); go('Dataset Bahan Makanan'); await h1('Dataset Bahan Makanan');
    fireEvent.click(screen.getByRole('button', { name: /Tambah bahan/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Simpan bahan' }));
    expect(await screen.findByText('ID wajib diisi')).toBeTruthy();
    const fill = { 'ID bahan': 'F100', 'Nama bahan': 'Bahan Uji', 'Energi (kcal / 100 g)': '100', 'Protein (g / 100 g)': '5', 'Lemak (g / 100 g)': '2', 'Karbohidrat (g / 100 g)': '15', 'Harga (Rp / kg)': '12000' };
    for (const [l, v] of Object.entries(fill)) fireEvent.change(screen.getByLabelText(l), { target: { value: v } });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan bahan' }));
    expect(await screen.findByText('Bahan "Bahan Uji" tersimpan.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Hapus Bahan Uji' }));
    expect(await screen.findByText('Bahan dihapus.')).toBeTruthy();
  });
  it('bahan yang dipakai menu tidak dapat dihapus', async () => {
    setup(); go('Dataset Bahan Makanan'); await h1('Dataset Bahan Makanan');
    fireEvent.click(screen.getByRole('button', { name: 'Hapus Nasi putih' }));
    expect(await screen.findByText(/dipakai di \d+ kandidat menu/)).toBeTruthy();
  });
});

describe('alur optimasi', () => {
  it('jalankan PSO, lihat hasil, riwayat, bandingkan, dan dashboard terisi', async () => {
    setup(); go('Optimasi PSO'); await h1('Optimasi PSO');
    fireEvent.change(screen.getByLabelText('Swarm size'), { target: { value: '10' } });
    fireEvent.change(screen.getByLabelText('Maximum iteration'), { target: { value: '15' } });
    const run = () => fireEvent.click(screen.getByRole('button', { name: /Jalankan optimasi/ }));
    run(); expect(await screen.findByText('Ringkasan proses PSO', {}, { timeout: 15000 })).toBeTruthy();
    expect(JSON.parse(localStorage.getItem('nutriswarm:v2:history'))).toHaveLength(1);
    await new Promise((r) => setTimeout(r, 50)); run();
    await vi.waitFor(() => expect(JSON.parse(localStorage.getItem('nutriswarm:v2:history'))).toHaveLength(2), { timeout: 15000 });
    go('Hasil Optimasi'); await h1('Hasil Optimasi');
    expect(await screen.findByText('Solusi terbaik yang ditemukan')).toBeTruthy();
    expect(screen.getByText('Kurva konvergensi')).toBeTruthy();
    go('Riwayat Optimasi'); await h1('Riwayat Optimasi');
    const boxes = screen.getAllByRole('checkbox'); expect(boxes).toHaveLength(2);
    fireEvent.click(boxes[0]); fireEvent.click(boxes[1]);
    fireEvent.click(screen.getByRole('button', { name: /Bandingkan/ }));
    expect(await screen.findByText('Perbandingan hasil')).toBeTruthy();
    fireEvent.keyDown(window, { key: 'Escape' });
    fireEvent.click(screen.getAllByRole('button', { name: 'Hapus hasil' })[0]);
    expect(await screen.findByText('Riwayat dihapus.')).toBeTruthy();
    go('Dashboard'); await h1('Dashboard NutriSwarm');
    expect(within(screen.getByText('Optimasi dijalankan').parentElement).getByText('1')).toBeTruthy();
  });
  it('validasi konfigurasi menonaktifkan tombol jalankan', async () => {
    setup(); go('Optimasi PSO'); await h1('Optimasi PSO');
    fireEvent.change(screen.getByLabelText('Swarm size'), { target: { value: '1' } });
    expect(await screen.findByText('Swarm size bilangan bulat ≥ 2')).toBeTruthy();
    expect(screen.getByRole('button', { name: /Jalankan optimasi/ }).disabled).toBe(true);
  });
});

describe('eksperimen dan pengaturan', () => {
  it('perbandingan algoritma dan uji parameter menampilkan hasil', async () => {
    setup(); go('Eksperimen Algoritma'); await h1('Eksperimen Algoritma');
    fireEvent.change(screen.getByLabelText('Jumlah ulangan (seed berbeda)'), { target: { value: '2' } });
    fireEvent.change(screen.getByLabelText('Swarm size'), { target: { value: '10' } });
    fireEvent.change(screen.getByLabelText('Iterasi'), { target: { value: '10' } });
    fireEvent.click(screen.getByRole('button', { name: /Bandingkan algoritma/ }));
    expect(await screen.findByRole('cell', { name: 'Greedy' }, { timeout: 20000 })).toBeTruthy();
    expect(screen.getByRole('cell', { name: 'Random Search' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: /Jalankan uji parameter/ }));
    expect(await screen.findByText('Uji parameter: Swarm size', {}, { timeout: 20000 })).toBeTruthy();
  });
  it('pengaturan tersimpan dan dipakai halaman optimasi', async () => {
    setup(); go('Pengaturan'); await h1('Pengaturan');
    fireEvent.change(screen.getByLabelText('Jumlah hari default (1–5)'), { target: { value: '3' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan pengaturan' }));
    expect(await screen.findByText('Pengaturan tersimpan.')).toBeTruthy();
    go('Optimasi PSO'); await h1('Optimasi PSO');
    expect(screen.getByLabelText('Jumlah hari (Senin dst.)').value).toBe('3');
  });
  it('pengaturan menolak bobot tidak valid', async () => {
    setup(); go('Pengaturan'); await h1('Pengaturan');
    fireEvent.change(screen.getByLabelText('Bobot nutrisi'), { target: { value: '-1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Simpan pengaturan' }));
    expect(await screen.findByText('Angka ≥ 0')).toBeTruthy();
  });
});
