/* ==========================================================================
   Komponen Dialog Konfirmasi Checkout - Pecel Lele Arshaka
   ========================================================================== */

import {
  CartItem,
  OrderType,
  PaymentMethod,
  Transaction,
} from '../types/transaction';
import { transactionService } from '../services/transaction-service';

export interface CheckoutResult {
  success: boolean;
  transaction?: Transaction;
  error?: string;
}

export interface CheckoutDialogCallbacks {
  onComplete: (result: CheckoutResult) => void;
  onCancel: () => void;
}

const ORDER_TYPE_LABELS: Record<OrderType, string> = {
  'dine-in': 'Makan di Tempat',
  'takeaway': 'Bawa Pulang',
  'delivery': 'Delivery',
  'pickup-ojol': 'Pickup Ojol',
  'online': 'Pesanan Online (Manual)',
};

const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  'cash': 'Tunai',
  'qris': 'QRIS',
  'transfer': 'Transfer Bank',
};

export function createCheckoutDialog(
  container: HTMLElement,
  items: CartItem[],
  orderType: OrderType,
  callbacks: CheckoutDialogCallbacks
): { show: () => void; hide: () => void; isVisible: () => boolean } {
  let isVisible = false;
  let currentPaymentMethod: PaymentMethod = 'cash';
  let cashReceived: number | undefined;

  const dialogEl = document.createElement('div');
  dialogEl.className = 'checkout-dialog-overlay';
  dialogEl.style.display = 'none';
  container.appendChild(dialogEl);

  const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
  const total = subtotal;

  function render(): void {
    const isCash = currentPaymentMethod === 'cash';
    const cashInputValid = isCash && cashReceived !== undefined && cashReceived >= total;
    const change = isCash && cashReceived !== undefined ? cashReceived - total : 0;

    dialogEl.innerHTML = `
      <div class="checkout-dialog glass-modal">
        <div class="checkout-header">
          <h2 class="checkout-title">Konfirmasi Transaksi</h2>
          <button class="checkout-close" id="checkout-close">×</button>
        </div>

        <div class="checkout-body">
          <div class="checkout-section">
            <h3 class="checkout-section-title">Ringkasan Pesanan</h3>
            <div class="checkout-items">
              ${items.map((item) => `
                <div class="checkout-item">
                  <span class="checkout-item-name">${item.menuItem.name}</span>
                  <span class="checkout-item-qty">×${item.quantity}</span>
                  <span class="checkout-item-price">Rp ${item.subtotal.toLocaleString('id-ID')}</span>
                </div>
              `).join('')}
            </div>
            <div class="checkout-divider"></div>
            <div class="checkout-row">
              <span class="checkout-row-label">Subtotal</span>
              <span class="checkout-row-value">Rp ${subtotal.toLocaleString('id-ID')}</span>
            </div>
            <div class="checkout-row total">
              <span class="checkout-row-label">Total Pembayaran</span>
              <span class="checkout-row-value">Rp ${total.toLocaleString('id-ID')}</span>
            </div>
          </div>

          <div class="checkout-section">
            <h3 class="checkout-section-title">Jenis Pesanan</h3>
            <p class="order-type-note">Jenis pesanan: ${ORDER_TYPE_LABELS[orderType]}</p>
          </div>

          <div class="checkout-section">
            <h3 class="checkout-section-title">Metode Pembayaran</h3>
            <div class="payment-method-options">
              <label class="payment-option ${currentPaymentMethod === 'cash' ? 'selected' : ''}">
                <input type="radio" name="paymentMethod" value="cash" ${currentPaymentMethod === 'cash' ? 'checked' : ''}>
                <span class="payment-option-label">${PAYMENT_METHOD_LABELS['cash']}</span>
              </label>
              <label class="payment-option ${currentPaymentMethod === 'qris' ? 'selected' : ''}">
                <input type="radio" name="paymentMethod" value="qris" ${currentPaymentMethod === 'qris' ? 'checked' : ''}>
                <span class="payment-option-label">${PAYMENT_METHOD_LABELS['qris']}</span>
              </label>
              <label class="payment-option ${currentPaymentMethod === 'transfer' ? 'selected' : ''}">
                <input type="radio" name="paymentMethod" value="transfer" ${currentPaymentMethod === 'transfer' ? 'checked' : ''}>
                <span class="payment-option-label">${PAYMENT_METHOD_LABELS['transfer']}</span>
              </label>
            </div>

            ${isCash ? `
              <div class="cash-input-section">
                <label class="cash-input-label">Jumlah Uang Diterima</label>
                <input type="number" class="cash-input glass-input" id="cash-received" placeholder="0" min="0" step="1000" value="${cashReceived || ''}">
                <div class="cash-hint">Total: Rp ${total.toLocaleString('id-ID')}</div>
                <div id="cash-feedback">
                  ${cashReceived !== undefined && cashReceived < total
                    ? `<div class="cash-error">Uang diterima kurang dari total pembayaran</div>`
                    : ''
                  }
                  ${cashReceived !== undefined && cashReceived >= total
                    ? `<div class="cash-change">Kembalian: Rp ${change.toLocaleString('id-ID')}</div>`
                    : ''
                  }
                </div>
              </div>
            ` : `
              <div class="payment-status-info">
                <span class="payment-status-badge status-pending">Menunggu Verifikasi</span>
                <p class="payment-status-text">Pembayaran melalui ${PAYMENT_METHOD_LABELS[currentPaymentMethod]} akan diverifikasi secara manual.</p>
              </div>
            `}
          </div>
        </div>

        <div class="checkout-footer">
          <button class="checkout-btn-cancel glass-btn" id="checkout-cancel">Batal</button>
          <button class="checkout-btn-save glass-btn" id="checkout-save" ${!isCash || cashInputValid ? '' : 'disabled'}>
            Simpan Transaksi
          </button>
        </div>
      </div>
    `;

    const closeBtn = dialogEl.querySelector('#checkout-close') as HTMLElement;
    const cancelBtn = dialogEl.querySelector('#checkout-cancel') as HTMLElement;
    const saveBtn = dialogEl.querySelector('#checkout-save') as HTMLButtonElement;
    const cashInput = dialogEl.querySelector('#cash-received') as HTMLInputElement;

    closeBtn.addEventListener('click', () => hide());
    cancelBtn.addEventListener('click', () => {
      hide();
      callbacks.onCancel();
    });

    saveBtn.addEventListener('click', async () => {
      saveBtn.disabled = true;
      saveBtn.textContent = 'Menyimpan...';

      try {
        const request: any = {
          items,
          orderType,
          paymentMethod: currentPaymentMethod,
        };

        if (currentPaymentMethod === 'cash') {
          request.cashReceived = cashReceived;
        }

        const transaction = await transactionService.saveTransaction(request);
        hide();
        callbacks.onComplete({ success: true, transaction });
      } catch (error) {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Simpan Transaksi';
        callbacks.onComplete({
          success: false,
          error: error instanceof Error ? error.message : 'Gagal menyimpan transaksi',
        });
      }
    });

    dialogEl.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
      radio.addEventListener('change', (e) => {
        const target = e.target as HTMLInputElement;
        currentPaymentMethod = target.value as PaymentMethod;
        cashReceived = undefined;
        render();
      });
    });

    if (cashInput) {
      cashInput.addEventListener('input', (e) => {
        const target = e.target as HTMLInputElement;
        cashReceived = target.value ? parseInt(target.value, 10) : undefined;
        // Update feedback & tombol tanpa render ulang agar fokus tidak hilang.
        const feedback = dialogEl.querySelector('#cash-feedback') as HTMLElement | null;
        if (feedback) {
          if (cashReceived !== undefined && cashReceived < total) {
            feedback.innerHTML = `<div class="cash-error">Uang diterima kurang dari total pembayaran</div>`;
          } else if (cashReceived !== undefined && cashReceived >= total) {
            feedback.innerHTML = `<div class="cash-change">Kembalian: Rp ${(cashReceived - total).toLocaleString('id-ID')}</div>`;
          } else {
            feedback.innerHTML = '';
          }
        }
        saveBtn.disabled = !(cashReceived !== undefined && cashReceived >= total);
      });
    }
  }

  function show(): void {
    isVisible = true;
    dialogEl.style.display = 'flex';
    render();
  }

  function hide(): void {
    isVisible = false;
    dialogEl.style.display = 'none';
  }

  dialogEl.addEventListener('click', (e) => {
    if (e.target === dialogEl) {
      hide();
      callbacks.onCancel();
    }
  });

  return {
    show,
    hide,
    isVisible: () => isVisible,
  };
}