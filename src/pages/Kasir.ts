/* ==========================================================================
   Halaman Kasir - Pecel Lele Arshaka (POS)
   Layout: Header Transaksi + Info Pelanggan + [Daftar Menu | Panel Transaksi]
   Referensi: Sketsa tangan pengguna
   ========================================================================== */

import { CartItem, MenuItem, OrderType, PaymentMethod } from '../types/transaction';
import { getMenuItems, getAvailableMenuItems } from '../data/menu';
import { transactionService } from '../services/transaction-service';
import { createInvoiceDisplay } from '../components/InvoiceDisplay';

export function createKasirPage(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'page-container kasir-page';

  // ==================== STATE ====================
  let cartItems: CartItem[] = [];
  interface HeldTransaction {
    id: string;
    timestamp: string;
    items: CartItem[];
    invoiceNumber: string;
    customerName: string;
    queueNumber: string;
    tableNumber: string;
  }
  let heldTransactions: HeldTransaction[] = [];
  let orderType: OrderType = 'dine-in';
  let selectedPaymentMethod: PaymentMethod = 'cash';
  let cashReceived: number | undefined;
  let lastTransaction: any = null;
  let currentInvoiceNumber: string = '';
  let currentTransactionId: string = '';

  // ==================== DOM ELEMENTS ====================
  el.innerHTML = `
    <!-- ==================== HEADER TRANSAKSI ==================== -->
    <div class="kasir-transaction-header">
      <div class="kasir-transaction-title-group">
        <h1 class="kasir-transaction-title">Transaksi Kasir</h1>
        <p class="kasir-transaction-subtitle">Pecel Lele Arshaka POS</p>
      </div>
      <div class="kasir-transaction-meta">
        <div class="kasir-meta-item">
          <span class="kasir-meta-label">Tanggal</span>
          <span class="kasir-meta-value" id="kasir-meta-date">-</span>
        </div>
        <div class="kasir-meta-item">
          <span class="kasir-meta-label">Jam</span>
          <span class="kasir-meta-value" id="kasir-meta-time">-</span>
        </div>
        <div class="kasir-meta-item">
          <span class="kasir-meta-label">Kasir</span>
          <span class="kasir-meta-value" id="kasir-meta-cashier">-</span>
        </div>
      </div>
    </div>

    <!-- ==================== INFO PELANGGAN & PESANAN ==================== -->
    <div class="kasir-customer-info">
      <div class="kasir-info-row">
        <div class="kasir-info-field">
          <label class="kasir-info-label">Nomor Invoice</label>
          <span class="kasir-info-value" id="kasir-invoice-number">-</span>
        </div>
        <div class="kasir-info-field">
          <label class="kasir-info-label">Nama Pelanggan</label>
          <input type="text" class="kasir-info-input glass-input" id="kasir-customer-name" placeholder="Nama pelanggan..." />
        </div>
        <div class="kasir-info-field">
          <label class="kasir-info-label">Antrean</label>
          <input type="text" class="kasir-info-input glass-input" id="kasir-queue-number" placeholder="Antrean..." />
        </div>
        <div class="kasir-info-field">
          <label class="kasir-info-label">Meja</label>
          <input type="text" class="kasir-info-input glass-input" id="kasir-table-number" placeholder="Meja..." />
        </div>
      </div>
    </div>

    <!-- ==================== AREA UTAMA: MENU (kiri) + TRANSAKSI (kanan) ==================== -->
    <div class="kasir-main-area">
      <!-- KIRI: DAFTAR MENU -->
      <section class="kasir-menu-area" aria-label="Daftar Menu">
        <div class="kasir-menu-header">
          <h2 class="kasir-menu-title">Daftar Menu</h2>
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

        <div class="kasir-category-tabs">
          <button class="kasir-category-tab active" data-category="Makanan">Makanan</button>
          <button class="kasir-category-tab" data-category="Tambahan">Tambahan</button>
          <button class="kasir-category-tab" data-category="Minuman">Minuman</button>
        </div>

        <div class="kasir-menu-grid-scroll">
          <div class="kasir-menu-grid" id="kasir-menu-grid"></div>
        </div>
      </section>

      <!-- KANAN: PANEL TRANSAKSI -->
      <aside class="kasir-transaction-panel" aria-label="Panel Transaksi">
        <div class="kasir-transaction-header-panel">
          <div class="kasir-cart-icon">🛒</div>
          <div class="kasir-transaction-total">
            <span class="kasir-total-label">Total</span>
            <span class="kasir-total-value" id="kasir-transaction-total">Rp 0</span>
          </div>
        </div>

        <div class="kasir-transaction-items-scroll" id="kasir-transaction-items">
          <div class="kasir-transaction-items-list">
            <!-- Item transaksi diisi oleh renderTransactionPanel() -->
          </div>
        </div>

        <div class="kasir-transaction-footer">
          <div class="kasir-action-buttons">
            <button class="kasir-btn-action kasir-btn-pay" id="kasir-btn-pay" disabled>
              PAY
            </button>
            <button class="kasir-btn-action kasir-btn-hold" id="kasir-btn-hold" disabled>
              HOLD
            </button>
            <button class="kasir-btn-action kasir-btn-cancel" id="kasir-btn-cancel" disabled>
              CANCEL
            </button>
          </div>
        </div>
      </aside>
    </div>

    <!-- ==================== MODAL PEMBAYARAN ==================== -->
    <div class="kasir-payment-modal" id="kasir-payment-modal" style="display: none;">
      <div class="kasir-payment-backdrop" id="kasir-payment-backdrop"></div>
      <div class="kasir-payment-dialog glass-modal">
        <div class="kasir-payment-header">
          <h2 class="kasir-payment-title">Pembayaran</h2>
          <p class="kasir-payment-subtitle">Selesaikan transaksi pelanggan</p>
        </div>

        <div class="kasir-payment-body">
          <div class="kasir-payment-section">
            <h3 class="kasir-payment-section-title">Ringkasan Transaksi</h3>
            <div class="kasir-payment-items" id="kasir-payment-items"></div>
            <div class="kasir-payment-row kasir-payment-row-total">
              <span class="kasir-payment-row-label">Total</span>
              <span class="kasir-payment-row-value" id="kasir-payment-total">Rp 0</span>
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
          <button class="kasir-btn-save glass-btn btn-primary" id="kasir-btn-payment-save">Konfirmasi Pembayaran</button>
        </div>
      </div>
    </div>

    <!-- ==================== MODAL HOLD TRANSACTIONS ==================== -->
    <div class="kasir-hold-modal" id="kasir-hold-modal" style="display: none;">
      <div class="kasir-hold-backdrop" id="kasir-hold-backdrop"></div>
      <div class="kasir-hold-dialog glass-modal">
        <div class="kasir-hold-header">
          <h2 class="kasir-hold-title">Transaksi Ditahan</h2>
          <p class="kasir-hold-subtitle">Pilih transaksi untuk dipulihkan</p>
        </div>
        <div class="kasir-hold-body">
          <div class="kasir-hold-list" id="kasir-hold-list">
            <!-- Daftar transaksi ditahan diisi oleh renderHoldList() -->
          </div>
        </div>
        <div class="kasir-hold-footer">
          <button class="kasir-btn-cancel glass-btn" id="kasir-btn-hold-close">Tutup</button>
        </div>
      </div>
    </div>

    <!-- ==================== MODAL RESIT ==================== -->
    <div class="kasir-receipt-modal" id="kasir-receipt-modal" style="display: none;">
      <div class="kasir-receipt-overlay" id="kasir-receipt-overlay"></div>
      <div class="kasir-receipt-dialog glass-modal">
        <div class="kasir-receipt-header">
          <h3 id="kasir-receipt-title">Resit Transaksi</h3>
          <button class="kasir-receipt-close" id="kasir-receipt-close">×</button>
        </div>
        <div class="kasir-receipt-content" id="kasir-receipt-content"></div>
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
  const transactionItemsContainer = el.querySelector('#kasir-transaction-items') as HTMLElement;
  const transactionTotalValue = el.querySelector('#kasir-transaction-total') as HTMLElement;
  const payBtn = el.querySelector('#kasir-btn-pay') as HTMLButtonElement;
  const holdBtn = el.querySelector('#kasir-btn-hold') as HTMLButtonElement;
  const cancelBtn = el.querySelector('#kasir-btn-cancel') as HTMLButtonElement;
  const paymentModal = el.querySelector('#kasir-payment-modal') as HTMLElement;
  const paymentBackdrop = el.querySelector('#kasir-payment-backdrop') as HTMLElement;
  const paymentDialog = el.querySelector('#kasir-payment-dialog') as HTMLElement;
  const paymentItems = el.querySelector('#kasir-payment-items') as HTMLElement;
  const paymentTotal = el.querySelector('#kasir-payment-total') as HTMLElement;
  const cashReceivedInput = el.querySelector('#kasir-cash-received') as HTMLInputElement;
  const cashFeedback = el.querySelector('#kasir-cash-feedback') as HTMLElement;
  const cashHintTotal = el.querySelector('#kasir-cash-hint-total') as HTMLElement;
  const receiptModal = el.querySelector('#kasir-receipt-modal') as HTMLElement;
  const receiptOverlay = el.querySelector('#kasir-receipt-overlay') as HTMLElement;
  const receiptContent = el.querySelector('#kasir-receipt-content') as HTMLElement;
  const receiptClose = el.querySelector('#kasir-receipt-close') as HTMLElement;
  const receiptDone = el.querySelector('#kasir-receipt-done') as HTMLElement;
  const invoiceContainer = el.querySelector('#kasir-invoice-container') as HTMLElement;
  const holdModal = el.querySelector('#kasir-hold-modal') as HTMLElement;
  const holdBackdrop = el.querySelector('#kasir-hold-backdrop') as HTMLElement;
  const holdDialog = el.querySelector('#kasir-hold-dialog') as HTMLElement;
  const holdList = el.querySelector('#kasir-hold-list') as HTMLElement;
  const holdClose = el.querySelector('#kasir-btn-hold-close') as HTMLElement;

  // Meta elements
  const metaDate = el.querySelector('#kasir-meta-date') as HTMLElement;
  const metaTime = el.querySelector('#kasir-meta-time') as HTMLElement;
  const metaCashier = el.querySelector('#kasir-meta-cashier') as HTMLElement;
  const invoiceNumberEl = el.querySelector('#kasir-invoice-number') as HTMLElement;
  const customerNameInput = el.querySelector('#kasir-customer-name') as HTMLInputElement;
  const queueNumberInput = el.querySelector('#kasir-queue-number') as HTMLInputElement;
  const tableNumberInput = el.querySelector('#kasir-table-number') as HTMLInputElement;

  // ==================== STATE & DISPLAY ====================
  function getTotal(): number {
    return cartItems.reduce((sum, item) => sum + item.subtotal, 0);
  }

  function getItemCount(): number {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0);
  }

  function generateInvoiceNumber(): string {
    const now = new Date();
    const dateStr = now.toISOString().slice(2, 10).replace(/-/g, '');
    const timeStr = now.toTimeString().slice(0, 5).replace(':', '');
    return `PL-${dateStr}-${timeStr}`;
  }

  function updateMetaInfo(): void {
    const now = new Date();
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    if (metaDate) metaDate.textContent = now.toLocaleDateString('id-ID', options);
    if (metaTime) {
      const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      metaTime.textContent = timeStr;
      setTimeout(updateMetaInfo, 1000);
    }
    if (metaCashier) metaCashier.textContent = 'Kasir Arshaka';
  }

  function generateTransactionId(): string {
    return 'TXN-' + Date.now().toString(36).toUpperCase();
  }

  function newTransaction(): void {
    cartItems = [];
    currentInvoiceNumber = generateInvoiceNumber();
    currentTransactionId = generateTransactionId();
    if (invoiceNumberEl) invoiceNumberEl.textContent = currentInvoiceNumber;
    if (customerNameInput) customerNameInput.value = '';
    if (queueNumberInput) queueNumberInput.value = '';
    if (tableNumberInput) tableNumberInput.value = '';
    renderTransactionPanel();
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
    renderTransactionPanel();
  }

  function renderTransactionPanel(): void {
    const total = getTotal();
    const count = getItemCount();
    const hasItems = cartItems.length > 0;

    if (transactionTotalValue) transactionTotalValue.textContent = `Rp ${total.toLocaleString('id-ID')}`;
    if (payBtn) payBtn.disabled = !hasItems;
    if (holdBtn) holdBtn.disabled = !hasItems;
    if (cancelBtn) cancelBtn.disabled = !hasItems;

    if (transactionItemsContainer) {
      transactionItemsContainer.innerHTML = `
        <div class="kasir-transaction-items-list">
          ${cartItems.length === 0
            ? `
              <div class="kasir-transaction-empty">
                <span class="kasir-transaction-empty-icon">🛒</span>
                <p class="kasir-transaction-empty-text">Belum ada item</p>
                <p class="kasir-transaction-empty-hint">Pilih menu dari daftar untuk memulai transaksi</p>
              </div>
            `
            : cartItems.map((item) => `
              <div class="kasir-transaction-item glass-card" data-id="${item.menuItem.id}">
                <div class="kasir-transaction-item-info">
                  <div class="kasir-transaction-item-name">${item.menuItem.name}</div>
                  <div class="kasir-transaction-item-price">Rp ${item.menuItem.price.toLocaleString('id-ID')}</div>
                </div>
                <div class="kasir-transaction-item-controls">
                  <button class="kasir-transaction-btn kasir-transaction-btn-decrease glass-btn" data-id="${item.menuItem.id}">−</button>
                  <span class="kasir-transaction-item-qty">${item.quantity}</span>
                  <button class="kasir-transaction-btn kasir-transaction-btn-increase glass-btn" data-id="${item.menuItem.id}">+</button>
                  <button class="kasir-transaction-btn kasir-transaction-btn-remove glass-btn" data-id="${item.menuItem.id}">Hapus</button>
                </div>
                <div class="kasir-transaction-item-subtotal">Rp ${item.subtotal.toLocaleString('id-ID')}</div>
              </div>
            `).join('')
          }
        </div>
      `;

      // Event listeners for transaction item controls
      transactionItemsContainer.querySelectorAll('.kasir-transaction-btn-increase').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-id')!;
          const item = cartItems.find((i) => i.menuItem.id === id);
          if (item) {
            item.quantity += 1;
            item.subtotal = item.menuItem.price * item.quantity;
            renderTransactionPanel();
          }
        });
      });
      transactionItemsContainer.querySelectorAll('.kasir-transaction-btn-decrease').forEach((btn) => {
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
            renderTransactionPanel();
          }
        });
      });
      transactionItemsContainer.querySelectorAll('.kasir-transaction-btn-remove').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-id')!;
          cartItems = cartItems.filter((i) => i.menuItem.id !== id);
          renderTransactionPanel();
        });
      });
    }
  }

  // ==================== MENU RENDERING ====================
  let activeCategory = 'Makanan';
  const allMenuItems = getMenuItems();
  const categories = ['Makanan', 'Tambahan', 'Minuman'];

  function renderCategories(): void {
    const categoryTabs = el.querySelectorAll('.kasir-category-tab');
    categoryTabs.forEach((tab) => {
      tab.classList.toggle('active', tab.getAttribute('data-category') === activeCategory);
      tab.addEventListener('click', () => {
        activeCategory = tab.getAttribute('data-category')!;
        categoryTabs.forEach((t) => t.classList.toggle('active', t === tab));
        renderMenu();
      });
    });
  }

  // Event delegation for menu grid clicks
  function handleMenuGridClick(e: MouseEvent): void {
    const target = e.target as HTMLElement;
    const card = target.closest('.kasir-menu-card');
    if (!card) return;
    const id = card.getAttribute('data-id');
    if (!id) return;
    const menuItem = getMenuItems().find((i) => i.id === id);
    if (menuItem) {
      addToCart(menuItem);
    }
  }

  menuGrid.addEventListener('click', handleMenuGridClick);

  function renderMenu(): void {
    let items = getAvailableMenuItems();

    if (activeCategory !== 'Semua') {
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
        <div class="kasir-menu-card-image">🍗</div>
        <div class="kasir-menu-card-name">${item.name}</div>
        <div class="kasir-menu-card-price">Rp ${item.price.toLocaleString('id-ID')}</div>
      </div>
    `).join('');
  }

  searchInput.addEventListener('input', () => {
    renderMenu();
  });

  // ==================== HOLD FEATURE ====================
  function saveHoldTransaction(): void {
    if (cartItems.length === 0) return;
    const holdEntry = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      items: [...cartItems],
      invoiceNumber: currentInvoiceNumber,
      customerName: customerNameInput.value,
      queueNumber: queueNumberInput.value,
      tableNumber: tableNumberInput.value,
    };
    heldTransactions.push(holdEntry);
    localStorage.setItem('held_transactions', JSON.stringify(heldTransactions));
    newTransaction();
  }

  function renderHoldList(): void {
    if (!holdList) return;
    if (heldTransactions.length === 0) {
      holdList.innerHTML = `
        <div class="kasir-hold-empty">
          <span class="kasir-hold-empty-icon">📭</span>
          <p class="kasir-hold-empty-text">Tidak ada transaksi ditahan</p>
        </div>
      `;
      return;
    }
    holdList.innerHTML = heldTransactions.map((hold) => `
      <div class="kasir-hold-item glass-card" data-id="${hold.id}">
        <div class="kasir-hold-item-info">
          <div class="kasir-hold-item-invoice">${hold.invoiceNumber}</div>
          <div class="kasir-hold-item-time">${new Date(hold.timestamp).toLocaleString('id-ID')}</div>
          ${hold.customerName ? `<div class="kasir-hold-item-customer">${hold.customerName}</div>` : ''}
        </div>
        <div class="kasir-hold-item-actions">
          <button class="kasir-hold-btn-restore glass-btn btn-primary" data-id="${hold.id}">Pulihkan</button>
          <button class="kasir-hold-btn-delete glass-btn" data-id="${hold.id}">Hapus</button>
        </div>
      </div>
    `).join('');

    holdList.querySelectorAll('.kasir-hold-btn-restore').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id')!;
        const hold = heldTransactions.find((h) => h.id === id);
        if (hold) {
          cartItems = hold.items.map((item: any) => ({
            menuItem: item.menuItem,
            quantity: item.quantity,
            subtotal: item.subtotal,
          }));
          currentInvoiceNumber = hold.invoiceNumber;
          currentTransactionId = generateTransactionId();
          if (invoiceNumberEl) invoiceNumberEl.textContent = currentInvoiceNumber;
          if (customerNameInput) customerNameInput.value = hold.customerName || '';
          if (queueNumberInput) queueNumberInput.value = hold.queueNumber || '';
          if (tableNumberInput) tableNumberInput.value = hold.tableNumber || '';
          heldTransactions = heldTransactions.filter((h) => h.id !== id);
          localStorage.setItem('held_transactions', JSON.stringify(heldTransactions));
          renderTransactionPanel();
          closeHoldModal();
        }
      });
    });
    holdList.querySelectorAll('.kasir-hold-btn-delete').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id')!;
        heldTransactions = heldTransactions.filter((h) => h.id !== id);
        localStorage.setItem('held_transactions', JSON.stringify(heldTransactions));
        renderHoldList();
      });
    });
  }

  function openHoldModal(): void {
    renderHoldList();
    holdModal.style.display = 'flex';
    holdBackdrop.style.display = 'block';
    holdDialog.style.display = 'block';
  }

  function closeHoldModal(): void {
    holdModal.style.display = 'none';
    holdBackdrop.style.display = 'none';
    holdDialog.style.display = 'none';
  }

  // Load held transactions from localStorage
  function loadHeldTransactions(): void {
    try {
      const stored = localStorage.getItem('held_transactions');
      if (stored) {
        heldTransactions = JSON.parse(stored);
      }
    } catch {}
  }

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

  // Pay button -> open payment modal
  payBtn.addEventListener('click', () => {
    openPaymentModal();
  });

  // Hold button -> open hold modal
  holdBtn.addEventListener('click', () => {
    openHoldModal();
  });

  // Cancel button -> confirm before clearing
  cancelBtn.addEventListener('click', () => {
    if (cartItems.length === 0) return;
    if (confirm('Yakin ingin membatalkan transaksi ini? Semua item akan dihapus.')) {
      newTransaction();
    }
  });

  // Payment cancel
  const paymentCancel = el.querySelector('#kasir-btn-payment-cancel') as HTMLElement;
  paymentCancel.addEventListener('click', () => {
    closePaymentModal();
  });

  // Backdrop click to close payment
  paymentBackdrop.addEventListener('click', () => {
    closePaymentModal();
  });

  // Hold close
  holdClose.addEventListener('click', () => {
    closeHoldModal();
  });
  holdBackdrop.addEventListener('click', () => {
    closeHoldModal();
  });

  // ==================== COMPLETE TRANSACTION ====================
  const paymentSave = el.querySelector('#kasir-btn-payment-save') as HTMLButtonElement;
  paymentSave.addEventListener('click', async () => {
    const total = getTotal();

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
        id: currentTransactionId,
        invoiceNumber: currentInvoiceNumber,
        items: cartItems.map((item) => ({
          menuItemId: item.menuItem.id,
          menuItemName: item.menuItem.name,
          price: item.menuItem.price,
          quantity: item.quantity,
          subtotal: item.subtotal,
        })),
        orderType,
        paymentMethod: selectedPaymentMethod,
        total,
        payment: selectedPaymentMethod === 'cash' ? cashReceived : total,
        change_amount: change,
        customerName: customerNameInput.value || '',
        queueNumber: queueNumberInput.value || '',
        tableNumber: tableNumberInput.value || '',
        cashReceived: selectedPaymentMethod === 'cash' ? cashReceived : undefined,
      };

      const transaction = await transactionService.saveTransaction(request);
      lastTransaction = transaction;

      // Update shift
      try {
        const { shiftService } = await import('../services/shift-service');
        shiftService.addTransactionToShift(transaction);
      } catch {}

      // Print receipt
      printReceipt(transaction);

      // Clear cart and start new transaction
      newTransaction();

      // Close payment modal
      closePaymentModal();

    } catch (error) {
      paymentSave.disabled = false;
      paymentSave.textContent = 'Konfirmasi Pembayaran';
      alert(error instanceof Error ? error.message : 'Gagal menyimpan transaksi');
    }
  });

  // ==================== PRINT RECEIPT ====================
  function printReceipt(transaction: any): void {
    const itemsHtml = (transaction.items || []).map((it: any) => `
      <div style="display: flex; justify-content: space-between; margin: 0.5rem 0;">
        <span>${it.menuItemName || it.name} x${it.quantity}</span>
        <span>Rp ${(it.price * it.quantity).toLocaleString('id-ID')}</span>
      </div>
    `).join('');

    const receiptHtml = `
      <h3>Resit Transaksi #${transaction.invoiceNumber}</h3>
      <div style="margin: 1rem 0;">
        ${itemsHtml}
        <div style="display: flex; justify-content: space-between; font-weight: bold; margin-top: 1rem;">
          <span>Total</span>
          <span>Rp ${transaction.total.toLocaleString('id-ID')}</span>
        </div>
      </div>
      <div style="margin: 1rem 0; font-size: 0.9rem;">
        <span>Customer:</span> ${transaction.customerName || 'Tidak diketahui'}<br>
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
  updateMetaInfo();
  loadHeldTransactions();
  newTransaction();
  renderCategories();
  renderMenu();
  renderTransactionPanel();

  return el;
}
