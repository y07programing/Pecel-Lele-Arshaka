/* ==========================================================================
   Halaman Laporan Penjualan dan Settlement perbulan - Pecel Lele Arshaka
   ========================================================================== */

import { Transaction } from '../types/transaction';
import { transactionService } from '../services/transaction-service';

export function createLaporanPenjualanPage(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'page-container laporan-penjualan-page';

  el.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">Laporan Penjualan</h1>
      <p class="page-subtitle">Settlement dan laporan penjualan perbulan</p>
    </div>

    <div class="laporan-controls">
      <div class="laporan-period-selector">
        <label class="laporan-period-label">Bulan:</label>
        <select id="laporan-month" class="laporan-month-select">
          <option value="">Semua Bulan</option>
        </select>
      </div>
      <div class="laporan-summary-cards">
        <div class="summary-card glass-card">
          <div class="summary-card-value" id="summary-total-transactions">0</div>
          <div class="summary-card-label">Total Transaksi</div>
        </div>
        <div class="summary-card glass-card">
          <div class="summary-card-value" id="summary-total-revenue">Rp 0</div>
          <div class="summary-card-label">Total Pendapatan</div>
        </div>
        <div class="summary-card glass-card">
          <div class="summary-card-value" id="summary-total-cash">Rp 0</div>
          <div class="summary-card-label">Tunai</div>
        </div>
        <div class="summary-card glass-card">
          <div class="summary-card-value" id="summary-total-qris">Rp 0</div>
          <div class="summary-card-label">QRIS</div>
        </div>
        <div class="summary-card glass-card">
          <div class="summary-card-value" id="summary-total-transfer">Rp 0</div>
          <div class="summary-card-label">Transfer</div>
        </div>
      </div>
    </div>

    <div class="laporan-monthly-table-container">
      <table class="laporan-monthly-table">
        <thead>
          <tr>
            <th class="glass-card">Bulan</th>
            <th class="glass-card">Transaksi</th>
            <th class="glass-card">Pendapatan</th>
            <th class="glass-card">Tunai</th>
            <th class="glass-card">QRIS</th>
            <th class="glass-card">Transfer</th>
            <th class="glass-card">Status</th>
          </tr>
        </thead>
        <tbody id="laporan-monthly-tbody">
          <!-- Data akan diisi di sini -->
        </tbody>
      </table>
    </div>

    <div class="laporan-empty" id="laporan-empty" style="display: none;">
      <span class="laporan-empty-icon">📊</span>
      <h2 class="laporan-empty-title">Belum Ada Data Penjualan</h2>
      <p class="laporan-empty-text">Belum ada transaksi yang tersimpan. Mulai transaksi baru dari halaman Kasir.</p>
    </div>
  `;

  const monthSelect = el.querySelector('#laporan-month') as HTMLSelectElement;
  const tbody = el.querySelector('#laporan-monthly-tbody') as HTMLElement;
  const emptyEl = el.querySelector('#laporan-empty') as HTMLElement;

  // Summary elements
  const summaryEls: Record<string, HTMLElement> = {
    'total-transactions': el.querySelector('#summary-total-transactions') as HTMLElement,
    'total-revenue': el.querySelector('#summary-total-revenue') as HTMLElement,
    'total-cash': el.querySelector('#summary-total-cash') as HTMLElement,
    'total-qris': el.querySelector('#summary-total-qris') as HTMLElement,
    'total-transfer': el.querySelector('#summary-total-transfer') as HTMLElement,
  };

  let transactions: Transaction[] = [];

  function formatCurrency(amount: number): string {
    return `Rp ${amount.toLocaleString('id-ID')}`;
  }

  function getMonthName(month: number): string {
    const names = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
    ];
    return names[month];
  }

  function populateMonthSelect(): void {
    const months: string[] = [];
    const seen = new Set<string>();

    transactions.forEach((t) => {
      const date = new Date(t.createdAt);
      const yearMonth = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (!seen.has(yearMonth)) {
        seen.add(yearMonth);
        const monthName = getMonthName(date.getMonth());
        months.push(`${yearMonth}|${monthName} ${date.getFullYear()}`);
      }
    });

    months.sort().reverse();

    monthSelect.innerHTML = '<option value="">Semua Bulan</option>' +
      months.map((m) => {
        const [ym, label] = m.split('|');
        return `<option value="${ym}">${label}</option>`;
      }).join('');
  }

  function filterByMonth(transactions: Transaction[], yearMonth: string): Transaction[] {
    if (!yearMonth) return transactions;
    return transactions.filter((t) => {
      const date = new Date(t.createdAt);
      const ym = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      return ym === yearMonth;
    });
  }

  function calculateSummary(filtered: Transaction[]): {
    totalTransactions: number;
    totalRevenue: number;
    totalCash: number;
    totalQris: number;
    totalTransfer: number;
  } {
    return filtered.reduce(
      (acc, t) => {
        acc.totalTransactions++;
        acc.totalRevenue += t.total;
        if (t.paymentMethod === 'cash') acc.totalCash += t.total;
        if (t.paymentMethod === 'qris') acc.totalQris += t.total;
        if (t.paymentMethod === 'transfer') acc.totalTransfer += t.total;
        return acc;
      },
      {
        totalTransactions: 0,
        totalRevenue: 0,
        totalCash: 0,
        totalQris: 0,
        totalTransfer: 0,
      }
    );
  }

  function renderSummary(summary: {
    totalTransactions: number;
    totalRevenue: number;
    totalCash: number;
    totalQris: number;
    totalTransfer: number;
  }): void {
    summaryEls['total-transactions'].textContent = summary.totalTransactions.toString();
    summaryEls['total-revenue'].textContent = formatCurrency(summary.totalRevenue);
    summaryEls['total-cash'].textContent = formatCurrency(summary.totalCash);
    summaryEls['total-qris'].textContent = formatCurrency(summary.totalQris);
    summaryEls['total-transfer'].textContent = formatCurrency(summary.totalTransfer);
  }

  function renderMonthlyTable(filtered: Transaction[]): void {
    // Group by month
    const monthlyMap: Record<string, Transaction[]> = {};

    filtered.forEach((t) => {
      const date = new Date(t.createdAt);
      const ym = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      if (!monthlyMap[ym]) monthlyMap[ym] = [];
      monthlyMap[ym].push(t);
    });

    const sortedMonths = Object.keys(monthlyMap).sort().reverse();

    if (sortedMonths.length === 0) {
      tbody.innerHTML = '';
      return;
    }

    tbody.innerHTML = sortedMonths.map((ym) => {
      const monthTransactions = monthlyMap[ym];
      const summary = calculateSummary(monthTransactions);
      const date = new Date(monthTransactions[0].createdAt);
      const monthName = getMonthName(date.getMonth());
      const year = date.getFullYear();

      // Determine status
      let statusText = 'Aktif';
      let statusClass = 'status-active';
      if (summary.totalTransactions === 0) {
        statusText = 'Tidak Aktif';
        statusClass = 'status-inactive';
      }

      return `
        <tr>
          <td class="glass-card">${monthName} ${year}</td>
          <td class="glass-card">${summary.totalTransactions}</td>
          <td class="glass-card">${formatCurrency(summary.totalRevenue)}</td>
          <td class="glass-card">${formatCurrency(summary.totalCash)}</td>
          <td class="glass-card">${formatCurrency(summary.totalQris)}</td>
          <td class="glass-card">${formatCurrency(summary.totalTransfer)}</td>
          <td class="glass-card">
            <span class="status-badge ${statusClass}">${statusText}</span>
          </td>
        </tr>
      `;
    }).join('');
  }

  async function loadTransactions(): Promise<void> {
    try {
      transactions = await transactionService.getAllTransactions();
      transactions.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      populateMonthSelect();
      renderList();
    } catch (error) {
      console.error('Gagal memuat transaksi:', error);
    }
  }

  function renderList(): void {
    const selectedMonth = monthSelect.value;
    const filtered = filterByMonth(transactions, selectedMonth);

    if (filtered.length === 0) {
      emptyEl.style.display = 'block';
      tbody.innerHTML = '';
      renderSummary({
        totalTransactions: 0,
        totalRevenue: 0,
        totalCash: 0,
        totalQris: 0,
        totalTransfer: 0,
      });
    } else {
      emptyEl.style.display = 'none';
      const summary = calculateSummary(filtered);
      renderSummary(summary);
      renderMonthlyTable(filtered);
    }
  }

  monthSelect.addEventListener('change', renderList);

  // Initial load
  loadTransactions();

  return el;
}