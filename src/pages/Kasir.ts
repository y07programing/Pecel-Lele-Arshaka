/* ==========================================================================
   Halaman Kasir - Pecel Lele Arshaka (POS)
   Layout: Sidebar (kiri) + Produk (tengah) + Panel Pesanan (kanan)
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
  let orderType: OrderType = 'dine-in';
  let selectedPaymentMethod: PaymentMethod = 'cash';
  let cashReceived: number | undefined;
  let lastTransaction: any = null;

  // ==================== DOM ELEMENTS ====================
  el.innerHTML = `
    <!-- Header halaman -->
    <div class="kasir-page-header">
      <h1 class="kasir-page-title">Kasir</h1>
      <p class="kasir-page-subtitle">Proses transaksi pelanggan Pecel Lele Arshaka</p>
    </div>

    <!-- ==================== LAYOUT UTAMA: 3 KOLOM ==================== -->
    <div class="kasir-main-layout">
      <!-- Sidebar kiri: Navigasi cepat -->
      <aside class="kasir-sidebar" aria-label="Navigasi Kasir">
        <div class="kasir-sidebar-brand">
          <div class="kasir-sidebar-logo">🍗</div>
          <div class="kasir-sidebar-name">Pecel Lele<br/>Arshaka</div>
        </div>
        <nav class="kasir-sidebar-nav">
          <button class="kasir-sidebar-nav-item active" data-section="kasir">
            <span class="kasir-sidebar-nav-icon">🧾</span>
            <span class="kasir-sidebar-nav-label">Kasir</span>
          </button>
          <button class="kasir-sidebar-nav-item" data-section="menu">
            <span class="kasir-sidebar-nav-icon">📋</span>
            <span class="kasir-sidebar-nav-label">Menu</span>
          </button>
          <button class="kasir-sidebar-nav-item" data-section="stok">
            <span class="kasir-sidebar-nav-icon">📦</span>
            <span class="kasir-sidebar-nav-label">Stok</span>
          </button>
          <button class="kasir-sidebar-nav-item" data-section="riwayat">
            <span class="kasir-sidebar-nav-icon">🕒</span>
            <span class="kasir-sidebar-nav-label">Riwayat</span>
          </button>
        </nav>
        <div class="kasir-sidebar-footer">
          <button class="kasir-sidebar-btn-shift" id="kasir-sidebar-btn-shift">
            <span class="kasir-sidebar-shift-icon">🔄</span>
            <span class="kasir-sidebar-shift-label">Shift</span>
          </button>
        </div>
      </aside>

      <!-- Area tengah: Daftar Produk -->
      <section class="kasir-products-area" aria-label="Daftar Menu">
        <div class="kasir-products-header">
          <div class="kasir-products-title-group">
            <h2 class="kasir-products-title">Daftar Menu</h2>
            <p class="kasir-products-subtitle">Pilih item untuk ditambahkan ke keranjang</p>
          </div>
          <div class="kasir-products-actions">
            <button class="kasir-btn-order-type glass-btn" id="kasir-btn-order-type">
              ${orderType === 'dine-in' ? 'Makan di Sini' : 'Take Away'}
            </button>
          </div>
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

      <!-- Panel kanan: Pesanan & Pembayaran -->
      <aside class="kasir-order-panel" aria-label="Ringkasan Pesanan">
        <div class="kasir-order-header">
          <h2 class="kasir-order-title">Keranjang Belanja</h2>
          <p class="kasir-order-subtitle">Ulas item sebelum checkout</p>
        </div>

        <div class="kasir-order-items-scroll" id="kasir-order-items">
          <!-- Cart items diisi oleh renderOrderPanel() -->
        </div>

        <div class="kasir-order-summary sticky">
          <div class="kasir-order-summary-row">
            <span class="kasir-order-summary-label">Total Item</span>
            <span class="kasir-order-summary-value" id="kasir-order-item-count">0</span>
          </div>
          <div class="kasir-order-summary-row kasir-order-summary-total">
            <span class="kasir-order-summary-label">Total Bayar</span>
            <span class="kasir-order-summary-value" id="kasir-order-total-value">Rp 0</span>
          </div>

          <div class="kasir-order-payment-methods">
            <label class="kasir-payment-option kasir-payment-selected" data-method="cash">
              <input type="radio" name="orderPaymentMethod" value="cash" checked>
              <span class="kasir-payment-option-label">Tunai</span>
            </label>
            <label class="kasir-payment-option" data-method="qris">
              <input type="radio" name="orderPaymentMethod" value="qris">
              <span class="kasir-payment-option-label">QRIS / Bank</span>
            </label>
          </div>

          <button class="kasir-btn-pay" id="kasir-btn-pay" disabled>
            Bayar & Hitung Kembalian
          </button>
        </div>
      </aside>
    </div>

    <!-- ==================== MODAL PEMBAYARAN (pop-up di tengah layar) ==================== -->
    <div class="kasir-payment-modal" id="kasir-payment-modal" style="display: none;">
      <div class="kasir-payment-backdrop" id="kasir-payment-backdrop"></div>
      <div class="kasir-payment-dialog glass-modal">
        <div class="kasir-payment-header">
          <h2 class="kasir-payment-title">Pembayaran</h2>
          <p class="kasir-payment-subtitle">Selesaikan transaksi pelanggan</p>
        </div>

        <div class="kasir-payment-body">
          <div class="kasir-payment-section">
            <h3 class="kasir-payment-section-title">Ringkasan Pesanan</h3>
            <div class="kasir-payment-items" id="kasir-payment-items">
              <!-- Item checkout diisi oleh renderPaymentItems() -->
            </div>
            <div class="kasir-payment-row">
              <span class="kasir-payment-row-label">Total Pembayaran</span>
              <span class="kasir-payment-row-value" id="kasir-payment-total">Rp 0</span>
            </div>
            <div class="kasir-payment-row">
              <span class="kasir-payment-row-label">Jenis Pesanan</span>
              <span class="kasir-payment-row-value" id="kasir-payment-order-type">Makan di Sini</span>
            </div>
          </div>

          <div class="kasir-payment-section">
            <h3 class="kasir-payment-section-title">Metode Pembayaran</h3>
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

          <div class="kasir-payment-section kasir-cash-section">
            <h3 class="kasir-payment-section-title">Pembayaran Tunai</h3>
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

          <div class="kasir-payment-section kasir-non-cash-section" style="display: none;">
            <div class="kasir-payment-status-info">
              <span class="kasir-payment-status-badge kasir-status-pending">Menunggu Verifikasi</span>
              <p class="kasir-payment-status-text">Pembayaran melalui <span id="kasir-non-cash-method">QRIS</span> akan diverifikasi secara manual.</p>
            </div>
          </div>
        </div>

        <div class="kasir-payment-footer">
          <button class="kasir-btn-cancel glass-btn" id="kasir-btn-payment-cancel">Batal</button>
          <button
            class="kasir-btn-save glass-btn btn-primary"
            id="kasir-btn-payment-save"
          >
            Konfirmasi Pembayaran
          </button>
        </div>
      </div>
    </div>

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
  const orderItemsContainer = el.querySelector('#kasir-order-items') as HTMLElement;
  const orderItemCount = el.querySelector('#kasir-order-item-count') as HTMLElement;
  const orderTotalValue = el.querySelector('#kasir-order-total-value') as HTMLElement;
  const orderPayBtn = el.querySelector('#kasir-btn-pay') as HTMLButtonElement;
  const paymentModal = el.querySelector('#kasir-payment-modal') as HTMLElement;
  const paymentBackdrop = el.querySelector('#kasir-payment-backdrop') as HTMLElement;
  const paymentDialog = el.querySelector('#kasir-payment-dialog') as HTMLElement;
  const paymentItems = el.querySelector('#kasir-payment-items') as HTMLElement;
  const paymentTotal = el.querySelector('#kasir-payment-total') as HTMLElement;
  const paymentOrderType = el.querySelector('#kasir-payment-order-type') as HTMLElement;
  const cashReceivedInput = el.querySelector('#kasir-cash-received') as HTMLInputElement;
  const cashFeedback = el.querySelector('#kasir-cash-feedback') as HTMLElement;
  const cashHintTotal = el.querySelector('#kasir-cash-hint-total') as HTMLElement;
  const receiptModal = el.querySelector('#kasir-receipt-modal') as HTMLElement;
  const receiptOverlay = el.querySelector('#kasir-receipt-overlay') as HTMLElement;
  const receiptContent = el.querySelector('#kasir-receipt-content') as HTMLElement;
  const receiptClose = el.querySelector('#kasir-receipt-close') as HTMLElement;
  const receiptDone = el.querySelector('#kasir-receipt-done') as HTMLElement;
  const invoiceContainer = el.querySelector('#kasir-invoice-container') as HTMLElement;
  const orderTypeBtn = el.querySelector('#kasir-btn-order-type') as HTMLButtonElement;

  // ==================== STATE & DISPLAY ====================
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
    renderOrderPanel();
  }

  function renderOrderPanel(): void {
    const total = getTotal();
    const count = getItemCount();
    const hasItems = cartItems.length > 0;

    if (orderItemCount) orderItemCount.textContent = count.toString();
    if (orderTotalValue) orderTotalValue.textContent = `Rp ${total.toLocaleString('id-ID')}`;
    if (orderPayBtn) {
      orderPayBtn.disabled = !hasItems;
    }

    if (orderItemsContainer) {
      orderItemsContainer.innerHTML = `
        <div class="kasir-order-items-list">
          ${cartItems.length === 0
            ? `
              <div class="kasir-order-empty">
                <span class="kasir-order-empty-icon">🛒</span>
                <p class="kasir-order-empty-text">Keranjang kosong</p>
                <p class="kasir-order-empty-hint">Pilih menu dari daftar untuk memulai pesanan</p>
              </div>
            `
            : cartItems.map((item) => `
              <div class="kasir-order-item glass-card" data-id="${item.menuItem.id}">
                <div class="kasir-order-item-info">
                  <div class="kasir-order-item-name">${item.menuItem.name}</div>
                  <div class="kasir-order-item-price">Rp ${item.menuItem.price.toLocaleString('id-ID')}</div>
                </div>
                <div class="kasir-order-item-controls">
                  <button class="kasir-order-btn kasir-order-btn-decrease glass-btn" data-id="${item.menuItem.id}">−</button>
                  <span class="kasir-order-item-qty">${item.quantity}</span>
                  <button class="kasir-order-btn kasir-order-btn-increase glass-btn" data-id="${item.menuItem.id}">+</button>
                  <button class="kasir-order-btn kasir-order-btn-remove glass-btn" data-id="${item.menuItem.id}">Hapus</button>
                </div>
                <div class="kasir-order-item-subtotal">Rp ${item.subtotal.toLocaleString('id-ID')}</div>
              </div>
            `).join('')
          }
        </div>
      `;

      // Cart item event listeners (delegation via container)
      orderItemsContainer.querySelectorAll('.kasir-order-btn-increase').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-id')!;
          const item = cartItems.find((i) => i.menuItem.id === id);
          if (item) {
            item.quantity += 1;
            item.subtotal = item.menuItem.price * item.quantity;
            renderOrderPanel();
          }
        });
      });
      orderItemsContainer.querySelectorAll('.kasir-order-btn-decrease').forEach((btn) => {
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
            renderOrderPanel();
          }
        });
      });
      orderItemsContainer.querySelectorAll('.kasir-order-btn-remove').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-id')!;
          cartItems = cartItems.filter((i) => i.menuItem.id !== id);
          renderOrderPanel();
        });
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

  // Order type toggle
  orderTypeBtn.addEventListener('click', () => {
    orderType = orderType === 'dine-in' ? 'takeaway' : 'dine-in';
    orderTypeBtn.textContent = orderType === 'dine-in' ? 'Makan di Sini' : 'Take Away';
  });

  // Payment method selection in order panel
  el.querySelectorAll('.kasir-payment-option[data-method]').forEach((option) => {
    option.addEventListener('click', () => {
      const method = option.getAttribute('data-method') as PaymentMethod;
      selectedPaymentMethod = method;
      cashReceived = undefined;

      el.querySelectorAll('.kasir-payment-option').forEach((o) => {
        o.classList.toggle('kasir-payment-selected', o === option);
      });
      const radios = el.querySelectorAll('input[name="orderPaymentMethod"]') as NodeListOf<HTMLInputElement>;
      radios.forEach((r) => { r.checked = r.value === method; });

      renderPaymentMethods();
    });
  });

  // ==================== PAYMENT MODAL ====================
  function openPaymentModal(): void {
    if (cartItems.length === 0) return;
    renderPaymentItems();
    paymentModal.style.display = 'flex';
    paymentBackdrop.style.display = 'block';
    paymentDialog.style.display = 'block';
    renderPaymentMethods();
  }

  function closePaymentModal(): void {
    paymentModal.style.display = 'none';
    paymentBackdrop.style.display = 'none';
    paymentDialog.style.display = 'none';
  }

  function renderPaymentItems(): void {
    const total = getTotal();
    if (paymentTotal) paymentTotal.textContent = `Rp ${total.toLocaleString('id-ID')}`;
    if (paymentOrderType) paymentOrderType.textContent = orderType === 'dine-in' ? 'Makan di Sini' : 'Take Away';

    if (paymentItems) {
      paymentItems.innerHTML = cartItems.map((item) => `
        <div class="kasir-payment-item">
          <span class="kasir-payment-item-name">${item.menuItem.name}</span>
          <span class="kasir-payment-item-qty">×${item.quantity}</span>
          <span class="kasir-payment-item-price">Rp ${item.subtotal.toLocaleString('id-ID')}</span>
        </div>
      `).join('');
    }
  }

  function renderPaymentMethods(): void {
    const total = getTotal();
    const isCash = selectedPaymentMethod === 'cash';

    const cashSection = el.querySelector('.kasir-cash-section') as HTMLElement | null;
    const nonCashSection = el.querySelector('.kasir-non-cash-section') as HTMLElement | null;
    const nonCashMethod = el.querySelector('#kasir-non-cash-method') as HTMLElement;

    if (cashSection) cashSection.style.display = isCash ? 'block' : 'none';
    if (nonCashSection) nonCashSection.style.display = isCash ? 'none' : 'block';
    if (nonCashMethod) nonCashMethod.textContent = selectedPaymentMethod === 'qris' ? 'QRIS' : 'Transfer Bank';

    const saveBtn = el.querySelector('#kasir-btn-payment-save') as HTMLButtonElement;
    if (saveBtn) {
      if (isCash) {
        saveBtn.disabled = !(cashReceived !== undefined && cashReceived >= total);
      } else {
        saveBtn.disabled = false;
      }
    }
  }

  // Payment method change in modal
  el.querySelectorAll('.kasir-payment-option[data-method]').forEach((option) => {
    option.addEventListener('click', () => {
      const method = option.getAttribute('data-method') as PaymentMethod;
      selectedPaymentMethod = method;
      cashReceived = undefined;

      el.querySelectorAll('.kasir-payment-option').forEach((o) => {
        o.classList.toggle('kasir-payment-selected', o === option);
      });
      const radios = el.querySelectorAll('input[name="paymentMethod"]') as NodeListOf<HTMLInputElement>;
      radios.forEach((r) => { r.checked = r.value === method; });

      const cashInput = el.querySelector('#kasir-cash-received') as HTMLInputElement;
      if (cashInput) cashInput.value = '';

      renderPaymentMethods();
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
    renderPaymentMethods();
  });

  // Pay button (order panel) -> open payment modal
  orderPayBtn.addEventListener('click', () => {
    openPaymentModal();
  });

  // Payment cancel
  const paymentCancel = el.querySelector('#kasir-btn-payment-cancel') as HTMLElement;
  paymentCancel.addEventListener('click', () => {
    closePaymentModal();
  });

  // Backdrop click to close
  paymentBackdrop.addEventListener('click', () => {
    closePaymentModal();
  });

  // ==================== COMPLETE TRANSACTION (mirip barbershop completeTransaction) ====================
  const paymentSave = el.querySelector('#kasir-btn-payment-save') as HTMLButtonElement;
  paymentSave.addEventListener('click', async () => {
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

    paymentSave.disabled = true;
    paymentSave.textContent = 'Menyimpan...';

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
      renderOrderPanel();

      // Close payment modal
      closePaymentModal();

    } catch (error) {
      paymentSave.disabled = false;
      paymentSave.textContent = 'Konfirmasi Pembayaran';
      alert(error instanceof Error ? error.message : 'Gagal menyimpan transaksi');
    }
  });

  // ==================== PRINT RECEIPT (mirip barbershop printReceipt) ====================
  function printReceipt(transaction: any): void {
    const itemsHtml = (transaction.items || []).map((it: any) => `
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
          <span>Rp ${transaction.total.toLocaleString('id-ID')}</span>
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
        <span>Rp ${(cashReceived! - transaction.total).toLocaleString('id-ID')}</span>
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
  renderOrderPanel();

  return el;
}
