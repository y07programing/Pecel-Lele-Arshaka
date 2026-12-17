/* ==========================================================================
   Halaman Kasir - Pecel Lele Arshaka (POS)
   ========================================================================== */

import { CartItem, MenuItem, OrderType, PaymentMethod } from '../types/transaction';
import { getMenuItems, getAvailableMenuItems } from '../data/menu';
import { createCart, CartCallbacks } from '../components/Cart';
import { createInvoiceDisplay } from '../components/InvoiceDisplay';
import { transactionService } from '../services/transaction-service';

export function createKasirPage(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'page-container kasir-page';

  // State
  let cartItems: CartItem[] = [];
  let orderType: OrderType = 'dine-in';
  let isCheckoutOpen = false;
  let checkoutStep: 'order' | 'payment' = 'order';
  let selectedPaymentMethod: PaymentMethod = 'cash';
  let cashReceived: number | undefined;

  // DOM elements
  el.innerHTML = `
    <div class="page-header" style="margin-bottom: var(--space-3);">
      <h1 class="page-title" style="font-size: var(--font-size-xl); margin-bottom: var(--space-1);">Kasir</h1>
      <p class="page-subtitle" style="font-size: var(--font-size-xs);">Proses transaksi pelanggan Pecel Lele Arshaka</p>
    </div>

    <div class="kasir-warning" style="padding: var(--space-2) var(--space-3); margin-bottom: var(--space-3); font-size: var(--font-size-xs);">
      <span class="kasir-warning-icon">⚠️</span>
      <span class="kasir-warning-text">
        Menu dan harga diambil dari halaman <strong>Menu</strong>. Pastikan sudah benar sebelum bertransaksi.
      </span>
    </div>

    <!-- ==================== AREA MENU (TERPISAR DARI KERANJANG) ==================== -->
    <section class="kasir-menu-section" aria-label="Daftar Menu">
      <div class="kasir-menu-header">
        <h2 class="kasir-menu-title">Daftar Menu</h2>
        <p class="kasir-menu-subtitle">Pilih item untuk ditambahkan ke keranjang</p>
      </div>

      <!-- Pencarian -->
      <div class="kasir-search-bar">
        <input
          type="text"
          id="kasir-search-input"
          class="kasir-search-input glass-input"
          placeholder="Cari menu..."
          autocomplete="off"
        />
      </div>

      <!-- Kategori horizontal -->
      <div class="kasir-category-bar">
        <div class="kasir-category-scroll">
          <!-- Kategori diisi oleh JavaScript -->
        </div>
      </div>

      <!-- Daftar menu dengan scroll -->
      <div class="kasir-menu-grid-scroll">
        <div class="kasir-menu-grid" id="kasir-menu-grid"></div>
      </div>
    </section>

    <!-- ==================== PANEL KERANJANG (TERPISAR DARI MENU) ==================== -->
    <section class="kasir-cart-section" aria-label="Keranjang Belanja">
      <div class="kasir-cart-panel glass-panel" id="kasir-cart-container"></div>
    </section>

    <!-- Mobile Cart Bar -->
    <div class="kasir-mobile-cart-bar" id="kasir-mobile-cart-bar">
      <div class="kasir-mobile-cart-info">
        <span class="kasir-mobile-cart-count" id="kasir-mobile-cart-count">0 item</span>
        <span class="kasir-mobile-cart-total" id="kasir-mobile-cart-total">Rp 0</span>
      </div>
      <button class="kasir-mobile-cart-btn" id="kasir-mobile-cart-btn">Lihat Keranjang</button>
    </div>

    <!-- Mobile Cart Drawer -->
    <div class="kasir-mobile-cart-drawer" id="kasir-mobile-cart-drawer">
      <div class="kasir-mobile-cart-overlay" id="kasir-mobile-cart-overlay"></div>
      <div class="kasir-mobile-cart-sheet">
        <div class="kasir-mobile-cart-sheet-header">
          <h3>Keranjang</h3>
          <button class="kasir-mobile-cart-close" id="kasir-mobile-cart-close">×</button>
        </div>
        <div class="kasir-mobile-cart-sheet-body" id="kasir-mobile-cart-sheet-body"></div>
      </div>
    </div>

    <!-- Overlay checkout -->
    <div class="kasir-checkout-overlay" id="kasir-checkout-overlay" style="display: none;">
      <div class="kasir-checkout-dialog glass-modal" id="kasir-checkout-dialog"></div>
    </div>

    <!-- Container invoice -->
    <div class="kasir-invoice-container" id="kasir-invoice-container" style="display: none;"></div>
  `;

  const menuGrid = el.querySelector('#kasir-menu-grid') as HTMLElement;
  const cartContainer = el.querySelector('#kasir-cart-container') as HTMLElement;
  const checkoutOverlay = el.querySelector('#kasir-checkout-overlay') as HTMLElement;
  const checkoutDialog = el.querySelector('#kasir-checkout-dialog') as HTMLElement;
  const invoiceContainer = el.querySelector('#kasir-invoice-container') as HTMLElement;
  const searchInput = el.querySelector('#kasir-search-input') as HTMLInputElement;
  const categoryScroll = el.querySelector('.kasir-category-scroll') as HTMLElement;
  const mobileCartBar = el.querySelector('#kasir-mobile-cart-bar') as HTMLElement;
  const mobileCartCount = el.querySelector('#kasir-mobile-cart-count') as HTMLElement;
  const mobileCartTotal = el.querySelector('#kasir-mobile-cart-total') as HTMLElement;
  const mobileCartBtn = el.querySelector('#kasir-mobile-cart-btn') as HTMLButtonElement;
  const mobileCartDrawer = el.querySelector('#kasir-mobile-cart-drawer') as HTMLElement;
  const mobileCartOverlay = el.querySelector('#kasir-mobile-cart-overlay') as HTMLElement;
  const mobileCartClose = el.querySelector('#kasir-mobile-cart-close') as HTMLButtonElement;
  const mobileCartSheetBody = el.querySelector('#kasir-mobile-cart-sheet-body') as HTMLElement;

  function updateMobileCartBar() {
    const total = cartItems.reduce((sum, item) => sum + item.subtotal, 0);
    const count = cartItems.reduce((sum, item) => sum + item.quantity, 0);
    if (mobileCartCount) mobileCartCount.textContent = `${count} item`;
    if (mobileCartTotal) mobileCartTotal.textContent = `Rp ${total.toLocaleString('id-ID')}`;
    if (mobileCartBar) {
      mobileCartBar.style.display = cartItems.length > 0 ? 'flex' : 'none';
    }
  }

  function renderMobileCart() {
    if (!mobileCartSheetBody) return;
    const total = cartItems.reduce((sum, item) => sum + item.subtotal, 0);
    const hasItems = cartItems.length > 0;
    mobileCartSheetBody.innerHTML = `
      <div class="cart-items-scroll">
        ${cartItems.length === 0
          ? `<div class="cart-empty"><span class="cart-empty-icon">🛒</span><p class="cart-empty-text">Keranjang kosong</p></div>`
          : cartItems.map((item) => `
            <div class="cart-item glass-card">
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
          <button class="cart-btn-clear glass-btn" id="m-clear" ${!hasItems ? 'disabled' : ''}>Clear</button>
          <button class="cart-btn-cancel glass-btn" id="m-cancel" ${!hasItems ? 'disabled' : ''}>Cancel</button>
          <button class="cart-btn-checkout glass-btn btn-primary" id="m-checkout" ${!hasItems ? 'disabled' : ''}>${!hasItems ? 'Keranjang Kosong' : 'Pay'}</button>
        </div>
      </div>
    `;
    mobileCartSheetBody.querySelectorAll('.cart-btn-increase').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id')!;
        const item = cartItems.find((i) => i.menuItem.id === id);
        if (item) {
          item.quantity += 1;
          item.subtotal = item.menuItem.price * item.quantity;
          cart.render(cartItems);
          updateMobileCartBar();
          renderMobileCart();
        }
      });
    });
    mobileCartSheetBody.querySelectorAll('.cart-btn-decrease').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id')!;
        const item = cartItems.find((i) => i.menuItem.id === id);
        if (item) {
          item.quantity -= 1;
          if (item.quantity <= 0) {
            cartItems = cartItems.filter((i) => i.menuItem.id !== item.menuItem.id);
          } else {
            item.subtotal = item.menuItem.price * item.quantity;
          }
          cart.render(cartItems);
          updateMobileCartBar();
          renderMobileCart();
        }
      });
    });
    mobileCartSheetBody.querySelectorAll('.cart-btn-remove').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id')!;
        cartItems = cartItems.filter((i) => i.menuItem.id !== id);
        cart.render(cartItems);
        updateMobileCartBar();
        renderMobileCart();
      });
    });
    const mClear = mobileCartSheetBody.querySelector('#m-clear') as HTMLButtonElement;
    mClear?.addEventListener('click', () => {
      if (hasItems) {
        cartItems = [];
        cart.render(cartItems);
        updateMobileCartBar();
        renderMobileCart();
      }
    });
    const mCancel = mobileCartSheetBody.querySelector('#m-cancel') as HTMLButtonElement;
    mCancel?.addEventListener('click', () => {
      if (hasItems) {
        cartItems = [];
        cart.render(cartItems);
        updateMobileCartBar();
        renderMobileCart();
      }
    });
    const mCheckout = mobileCartSheetBody.querySelector('#m-checkout') as HTMLButtonElement;
    mCheckout?.addEventListener('click', () => {
      if (hasItems) {
        mobileCartDrawer.classList.remove('open');
        openCheckout();
      }
    });
  }

  // Initialize cart
  const cart = createCart(cartContainer, cartItems, {
    onIncrease: (item) => {
      const existing = cartItems.find((i) => i.menuItem.id === item.menuItem.id);
      if (existing) {
        existing.quantity += 1;
        existing.subtotal = existing.menuItem.price * existing.quantity;
      }
      cart.render(cartItems);
      updateMobileCartBar();
      if (mobileCartDrawer && mobileCartDrawer.classList.contains('open')) {
        renderMobileCart();
      }
    },
    onDecrease: (item) => {
      const existing = cartItems.find((i) => i.menuItem.id === item.menuItem.id);
      if (existing) {
        existing.quantity -= 1;
        if (existing.quantity <= 0) {
          cartItems = cartItems.filter((i) => i.menuItem.id !== item.menuItem.id);
        } else {
          existing.subtotal = existing.menuItem.price * existing.quantity;
        }
      }
      cart.render(cartItems);
      updateMobileCartBar();
      if (mobileCartDrawer && mobileCartDrawer.classList.contains('open')) {
        renderMobileCart();
      }
    },
    onRemove: (item) => {
      cartItems = cartItems.filter((i) => i.menuItem.id !== item.menuItem.id);
      cart.render(cartItems);
      updateMobileCartBar();
      if (mobileCartDrawer && mobileCartDrawer.classList.contains('open')) {
        renderMobileCart();
      }
    },
    onClear: () => {
      cartItems = [];
      cart.render(cartItems);
      updateMobileCartBar();
      if (mobileCartDrawer && mobileCartDrawer.classList.contains('open')) {
        renderMobileCart();
      }
    },
    onCancel: () => {
      cartItems = [];
      cart.render(cartItems);
      updateMobileCartBar();
      if (mobileCartDrawer && mobileCartDrawer.classList.contains('open')) {
        renderMobileCart();
      }
    },
    onCheckout: () => {
      if (mobileCartDrawer) mobileCartDrawer.classList.remove('open');
      openCheckout();
    },
  });

  // Checkout ditangani inline di halaman ini (renderOrderConfirmation /
  // renderPayment). Komponen CheckoutDialog tidak dipakai di sini agar
  // tidak ada dua dialog yang berebut container yang sama.

  // Initialize invoice display
  const invoice = createInvoiceDisplay(invoiceContainer);

  // Kategori (diambil dari data menu yang tersedia)
  let activeCategory = 'all';
  const allMenuItems = getMenuItems();
  const categories = [...new Set(allMenuItems.map((item) => item.category))];

  function getOrderTypeClass(type: OrderType): string {
    return orderType === type ? 'active' : '';
  }

  function renderCategories(): void {
    const categoryItems = [
      { id: 'all', label: 'Semua' },
      ...categories.map((cat: string) => ({ id: cat, label: cat })),
    ];

    categoryScroll.innerHTML = categoryItems.map((cat) => `
      <button
        class="kasir-category-btn ${cat.id === activeCategory ? 'active' : ''}"
        data-category="${cat.id}"
      >
        ${cat.label}
      </button>
    `).join('');

    categoryScroll.querySelectorAll('.kasir-category-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn as HTMLElement;
        const catId = target.getAttribute('data-category');
        if (catId) {
          activeCategory = catId as 'all' | string;
          categoryScroll.querySelectorAll('.kasir-category-btn').forEach((b) => {
            b.classList.toggle('active', b === target);
          });
          renderMenu();
        }
      });
    });
  }

  // Event delegation handler for menu grid clicks (defined once, stable reference)
  function handleMenuGridClick(e: MouseEvent): void {
    const target = e.target as HTMLElement;
    const btn = target.closest('.kasir-menu-card-add');
    if (!btn) return;
    const id = btn.getAttribute('data-id');
    if (!id) return;
    const menuItem = getMenuItems().find((i) => i.id === id);
    if (menuItem) {
      addToCart(menuItem);
    }
  }

  // Attach event delegation ONCE during initialization
  menuGrid.addEventListener('click', handleMenuGridClick);

  function renderMenu(): void {
    let items = getAvailableMenuItems();

    // Filter by category
    if (activeCategory !== 'all') {
      items = items.filter((item) => item.category === activeCategory);
    }

    // Filter by search
    const searchTerm = searchInput.value.toLowerCase().trim();
    if (searchTerm) {
      items = items.filter((item) =>
        item.name.toLowerCase().includes(searchTerm)
      );
    }

    menuGrid.innerHTML = items.map((item) => `
      <div class="kasir-menu-card glass-card" data-id="${item.id}">
        <div class="kasir-menu-card-icon">🍗</div>
        <div class="kasir-menu-card-name">${item.name}</div>
        <div class="kasir-menu-card-category">${item.category}</div>
        <div class="kasir-menu-card-price">Rp ${item.price.toLocaleString('id-ID')}</div>
        <button class="kasir-menu-card-add" data-id="${item.id}">Tambah</button>
      </div>
    `).join('');
    // No need to re-attach event listener - delegation on parent persists
  }

  function addToCart(menuItem: MenuItem): void {
    const existing = cartItems.find((i) => i.menuItem.id === menuItem.id);
    if (existing) {
      existing.quantity += 1;
      existing.subtotal = existing.menuItem.price * existing.quantity;
    } else {
      cartItems.push({
        menuItem,
        quantity: 1,
        subtotal: menuItem.price,
      });
    }
    cart.render(cartItems);
    updateMobileCartBar();
  }

  function openCheckout(): void {
    if (cartItems.length === 0) return;
    isCheckoutOpen = true;
    checkoutStep = 'order';
    selectedPaymentMethod = 'cash';
    cashReceived = undefined;
    checkoutOverlay.style.display = 'flex';
    renderCheckoutStep();
  }

  function renderCheckoutStep(): void {
    if (checkoutStep === 'order') {
      renderOrderConfirmation();
    } else {
      renderPayment();
    }
  }

  function renderOrderConfirmation(): void {
    const subtotal = cartItems.reduce((sum, item) => sum + item.subtotal, 0);
    const total = subtotal;

    checkoutDialog.innerHTML = `
      <div class="checkout-step-header">
        <button class="checkout-step-back" id="checkout-step-back">← Kembali</button>
        <h2 class="checkout-step-title">Konfirmasi Pesanan</h2>
      </div>

      <div class="checkout-step-body">
        <div class="checkout-items-scroll">
          <div class="checkout-section">
            <h3 class="checkout-section-title">Item Pesanan</h3>
            <div class="checkout-items">
              ${cartItems.map((item) => `
                <div class="checkout-item">
                  <span class="checkout-item-name">${item.menuItem.name}</span>
                  <span class="checkout-item-qty">×${item.quantity}</span>
                  <span class="checkout-item-price">Rp ${item.subtotal.toLocaleString('id-ID')}</span>
                </div>
              `).join('')}
            </div>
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
          <div class="order-type-options">
            <label class="order-type-option ${orderType === 'dine-in' ? 'selected' : ''}">
              <input type="radio" name="orderType" value="dine-in" ${orderType === 'dine-in' ? 'checked' : ''}>
              <span class="order-type-option-label">Makan di Sini</span>
            </label>
            <label class="order-type-option ${orderType === 'takeaway' ? 'selected' : ''}">
              <input type="radio" name="orderType" value="takeaway" ${orderType === 'takeaway' ? 'checked' : ''}>
              <span class="order-type-option-label">Take Away</span>
            </label>
          </div>
        </div>
      </div>

      <div class="checkout-step-footer">
        <button class="checkout-btn-cancel glass-btn" id="checkout-step-cancel">Cancel</button>
        <button class="checkout-btn-pay glass-btn btn-primary" id="checkout-step-pay">Pay</button>
      </div>
    `;

    // Event listeners
    const backBtn = checkoutDialog.querySelector('#checkout-step-back') as HTMLElement;
    backBtn.addEventListener('click', () => {
      isCheckoutOpen = false;
      checkoutOverlay.style.display = 'none';
    });

    const cancelBtn = checkoutDialog.querySelector('#checkout-step-cancel') as HTMLElement;
    cancelBtn.addEventListener('click', () => {
      isCheckoutOpen = false;
      checkoutOverlay.style.display = 'none';
    });

    const payBtn = checkoutDialog.querySelector('#checkout-step-pay') as HTMLButtonElement;
    payBtn.addEventListener('click', () => {
      checkoutStep = 'payment';
      renderCheckoutStep();
    });

    checkoutDialog.querySelectorAll('input[name="orderType"]').forEach((radio) => {
      radio.addEventListener('change', (e) => {
        const target = e.target as HTMLInputElement;
        orderType = target.value as OrderType;
      });
    });
  }

  function renderPayment(): void {
    const subtotal = cartItems.reduce((sum, item) => sum + item.subtotal, 0);
    const total = subtotal;
    const isCash = selectedPaymentMethod === 'cash';
    const cashInputValid = isCash && cashReceived !== undefined && cashReceived >= total;
    const change = isCash && cashReceived !== undefined ? cashReceived - total : 0;

    checkoutDialog.innerHTML = `
      <div class="checkout-step-header">
        <button class="checkout-step-back" id="checkout-step-back">← Kembali</button>
        <h2 class="checkout-step-title">Pembayaran</h2>
      </div>

      <div class="checkout-step-body">
        <div class="checkout-items-scroll">
          <div class="checkout-section">
            <h3 class="checkout-section-title">Ringkasan</h3>
            <div class="checkout-row">
              <span class="checkout-row-label">Total Pembayaran</span>
              <span class="checkout-row-value">Rp ${total.toLocaleString('id-ID')}</span>
            </div>
            <div class="checkout-row">
              <span class="checkout-row-label">Jenis Pesanan</span>
              <span class="checkout-row-value">${orderType === 'dine-in' ? 'Makan di Sini' : 'Take Away'}</span>
            </div>
          </div>

          <div class="checkout-section">
            <h3 class="checkout-section-title">Metode Pembayaran</h3>
            <div class="payment-method-options">
              <label class="payment-option ${selectedPaymentMethod === 'cash' ? 'selected' : ''}">
                <input type="radio" name="paymentMethod" value="cash" ${selectedPaymentMethod === 'cash' ? 'checked' : ''}>
                <span class="payment-option-label">Tunai</span>
              </label>
              <label class="payment-option ${selectedPaymentMethod === 'qris' ? 'selected' : ''}">
                <input type="radio" name="paymentMethod" value="qris" ${selectedPaymentMethod === 'qris' ? 'checked' : ''}>
                <span class="payment-option-label">QRIS</span>
              </label>
              <label class="payment-option ${selectedPaymentMethod === 'transfer' ? 'selected' : ''}">
                <input type="radio" name="paymentMethod" value="transfer" ${selectedPaymentMethod === 'transfer' ? 'checked' : ''}>
                <span class="payment-option-label">Transfer Bank</span>
              </label>
            </div>
          </div>

          ${isCash ? `
            <div class="checkout-section">
              <h3 class="checkout-section-title">Pembayaran Tunai</h3>
              <div class="cash-input-section">
                <label class="cash-input-label">Jumlah Uang Diterima</label>
                <input
                  type="number"
                  class="cash-input glass-input"
                  id="cash-received"
                  placeholder="0"
                  min="0"
                  step="1000"
                  value="${cashReceived || ''}"
                />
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
            </div>
          ` : `
            <div class="checkout-section">
              <div class="payment-status-info">
                <span class="payment-status-badge status-pending">Menunggu Verifikasi</span>
                <p class="payment-status-text">Pembayaran melalui ${selectedPaymentMethod === 'qris' ? 'QRIS' : 'Transfer Bank'} akan diverifikasi secara manual.</p>
              </div>
            </div>
          `}
        </div>
      </div>

      <div class="checkout-step-footer">
        <button class="checkout-btn-cancel glass-btn" id="checkout-step-cancel">Cancel</button>
        <button
          class="checkout-btn-save glass-btn btn-primary"
          id="checkout-step-save"
          ${!isCash || cashInputValid ? '' : 'disabled'}
        >
          Konfirmasi Pembayaran
        </button>
      </div>
    `;

    // Event listeners
    const backBtn = checkoutDialog.querySelector('#checkout-step-back') as HTMLElement;
    backBtn.addEventListener('click', () => {
      checkoutStep = 'order';
      renderCheckoutStep();
    });

    const cancelBtn = checkoutDialog.querySelector('#checkout-step-cancel') as HTMLElement;
    cancelBtn.addEventListener('click', () => {
      checkoutStep = 'order';
      renderCheckoutStep();
    });

    const saveBtn = checkoutDialog.querySelector('#checkout-step-save') as HTMLButtonElement;
    saveBtn.addEventListener('click', async () => {
      saveBtn.disabled = true;
      saveBtn.textContent = 'Menyimpan...';

      try {
        const request: any = {
          items: cartItems,
          orderType,
          paymentMethod: selectedPaymentMethod,
        };

        if (selectedPaymentMethod === 'cash') {
          request.cashReceived = cashReceived;
        }

        const transaction = await transactionService.saveTransaction(request);
        try {
          const { shiftService } = await import('../services/shift-service');
          shiftService.addTransactionToShift(transaction);
        } catch {}
        checkoutOverlay.style.display = 'none';
        isCheckoutOpen = false;
        showInvoice(transaction);
        cartItems = [];
        cart.render(cartItems);
        updateMobileCartBar();
        if (mobileCartDrawer && mobileCartDrawer.classList.contains('open')) {
          renderMobileCart();
        }
      } catch (error) {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Konfirmasi Pembayaran';
        alert(error instanceof Error ? error.message : 'Gagal menyimpan transaksi');
      }
    });

    checkoutDialog.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
      radio.addEventListener('change', (e) => {
        const target = e.target as HTMLInputElement;
        selectedPaymentMethod = target.value as PaymentMethod;
        cashReceived = undefined;
        renderPayment();
      });
    });

    const cashInput = checkoutDialog.querySelector('#cash-received') as HTMLInputElement;
    if (cashInput) {
      cashInput.addEventListener('input', (e) => {
        const target = e.target as HTMLInputElement;
        cashReceived = target.value ? parseInt(target.value, 10) : undefined;
        // Perbarui feedback & tombol TANPA render ulang penuh, agar input
        // tidak kehilangan fokus setiap kali pengguna mengetik.
        const feedback = checkoutDialog.querySelector('#cash-feedback') as HTMLElement | null;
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

  function showInvoice(transaction: any): void {
    invoiceContainer.innerHTML = '';
    invoice.render(transaction);
    invoiceContainer.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function hideInvoice(): void {
    invoiceContainer.style.display = 'none';
    invoiceContainer.innerHTML = '';
  }

  // Search input
  searchInput.addEventListener('input', () => {
    renderMenu();
  });

  // Mobile cart events
  if (mobileCartBtn) {
    mobileCartBtn.addEventListener('click', () => {
      if (mobileCartDrawer) {
        mobileCartDrawer.classList.add('open');
        renderMobileCart();
      }
    });
  }
  if (mobileCartOverlay) {
    mobileCartOverlay.addEventListener('click', () => {
      if (mobileCartDrawer) mobileCartDrawer.classList.remove('open');
    });
  }
  if (mobileCartClose) {
    mobileCartClose.addEventListener('click', () => {
      if (mobileCartDrawer) mobileCartDrawer.classList.remove('open');
    });
  }

  updateMobileCartBar();

  // Order type selection (kept for backward compatibility, but now handled in popup)
  el.querySelectorAll('.kasir-order-type-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn as HTMLElement;
      const type = target.getAttribute('data-type');
      if (type === 'dine-in' || type === 'takeaway' || type === 'online') {
        orderType = type;
        el.querySelectorAll('.kasir-order-type-btn').forEach((b) => {
          b.classList.toggle('active', b === target);
        });
      }
    });
  });

  // Close checkout overlay on backdrop click
  checkoutOverlay.addEventListener('click', (e) => {
    if (e.target === checkoutOverlay) {
      if (checkoutStep === 'order') {
        checkoutOverlay.style.display = 'none';
        isCheckoutOpen = false;
      } else if (checkoutStep === 'payment') {
        checkoutStep = 'order';
        renderCheckoutStep();
      }
    }
  });

  // Hide invoice when clicking outside
  invoiceContainer.addEventListener('click', (e) => {
    if (e.target === invoiceContainer) {
      hideInvoice();
    }
  });

  // Initial render
  renderCategories();
  renderMenu();

  return el;
}
