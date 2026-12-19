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
  let invoiceNumber = ''; // Akan di-generate saat SAVE
  let transactionDate = '';
  let transactionTime = '';
  let cashierName = '';
  let isSaving = false;
  let lastTransaction: any = null;
  let saveLock = false; // Perlindungan double-click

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

  // ==================== KEYPAD POPUP ====================
  function openPaymentKeypad(
    currentValue: number | undefined,
    onResult: (value: number | undefined) => void
  ): void {
    // Hapus popup lama jika ada (cari di document.body, bukan di el)
    const existing = document.querySelector('.transaksi-keypad-popup');
    if (existing) existing.remove();

    const displayValue = currentValue !== undefined ? formatCurrency(currentValue) : 'Rp 0';

    const popup = document.createElement('div');
    popup.className = 'transaksi-keypad-popup';
    popup.innerHTML = `
      <div class="transaksi-keypad-backdrop"></div>
      <div class="transaksi-keypad-dialog glass-modal">
        <div class="transaksi-keypad-header">
          <h2 class="transaksi-keypad-title">Masukkan Nominal</h2>
          <div class="transaksi-keypad-display" id="transaksi-keypad-display">${displayValue}</div>
        </div>
        <div class="transaksi-keypad-body">
          <div class="transaksi-keypad-grid">
            <button class="transaksi-keypad-btn" data-digit="7">7</button>
            <button class="transaksi-keypad-btn" data-digit="8">8</button>
            <button class="transaksi-keypad-btn" data-digit="9">9</button>
            <button class="transaksi-keypad-btn" data-digit="4">4</button>
            <button class="transaksi-keypad-btn" data-digit="5">5</button>
            <button class="transaksi-keypad-btn" data-digit="6">6</button>
            <button class="transaksi-keypad-btn" data-digit="1">1</button>
            <button class="transaksi-keypad-btn" data-digit="2">2</button>
            <button class="transaksi-keypad-btn" data-digit="3">3</button>
            <button class="transaksi-keypad-btn transaksi-keypad-btn-wide" data-action="000">000</button>
            <button class="transaksi-keypad-btn" data-digit="0">0</button>
            <button class="transaksi-keypad-btn transaksi-keypad-btn-backspace" data-action="backspace">←</button>
          </div>
        </div>
        <div class="transaksi-keypad-footer">
          <button class="transaksi-keypad-btn-clear glass-btn" id="transaksi-keypad-clear">Clear</button>
          <button class="transaksi-keypad-btn-cancel glass-btn" id="transaksi-keypad-cancel">Batal</button>
          <button class="transaksi-keypad-btn-done btn-primary" id="transaksi-keypad-done">Selesai</button>
        </div>
      </div>
    `;

    // Mount keypad ke document.body agar tidak terclipping oleh .app-main / .page-container
    document.body.appendChild(popup);

    const displayEl = popup.querySelector('#transaksi-keypad-display') as HTMLElement;
    let currentDigits = currentValue !== undefined ? Math.round(currentValue).toString() : '';

    function updateDisplay(): void {
      const val = currentDigits === '' ? 0 : parseInt(currentDigits, 10);
      displayEl.textContent = formatCurrency(val);
    }

    // Digit buttons
    popup.querySelectorAll('.transaksi-keypad-btn[data-digit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const digit = btn.getAttribute('data-digit')!;
        if (currentDigits.length < 12) {
          currentDigits += digit;
          updateDisplay();
        }
      });
    });

    // 000 button
    const btn000 = popup.querySelector('.transaksi-keypad-btn[data-action="000"]') as HTMLButtonElement;
    btn000.addEventListener('click', () => {
      if (currentDigits.length < 10) {
        currentDigits += '000';
        updateDisplay();
      }
    });

    // Backspace
    const btnBackspace = popup.querySelector('.transaksi-keypad-btn-backspace') as HTMLButtonElement;
    btnBackspace.addEventListener('click', () => {
      currentDigits = currentDigits.slice(0, -1);
      updateDisplay();
    });

    // Clear
    const btnClear = popup.querySelector('#transaksi-keypad-clear') as HTMLButtonElement;
    btnClear.addEventListener('click', () => {
      currentDigits = '';
      updateDisplay();
    });

    // Cancel — tutup tanpa menyimpan
    const btnCancel = popup.querySelector('#transaksi-keypad-cancel') as HTMLButtonElement;
    btnCancel.addEventListener('click', () => {
      popup.remove();
    });

    // Done — simpan nilai ke onResult
    const btnDone = popup.querySelector('#transaksi-keypad-done') as HTMLButtonElement;
    btnDone.addEventListener('click', () => {
      const val = currentDigits === '' ? undefined : parseInt(currentDigits, 10);
      onResult(val);
      popup.remove();
    });

    // Backdrop click — tutup tanpa menyimpan (bukan auto-confirm)
    const backdrop = popup.querySelector('.transaksi-keypad-backdrop') as HTMLElement;
    backdrop.addEventListener('click', () => {
      popup.remove();
    });

    updateDisplay();
  }

  // ==================== KONFIRMASI TRANSAKSI POPUP ====================
  function showConfirmPopup(
    onSave: () => void,
    onCancel: () => void,
    onEdit: () => void
  ): void {
    // Hapus popup lama jika ada (cari di document.body, bukan di el)
    const existing = document.querySelector('.transaksi-confirm-popup');
    if (existing) existing.remove();

    const total = getTotal();
    const change = selectedPaymentMethod === 'cash' && cashReceived !== undefined ? cashReceived - total : 0;

    const popup = document.createElement('div');
    popup.className = 'transaksi-confirm-popup';
    popup.innerHTML = `
      <div class="transaksi-confirm-backdrop"></div>
      <div class="transaksi-confirm-dialog glass-modal">
        <div class="transaksi-confirm-header">
          <h2 class="transaksi-confirm-title">Konfirmasi Transaksi</h2>
        </div>
        <div class="transaksi-confirm-body">
          <div class="transaksi-confirm-field">
            <label class="transaksi-confirm-label">Nama Pelanggan</label>
            <span class="transaksi-confirm-value">${customerName}</span>
          </div>
          <div class="transaksi-confirm-field">
            <label class="transaksi-confirm-label">Metode Pembayaran</label>
            <span class="transaksi-confirm-value">${getPaymentMethodLabel(selectedPaymentMethod)}</span>
          </div>
          <div class="transaksi-confirm-field">
            <label class="transaksi-confirm-label">Nominal</label>
            <span class="transaksi-confirm-value">${selectedPaymentMethod === 'cash' && cashReceived !== undefined ? formatCurrency(cashReceived) : formatCurrency(total)}</span>
          </div>
          <div class="transaksi-confirm-field">
            <label class="transaksi-confirm-label">Jenis Pesanan</label>
            <span class="transaksi-confirm-value">${getActionTypeLabel(actionType)}</span>
          </div>
          <div class="transaksi-confirm-field transaksi-confirm-field-total">
            <label class="transaksi-confirm-label">Total Belanja</label>
            <span class="transaksi-confirm-value">${formatCurrency(total)}</span>
          </div>
          ${selectedPaymentMethod === 'cash' ? `
          <div class="transaksi-confirm-field transaksi-confirm-field-change">
            <label class="transaksi-confirm-label">Kembalian</label>
            <span class="transaksi-confirm-value">${change >= 0 ? formatCurrency(change) : 'Rp 0'}</span>
          </div>
          ` : ''}
          <div class="transaksi-confirm-field">
            <label class="transaksi-confirm-label">Invoice</label>
            <span class="transaksi-confirm-value" style="font-family: monospace;">${invoiceNumber || '(akan di-generate saat simpan)'}</span>
          </div>
          <div class="transaksi-confirm-field">
            <label class="transaksi-confirm-label">Antrean</label>
            <span class="transaksi-confirm-value">${queueNumber || '-'}</span>
          </div>
          <div class="transaksi-confirm-field">
            <label class="transaksi-confirm-label">Total Item</label>
            <span class="transaksi-confirm-value">${getItemCount()}</span>
          </div>
        </div>
        <div class="transaksi-confirm-footer">
          <button class="transaksi-confirm-btn-edit glass-btn" id="transaksi-confirm-edit">EDIT</button>
          <button class="transaksi-confirm-btn-cancel glass-btn" id="transaksi-confirm-cancel">CANCEL</button>
          <button class="transaksi-confirm-btn-save btn-primary" id="transaksi-confirm-save">SAVE</button>
        </div>
      </div>
    `;

    // Mount konfirmasi ke document.body agar tidak terclipping oleh .app-main / .page-container
    document.body.appendChild(popup);

    const btnEdit = popup.querySelector('#transaksi-confirm-edit') as HTMLButtonElement;
    const btnCancel = popup.querySelector('#transaksi-confirm-cancel') as HTMLButtonElement;
    const btnSave = popup.querySelector('#transaksi-confirm-save') as HTMLButtonElement;

    btnEdit.addEventListener('click', () => {
      popup.remove();
      onEdit();
    });

    btnCancel.addEventListener('click', () => {
      popup.remove();
      onCancel();
    });

    btnSave.addEventListener('click', () => {
      popup.remove();
      onSave();
    });

    const backdrop = popup.querySelector('.transaksi-confirm-backdrop') as HTMLElement;
    backdrop.addEventListener('click', () => {
      popup.remove();
      onCancel();
    });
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
                <div class="transaksi-cash-input-wrapper">
                  <span class="transaksi-cash-prefix">Rp</span>
                  <span class="transaksi-cash-display" id="transaksi-cash-display">${cashReceived !== undefined ? formatCurrency(cashReceived) : '0'}</span>
                  <button class="transaksi-cash-btn-keypad" id="transaksi-cash-btn-keypad" type="button">🔢</button>
                </div>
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
              <button class="transaksi-btn-save btn-primary" id="transaksi-btn-save" ${cartItems.length === 0 || isSaving || saveLock ? 'disabled' : ''}>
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

    // Shared function to open keypad from either the amount display or the icon button
    function openKeypadFromCash(): void {
      openPaymentKeypad(cashReceived, (value) => {
        cashReceived = value;
        render();
      });
    }

    // Keypad button for cash input (icon)
    const btnKeypad = el.querySelector('#transaksi-cash-btn-keypad') as HTMLButtonElement;
    if (btnKeypad) {
      btnKeypad.addEventListener('click', (e) => {
        e.preventDefault();
        openKeypadFromCash();
      });
    }

    // Click on the displayed payment amount also opens the keypad
    const cashDisplay = el.querySelector('#transaksi-cash-display') as HTMLElement;
    if (cashDisplay) {
      cashDisplay.style.cursor = 'pointer';
      cashDisplay.addEventListener('click', (e) => {
        e.preventDefault();
        openKeypadFromCash();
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
      if (saveLock) return;
      await handleSaveWithConfirm();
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

  // ==================== HANDLE SAVE WITH CONFIRM ====================
  async function handleSaveWithConfirm(): Promise<void> {
    if (cartItems.length === 0) {
      alert('Keranjang kosong, tidak ada item untuk disimpan');
      return;
    }

    const total = getTotal();

    // Validasi pembayaran tunai: wajib cashReceived >= total
    if (selectedPaymentMethod === 'cash') {
      if (cashReceived === undefined || cashReceived < total) {
        alert('Jumlah uang diterima tidak mencukupi');
        return;
      }
    }

    // Validasi QRIS dan Transfer: tidak memerlukan cashReceived (pembayaran verifikasi manual)
    // cashReceived di-set ke total untuk keperluan penyimpanan
    if (selectedPaymentMethod !== 'cash') {
      if (cashReceived === undefined) {
        cashReceived = total;
      }
    }

    // Tampilkan popup konfirmasi
    showConfirmPopup(
      async () => {
        await handleSave();
      },
      () => {
        // Cancel - kembali ke form pembayaran, jangan hapus apa-apa
      },
      () => {
        // Edit - kembali ke form pembayaran, jangan hapus apa-apa
      }
    );
  }

  // ==================== HANDLE SAVE ====================
  async function handleSave(): Promise<void> {
    if (saveLock) return;
    saveLock = true;

    try {
      // Generate invoice number jika belum ada (format: PLA-DDMMYY-XXXX)
      if (!invoiceNumber) {
        invoiceNumber = await generateInvoiceNumberForSave();
      }

      // Cek duplikat invoice
      const existingTx = await transactionService.getTransactionByInvoice(invoiceNumber);
      if (existingTx) {
        alert(`Invoice ${invoiceNumber} sudah ada. Silakan buat transaksi baru.`);
        saveLock = false;
        render();
        return;
      }

      isSaving = true;
      render();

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
      saveLock = false;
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
      // Kasir menyimpan orderType, Transaksi membaca actionType — sinkronkan keduanya
      actionType = data.actionType || data.orderType || 'dine-in';
      ojolDriverName = data.ojolDriverName || '';
      ojolCustomerName = data.ojolCustomerName || '';
      transactionDate = data.transactionDate || '';
      transactionTime = data.transactionTime || '';
      cashierName = data.cashierName || '';
      // invoiceNumber sengaja tidak diambil dari data Kasir (akan di-generate saat SAVE)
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
