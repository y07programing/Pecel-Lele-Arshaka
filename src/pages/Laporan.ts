/* ==========================================================================
   Halaman Laporan - Pecel Lele Arshaka
   ========================================================================== */

import { transactionService } from '../services/transaction-service';
import { Transaction } from '../types/transaction';

export function createLaporanPage(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'page-container';

  async function render() {
    try {
      const [transactions, summary] = await Promise.all([
        transactionService.getAllTransactions(),
        transactionService.getSummary()
      ]);

      const today = new Date().toISOString().split('T')[0];
      const todayTx = transactions.filter(t => t.createdAt.startsWith(today));
      const cash = todayTx.filter(t => t.paymentMethod === 'cash').reduce((s,t) => s + t.total, 0);
      const nonCash = todayTx.filter(t => t.paymentMethod !== 'cash').reduce((s,t) => s + t.total, 0);

      el.innerHTML = `
        <div class="page-header">
          <h1 class="page-title">Laporan</h1>
          <p class="page-subtitle">Laporan penjualan dan transaksi</p>
        </div>

        <div class="grid grid-cols-1" style="margin-bottom: var(--space-4);">
          <div class="card">
            <div class="card-header">
              <h2 class="card-title">Ringkasan Hari Ini</h2>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:var(--space-3);">
              <div><strong>Jumlah Transaksi:</strong> ${todayTx.length}</div>
              <div><strong>Total Penjualan:</strong> Rp ${todayTx.reduce((s,t)=>s+t.total,0).toLocaleString('id-ID')}</div>
              <div><strong>Tunai:</strong> Rp ${cash.toLocaleString('id-ID')}</div>
              <div><strong>Non-Tunai:</strong> Rp ${nonCash.toLocaleString('id-ID')}</div>
            </div>
          </div>
        </div>

        <div class="card" style="margin-bottom: var(--space-4);">
          <div class="card-header">
            <h2 class="card-title">Semua Transaksi</h2>
          </div>
          <div style="overflow-x:auto;">
            <table style="width:100%;border-collapse:collapse;">
              <thead>
                <tr style="background:var(--color-bg-surface);">
                  <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">No. Invoice</th>
                  <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Tanggal</th>
                  <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Tipe Pesanan</th>
                  <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Metode</th>
                  <th style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Total</th>
                  <th style="text-align:center;padding:var(--space-2);border:1px solid var(--color-border);">Status</th>
                </tr>
              </thead>
              <tbody>
                ${transactions.length === 0 ? `<tr><td colspan="6" style="padding:var(--space-4);text-align:center;">Belum ada transaksi</td></tr>` : transactions.slice(0, 100).map(t => `
                  <tr>
                    <td style="padding:var(--space-2);border:1px solid var(--color-border);">${t.invoiceNumber}</td>
                    <td style="padding:var(--space-2);border:1px solid var(--color-border);">${new Date(t.createdAt).toLocaleString('id-ID')}</td>
                    <td style="padding:var(--space-2);border:1px solid var(--color-border);">${t.orderType === 'dine-in' ? 'Makan di Sini' : t.orderType === 'takeaway' ? 'Take Away' : 'Online'}</td>
                    <td style="padding:var(--space-2);border:1px solid var(--color-border);">${t.paymentMethod === 'cash' ? 'Tunai' : t.paymentMethod === 'qris' ? 'QRIS' : 'Transfer'}</td>
                    <td style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Rp ${t.total.toLocaleString('id-ID')}</td>
                    <td style="text-align:center;padding:var(--space-2);border:1px solid var(--color-border);">${t.status === 'completed' ? 'Selesai' : t.status}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } catch (e) {
      el.innerHTML = `<div class="page-header"><h1 class="page-title">Laporan</h1></div><div class="card"><p>Gagal memuat laporan</p></div>`;
    }
  }

  render();
  return el;
}