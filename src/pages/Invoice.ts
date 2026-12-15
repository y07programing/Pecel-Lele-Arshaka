/* ==========================================================================
   Halaman Invoice - Pecel Lele Arshaka
   ========================================================================== */

import { Transaction } from '../types/transaction';
import { createInvoiceDisplay } from '../components/InvoiceDisplay';
import { transactionService } from '../services/transaction-service';

export function createInvoicePage(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'page-container invoice-page';

  el.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">Invoice</h1>
      <p class="page-subtitle">Lihat dan cetak invoice transaksi</p>
    </div>

    <div class="invoice-search">
      <input type="text" id="invoice-search" placeholder="Cari nomor invoice..." class="invoice-search-input">
      <button class="invoice-search-btn" id="invoice-search-btn">Cari</button>
    </div>

    <div class="invoice-view-container" id="invoice-view-container">
      <!-- Invoice akan ditampilkan di sini -->
    </div>
  `;

  const searchInput = el.querySelector('#invoice-search') as HTMLInputElement;
  const searchBtn = el.querySelector('#invoice-search-btn') as HTMLElement;
  const viewContainer = el.querySelector('#invoice-view-container') as HTMLElement;

  const invoice = createInvoiceDisplay(viewContainer);

  async function searchInvoice(): Promise<void> {
    const query = searchInput.value.trim();
    if (!query) return;

    try {
      const transaction = await transactionService.getTransactionByInvoice(query);
      if (transaction) {
        invoice.render(transaction);
      } else {
        viewContainer.innerHTML = `
          <div class="invoice-not-found">
            <span class="invoice-not-found-icon">🔍</span>
            <h2 class="invoice-not-found-title">Invoice Tidak Ditemukan</h2>
            <p class="invoice-not-found-text">Tidak ada transaksi dengan nomor invoice "${query}".</p>
          </div>
        `;
      }
    } catch (error) {
      viewContainer.innerHTML = `
        <div class="invoice-error">
          <span class="invoice-error-icon">⚠️</span>
          <h2 class="invoice-error-title">Gagal Mencari Invoice</h2>
          <p class="invoice-error-text">${error instanceof Error ? error.message : 'Terjadi kesalahan'}</p>
        </div>
      `;
    }
  }

  searchBtn.addEventListener('click', searchInvoice);
  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchInvoice();
  });

  return el;
}