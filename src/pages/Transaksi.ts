/* ==========================================================================
   Halaman Transaksi / Pembayaran - Pecel Lele Arshaka
   Halaman pembayaran full page yang dibuka setelah PAY dari halaman Kasir.
   ========================================================================== */

import { CartItem, MenuItem, OrderType, PaymentMethod, PaymentStatus, TransactionStatus } from '../types/transaction';
import { transactionService, getJakartaDateString, getNextSequenceNumber } from '../services/transaction-service';
import { getSession } from '../services/auth-service';
import { createInvoiceDisplay } from '../components/InvoiceDisplay';
import { router } from '../router';

export function createTransaksiPage(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'page-container transaksi-page';

  // ==================== STATE ====================
  let cartItems: CartItem[] = [];
  let orderType: OrderType = 'dine-in';
  let customerName = 'Walk-in Customer';
  let queueNumber = '';
  let actionType = 'dine-in';
  let ojolDriverName = '';
  let ojolCustomerName = '';
  let selectedPaymentMethod: PaymentMethod = 'cash';
  let cashReceived: number | undefined;
  let invoiceNumber = '';
  let transactionDate = '';
  let transactionTime = '';
  let cashierName = '';
  let isSaving = false;
  let lastTransaction: any = null;

  // ==================== HELPER FUNCTIONS ====================
  function getTotal(): number {
    return cartItems.reduce((sum, item) => sum + item.subtotal, 0);
  }

  function getItemCount(): number {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0);
  }

  function formatCurrency(amount: number): string {
    return `Rp ${amount.toLocaleString('id-ID')}`;
  }

  function getActionTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      'dine-in': 'Makan di Tempat',
      'takeaway': 'Take Away',
      'delivery': 'Delivery',
      'pickup-ojol': 'Pickup Ojol',
    };
    return labels[type] || type;
  }

  function getPaymentMethodLabel(method: PaymentMethod): string {
    const labels: Record<PaymentMethod, string> = {
      cash: 'Tunai',
      qris: 'QRIS',
      transfer: 'Transfer Bank',
    };
    return labels[method];
  }

  // ==================== RENDER ====================
  function render(): void {
    const total = getTotal();
    const itemCount = getItemCount();
    const change = cashReceived !== undefined && selectedPaymentMethod === 'cash' ? cashReceived - total : 0;

    el.innerHTML = `
      <div class="transaksi-header">
        <div class="transaksi-header-left">
          <h1 class="transaksi-title">TRANSAKSI</h1>
        </div>
        <div class="transaksi-header-center">
          <div class="transaksi-datetime">
            <span id="transaksi-date">${transactionDate}</span>
            <span id="transaksi-time">${transactionTime}</span>
          </div>
        </div>
        <div class="transaksi-header-right">
          <div class="transaksi-cashier">Kasir: ${cashierName}</div>
        </div>
      </div>

      <div class="transaksi-main">
        <!-- KIRI: INFORMASI & DETAIL PESANAN -->
        <section class="transaksi-info-area" aria-label="Informasi Transaksi">
          <!-- A. Informasi Transaksi -->
          <div class="transaksi-info-card glass-panel">
            <h2 class="transaksi-section-title">Informasi Pesanan</h2>
            <div class="transaksi-info-grid">
              <div class="transaksi-info-field">
                <label class="transaksi-info-label">Invoice</label>
                <span class="transaksi-info-value" id="transaksi-invoice">${invoiceNumber}</span>
              </div>
              <div class="transaksi-info-field">
                <label class="transaksi-info-label">Tanggal</label>
                <span class="transaksi-info-value">${transactionDate}</span>
              </div>
              <div class="transaksi-info-field">
                <label class="transaksi-info-label">Waktu</label>
                <span class="transaksi-info-value">${transactionTime}</span>
              </div>
              <div class="transaksi-info-field">
                <label class="transaksi-info-label">Kasir</label>
                <span class="transaksi-info-value">${cashierName}</span>
              </div>
              <div class="transaksi-info-field">
                <label class="transaksi-info-label">Pelanggan</label>
                <span class="transaksi-info-value">${customerName}</span>
              </div>
              <div class="transaksi-info-field">
                <label class="transaksi-info-label">Antrean</label>
                <span class="transaksi-info-value">${queueNumber || '-'}</span>
              </div>
              <div class="transaksi-info-field">
                <label class="transaksi-info-label">Jenis Pesanan</label>
                <span class="transaksi-info-value">${getActionTypeLabel(actionType)}</span>
              </div>
              ${actionType === 'pickup-ojol' ? `
                <div class="transaksi-info-field">
                  <label class="transaksi-info-label">Nama Ojol / Platform</label>
                  <span class="transaksi-info-value">${ojolDriverName || '-'}</span>
                </div>
                <div class="transaksi-info-field">
                  <label class="transaksi-info-label">Nama Customer</label>
                  <span class="transaksi-info-value">${ojolCustomerName || '-'}</span>
                </div>
              ` : ''}
            </div>
          </div>

          <!-- B. Rincian Pesanan -->
          <div class="transaksi-order-card glass-panel">
            <h2 class="transaksi-section-title">Rincian Pesanan</h2>
            <div class="transaksi-order-items" id="transaksi-order-items">
              ${cartItems.length === 0
                ? '<div class="transaksi-empty">Keranjang kosong</div>'
                : cartItems.map((item) => `
                    <div class="transaksi-order-item glass-card">
                      <div class="transaksi-order-item-info">
                        <div class="transaksi-order-item-name">${item.menuItem.name}</div>
                        <div class="transaksi-order-item-price">${formatCurrency(item.menuItem.price)} x ${item.quantity}</div>
                      </div>
                      <div class="transaksi-order-item-subtotal">${formatCurrency(item.subtotal)}</div>
                    </div>
                  `).join('')}
            </div>
            <div class="transaksi-order-totals">
              <div class="transaksi-total-row">
                <span class="transaksi-total-label">Total Item (${itemCount})</span>
                <span class="transaksi-total-value">${formatCurrency(total)}</span>
              </div>
              <div class="transaksi-total-row transaksi-total-grand">
                <span class="transaksi-total-label">Total Harga</span>
                <span class="transaksi-total-value">${formatCurrency(total)}</span>
              </div>
            </div>
          </div>
        </section>

        <!-- KANAN: METODE PEMBAYARAN & AKSI -->
        <aside class="transaksi-payment-area" aria-label="Area Pembayaran">
          <!-- Metode Pembayaran -->
          <div class="transaksi-payment-card glass-panel">
            <h2 class="transaksi-section-title">Metode Pembayaran</h2>
            <div class="transaksi-payment-options" id="transaksi-payment-options">
              <label class="transaksi-payment-option ${selectedPaymentMethod === 'cash' ? 'selected' : ''}" data-method="cash">
                <input type="radio" name="paymentMethod" value="cash" ${selectedPaymentMethod === 'cash' ? 'checked' : ''}>
                <span class="transaksi-payment-option-icon">💵</span>
                <span class="transaksi-payment-option-label">Tunai</span>
              </label>
              <label class="transaksi-payment-option ${selectedPaymentMethod === 'qris' ? 'selected' : ''}" data-method="qris">
                <input type="radio" name="paymentMethod" value="qris" ${selectedPaymentMethod === 'qris' ? 'checked' : ''}>
                <span class="transaksi-payment-option-icon">📱</span>
                <span class="transaksi-payment-option-label">QRIS</span>
              </label>
              <label class="transaksi-payment-option ${selectedPaymentMethod === 'transfer' ? 'selected' : ''}" data-method="transfer">
                <input type="radio" name="paymentMethod" value="transfer" ${selectedPaymentMethod === 'transfer' ? 'checked' : ''}>
                <span class="transaksi-payment-option-icon">🏦</span>
                <span class="transaksi-payment-option-label">Transfer Bank</span>
              </label>
            </div>

            <!-- Tunai Input -->
            <div class="transaksi-cash-section ${selectedPaymentMethod !== 'cash' ? 'hidden' : ''}" id="transaksi-cash-section">
              <div class="transaksi-cash-input-group">
                <label class="transaksi-cash-label">Jumlah Uang Diterima</label>
                <input
                  type="number"
                  class="transaksi-cash-input glass-input"
                  id="transaksi-cash-received"
                  placeholder="0"
                  min="0"
                  step="1000"
                  value="${cashReceived !== undefined ? cashReceived : ''}"
                />
              </div>
              <div class="transaksi-cash-calculation">
                <div class="transaksi-cash-row">
                  <span class="transaksi-cash-row-label">Total</span>
                  <span class="transaksi-cash-row-value">${formatCurrency(total)}</span>
                </div>
                <div class="transaksi-cash-row">
                  <span class="transaksi-cash-row-label">Diterima</span>
                  <span class="transaksi-cash-row-value">${cashReceived !== undefined ? formatCurrency(cashReceived) : 'Rp 0'}</span>
                </div>
                <div class="transaksi-cash-row transaksi-cash-row-change">
                  <span class="transaksi-cash-row-label">Kembalian</span>
                  <span class="transaksi-cash-row-value">${change >= 0 ? formatCurrency(change) : '<span style="color:var(--color-error)">Kurang</span>'}</span>
                </div>
              </div>
              <div id="transaksi-cash-feedback" class="transaksi-cash-feedback"></div>
            </div>

            <!-- Non-cash info -->
            <div class="transaksi-non-cash-section ${selectedPaymentMethod === 'cash' ? 'hidden' : ''}" id="transaksi-non-cash-section">
              <div class="transaksi-payment-status-info">
                <span class="transaksi-payment-status-badge transaksi-status-pending">Menunggu Verifikasi</span>
                <p class="transaksi-payment-status-text">Pembayaran melalui <span id="transaksi-non-cash-method">${getPaymentMethodLabel(selectedPaymentMethod)}</span> akan diverifikasi secara manual.</p>
              </div>
            </div>
          </div>

          <!-- Tombol Aksi -->
          <div class="transaksi-action-card glass-panel">
            <div class="transaksi-action-buttons">
              <button class="transaksi-btn-cancel glass-btn" id="transaksi-btn-cancel" ${isSaving ? 'disabled' : ''}>
                <span class="transaksi-action-icon">❌</span>
                <span class="transaksi-action-label">CANCEL</span>
              </button>
              <button class="transaksi-btn-save btn-primary" id="transaksi-btn-save" ${cartItems.length === 0 || isSaving ? 'disabled' : ''}>
                ${isSaving ? 'Menyimpan...' : 'SAVE'}
              </button>
            </div>
          </div>
        </aside>
      </div>

      <!-- Modal Cetak Resit -->
      <div class="transaksi-print-modal" id="transaksi-print-modal" style="display: none;">
        <div class="transaksi-print-backdrop" id="transaksi-print-backdrop"></div>
        <div class="transaksi-print-dialog glass-modal">
          <div class="transaksi-print-header">
            <h2 class="transaksi-print-title">Cetak Struk?</h2>
            <p class="transaksi-print-subtitle">Transaksi telah disimpan. Apakah Anda ingin mencetak struk transaksi ini?</p>
          </div>
          <div class="transaksi-print-footer">
            <button class="transaksi-btn-no glass-btn" id="transaksi-btn-print-no">NO</button>
            <button class="transaksi-btn-yes btn-primary" id="transaksi-btn-print-yes">YES</button>
          </div>
        </div>
      </div>

      <!-- Container invoice untuk cetak -->
      <div class="transaksi-invoice-container" id="transaksi-invoice-container" style="display: none;"></div>
    `;

    // ==================== EVENT LISTENERS ====================
    // Payment method selection
    el.querySelectorAll('.transaksi-payment-option').forEach((option) => {
      option.addEventListener('click', () => {
        const method = option.getAttribute('data-method') as PaymentMethod;
        selectedPaymentMethod = method;
        cashReceived = undefined;
        render();
      });
    });

    // Cash received input
    const cashReceivedInput = el.querySelector('#transaksi-cash-received') as HTMLInputElement;
    if (cashReceivedInput) {
      cashReceivedInput.addEventListener('input', () => {
        const value = parseFloat(cashReceivedInput.value);
        cashReceived = isNaN(value) ? undefined : value;
        render();
      });
    }

    // CANCEL button
    const cancelBtn = el.querySelector('#transaksi-btn-cancel') as HTMLButtonElement;
    cancelBtn.addEventListener('click', () => {
      if (confirm('Batalkan transaksi ini? Kembali ke halaman Kasir tanpa menyimpan.')) {
        router.navigate('kasir');
      }
    });

    // SAVE button
    const saveBtn = el.querySelector('#transaksi-btn-save') as HTMLButtonElement;
    saveBtn.addEventListener('click', async () => {
      await handleSave();
    });

    // Print modal buttons
    const printModal = el.querySelector('#transaksi-print-modal') as HTMLElement;
    const printBackdrop = el.querySelector('#transaksi-print-backdrop') as HTMLElement;
    const printNoBtn = el.querySelector('#transaksi-btn-print-no') as HTMLButtonElement;
    const printYesBtn = el.querySelector('#transaksi-btn-print-yes') as HTMLButtonElement;

    printNoBtn.addEventListener('click', () => {
      printModal.style.display = 'none';
      router.navigate('kasir');
    });

    printYesBtn.addEventListener('click', () => {
      printReceipt();
      printModal.style.display = 'none';
      router.navigate('kasir');
    });

    printBackdrop.addEventListener('click', () => {
      printModal.style.display = 'none';
      router.navigate('kasir');
    });
  }

  // ==================== HANDLE SAVE ====================
  async function handleSave(): Promise<void> {
    if (cartItems.length === 0) {
      alert('Keranjang kosong, tidak ada item untuk disimpan');
      return;
    }

    // Validasi pembayaran tunai
    if (selectedPaymentMethod === 'cash') {
      const total = getTotal();
      if (cashReceived === undefined || cashReceived < total) {
        alert('Jumlah uang diterima tidak mencukupi');
        return;
      }
    }

    // Cek duplikat invoice
    if (invoiceNumber) {
      const existingTx = await transactionService.getTransactionByInvoice(invoiceNumber);
      if (existingTx) {
        alert(`Invoice ${invoiceNumber} sudah ada. Silakan buat transaksi baru.`);
        return;
      }
    }

    isSaving = true;
    render();

    try {
      // Generate invoice number jika belum ada (format: PLA-DDMMYY-XXXX)
      if (!invoiceNumber) {
        invoiceNumber = await generateInvoiceNumberForSave();
      }

      // Simpan transaksi ke IndexedDB
      const transaction = await transactionService.saveTransaction({
        items: cartItems,
        orderType,
        paymentMethod: selectedPaymentMethod,
        cashReceived,
      });

      // Simpan data transaksi untuk cetak
      lastTransaction = {
        ...transaction,
        invoiceNumber,
        orderType,
        customerName,
        queueNumber,
        actionType,
        ojolDriverName,
        ojolCustomerName,
        cashierName,
      };

      // Tampilkan modal cetak
      const printModal = el.querySelector('#transaksi-print-modal') as HTMLElement;
      printModal.style.display = 'flex';
    } catch (error) {
      console.error('Gagal menyimpan transaksi:', error);
      alert('Gagal menyimpan transaksi: ' + (error as Error).message);
    } finally {
      isSaving = false;
      render();
    }
  }

  async function generateInvoiceNumberForSave(): Promise<string> {
    const date = getJakartaDateString();
    const sequence = await getNextSequenceNumber(date);
    const seqStr = sequence.toString().padStart(4, '0');
    const dateStr = date.replace(/-/g, '').substring(2); // DDMMYY
    return `PLA-${dateStr}-${seqStr}`;
  }

  // ==================== CETAK RESIT ====================
  function printReceipt(): void {
    if (!lastTransaction) return;

    const invoiceContainer = el.querySelector('#transaksi-invoice-container') as HTMLElement;
    const invoiceDisplay = createInvoiceDisplay(invoiceContainer);
    invoiceDisplay.render(lastTransaction);

    // Print
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Resit ${lastTransaction.invoiceNumber}</title>
          <style>
            body { font-family: monospace; font-size: 12px; padding: 20px; width: 300px; margin: 0; }
            .invoice-header { text-align: center; margin-bottom: 10px; }
            .invoice-header h2 { margin: 0; font-size: 16px; }
            .invoice-header p { margin: 2px 0; font-size: 11px; }
            .invoice-divider { border-top: 1px dashed #000; margin: 10px 0; }
            .invoice-items { margin: 10px 0; }
            .invoice-item { display: flex; justify-content: space-between; margin: 4px 0; }
            .invoice-item-name { font-size: 11px; }
            .invoice-item-qty { margin: 0 5px; }
            .invoice-totals { margin-top: 10px; }
            .invoice-total-row { display: flex; justify-content: space-between; margin: 4px 0; }
            .invoice-total-grand { font-weight: bold; border-top: 1px solid #000; padding-top: 5px; margin-top: 5px; }
            .invoice-payment { margin-top: 10px; font-size: 11px; }
            .invoice-footer { text-align: center; margin-top: 15px; font-size: 10px; }
            @media print { body { width: auto; } }
          </style>
        </head>
        <body onload="window.print(); window.onafterprint = () => window.close();">
          ${invoiceContainer.innerHTML}
        </body>
        </html>
      `);
      printWindow.document.close();
    }
  }

  // ==================== INITIALIZE ====================
  // Ambil data dari sessionStorage yang dikirim dari halaman Kasir
  const savedData = sessionStorage.getItem('transaksi_data');
  if (savedData) {
    try {
      const data = JSON.parse(savedData);
      cartItems = data.cartItems || data.orderItems || [];
      orderType = data.orderType || 'dine-in';
      customerName = data.customerName || 'Walk-in Customer';
      queueNumber = data.queueNumber || '';
      actionType = data.actionType || 'dine-in';
      ojolDriverName = data.ojolDriverName || '';
      ojolCustomerName = data.ojolCustomerName || '';
      transactionDate = data.transactionDate || '';
      transactionTime = data.transactionTime || '';
      cashierName = data.cashierName || '';
    } catch (e) {
      console.error('Gagal memuat data transaksi:', e);
    }
    sessionStorage.removeItem('transaksi_data');
  } else {
    // Jika tidak ada data, kembali ke Kasir
    router.navigate('kasir');
    return el;
  }

  // Ambil nama kasir dari session
  const session = getSession();
  if (session && !cashierName) {
    cashierName = session.name || session.user || 'Kasir';
  }

  // Inisialisasi tanggal/waktu jika belum ada
  if (!transactionDate || !transactionTime) {
    const now = new Date();
    transactionDate = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(now);
    transactionTime = new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(now);
  }

  render();
  return el;
}