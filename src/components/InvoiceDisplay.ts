/* ==========================================================================
   Komponen Tampilan Invoice - Pecel Lele Arshaka
   ========================================================================== */

import { Transaction } from '../types/transaction';

export function createInvoiceDisplay(container: HTMLElement): { render: (transaction: Transaction) => void } {
  const invoiceEl = document.createElement('div');
  invoiceEl.className = 'invoice-container glass-panel';
  container.appendChild(invoiceEl);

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
      second: '2-digit',
      hour12: false,
    });
  }

  function getOrderTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      'dine-in': 'Makan di Tempat',
      'takeaway': 'Bawa Pulang',
      'online': 'Pesanan Online (Manual)',
    };
    return labels[type] || type;
  }

  function getPaymentMethodLabel(method: string): string {
    const labels: Record<string, string> = {
      'cash': 'Tunai',
      'qris': 'QRIS',
      'transfer': 'Transfer Bank',
    };
    return labels[method] || method;
  }

  function getPaymentStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      'pending': 'Menunggu Verifikasi',
      'paid': 'Lunas',
      'verified': 'Terverifikasi',
      'failed': 'Gagal',
    };
    return labels[status] || status;
  }

  function render(transaction: Transaction): void {
    // Pemanggil kadang mengosongkan container (innerHTML = '') sebelum
    // render, yang ikut melepas invoiceEl dari DOM. Pasang kembali agar
    // invoice benar-benar terlihat.
    if (invoiceEl.parentElement !== container) {
      container.appendChild(invoiceEl);
    }
    const orderTypeLabel = getOrderTypeLabel(transaction.orderType);
    const paymentMethodLabel = getPaymentMethodLabel(transaction.paymentMethod);
    const paymentStatusLabel = getPaymentStatusLabel(transaction.paymentStatus);
    const dateTime = formatDateTime(transaction.createdAt);

    invoiceEl.innerHTML = `
      <div class="invoice-header">
        <div class="invoice-brand">
          <div class="invoice-brand-name">Pecel Lele<span class="invoice-brand-accent">Arshaka</span></div>
          <div class="invoice-brand-sub">Aplikasi Kasir Premium</div>
        </div>
        <div class="invoice-meta">
          <div class="invoice-meta-item">
            <span class="invoice-meta-label">Nomor Invoice</span>
            <span class="invoice-meta-value invoice-invoice-number">${transaction.invoiceNumber}</span>
          </div>
          <div class="invoice-meta-item">
            <span class="invoice-meta-label">Tanggal & Waktu</span>
            <span class="invoice-meta-value">${dateTime}</span>
          </div>
          <div class="invoice-meta-item">
            <span class="invoice-meta-label">Jenis Pesanan</span>
            <span class="invoice-meta-value">${orderTypeLabel}</span>
          </div>
        </div>
      </div>

      <div class="invoice-body">
        <table class="invoice-table">
          <thead>
            <tr>
              <th class="invoice-th-item">Item</th>
              <th class="invoice-th-qty">Qty</th>
              <th class="invoice-th-price">Harga Satuan</th>
              <th class="invoice-th-subtotal">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${transaction.items.map((item) => `
              <tr>
                <td class="invoice-td-item">${item.menuItemName}</td>
                <td class="invoice-td-qty">${item.quantity}</td>
                <td class="invoice-td-price">${formatCurrency(item.price)}</td>
                <td class="invoice-td-subtotal">${formatCurrency(item.subtotal)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="invoice-totals">
          <div class="invoice-total-row">
            <span class="invoice-total-label">Subtotal</span>
            <span class="invoice-total-value">${formatCurrency(transaction.subtotal)}</span>
          </div>
          ${transaction.paymentMethod === 'cash' ? `
          <div class="invoice-total-row">
            <span class="invoice-total-label">Tunai Diterima</span>
            <span class="invoice-total-value">${formatCurrency(transaction.cashReceived || 0)}</span>
          </div>
          <div class="invoice-total-row">
            <span class="invoice-total-label">Kembalian</span>
            <span class="invoice-total-value">${formatCurrency(transaction.change || 0)}</span>
          </div>
          ` : ''}
          <div class="invoice-total-row invoice-total-row-grand">
            <span class="invoice-total-label">Total Pembayaran</span>
            <span class="invoice-total-value">${formatCurrency(transaction.total)}</span>
          </div>
        </div>

        <div class="invoice-payment-info">
          <div class="invoice-payment-item">
            <span class="invoice-payment-label">Metode Pembayaran</span>
            <span class="invoice-payment-value">${paymentMethodLabel}</span>
          </div>
          <div class="invoice-payment-item">
            <span class="invoice-payment-label">Status Pembayaran</span>
            <span class="invoice-payment-value invoice-payment-status">${paymentStatusLabel}</span>
          </div>
        </div>
      </div>

      <div class="invoice-footer">
        <p class="invoice-footer-text">Terima kasih telah berkunjung ke Pecel Lele Arshaka</p>
        <p class="invoice-footer-note">Invoice ini dibuat secara lokal dan belum tersinkronkan ke database pusat.</p>
      </div>

      <div class="invoice-actions">
        <button class="invoice-btn-print" id="invoice-btn-print">Cetak Struk</button>
        <button class="invoice-btn-close" id="invoice-btn-close">Tutup</button>
      </div>
    `;

    const printBtn = invoiceEl.querySelector('#invoice-btn-print') as HTMLElement;
    const closeBtn = invoiceEl.querySelector('#invoice-btn-close') as HTMLElement;

    printBtn.addEventListener('click', () => {
      window.print();
    });

    closeBtn.addEventListener('click', () => {
      invoiceEl.innerHTML = '';
    });
  }

  return {
    render,
  };
}