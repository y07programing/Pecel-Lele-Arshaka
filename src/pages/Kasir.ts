/* ==========================================================================
   Halaman Kasir (Sales) - Pecel Lele Arshaka
   Redesign lengkap berdasarkan referensi desain:
   - Header: SALES, datetime real-time, kasir, Add+ Product, search
   - Order Info: Invoice, Pelanggan, Antrean, Action (dropdown)
   - Order Table: No | Nama Produk | Jumlah | Harga | Subtotal | Aksi
   - Right Panel: HOLD, HAPUS, CANCEL, SEARCH HOLDING, PAY
   ========================================================================== */

import { CartItem, MenuItem, OrderType } from '../types/transaction';
import { getMenuItems, getAvailableMenuItems, getMenuItemById } from '../data/menu';
import { transactionService, getJakartaDateString, getNextSequenceNumber } from '../services/transaction-service';
import { getSession } from '../services/auth-service';
import { router } from '../router';

export function createKasirPage(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'page-container kasir-page';

  // ==================== STATE ====================
  let orderItems: CartItem[] = [];
  let selectedItemIndex: number | null = null;
  let orderType: OrderType = 'dine-in';
  let customerName = 'Walk-in Customer';
  let queueNumber = '';
  let ojolDriverName = '';
  let ojolCustomerName = '';
  let invoiceNumber = ''; // Hanya di-generate saat SAVE (final), sementara PLA-DDMMYY-0000 untuk HOLD
  let currentSequenceNumber = 0;
  let heldOrders: any[] = []; // Pesanan HOLD disimpan di localStorage

  // Fungsi untuk menyimpan orderItems ke sessionStorage (supaya survive navigasi ke Add Product)
  function saveOrderItemsToSession(): void {
    try {
      sessionStorage.setItem('kasir_order_items', JSON.stringify(orderItems));
    } catch {
      // Abaikan error
    }
  }

  // Fungsi untuk memulihkan orderItems dari sessionStorage
  function loadOrderItemsFromSession(): CartItem[] {
    try {
      const raw = sessionStorage.getItem('kasir_order_items');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Abaikan error parsing
    }
    return [];
  }

  // Muat orderItems yang tersimpan dari session (jika ada) untuk melengkapi pesanan yang belum disimpan
  const savedOrderItems = loadOrderItemsFromSession();
  if (savedOrderItems.length > 0 && orderItems.length === 0) {
    orderItems = savedOrderItems;
  }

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
        <button class="kasir-btn-add-product" id="kasir-btn-add-product">
          <span class="kasir-add-icon">+</span> Add Product
        </button>
        <div class="kasir-search-wrapper">
          <span class="kasir-search-icon">🔍</span>
          <input type="text" class="kasir-search-input glass-input" id="kasir-search-input" placeholder="Cari produk..." autocomplete="off" />
        </div>
      </div>
    </header>

    <!-- ==================== ORDER INFO ==================== -->
    <div class="kasir-order-info glass-panel">
      <div class="kasir-info-grid">
        <div class="kasir-info-field">
          <label class="kasir-info-label">Invoice</label>
          <input type="text" class="kasir-info-value glass-input" id="kasir-invoice" readonly placeholder="PLA-DDMMYY-XXXX" />
        </div>
        <div class="kasir-info-field">
          <label class="kasir-info-label">Nama Pelanggan</label>
          <input type="text" class="kasir-info-input glass-input" id="kasir-customer-name" value="Walk-in Customer" />
        </div>
        <div class="kasir-info-field">
          <label class="kasir-info-label">Nomor Antrean</label>
          <input type="text" class="kasir-info-value glass-input" id="kasir-queue-number" readonly />
        </div>
        <div class="kasir-info-field">
          <label class="kasir-info-label">Action</label>
          <select class="kasir-action-select glass-input" id="kasir-action-select">
            <option value="dine-in">Makan di Tempat</option>
            <option value="takeaway">Take Away</option>
            <option value="delivery">Delivery</option>
            <option value="pickup-ojol">Pickup Ojol</option>
          </select>
        </div>
      </div>

      <!-- Pickup Ojol Fields (conditional) -->
      <div class="kasir-ojol-fields hidden" id="kasir-ojol-fields">
        <div class="kasir-info-grid">
          <div class="kasir-info-field">
            <label class="kasir-info-label">Nama Ojol / Platform</label>
            <input type="text" class="kasir-info-input glass-input" id="kasir-ojol-driver" placeholder="Nama driver Ojol" />
          </div>
          <div class="kasir-info-field">
            <label class="kasir-info-label">Nama Customer</label>
            <input type="text" class="kasir-info-input glass-input" id="kasir-ojol-customer" placeholder="Nama customer" />
          </div>
        </div>
      </div>
    </div>

    <!-- ==================== MAIN AREA: Order Table (Left) + Action Panel (Right) ==================== -->
    <div class="kasir-main-area">
      <!-- KIRI: TABEL DAFTAR PESANAN -->
      <section class="kasir-order-table-area" aria-label="Daftar Pesanan">
        <div class="kasir-table-header">
          <h2 class="kasir-table-title">Daftar Pesanan</h2>
        </div>

        <div class="kasir-table-scroll-wrapper">
          <table class="kasir-order-table">
            <thead>
              <tr>
                <th style="width: 40px;">No</th>
                <th>Nama Produk</th>
                <th style="width: 80px;">Jumlah</th>
                <th style="width: 120px;">Harga</th>
                <th style="width: 120px;">Subtotal</th>
                <th style="width: 80px;">Aksi</th>
              </tr>
            </thead>
            <tbody id="kasir-order-table-body">
              <!-- Baris pesanan diisi oleh renderOrderTable() -->
            </tbody>
          </table>

          <!-- Empty State -->
          <div class="kasir-table-empty" id="kasir-table-empty">
            <div class="kasir-table-empty-icon">📋</div>
            <p class="kasir-table-empty-text">Belum ada pesanan</p>
            <p class="kasir-table-empty-hint">Klik "Add Product" atau cari produk untuk menambahkan pesanan</p>
          </div>
        </div>

        <!-- Scroll Arrows -->
        <div class="kasir-table-scroll-controls">
          <button class="kasir-scroll-btn kasir-scroll-up" id="kasir-scroll-up" disabled>▲</button>
          <button class="kasir-scroll-btn kasir-scroll-down" id="kasir-scroll-down">▼</button>
        </div>

        <!-- Totals -->
        <div class="kasir-order-totals">
          <div class="kasir-total-row">
            <span class="kasir-total-label">Total Item</span>
            <span class="kasir-total-value" id="kasir-total-item-count">0</span>
          </div>
          <div class="kasir-total-row kasir-total-grand">
            <span class="kasir-total-label">Total Harga</span>
            <span class="kasir-total-value" id="kasir-total-price">Rp 0</span>
          </div>
        </div>
      </section>

      <!-- KANAN: PANEL TOMBOL OPERASIONAL -->
      <aside class="kasir-action-panel" aria-label="Panel Aksi Operasional">
        <div class="kasir-action-group">
          <button class="kasir-action-btn kasir-btn-hold glass-btn" id="kasir-btn-hold" disabled>
            <span class="kasir-action-icon">⏸️</span>
            <span class="kasir-action-label">HOLD</span>
          </button>
          <button class="kasir-action-btn kasir-btn-delete glass-btn" id="kasir-btn-delete" disabled>
            <span class="kasir-action-icon">🗑️</span>
            <span class="kasir-action-label">HAPUS</span>
          </button>
          <button class="kasir-action-btn kasir-btn-cancel glass-btn" id="kasir-btn-cancel" disabled>
            <span class="kasir-action-icon">❌</span>
            <span class="kasir-action-label">CANCEL</span>
          </button>
          <button class="kasir-action-btn kasir-btn-search-holding glass-btn" id="kasir-btn-search-holding">
            <span class="kasir-action-icon">🔍</span>
            <span class="kasir-action-label">SEARCH HOLDING</span>
          </button>
          <button class="kasir-action-btn kasir-btn-pay btn-primary" id="kasir-btn-pay" disabled>
            <span class="kasir-action-icon">💳</span>
            <span class="kasir-action-label">PAY</span>
          </button>
        </div>
      </aside>
    </div>

    <!-- ==================== SEARCH HOLDING MODAL ==================== -->
    <div class="kasir-holding-modal" id="kasir-holding-modal" style="display: none;">
      <div class="kasir-holding-backdrop" id="kasir-holding-backdrop"></div>
      <div class="kasir-holding-dialog glass-modal">
        <div class="kasir-holding-header">
          <h2 class="kasir-holding-title">Search Holding</h2>
          <button class="kasir-holding-close" id="kasir-holding-close">×</button>
        </div>
        <div class="kasir-holding-body">
          <div class="kasir-holding-search">
            <input type="text" class="kasir-holding-search-input glass-input" id="kasir-holding-search-input" placeholder="Cari berdasarkan nama pelanggan atau nomor antrean..." />
          </div>
          <div class="kasir-holding-list" id="kasir-holding-list">
            <!-- Daftar pesanan HOLD diisi oleh renderHoldingList() -->
          </div>
        </div>
        <div class="kasir-holding-footer">
          <button class="kasir-holding-btn-cancel glass-btn" id="kasir-holding-btn-cancel">Tutup</button>
        </div>
      </div>
    </div>
  `;

  // ==================== DOM REFERENCES ====================
  const orderTableBody = el.querySelector('#kasir-order-table-body') as HTMLElement;
  const tableEmpty = el.querySelector('#kasir-table-empty') as HTMLElement;
  const totalItemCountEl = el.querySelector('#kasir-total-item-count') as HTMLElement;
  const totalPriceEl = el.querySelector('#kasir-total-price') as HTMLElement;
  const invoiceInput = el.querySelector('#kasir-invoice') as HTMLInputElement;
  const customerNameInput = el.querySelector('#kasir-customer-name') as HTMLInputElement;
  const queueNumberInput = el.querySelector('#kasir-queue-number') as HTMLInputElement;
  const actionSelect = el.querySelector('#kasir-action-select') as HTMLSelectElement;
  const ojolFields = el.querySelector('#kasir-ojol-fields') as HTMLElement;
  const ojolDriverInput = el.querySelector('#kasir-ojol-driver') as HTMLInputElement;
  const ojolCustomerInput = el.querySelector('#kasir-ojol-customer') as HTMLInputElement;
  const holdBtn = el.querySelector('#kasir-btn-hold') as HTMLButtonElement;
  const deleteBtn = el.querySelector('#kasir-btn-delete') as HTMLButtonElement;
  const cancelBtn = el.querySelector('#kasir-btn-cancel') as HTMLButtonElement;
  const searchHoldingBtn = el.querySelector('#kasir-btn-search-holding') as HTMLButtonElement;
  const payBtn = el.querySelector('#kasir-btn-pay') as HTMLButtonElement;
  const addProductBtn = el.querySelector('#kasir-btn-add-product') as HTMLButtonElement;
  const searchInput = el.querySelector('#kasir-search-input') as HTMLInputElement;
  const datetimeEl = el.querySelector('#kasir-datetime') as HTMLElement;
  const cashierEl = el.querySelector('#kasir-cashier') as HTMLElement;
  const scrollUpBtn = el.querySelector('#kasir-scroll-up') as HTMLButtonElement;
  const scrollDownBtn = el.querySelector('#kasir-scroll-down') as HTMLButtonElement;
  const tableScrollWrapper = el.querySelector('.kasir-table-scroll-wrapper') as HTMLElement;

  // Holding modal
  const holdingModal = el.querySelector('#kasir-holding-modal') as HTMLElement;
  const holdingBackdrop = el.querySelector('#kasir-holding-backdrop') as HTMLElement;
  const holdingDialog = el.querySelector('#kasir-holding-dialog') as HTMLElement;
  const holdingClose = el.querySelector('#kasir-holding-close') as HTMLElement;
  const holdingSearchInput = el.querySelector('#kasir-holding-search-input') as HTMLInputElement;
  const holdingList = el.querySelector('#kasir-holding-list') as HTMLElement;
  const holdingBtnCancel = el.querySelector('#kasir-holding-btn-cancel') as HTMLElement;

  // ==================== HELPER FUNCTIONS ====================
  function getTotalItemCount(): number {
    return orderItems.reduce((sum, item) => sum + item.quantity, 0);
  }

  function getTotalPrice(): number {
    return orderItems.reduce((sum, item) => sum + item.subtotal, 0);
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

  // ==================== QUEUE NUMBER GENERATION ====================
  // Nomor antrean di-generate secara lokal tanpa mengkonsumsi nomor urut transaksi database.
  // Nomor urut transaksi hanya dikonsumsi saat SAVE (pembayaran berhasil).
  function generateQueueNumberLocal(): void {
    const date = getJakartaDateString();
    const sessionKey = `kasir_queue_counter_${date}`;
    let counter = 0;
    try {
      const raw = sessionStorage.getItem(sessionKey);
      if (raw) counter = parseInt(raw, 10) || 0;
    } catch {}
    counter += 1;
    try {
      sessionStorage.setItem(sessionKey, counter.toString());
    } catch {}
    currentSequenceNumber = counter;
    queueNumber = `A${counter.toString().padStart(3, '0')}`;
    if (queueNumberInput) queueNumberInput.value = queueNumber;
  }

  // Fungsi generateInvoiceNumber tidak digunakan di Kasir (hanya di Transaksi saat SAVE)
  // Dipertahankan untuk kompatibilitas jika diperlukan di masa depan.
  async function generateInvoiceNumber(): Promise<string> {
    const date = getJakartaDateString();
    const sequence = await getNextSequenceNumber(date);
    const seqStr = sequence.toString().padStart(4, '0');
    const dateStr = date.replace(/-/g, '').substring(2); // DDMMYY
    return `PLA-${dateStr}-${seqStr}`;
  }

  // ==================== ORDER TABLE RENDERING ====================
  function renderOrderTable(): void {
    const totalItems = getTotalItemCount();
    const totalPrice = getTotalPrice();
    const hasItems = orderItems.length > 0;

    if (totalItemCountEl) totalItemCountEl.textContent = totalItems.toString();
    if (totalPriceEl) totalPriceEl.textContent = formatCurrency(totalPrice);

    // Update button states
    if (holdBtn) holdBtn.disabled = !hasItems;
    if (deleteBtn) deleteBtn.disabled = !hasItems || selectedItemIndex === null;
    if (cancelBtn) cancelBtn.disabled = !hasItems;
    if (payBtn) payBtn.disabled = !hasItems;

    // Show/hide empty state
    if (tableEmpty) {
      tableEmpty.style.display = hasItems ? 'none' : 'block';
    }

    if (orderTableBody) {
      orderTableBody.innerHTML = orderItems.map((item, index) => `
        <tr class="kasir-order-row ${index === selectedItemIndex ? 'selected' : ''}" data-index="${index}">
          <td class="kasir-order-no">${index + 1}</td>
          <td class="kasir-order-name">${item.menuItem.name}</td>
          <td class="kasir-order-qty">
            <div class="kasir-qty-controls">
              <button class="kasir-qty-btn kasir-qty-decrease" data-index="${index}">−</button>
              <span class="kasir-qty-value">${item.quantity}</span>
              <button class="kasir-qty-btn kasir-qty-increase" data-index="${index}">+</button>
            </div>
          </td>
          <td class="kasir-order-price">${formatCurrency(item.menuItem.price)}</td>
          <td class="kasir-order-subtotal">${formatCurrency(item.subtotal)}</td>
          <td class="kasir-order-action">
            <button class="kasir-order-remove" data-index="${index}">Hapus</button>
          </td>
        </tr>
      `).join('');

      // Row click to select
      orderTableBody.querySelectorAll('.kasir-order-row').forEach((row) => {
        row.addEventListener('click', (e) => {
          if ((e.target as HTMLElement).closest('.kasir-qty-btn, .kasir-order-remove')) return;
          const index = parseInt(row.getAttribute('data-index')!);
          selectedItemIndex = index;
          renderOrderTable();
        });
      });

      // Qty increase
      orderTableBody.querySelectorAll('.kasir-qty-increase').forEach((btn) => {
        btn.addEventListener('click', () => {
          const index = parseInt(btn.getAttribute('data-index')!);
          const item = orderItems[index];
          if (item) {
            item.quantity += 1;
            item.subtotal = item.menuItem.price * item.quantity;
            renderOrderTable();
            saveOrderItemsToSession();
          }
        });
      });

      // Qty decrease
      orderTableBody.querySelectorAll('.kasir-qty-decrease').forEach((btn) => {
        btn.addEventListener('click', () => {
          const index = parseInt(btn.getAttribute('data-index')!);
          const item = orderItems[index];
          if (item) {
            item.quantity -= 1;
            if (item.quantity <= 0) {
              orderItems.splice(index, 1);
              if (selectedItemIndex === index) selectedItemIndex = null;
              else if (selectedItemIndex !== null && selectedItemIndex > index) selectedItemIndex -= 1;
            } else {
              item.subtotal = item.menuItem.price * item.quantity;
            }
            renderOrderTable();
            saveOrderItemsToSession();
          }
        });
      });

      // Remove
      orderTableBody.querySelectorAll('.kasir-order-remove').forEach((btn) => {
        btn.addEventListener('click', () => {
          const index = parseInt(btn.getAttribute('data-index')!);
          orderItems.splice(index, 1);
          if (selectedItemIndex === index) selectedItemIndex = null;
          else if (selectedItemIndex !== null && selectedItemIndex > index) selectedItemIndex -= 1;
          renderOrderTable();
          saveOrderItemsToSession();
        });
      });
    }

    // Scroll button states
    if (tableScrollWrapper) {
      const scrollTop = tableScrollWrapper.scrollTop;
      const maxScroll = tableScrollWrapper.scrollHeight - tableScrollWrapper.clientHeight;
      if (scrollUpBtn) scrollUpBtn.disabled = scrollTop <= 0;
      if (scrollDownBtn) scrollDownBtn.disabled = scrollTop >= maxScroll;
    }
  }

  // ==================== ADD TO ORDER ====================
  function addToOrder(menuItem: MenuItem, quantity: number = 1): void {
    const existingIndex = orderItems.findIndex((i) => i.menuItem.id === menuItem.id);
    if (existingIndex >= 0) {
      orderItems[existingIndex].quantity += quantity;
      orderItems[existingIndex].subtotal = orderItems[existingIndex].menuItem.price * orderItems[existingIndex].quantity;
      selectedItemIndex = existingIndex;
    } else {
      orderItems.push({
        menuItem,
        quantity,
        subtotal: menuItem.price * quantity,
      });
      selectedItemIndex = orderItems.length - 1;
    }
    renderOrderTable();
    saveOrderItemsToSession();
  }

  // ==================== ACTION BUTTONS ====================
  function setupActionButtons(): void {
    // Action dropdown
    actionSelect.addEventListener('change', () => {
      orderType = actionSelect.value as OrderType;
      if (orderType === 'pickup-ojol') {
        ojolFields.classList.remove('hidden');
      } else {
        ojolFields.classList.add('hidden');
      }
    });

    // Customer name input
    customerNameInput.addEventListener('input', () => {
      customerName = customerNameInput.value.trim() || 'Walk-in Customer';
    });

    // Ojol inputs
    ojolDriverInput.addEventListener('input', () => {
      ojolDriverName = ojolDriverInput.value.trim();
    });

    ojolCustomerInput.addEventListener('input', () => {
      ojolCustomerName = ojolCustomerInput.value.trim();
    });

    // HOLD button
    holdBtn.addEventListener('click', () => {
      if (orderItems.length === 0) return;

      // Validasi Pickup Ojol
      if (orderType === 'pickup-ojol') {
        if (!ojolDriverName.trim()) {
          alert('Nama Ojol/Platform wajib diisi');
          ojolDriverInput.focus();
          return;
        }
        if (!ojolCustomerName.trim()) {
          alert('Nama Customer wajib diisi');
          ojolCustomerInput.focus();
          return;
        }
      }

      if (confirm('Pesanan disimpan sementara / Pesanan disiapkan?')) {
        saveHoldOrder();
      }
    });

    // HAPUS button
    deleteBtn.addEventListener('click', () => {
      if (selectedItemIndex === null) {
        alert('Pilih produk yang akan dihapus terlebih dahulu');
        return;
      }
      if (confirm('Hapus produk yang dipilih dari daftar pesanan?')) {
        orderItems.splice(selectedItemIndex, 1);
        selectedItemIndex = null;
        renderOrderTable();
      }
    });

    // CANCEL button
    cancelBtn.addEventListener('click', () => {
      if (orderItems.length === 0) return;
      if (confirm('Batalkan seluruh pesanan aktif?')) {
        orderItems = [];
        selectedItemIndex = null;
        customerName = 'Walk-in Customer';
        customerNameInput.value = 'Walk-in Customer';
        orderType = 'dine-in';
        actionSelect.value = 'dine-in';
        ojolFields.classList.add('hidden');
        ojolDriverName = '';
        ojolCustomerName = '';
        ojolDriverInput.value = '';
        ojolCustomerInput.value = '';
        invoiceNumber = '';
        if (invoiceInput) invoiceInput.value = '';
        renderOrderTable();
        saveOrderItemsToSession();
      }
    });

    // SEARCH HOLDING button
    searchHoldingBtn.addEventListener('click', () => {
      loadHeldOrders();
      renderHoldingList();
      holdingModal.style.display = 'flex';
    });

    // PAY button
    payBtn.addEventListener('click', () => {
      if (orderItems.length === 0) return;

      // Validasi Pickup Ojol
      if (orderType === 'pickup-ojol') {
        if (!ojolDriverName.trim()) {
          alert('Nama Ojol/Platform wajib diisi');
          ojolDriverInput.focus();
          return;
        }
        if (!ojolCustomerName.trim()) {
          alert('Nama Customer wajib diisi');
          ojolCustomerInput.focus();
          return;
        }
      }

      // Simpan data ke sessionStorage untuk halaman Transaksi
      const transaksiData = {
        orderItems,
        orderType,
        customerName,
        queueNumber,
        ojolDriverName,
        ojolCustomerName,
        invoiceNumber, // Akan di-generate ulang di halaman Transaksi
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

      // Navigasi ke halaman Transaksi (full page)
      router.navigate('transaksi');
    });

    // Add Product button
    addProductBtn.addEventListener('click', () => {
      router.navigate('add-product');
    });

    // Quick search input
    searchInput.addEventListener('input', () => {
      const term = searchInput.value.toLowerCase().trim();
      if (!term) return;

      const menuItems = getAvailableMenuItems();
      const matches = menuItems.filter((item) =>
        item.name.toLowerCase().includes(term)
      );

      if (matches.length > 0) {
        // Tampilkan hasil pencarian sebagai dropdown sederhana
        showSearchResults(matches);
      }
    });

    // Scroll arrows
    scrollUpBtn.addEventListener('click', () => {
      if (tableScrollWrapper) {
        tableScrollWrapper.scrollBy({ top: -100, behavior: 'smooth' });
      }
    });

    scrollDownBtn.addEventListener('click', () => {
      if (tableScrollWrapper) {
        tableScrollWrapper.scrollBy({ top: 100, behavior: 'smooth' });
      }
    });

    if (tableScrollWrapper) {
      tableScrollWrapper.addEventListener('scroll', () => {
        renderOrderTable(); // Update scroll button states
      });
    }
  }

  function showSearchResults(matches: MenuItem[]): void {
    // Hapus hasil pencarian sebelumnya jika ada
    const existing = el.querySelector('.kasir-search-results');
    if (existing) existing.remove();

    const resultsEl = document.createElement('div');
    resultsEl.className = 'kasir-search-results';
    resultsEl.innerHTML = `
      <div class="kasir-search-results-list">
        ${matches.map((item) => `
          <div class="kasir-search-result-item" data-id="${item.id}">
            <span class="kasir-search-result-icon">🍽️</span>
            <span class="kasir-search-result-name">${item.name}</span>
            <span class="kasir-search-result-price">${formatCurrency(item.price)}</span>
          </div>
        `).join('')}
      </div>
    `;

    // Posisikan di bawah search input
    const searchRect = searchInput.getBoundingClientRect();
    resultsEl.style.position = 'absolute';
    resultsEl.style.top = (searchRect.bottom + window.scrollY) + 'px';
    resultsEl.style.left = searchRect.left + 'px';
    resultsEl.style.width = searchRect.width + 'px';
    resultsEl.style.zIndex = '1000';

    el.appendChild(resultsEl);

    // Klik item hasil pencarian
    resultsEl.querySelectorAll('.kasir-search-result-item').forEach((itemEl) => {
      itemEl.addEventListener('click', () => {
        const id = itemEl.getAttribute('data-id')!;
        const menuItem = getMenuItemById(id);
        if (menuItem) {
          addToOrder(menuItem);
        }
        resultsEl.remove();
        searchInput.value = '';
      });
    });

    // Klik di luar untuk menutup
    const clickOutsideHandler = (e: MouseEvent) => {
      if (!resultsEl.contains(e.target as Node) && e.target !== searchInput) {
        resultsEl.remove();
        document.removeEventListener('click', clickOutsideHandler);
      }
    };
    setTimeout(() => document.addEventListener('click', clickOutsideHandler), 100);
  }

  // ==================== HOLD ORDER FUNCTIONS ====================
  function loadHeldOrders(): void {
    try {
      const raw = localStorage.getItem('held_orders');
      if (raw) {
        heldOrders = JSON.parse(raw);
      } else {
        heldOrders = [];
      }
    } catch {
      heldOrders = [];
    }
  }

  function saveHeldOrders(): void {
    try {
      localStorage.setItem('held_orders', JSON.stringify(heldOrders));
    } catch {
      // localStorage penuh/tidak tersedia
    }
  }

  function saveHoldOrder(): void {
    // Nomor invoice sementara untuk pesanan HOLD (tidak mengkonsumsi nomor urut transaksi)
    const holdInvoiceNumber = `PLA-${getJakartaDateString().replace(/-/g, '').substring(2)}-0000`;
    const holdEntry = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      items: [...orderItems],
      customerName,
      queueNumber,
      orderType,
      ojolDriverName,
      ojolCustomerName,
      invoiceNumber: holdInvoiceNumber,
      cashierName: getSession()?.name || getSession()?.user || 'Kasir',
    };
    heldOrders.push(holdEntry);
    saveHeldOrders();

    // Kosongkan pesanan aktif
    orderItems = [];
    selectedItemIndex = null;
    customerName = 'Walk-in Customer';
    customerNameInput.value = 'Walk-in Customer';
    orderType = 'dine-in';
    actionSelect.value = 'dine-in';
    ojolFields.classList.add('hidden');
    ojolDriverName = '';
    ojolCustomerName = '';
    ojolDriverInput.value = '';
    ojolCustomerInput.value = '';
    invoiceNumber = '';
    if (invoiceInput) invoiceInput.value = '';
    renderOrderTable();
    saveOrderItemsToSession();
  }

  function renderHoldingList(): void {
    if (!holdingList) return;

    const searchTerm = holdingSearchInput.value.toLowerCase().trim();
    let filtered = heldOrders;

    if (searchTerm) {
      filtered = heldOrders.filter((hold) =>
        hold.customerName.toLowerCase().includes(searchTerm) ||
        hold.queueNumber.toLowerCase().includes(searchTerm)
      );
    }

    if (filtered.length === 0) {
      holdingList.innerHTML = `
        <div class="kasir-holding-empty">
          <span class="kasir-holding-empty-icon">📭</span>
          <p class="kasir-holding-empty-text">Tidak ada pesanan HOLD</p>
        </div>
      `;
      return;
    }

    holdingList.innerHTML = filtered.map((hold) => `
      <div class="kasir-holding-item glass-card" data-id="${hold.id}">
        <div class="kasir-holding-item-info">
          <div class="kasir-holding-item-queue">${hold.queueNumber}</div>
          <div class="kasir-holding-item-invoice" style="font-size: var(--font-size-xs); color: var(--color-text-muted); font-family: monospace;">${hold.invoiceNumber || 'PLA-...-0000'}</div>
          <div class="kasir-holding-item-customer">${hold.customerName}</div>
          <div class="kasir-holding-item-action">${getActionTypeLabel(hold.orderType)}</div>
          <div class="kasir-holding-item-time">${new Date(hold.timestamp).toLocaleString('id-ID')}</div>
          <div class="kasir-holding-item-total">
            ${formatCurrency(hold.items.reduce((sum: number, item: any) => sum + item.subtotal, 0))}
            (${hold.items.reduce((sum: number, item: any) => sum + item.quantity, 0)} item)
          </div>
        </div>
        <button class="kasir-holding-btn-restore glass-btn btn-primary" data-id="${hold.id}">Panggil Kembali</button>
      </div>
    `).join('');

    holdingList.querySelectorAll('.kasir-holding-btn-restore').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id')!;
        const hold = heldOrders.find((h) => h.id === id);
        if (!hold) {
          alert('Pesanan HOLD tidak ditemukan.');
          return;
        }

        try {
          // Konfirmasi jika ada draft aktif
          if (orderItems.length > 0) {
            if (!confirm('Ada draft pesanan aktif. Lanjutkan memanggil pesanan HOLD ini? Draft akan dihapus.')) {
              return;
            }
          }

          // Restore pesanan HOLD - validasi items
          const restoredItems = hold.items.map((item: any) => ({
            menuItem: item.menuItem || { id: '', name: 'Produk', price: 0, category: '', available: true },
            quantity: item.quantity || 1,
            subtotal: item.subtotal || 0,
          }));

          orderItems = restoredItems;
          selectedItemIndex = null;
          customerName = hold.customerName || 'Walk-in Customer';
          customerNameInput.value = customerName;
          queueNumber = hold.queueNumber || '';
          queueNumberInput.value = queueNumber;
          invoiceNumber = hold.invoiceNumber || '';
          if (invoiceInput) invoiceInput.value = invoiceNumber;
          orderType = hold.orderType || 'dine-in';
          actionSelect.value = orderType;
          ojolDriverName = hold.ojolDriverName || '';
          ojolCustomerName = hold.ojolCustomerName || '';
          ojolDriverInput.value = ojolDriverName;
          ojolCustomerInput.value = ojolCustomerName;

          if (orderType === 'pickup-ojol') {
            ojolFields.classList.remove('hidden');
          } else {
            ojolFields.classList.add('hidden');
          }

          // Hapus dari daftar HOLD
          heldOrders = heldOrders.filter((h) => h.id !== id);
          saveHeldOrders();

          renderOrderTable();
          saveOrderItemsToSession();
          holdingModal.style.display = 'none';
        } catch (err) {
          console.error('Gagal memanggil kembali pesanan HOLD:', err);
          alert('Gagal memanggil kembali pesanan HOLD. Silakan coba lagi.');
        }
      });
    });
  }

  // ==================== SEARCH HOLDING MODAL EVENTS ====================
  holdingClose.addEventListener('click', () => {
    holdingModal.style.display = 'none';
  });

  holdingBackdrop.addEventListener('click', () => {
    holdingModal.style.display = 'none';
  });

  holdingBtnCancel.addEventListener('click', () => {
    holdingModal.style.display = 'none';
  });

  holdingSearchInput.addEventListener('input', () => {
    renderHoldingList();
  });

  // ==================== INITIALIZE ====================
  function initialize(): void {
    // Set kasir name
    const session = getSession();
    if (session) {
      cashierEl.textContent = `Kasir: ${session.name || session.user || 'Kasir'}`;
    }

    // Muat daftar pesanan HOLD dari localStorage saat inisialisasi
    loadHeldOrders();

    // Update datetime every second
    updateDateTime();
    setInterval(updateDateTime, 1000);

    // Generate queue number (hanya satu kali saat halaman dimuat, tidak mengkonsumsi nomor urut transaksi)
    generateQueueNumberLocal();

    // Setup action buttons
    setupActionButtons();

    // Proses data produk dari Add Product page (sessionStorage) - array dari keranjang sementara
    // Dipindahkan ke sini agar DOM referensi sudah tersedia saat addToOrder dipanggil
    const addProductCart = sessionStorage.getItem('add_product_cart');
    if (addProductCart) {
      try {
        const cartArray = JSON.parse(addProductCart);
        if (Array.isArray(cartArray)) {
          cartArray.forEach((item: { menuItem: any; quantity: number }) => {
            if (item.menuItem && item.quantity) {
              addToOrder(item.menuItem, item.quantity);
            }
          });
        }
      } catch {
        // Abaikan error parsing
      }
      sessionStorage.removeItem('add_product_cart');
    }

    // Render initial order table
    renderOrderTable();
  }

  initialize();
  return el;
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
