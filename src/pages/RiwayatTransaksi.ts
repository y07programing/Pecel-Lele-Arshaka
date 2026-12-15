/* ==========================================================================
   Halaman Riwayat Transaksi - Pecel Lele Arshaka
   ========================================================================== */

import { Transaction } from '../types/transaction';
import { transactionService, getJakartaDateString } from '../services/transaction-service';
import { createInvoiceDisplay } from '../components/InvoiceDisplay';

export function createRiwayatPage(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'page-container riwayat-page';

  el.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">Riwayat Transaksi</h1>
      <p class="page-subtitle">Lihat transaksi yang tersimpan secara lokal</p>
    </div>

    <div class="riwayat-controls">
      <div class="riwayat-search">
        <input type="text" id="riwayat-search" placeholder="Cari nomor invoice atau nama menu..." class="riwayat-search-input">
      </div>
      <div class="riwayat-date-filter">
        <label class="riwayat-date-label">Tanggal:</label>
        <input type="date" id="riwayat-date" class="riwayat-date-input">
      </div>
      <button class="riwayat-refresh-btn" id="riwayat-refresh">Muat Ulang</button>
    </div>

    <div class="riwayat-empty" id="riwayat-empty" style="display: none;">
      <span class="riwayat-empty-icon">📭</span>
      <h2 class="riwayat-empty-title">Belum Ada Transaksi</h2>
      <p class="riwayat-empty-text">Belum ada transaksi yang tersimpan. Mulai transaksi baru dari halaman Kasir.</p>
    </div>

    <div class="riwayat-list-container" id="riwayat-list-container">
      <!-- Transaksi akan ditampilkan di sini -->
    </div>

    <div class="riwayat-detail-container" id="riwayat-detail-container" style="display: none;">
      <!-- Detail transaksi akan ditampilkan di sini -->
    </div>
  `;

  const searchInput = el.querySelector('#riwayat-search') as HTMLInputElement;
  const dateInput = el.querySelector('#riwayat-date') as HTMLInputElement;
  const refreshBtn = el.querySelector('#riwayat-refresh') as HTMLElement;
  const emptyEl = el.querySelector('#riwayat-empty') as HTMLElement;
  const listContainer = el.querySelector('#riwayat-list-container') as HTMLElement;
  const detailContainer = el.querySelector('#riwayat-detail-container') as HTMLElement;

  const invoice = createInvoiceDisplay(detailContainer);

  let transactions: Transaction[] = [];

  function formatCurrency(amount: number): string {
    return `Rp ${amount.toLocaleString('id-ID')}`;
  }

  function formatDateTime(isoString: string): string {
    return new Date(isoString).toLocaleString('id-ID', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  }

  function getPaymentStatusBadge(status: string): string {
    const labels: Record<string, string> = {
      'pending': 'Menunggu Verifikasi',
      'paid': 'Lunas',
      'verified': 'Terverifikasi',
      'failed': 'Gagal',
    };
    return labels[status] || status;
  }

  async function loadTransactions(): Promise<void> {
    try {
      transactions = await transactionService.getAllTransactions();
      renderList();
    } catch (error) {
      listContainer.innerHTML = `
        <div class="riwayat-error">
          <span class="riwayat-error-icon">⚠️</span>
          <h2 class="riwayat-error-title">Gagal Memuat Transaksi</h2>
          <p class="riwayat-error-text">${error instanceof Error ? error.message : 'Terjadi kesalahan'}</p>
        </div>
      `;
    }
  }

  function renderList(): void {
    let filtered = [...transactions];

    // Filter by search
    const search = searchInput.value.toLowerCase().trim();
    if (search) {
      filtered = filtered.filter(
        (t) =>
          t.invoiceNumber.toLowerCase().includes(search) ||
          t.items.some((item) => item.menuItemName.toLowerCase().includes(search))
      );
    }

    // Filter by date (tanggal Jakarta, bukan prefix UTC dari createdAt)
    const date = dateInput.value.trim();
    if (date) {
      filtered = filtered.filter((t) => getJakartaDateString(t.createdAt) === date);
    }

    if (filtered.length === 0) {
      emptyEl.style.display = 'block';
      listContainer.innerHTML = '';
    } else {
      emptyEl.style.display = 'none';
      listContainer.innerHTML = filtered.map((t) => `
        <div class="riwayat-item" data-id="${t.id}">
          <div class="riwayat-item-header">
            <span class="riwayat-item-invoice">${t.invoiceNumber}</span>
            <span class="riwayat-item-date">${formatDateTime(t.createdAt)}</span>
          </div>
          <div class="riwayat-item-info">
            <span class="riwayat-item-payment">${getPaymentMethodLabel(t.paymentMethod)}</span>
            <span class="riwayat-item-status status-${t.paymentStatus}">${getPaymentStatusBadge(t.paymentStatus)}</span>
          </div>
          <div class="riwayat-item-total">
            <span class="riwayat-item-total-label">Total</span>
            <span class="riwayat-item-total-value">${formatCurrency(t.total)}</span>
          </div>
          <button class="riwayat-item-view" data-id="${t.id}">Lihat Detail</button>
        </div>
      `).join('');

      listContainer.querySelectorAll('.riwayat-item-view').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          const target = e.target as HTMLElement;
          const id = target.getAttribute('data-id')!;
          showDetail(id);
        });
      });
    }
  }

  function getPaymentMethodLabel(method: string): string {
    const labels: Record<string, string> = {
      'cash': 'Tunai',
      'qris': 'QRIS',
      'transfer': 'Transfer Bank',
    };
    return labels[method] || method;
  }

  async function showDetail(id: string): Promise<void> {
    try {
      const transaction = await transactionService.getTransactionById(id);
      if (transaction) {
        listContainer.style.display = 'none';
        emptyEl.style.display = 'none';
        detailContainer.style.display = 'block';
        invoice.render(transaction);
      }
    } catch (error) {
      alert('Gagal memuat detail transaksi');
    }
  }

  function hideDetail(): void {
    detailContainer.style.display = 'none';
    detailContainer.innerHTML = '';
    listContainer.style.display = 'block';
    renderList();
  }

  // Event listeners
  searchInput.addEventListener('input', renderList);
  dateInput.addEventListener('change', renderList);
  refreshBtn.addEventListener('click', loadTransactions);

  detailContainer.addEventListener('click', (e) => {
    if (e.target === detailContainer) {
      hideDetail();
    }
  });

  // Initial load
  loadTransactions();

  return el;
}