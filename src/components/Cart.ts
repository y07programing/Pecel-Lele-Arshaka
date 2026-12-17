/* ==========================================================================
   Komponen Keranjang Belanja - Pecel Lele Arshaka
   ========================================================================== */

import { CartItem, MenuItem } from '../types/transaction';

export interface CartCallbacks {
  onIncrease: (item: CartItem) => void;
  onDecrease: (item: CartItem) => void;
  onRemove: (item: CartItem) => void;
  onClear: () => void;
  onCancel: () => void;
  onCheckout: () => void;
}

export function createCart(
  container: HTMLElement,
  items: CartItem[],
  callbacks: CartCallbacks
): { render: (items: CartItem[]) => void; getTotal: () => number; getItemCount: () => number } {
  let cartEl: HTMLElement = container;
  if (!cartEl.classList.contains('cart-panel')) {
    cartEl.classList.add('cart-panel');
  }
  if (!cartEl.classList.contains('glass-panel')) {
    cartEl.classList.add('glass-panel');
  }

  function getTotal(): number {
    return items.reduce((sum, item) => sum + item.subtotal, 0);
  }

  function getItemCount(): number {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }

  function render(cartItems: CartItem[]): void {
    const total = getTotal();
    const itemCount = getItemCount();
    const hasItems = cartItems.length > 0;

    cartEl.innerHTML = `
      <div class="cart-header">
        <div class="cart-header-left">
          <span class="cart-icon">🛒</span>
          <h2 class="cart-title">Keranjang Belanja</h2>
        </div>
        <span class="cart-item-count">${itemCount} item</span>
      </div>

      <div class="cart-items-scroll">
        ${cartItems.length === 0
          ? `
            <div class="cart-empty">
              <span class="cart-empty-icon">🛒</span>
              <p class="cart-empty-text">Keranjang kosong</p>
              <p class="cart-empty-hint">Pilih menu dari daftar untuk memulai pesanan</p>
            </div>
          `
          : cartItems.map((item) => `
            <div class="cart-item glass-card" data-id="${item.menuItem.id}">
              <div class="cart-item-info">
                <div class="cart-item-name">${item.menuItem.name}</div>
                <div class="cart-item-price">Rp ${item.menuItem.price.toLocaleString('id-ID')}</div>
              </div>
              <div class="cart-item-controls">
                <button class="cart-btn cart-btn-decrease glass-btn" data-id="${item.menuItem.id}">−</button>
                <span class="cart-item-qty">${item.quantity}</span>
                <button class="cart-btn cart-btn-increase glass-btn" data-id="${item.menuItem.id}">+</button>
                <button class="cart-btn cart-btn-remove glass-btn" data-id="${item.menuItem.id}">Hapus</button>
              </div>
              <div class="cart-item-subtotal">Rp ${item.subtotal.toLocaleString('id-ID')}</div>
            </div>
          `).join('')
        }
      </div>

      <div class="cart-footer">
        <div class="cart-summary">
          <div class="cart-total-row">
            <span class="cart-total-label">Total</span>
            <span class="cart-total-value">Rp ${total.toLocaleString('id-ID')}</span>
          </div>
        </div>
        <div class="cart-actions">
          <button class="cart-btn-clear glass-btn" ${!hasItems ? 'disabled' : ''}>Clear</button>
          <button class="cart-btn-cancel glass-btn" ${!hasItems ? 'disabled' : ''}>Cancel</button>
          <button class="cart-btn-checkout glass-btn btn-primary" ${!hasItems ? 'disabled' : ''}>
            ${!hasItems ? 'Keranjang Kosong' : 'Pay'}
          </button>
        </div>
      </div>
    `;

    // Event listeners
    cartEl.querySelectorAll('.cart-btn-increase').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id')!;
        const item = cartItems.find((i) => i.menuItem.id === id);
        if (item) callbacks.onIncrease(item);
      });
    });

    cartEl.querySelectorAll('.cart-btn-decrease').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id')!;
        const item = cartItems.find((i) => i.menuItem.id === id);
        if (item) callbacks.onDecrease(item);
      });
    });

    cartEl.querySelectorAll('.cart-btn-remove').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id')!;
        const item = cartItems.find((i) => i.menuItem.id === id);
        if (item) callbacks.onRemove(item);
      });
    });

    const clearBtn = cartEl.querySelector('.cart-btn-clear') as HTMLButtonElement;
    clearBtn.addEventListener('click', () => {
      if (hasItems) callbacks.onClear();
    });

    const cancelBtn = cartEl.querySelector('.cart-btn-cancel') as HTMLButtonElement;
    cancelBtn.addEventListener('click', () => {
      if (hasItems) callbacks.onCancel();
    });

    const checkoutBtn = cartEl.querySelector('.cart-btn-checkout') as HTMLButtonElement;
    checkoutBtn.addEventListener('click', () => {
      if (hasItems) {
        callbacks.onCheckout();
      }
    });
  }

  render(items);

  return {
    render: (newItems: CartItem[]) => {
      // Salin newItems sebelum mengosongkan items, karena newItems
      // bisa merujuk ke array yang sama dengan items (cartItems di Kasir.ts).
      // Tanpa salinan, items.length = 0 akan mengosongkan newItems juga,
      // sehingga push(...newItems) tidak menambahkan apa-apa.
      const itemsCopy = [...newItems];
      items.length = 0;
      items.push(...itemsCopy);
      render(items);
    },
    getTotal,
    getItemCount,
  };
}
