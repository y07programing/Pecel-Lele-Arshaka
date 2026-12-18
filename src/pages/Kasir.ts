/* ==========================================================================
   Halaman Sales (Kasir) - Pecel Lele Arshaka
   Layout: Header (SALES + datetime + kasir) + Form (Invoice, Pelanggan, Antrean, Action)
   + Kiri: Menu (65%) + Kanan: Cart Panel (35%)
   ========================================================================== */

import { CartItem, MenuItem, OrderType } from '../types/transaction';
import { getMenuItems, getAvailableMenuItems } from '../data/menu';
import { transactionService, getJakartaDateString, getNextSequenceNumber } from '../services/transaction-service';
import { getSession } from '../services/auth-service';
import { router } from '../router';

export function createKasirPage(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'page-container kasir-page';

  // ==================== STATE ====================
  let cartItems: CartItem[] = [];
  let orderType: OrderType = 'dine-in';
  let customerName = 'Walk-in Customer';
  let queueNumber = '';
  let actionType = 'dine-in'; // 'dine-in' | 'takeaway' | 'delivery' | 'pickup-ojol'
  let ojolDriverName = '';
  let ojolCustomerName = '';
  let invoiceNumber = '';
  let currentSequenceNumber = 0;

  // ==================== DOM ELEMENTS ====================
  el.innerHTML = `
    <!-- ==================== HEADER ==================== -->
    <header class="kasir-header">
      <div class="kasir-header-left">
        <h1 class="kasir-header-title">SALES</h1>
      </div>
      <div class="kasir-header-center">
        <div class="kasir-datetime" id="kasir-datetime"></div>
      </div>
      <div class="kasir-header-right">
        <div class="kasir-cashier" id="kasir-cashier">Kasir: -</div>
      </div>
    </header>

    <!-- ==================== FORM TRANSAKSI ==================== -->
    <div class="kasir-form-section glass-panel">
      <div class="kasir-form-grid">
        <!-- Invoice -->
        <div class="kasir-form-field">
          <label class="kasir-form-label">Invoice</label>
          <input type="text" class="kasir-form-input glass-input" id="kasir-invoice" readonly />
        </div>

        <!-- Nama Pelanggan -->
        <div class="kasir-form-field">
          <label class="kasir-form-label">Nama Pelanggan</label>
          <input type="text" class="kasir-form-input glass-input" id="kasir-customer-name" placeholder="Walk-in Customer" />
        </div>

        <!-- Nomor Antrean -->
        <div class="kasir-form-field">
          <label class="kasir-form-label">Nomor Antrean</label>
          <input type="text" class="kasir-form-input glass-input" id="kasir-queue-number" readonly />
        </div>

        <!-- Action / Jenis Pesanan -->
        <div class="kasir-form-field">
          <label class="kasir-form-label">Action</label>
          <div class="kasir-action-buttons" id="kasir-action-buttons">
            <button type="button" class="kasir-action-btn active" data-action="dine-in">Makan di Tempat</button>
            <button type="button" class="kasir-action-btn" data-action="delivery">Delivery</button>
            <button type="button" class="kasir-action-btn" data-action="takeaway">Take Away</button>
            <button type="button" class="kasir-action-btn" data-action="pickup-ojol">Pickup Ojol</button>
          </div>
        </div>

        <!-- Pickup Ojol Fields (conditional) -->
        <div class="kasir-ojol-fields hidden" id="kasir-ojol-fields">
          <div class="kasir-form-field">
            <label class="kasir-form-label">Nama Driver Ojol</label>
            <input type="text" class="kasir-form-input glass-input" id="kasir-ojol-driver" placeholder="Nama driver" />
          </div>
          <div class="kasir-form-field">
            <label class="kasir-form-label">Nama Pelanggan Ojol</label>
            <input type="text" class="kasir-form-input glass-input" id="kasir-ojol-customer" placeholder="Nama pelanggan" />
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== AREA UTAMA: MENU (kiri) + CART (kanan) ==================== -->
    <div class="kasir-main-area">
      <!-- KIRI: DAFTAR MENU (65%) -->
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
          <button class="kasir-category-tab" data-category="Lauk Pendamping">Lauk Pendamping</button>
          <button class="kasir-category-tab" data-category="Minuman">Minuman</button>
        </div>

        <div class="kasir-menu-grid-scroll">
          <div class="kasir-menu-grid" id="kasir-menu-grid"></div>
        </div>
      </section>

      <!-- KANAN: CART PANEL (35%) -->
      <aside class="kasir-cart-panel" aria-label="Keranjang Belanja">
        <div class="kasir-cart-header">
          <span class="kasir-cart-icon">🛒</span>
          <h2 class="kasir-cart-title">Keranjang Belanja</h2>
        </div>

        <div class="kasir-cart-items-scroll" id="kasir-cart-items">
          <div class="kasir-cart-items-list">
            <!-- Item keranjang diisi oleh renderCartPanel() -->
          </div>
        </div>

        <div class="kasir-cart-footer">
          <div class="kasir-cart-summary">
            <div class="kasir-cart-total-row">
              <span class="kasir-cart-total-label">Total</span>
              <span class="kasir-cart-total-value" id="kasir-cart-total">Rp 0</span>
            </div>
            <div class="kasir-cart-total-row">
              <span class="kasir-cart-total-label">Item</span>
              <span class="kasir-cart-total-value" id="kasir-cart-item-count">0 item</span>
            </div>
          </div>
          <button class="kasir-btn-pay btn-primary" id="kasir-btn-pay" disabled>
            PAY
          </button>
        </div>
      </aside>
    </div>
  `;

  // ==================== DOM REFERENCES ====================
  const menuGrid = el.querySelector('#kasir-menu-grid') as HTMLElement;
  const searchInput = el.querySelector('#kasir-search-input') as HTMLInputElement;
  const cartItemsContainer = el.querySelector('#kasir-cart-items') as HTMLElement;
  const cartTotalEl = el.querySelector('#kasir-cart-total') as HTMLElement;
  const cartItemCountEl = el.querySelector('#kasir-cart-item-count') as HTMLElement;
  const payBtn = el.querySelector('#kasir-btn-pay') as HTMLButtonElement;
  const invoiceInput = el.querySelector('#kasir-invoice') as HTMLInputElement;
  const customerNameInput = el.querySelector('#kasir-customer-name') as HTMLInputElement;
  const queueNumberInput = el.querySelector('#kasir-queue-number') as HTMLInputElement;
  const actionButtons = el.querySelector('#kasir-action-buttons') as HTMLElement;
  const ojolFields = el.querySelector('#kasir-ojol-fields') as HTMLElement;
  const ojolDriverInput = el.querySelector('#kasir-ojol-driver') as HTMLInputElement;
  const ojolCustomerInput = el.querySelector('#kasir-ojol-customer') as HTMLInputElement;
  const datetimeEl = el.querySelector('#kasir-datetime') as HTMLElement;
  const cashierEl = el.querySelector('#kasir-cashier') as HTMLElement;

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

  function updateDateTime(): void {
    const now = new Date();
    const dateStr = now.toLocaleDateString('id-ID', {
      timeZone: 'Asia/Jakarta',
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    const timeStr = now.toLocaleTimeString('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    if (datetimeEl) {
      datetimeEl.textContent = `${dateStr} | ${timeStr}`;
    }
  }

  // ==================== INVOICE & QUEUE GENERATION ====================
  async function generateInvoiceAndQueue(): Promise<void> {
    const date = getJakartaDateString();
    const sequence = await getNextSequenceNumber(date);
    currentSequenceNumber = sequence;
    const seqStr = sequence.toString().padStart(4, '0'); // 0001, 0002, etc.
    const dateStr = date.replace(/-/g, '').substring(2); // YYMMDD
    invoiceNumber = `PLA-${dateStr}-${seqStr}`;
    if (invoiceInput) invoiceInput.value = invoiceNumber;

    // Generate queue number (simple increment per day)
    const queueSeq = sequence;
    queueNumber = `A${queueSeq.toString().padStart(3, '0')}`; // A001, A002, etc.
    if (queueNumberInput) queueNumberInput.value = queueNumber;
  }

  // ==================== CART RENDERING ====================
  function renderCartPanel(): void {
    const total = getTotal();
    const count = getItemCount();
    const hasItems = cartItems.length > 0;

    if (cartTotalEl) cartTotalEl.textContent = formatCurrency(total);
    if (cartItemCountEl) cartItemCountEl.textContent = `${count} item${count !== 1 ? 's' : ''}`;
    if (payBtn) payBtn.disabled = !hasItems;

    if (cartItemsContainer) {
      cartItemsContainer.innerHTML = `
        <div class="kasir-cart-items-list">
          ${cartItems.length === 0
            ? `
              <div class="kasir-cart-empty">
                <span class="kasir-cart-empty-icon">🛒</span>
                <p class="kasir-cart-empty-text">Keranjang kosong</p>
                <p class="kasir-cart-empty-hint">Pilih menu dari daftar kiri untuk memulai</p>
              </div>
            `
            : cartItems.map((item) => `
                <div class="kasir-cart-item glass-card" data-id="${item.menuItem.id}">
                  <div class="kasir-cart-item-info">
                    <div class="kasir-cart-item-name">${item.menuItem.name}</div>
                    <div class="kasir-cart-item-price">${formatCurrency(item.menuItem.price)}</div>
                  </div>
                  <div class="kasir-cart-item-controls">
                    <button class="kasir-cart-btn kasir-cart-btn-decrease glass-btn" data-id="${item.menuItem.id}">−</button>
                    <span class="kasir-cart-item-qty">${item.quantity}</span>
                    <button class="kasir-cart-btn kasir-cart-btn-increase glass-btn" data-id="${item.menuItem.id}">+</button>
                    <button class="kasir-cart-btn kasir-cart-btn-remove glass-btn" data-id="${item.menuItem.id}">Hapus</button>
                  </div>
                  <div class="kasir-cart-item-subtotal">${formatCurrency(item.subtotal)}</div>
                </div>
              `).join('')}
        </div>
      `;

      // Event listeners untuk cart items
      cartItemsContainer.querySelectorAll('.kasir-cart-btn-increase').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-id')!;
          const item = cartItems.find((i) => i.menuItem.id === id);
          if (item) {
            item.quantity += 1;
            item.subtotal = item.menuItem.price * item.quantity;
            renderCartPanel();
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
            renderCartPanel();
          }
        });
      });
      cartItemsContainer.querySelectorAll('.kasir-cart-btn-remove').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-id')!;
          cartItems = cartItems.filter((i) => i.menuItem.id !== id);
          renderCartPanel();
        });
      });
    }
  }

  // ==================== MENU RENDERING ====================
  let activeCategory = 'Makanan';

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
        <div class="kasir-menu-card-image">${getCategoryIcon(item.category)}</div>
        <div class="kasir-menu-card-name">${item.name}</div>
        <div class="kasir-menu-card-price">${formatCurrency(item.price)}</div>
      </div>
    `).join('');
  }

  function getCategoryIcon(category: string): string {
    const icons: Record<string, string> = {
      'Makanan': '🍚',
      'Lauk Pendamping': '🍗',
      'Minuman': '🥤',
    };
    return icons[category] || '🍽️';
  }

  searchInput.addEventListener('input', () => {
    renderMenu();
  });

  // ==================== ADD TO CART ====================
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
    renderCartPanel();
  }

  // ==================== ACTION BUTTONS ====================
  function setupActionButtons(): void {
    const buttons = actionButtons.querySelectorAll('.kasir-action-btn');
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-action')!;
        actionType = action as 'dine-in' | 'takeaway' | 'delivery' | 'pickup-ojol';

        // Update active state
        buttons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        // Map action to orderType
        switch (action) {
          case 'dine-in':
            orderType = 'dine-in';
            break;
          case 'takeaway':
            orderType = 'takeaway';
            break;
          case 'delivery':
            orderType = 'online'; // delivery maps to online
            break;
          case 'pickup-ojol':
            orderType = 'online'; // pickup ojol maps to online
            break;
        }

        // Show/hide Ojol fields
        if (action === 'pickup-ojol') {
          ojolFields.classList.remove('hidden');
        } else {
          ojolFields.classList.add('hidden');
        }
      });
    });
  }

  // ==================== CUSTOMER NAME INPUT ====================
  customerNameInput.addEventListener('input', () => {
    customerName = customerNameInput.value.trim() || 'Walk-in Customer';
  });

  // ==================== OJOL INPUTS ====================
  ojolDriverInput.addEventListener('input', () => {
    ojolDriverName = ojolDriverInput.value.trim();
  });

  ojolCustomerInput.addEventListener('input', () => {
    ojolCustomerName = ojolCustomerInput.value.trim();
  });

  // ==================== PAY BUTTON ====================
  payBtn.addEventListener('click', () => {
    if (cartItems.length === 0) return;

    // Validasi Ojol fields
    if (actionType === 'pickup-ojol') {
      if (!ojolDriverName.trim()) {
        alert('Nama driver Ojol wajib diisi');
        ojolDriverInput.focus();
        return;
      }
      if (!ojolCustomerName.trim()) {
        alert('Nama pelanggan Ojol wajib diisi');
        ojolCustomerInput.focus();
        return;
      }
    }

    // Simpan data ke sessionStorage untuk halaman Transaksi
    const transaksiData = {
      cartItems,
      orderType,
      customerName,
      queueNumber,
      actionType,
      ojolDriverName,
      ojolCustomerName,
      invoiceNumber,
      transactionDate: new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Jakarta',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).format(new Date()),
      transactionTime: new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Jakarta',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(new Date()),
      cashierName: getSession()?.name || getSession()?.user || 'Kasir',
    };
    sessionStorage.setItem('transaksi_data', JSON.stringify(transaksiData));

    // Navigasi ke halaman Transaksi
    router.navigate('transaksi');
  });

  // ==================== INITIALIZE ====================
  function initialize(): void {
    // Set kasir name
    const session = getSession();
    if (session) {
      cashierEl.textContent = `Kasir: ${session.name || session.user || 'Kasir'}`;
    }

    // Update datetime every second
    updateDateTime();
    setInterval(updateDateTime, 1000);

    // Generate invoice & queue number
    generateInvoiceAndQueue();

    // Setup action buttons
    setupActionButtons();

    // Render categories and menu
    renderCategories();
    renderMenu();

    // Render initial cart
    renderCartPanel();
  }

  initialize();
  return el;
}
