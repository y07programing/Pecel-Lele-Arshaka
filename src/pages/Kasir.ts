/* ==========================================================================
   Halaman Kasir - Pecel Lele Arshaka (POS)
   Pola checkout/transaksi diadaptasi dari Monk Barber POS (barbershop.inc)
   ========================================================================== */

import { CartItem, MenuItem, OrderType, PaymentMethod } from '../types/transaction';
import { getMenuItems, getAvailableMenuItems } from '../data/menu';
import { transactionService } from '../services/transaction-service';
import { createInvoiceDisplay } from '../components/InvoiceDisplay';

export function createKasirPage(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'page-container kasir-page';

  // ==================== STATE (mirip barbershop: let cart = []) ====================
  let cartItems: CartItem[] = [];
  let currentView: 'menu' | 'cart' | 'checkout' = 'menu';
  let orderType: OrderType = 'dine-in';
  let selectedPaymentMethod: PaymentMethod = 'cash';
  let cashReceived: number | undefined;
  let lastTransaction: any = null;

  // ==================== DOM ELEMENTS ====================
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

    <!-- ==================== NAVIGASI VIEW (mirip barbershop switchView) ==================== -->
    <div class="kasir-nav-bar">
      <button class="kasir-nav-btn kasir-nav-active" data-view="menu">📋 Menu</button>
      <button class="kasir-nav-btn" data-view="cart">🛒 Keranjang</button>
      <button class="kasir-nav-btn" data-view="checkout">💳 Checkout</button>
    </div>

    <!-- ==================== VIEW: MENU (terpisah dari keranjang) ==================== -->
    <section class="kasir-view kasir-view-active" id="kasir-view-menu" aria-label="Daftar Menu">
      <div class="kasir-menu-header">
        <h2 class="kasir-menu-title">Daftar Menu</h2>
        <p class="kasir-menu-subtitle">Pilih item untuk ditambahkan ke keranjang</p>
      </div>

      <div class="kasir-search-bar">
        <input
          type="text"
          id="kasir-search-input"
          class="kasir-search-input glass-input"
          placeholder="Cari menu..."
          autocomplete="off"
        />
      </div>

      <div class="kasir-category-bar">
        <div class="kasir-category-scroll">
          <!-- Kategori diisi oleh JavaScript -->
        </div>
      </div>

      <div class="kasir-menu-grid-scroll">
        <div class="kasir-menu-grid" id="kasir-menu-grid"></div>
      </div>
    </section>

    <!-- ==================== VIEW: KERANJANG (terpisah dari menu) ==================== -->
    <section class="kasir-view" id="kasir-view-cart" style="display: none;" aria-label="Keranjang Belanja">
      <div class="kasir-cart-header">
        <h2 class="kasir-cart-title">Keranjang Belanja</h2>
        <p class="kasir-cart-subtitle">Ulas item sebelum checkout</p>
      </div>

      <div class="kasir-cart-items-scroll" id="kasir-cart-items">
        <!-- Cart items diisi oleh renderCart() -->
      </div>

      <div class="kasir-cart-footer">
        <div class="kasir-cart-summary">
          <div class="kasir-cart-total-row">
            <span class="kasir-cart-total-label">Total</span>
            <span class="kasir-cart-total-value" id="kasir-cart-total-value">Rp 0</span>
          </div>
        </div>
        <div class="kasir-cart-actions">
          <button class="kasir-btn-clear glass-btn" id="kasir-btn-clear">Clear</button>
          <button class="kasir-btn-checkout glass-btn btn-primary" id="kasir-btn-checkout-view">Checkout</button>
        </div>
      </div>
    </section>

    <!-- ==================== VIEW: CHECKOUT (terpisah dari menu & keranjang) ==================== -->
    <section class="kasir-view" id="kasir-view-checkout" style="display: none;" aria-label="Checkout Transaksi">
      <div class="kasir-checkout-header">
        <h2 class="kasir-checkout-title">Pembayaran</h2>
        <p class="kasir-checkout-subtitle">Selesaikan transaksi pelanggan</p>
      </div>

      <div class="kasir-checkout-body">
        <div class="kasir-checkout-section">
          <h3 class="kasir-checkout-section-title">Ringkasan Pesanan</h3>
          <div class="kasir-checkout-row">
            <span class="kasir-checkout-row-label">Total Pembayaran</span>
            <span class="kasir-checkout-row-value" id="kasir-checkout-total">Rp 0</span>
          </div>
          <div class="kasir-checkout-row">
            <span class="kasir-checkout-row-label">Jenis Pesanan</span>
            <span class="kasir-checkout-row-value" id="kasir-checkout-order-type">Makan di Sini</span>
          </div>
        </div>

        <div class="kasir-checkout-section">
          <h3 class="kasir-checkout-section-title">Metode Pembayaran</h3>
          <div class="kasir-payment-options">
            <label class="kasir-payment-option kasir-payment-selected" data-method="cash">
              <input type="radio" name="paymentMethod" value="cash" checked>
              <span class="kasir-payment-option-label">Tunai</span>
            </label>
            <label class="kasir-payment-option" data-method="qris">
              <input type="radio" name="paymentMethod" value="qris">
              <span class="kasir-payment-option-label">QRIS</span>
            </label>
            <label class="kasir-payment-option" data-method="transfer">
              <input type="radio" name="paymentMethod" value="transfer">
              <span class="kasir-payment-option-label">Transfer Bank</span>
            </label>
          </div>
        </div>

        <div class="kasir-checkout-section kasir-cash-section">
          <h3 class="kasir-checkout-section-title">Pembayaran Tunai</h3>
          <div class="kasir-cash-input-section">
            <label class="kasir-cash-input-label">Jumlah Uang Diterima</label>
            <input
              type="number"
              class="kasir-cash-input glass-input"
              id="kasir-cash-received"
              placeholder="0"
              min="0"
              step="1000"
            />
            <div class="kasir-cash-hint">Total: Rp <span id="kasir-cash-hint-total">0</span></div>
            <div id="kasir-cash-feedback"></div>
          </div>
        </div>

        <div class="kasir-checkout-section kasir-non-cash-section" style="display: none;">
          <div class="kasir-payment-status-info">
            <span class="kasir-payment-status-badge kasir-status-pending">Menunggu Verifikasi</span>
            <p class="kasir-payment-status-text">Pembayaran melalui <span id="kasir-non-cash-method">QRIS</span> akan diverifikasi secara manual.</p>
          </div>
        </div>
      </div>

      <div class="kasir-checkout-footer">
        <button class="kasir-btn-cancel glass-btn" id="kasir-btn-checkout-cancel">Cancel</button>
        <button
          class="kasir-btn-save glass-btn btn-primary"
          id="kasir-btn-checkout-save"
        >
          Konfirmasi Pembayaran
        </button>
      </div>
    </section>

    <!-- ==================== MODAL RESIT (mirip barbershop printReceipt) ==================== -->
    <div class="kasir-receipt-modal" id="kasir-receipt-modal" style="display: none;">
      <div class="kasir-receipt-overlay" id="kasir-receipt-overlay"></div>
      <div class="kasir-receipt-dialog glass-modal">
        <div class="kasir-receipt-header">
          <h3 id="kasir-receipt-title">Resit Transaksi</h3>
          <button class="kasir-receipt-close" id="kasir-receipt-close">×</button>
        </div>
        <div class="kasir-receipt-content" id="kasir-receipt-content">
          <!-- Resit diisi oleh printReceipt() -->
        </div>
        <div class="kasir-receipt-footer">
          <button class="kasir-btn-done glass-btn btn-primary" id="kasir-receipt-done">Selesai</button>
        </div>
      </div>
    </div>

    <!-- Container invoice -->
    <div class="kasir-invoice-container" id="kasir-invoice-container" style="display: none;"></div>
  `;

  // ==================== DOM REFERENCES ====================
  const menuGrid = el.querySelector('#kasir-menu-grid') as HTMLElement;
  const searchInput = el.querySelector('#kasir-search-input') as HTMLInputElement;
  const categoryScroll = el.querySelector('.kasir-category-scroll') as HTMLElement;
  const cartItemsContainer = el.querySelector('#kasir-cart-items') as HTMLElement;
  const cartTotalValue = el.querySelector('#kasir-cart-total-value') as HTMLElement;
  const checkoutTotal = el.querySelector('#kasir-checkout-total') as HTMLElement;
  const checkoutOrderType = el.querySelector('#kasir-checkout-order-type') as HTMLElement;
  const cashReceivedInput = el.querySelector('#kasir-cash-received') as HTMLInputElement;
  const cashFeedback = el.querySelector('#kasir-cash-feedback') as HTMLElement;
  const cashHintTotal = el.querySelector('#kasir-cash-hint-total') as HTMLElement;
  const receiptModal = el.querySelector('#kasir-receipt-modal') as HTMLElement;
  const receiptOverlay = el.querySelector('#kasir-receipt-overlay') as HTMLElement;
  const receiptContent = el.querySelector('#kasir-receipt-content') as HTMLElement;
  const receiptClose = el.querySelector('#kasir-receipt-close') as HTMLElement;
  const receiptDone = el.querySelector('#kasir-receipt-done') as HTMLElement;
  const invoiceContainer = el.querySelector('#kasir-invoice-container') as HTMLElement;

  // Nav buttons
  const navBtns = el.querySelectorAll('.kasir-nav-btn');
  const views = el.querySelectorAll('.kasir-view');

  // ==================== VIEW SWITCHING (mirip barbershop switchView) ====================
  function switchView(viewName: 'menu' | 'cart' | 'checkout'): void {
    currentView = viewName;

    // Update nav active state
    navBtns.forEach((btn) => {
      const b = btn as HTMLElement;
      if (b.dataset.view === viewName) {
        b.classList.add('kasir-nav-active');
      } else {
        b.classList.remove('kasir-nav-active');
      }
    });

    // Show/hide views
    views.forEach((view) => {
      const v = view as HTMLElement;
      if (v.id === `kasir-view-${viewName}`) {
        v.style.display = 'block';
        v.classList.add('kasir-view-active');
      } else {
        v.style.display = 'none';
        v.classList.remove('kasir-view-active');
      }
    });

    // Render data based on view
    if (viewName === 'menu') {
      renderMenu();
    } else if (viewName === 'cart') {
      renderCart();
    } else if (viewName === 'checkout') {
      renderCheckout();
    }
  }

  // Nav button click handlers
  navBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const b = btn as HTMLElement;
      const viewName = b.dataset.view as 'menu' | 'cart' | 'checkout';
      if (viewName) {
        switchView(viewName);
      }
    });
  });

  // ==================== CART STATE & DISPLAY (mirip barbershop addToCart / updateCartDisplay) ====================
  function getTotal(): number {
    return cartItems.reduce((sum, item) => sum + item.subtotal, 0);
  }

  function getItemCount(): number {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0);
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
    updateCartDisplay();
    // Kembali ke view menu setelah menambahkan (opsional, bisa diubah)
    if (currentView !== 'menu') {
      switchView('menu');
    }
  }

  function updateCartDisplay(): void {
    const total = getTotal();
    const count = getItemCount();
    if (cartTotalValue) cartTotalValue.textContent = `Rp ${total.toLocaleString('id-ID')}`;
    // Update nav badge
    navBtns.forEach((btn) => {
      const b = btn as HTMLElement;
      if (b.dataset.view === 'cart') {
        const existingBadge = btn.querySelector('.kasir-cart-badge');
        if (existingBadge) existingBadge.textContent = count.toString();
        else {
          const badge = document.createElement('span');
          badge.className = 'kasir-cart-badge';
          badge.textContent = count.toString();
          btn.appendChild(badge);
        }
      }
    });
  }

  function renderCart(): void {
    const total = getTotal();
    const hasItems = cartItems.length > 0;

    if (cartItemsContainer) {
      cartItemsContainer.innerHTML = `
        <div class="kasir-cart-items-list">
          ${cartItems.length === 0
            ? `
              <div class="kasir-cart-empty">
                <span class="kasir-cart-empty-icon">🛒</span>
                <p class="kasir-cart-empty-text">Keranjang kosong</p>
                <p class="kasir-cart-empty-hint">Pilih menu dari daftar untuk memulai pesanan</p>
              </div>
            `
            : cartItems.map((item) => `
              <div class="kasir-cart-item glass-card" data-id="${item.menuItem.id}">
                <div class="kasir-cart-item-info">
                  <div class="kasir-cart-item-name">${item.menuItem.name}</div>
                  <div class="kasir-cart-item-price">Rp ${item.menuItem.price.toLocaleString('id-ID')}</div>
                </div>
                <div class="kasir-cart-item-controls">
                  <button class="kasir-cart-btn kasir-cart-btn-decrease glass-btn" data-id="${item.menuItem.id}">−</button>
                  <span class="kasir-cart-item-qty">${item.quantity}</span>
                  <button class="kasir-cart-btn kasir-cart-btn-increase glass-btn" data-id="${item.menuItem.id}">+</button>
                  <button class="kasir-cart-btn kasir-cart-btn-remove glass-btn" data-id="${item.menuItem.id}">Hapus</button>
                </div>
                <div class="kasir-cart-item-subtotal">Rp ${item.subtotal.toLocaleString('id-ID')}</div>
              </div>
            `).join('')
          }
        </div>
        <div class="kasir-cart-footer-actions">
          <button class="kasir-btn-clear glass-btn" id="kasir-cart-btn-clear" ${!hasItems ? 'disabled' : ''}>Clear</button>
          <button class="kasir-btn-checkout glass-btn btn-primary" id="kasir-cart-btn-checkout" ${!hasItems ? 'disabled' : ''}>
            ${!hasItems ? 'Keranjang Kosong' : 'Checkout'}
          </button>
        </div>
      `;
    }

    // Cart item event listeners
    cartItemsContainer.querySelectorAll('.kasir-cart-btn-increase').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id')!;
        const item = cartItems.find((i) => i.menuItem.id === id);
        if (item) {
          item.quantity += 1;
          item.subtotal = item.menuItem.price * item.quantity;
          renderCart();
        }
      });
    });
    cartItemsContainer.querySelectorAll('.kasir-cart-btn-decrease').forEach((btn) => {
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
          renderCart();
        }
      });
    });
    cartItemsContainer.querySelectorAll('.kasir-cart-btn-remove').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id')!;
        cartItems = cartItems.filter((i) => i.menuItem.id !== id);
        renderCart();
      });
    });

    // Footer buttons
    const clearBtn = cartItemsContainer.querySelector('#kasir-cart-btn-clear') as HTMLButtonElement;
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (hasItems) {
          cartItems = [];
          renderCart();
        }
      });
    }
    const checkoutBtn = cartItemsContainer.querySelector('#kasir-cart-btn-checkout') as HTMLButtonElement;
    if (checkoutBtn) {
      checkoutBtn.addEventListener('click', () => {
        if (hasItems) {
          switchView('checkout');
        }
      });
    }
  }

  // ==================== MENU RENDERING ====================
  let activeCategory = 'all';
  const allMenuItems = getMenuItems();
  const categories = [...new Set(allMenuItems.map((item) => item.category))];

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

    if (activeCategory !== 'all') {
      items = items.filter((item) => item.category === activeCategory);
    }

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

  searchInput.addEventListener('input', () => {
    renderMenu();
  });

  // ==================== CHECKOUT RENDERING ====================
  function renderCheckout(): void {
    const total = getTotal();
    const isCash = selectedPaymentMethod === 'cash';

    if (checkoutTotal) checkoutTotal.textContent = `Rp ${total.toLocaleString('id-ID')}`;
    if (checkoutOrderType) checkoutOrderType.textContent = orderType === 'dine-in' ? 'Makan di Sini' : 'Take Away';
    if (cashHintTotal) cashHintTotal.textContent = total.toLocaleString('id-ID');

    // Show/hide cash section
    const cashSection = el.querySelector('.kasir-cash-section') as HTMLElement | null;
    const nonCashSection = el.querySelector('.kasir-non-cash-section') as HTMLElement | null;
    const nonCashMethod = el.querySelector('#kasir-non-cash-method') as HTMLElement;

    if (cashSection) {
      cashSection.style.display = isCash ? 'block' : 'none';
    }
    if (nonCashSection) {
      nonCashSection.style.display = isCash ? 'none' : 'block';
    }
    if (nonCashMethod) {
      nonCashMethod.textContent = selectedPaymentMethod === 'qris' ? 'QRIS' : 'Transfer Bank';
    }

    // Update save button state
    const saveBtn = el.querySelector('#kasir-btn-checkout-save') as HTMLButtonElement;
    if (saveBtn) {
      if (isCash) {
        saveBtn.disabled = !(cashReceived !== undefined && cashReceived >= total);
      } else {
        saveBtn.disabled = false;
      }
    }
  }

  // Checkout payment method change
  el.querySelectorAll('.kasir-payment-option').forEach((option) => {
    option.addEventListener('click', () => {
      const method = option.getAttribute('data-method') as PaymentMethod;
      selectedPaymentMethod = method;
      cashReceived = undefined;

      // Update UI
      el.querySelectorAll('.kasir-payment-option').forEach((o) => {
        o.classList.toggle('kasir-payment-selected', o === option);
      });
      const radios = el.querySelectorAll('input[name="paymentMethod"]') as NodeListOf<HTMLInputElement>;
      radios.forEach((r) => { r.checked = r.value === method; });

      const cashInput = el.querySelector('#kasir-cash-received') as HTMLInputElement;
      if (cashInput) cashInput.value = '';

      renderCheckout();
    });
  });

  // Cash input handler
  cashReceivedInput.addEventListener('input', (e) => {
    const target = e.target as HTMLInputElement;
    cashReceived = target.value ? parseInt(target.value, 10) : undefined;
    const total = getTotal();

    if (cashFeedback) {
      if (cashReceived !== undefined && cashReceived < total) {
        cashFeedback.innerHTML = `<div class="kasir-cash-error">Uang diterima kurang dari total pembayaran</div>`;
      } else if (cashReceived !== undefined && cashReceived >= total) {
        cashFeedback.innerHTML = `<div class="kasir-cash-change">Kembalian: Rp ${(cashReceived - total).toLocaleString('id-ID')}</div>`;
      } else {
        cashFeedback.innerHTML = '';
      }
    }
    renderCheckout();
  });

  // Checkout cancel
  const checkoutCancel = el.querySelector('#kasir-btn-checkout-cancel') as HTMLElement;
  checkoutCancel.addEventListener('click', () => {
    switchView('cart');
  });

  // ==================== COMPLETE TRANSACTION (mirip barbershop completeTransaction) ====================
  const checkoutSave = el.querySelector('#kasir-btn-checkout-save') as HTMLButtonElement;
  checkoutSave.addEventListener('click', async () => {
    const total = getTotal();

    // Validasi (mirip barbershop)
    if (!total || total <= 0) {
      alert('Total transaksi harus lebih besar dari 0');
      return;
    }
    if (selectedPaymentMethod === 'cash') {
      if (cashReceived == null || cashReceived < total) {
        alert('Jumlah pembayaran tidak mencukupi');
        return;
      }
    }

    checkoutSave.disabled = true;
    checkoutSave.textContent = 'Menyimpan...';

    try {
      const change = selectedPaymentMethod === 'cash' ? cashReceived! - total : 0;

      const request: any = {
        items: cartItems,
        orderType,
        paymentMethod: selectedPaymentMethod,
        total,
        payment: selectedPaymentMethod === 'cash' ? cashReceived : total,
        change_amount: change,
      };

      if (selectedPaymentMethod === 'cash') {
        request.cashReceived = cashReceived;
      }

      const transaction = await transactionService.saveTransaction(request);
      lastTransaction = transaction;

      // Update shift
      try {
        const { shiftService } = await import('../services/shift-service');
        shiftService.addTransactionToShift(transaction);
      } catch {}

      // Print receipt (mirip barbershop printReceipt)
      printReceipt(transaction);

      // Clear cart
      cartItems = [];
      updateCartDisplay();

      // Kembali ke view menu
      switchView('menu');

    } catch (error) {
      checkoutSave.disabled = false;
      checkoutSave.textContent = 'Konfirmasi Pembayaran';
      alert(error instanceof Error ? error.message : 'Gagal menyimpan transaksi');
    }
  });

  // ==================== PRINT RECEIPT (mirip barbershop printReceipt) ====================
  function printReceipt(transaction: any): void {
    const total = getTotal(); // cartItems sudah dikosongkan, gunakan dari transaction
    const itemsHtml = cartItems.length > 0
      ? cartItems.map((it) => `
        <div style="display: flex; justify-content: space-between; margin: 0.5rem 0;">
          <span>${it.menuItem.name} x${it.quantity}</span>
          <span>Rp ${(it.menuItem.price * it.quantity).toLocaleString('id-ID')}</span>
        </div>
      `).join('')
      : (transaction.items || []).map((it: any) => `
        <div style="display: flex; justify-content: space-between; margin: 0.5rem 0;">
          <span>${it.name} x${it.quantity}</span>
          <span>Rp ${(it.price * it.quantity).toLocaleString('id-ID')}</span>
        </div>
      `).join('');

    const receiptHtml = `
      <h3>Resit Transaksi #${transaction.id}</h3>
      <div style="margin: 1rem 0;">
        ${itemsHtml}
        <div style="display: flex; justify-content: space-between; font-weight: bold; margin-top: 1rem;">
          <span>Total</span>
          <span>Rp ${total.toLocaleString('id-ID')}</span>
        </div>
      </div>
      <div style="margin: 1rem 0; font-size: 0.9rem;">
        <span>Customer:</span> Tidak diketahui<br>
        <span>Metode:</span> ${selectedPaymentMethod === 'cash' ? 'Tunai' : selectedPaymentMethod === 'qris' ? 'QRIS' : 'Transfer Bank'}
      </div>
      ${selectedPaymentMethod === 'cash' ? `
      <div style="display: flex; justify-content: space-between; font-size: 1.2rem; margin-top: 1rem; padding-top: 1rem; border-top: 1px solid #e5e7eb;">
        <span>Dibayar</span>
        <span>Rp ${cashReceived!.toLocaleString('id-ID')}</span>
      </div>
      <div style="display: flex; justify-content: space-between; font-size: 1.2rem; margin-top: 0.5rem;">
        <span>Kembalian</span>
        <span>Rp ${(cashReceived! - total).toLocaleString('id-ID')}</span>
      </div>
      ` : ''}
    `;

    receiptContent.innerHTML = receiptHtml;
    receiptModal.style.display = 'flex';
  }

  // Receipt modal close
  receiptClose.addEventListener('click', () => {
    receiptModal.style.display = 'none';
  });
  receiptOverlay.addEventListener('click', () => {
    receiptModal.style.display = 'none';
  });
  receiptDone.addEventListener('click', () => {
    receiptModal.style.display = 'none';
    // Show invoice after receipt
    if (lastTransaction) {
      showInvoice(lastTransaction);
    }
  });

  // ==================== INVOICE ====================
  const invoice = createInvoiceDisplay(invoiceContainer);

  function showInvoice(transaction: any): void {
    if (!transaction) return;
    invoiceContainer.innerHTML = '';
    invoice.render(transaction);
    invoiceContainer.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function hideInvoice(): void {
    invoiceContainer.style.display = 'none';
    invoiceContainer.innerHTML = '';
  }

  invoiceContainer.addEventListener('click', (e) => {
    if (e.target === invoiceContainer) {
      hideInvoice();
    }
  });

  // ==================== INITIAL RENDER ====================
  renderCategories();
  renderMenu();
  updateCartDisplay();

  return el;
}
