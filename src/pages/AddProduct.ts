/* ==========================================================================
   Halaman Add+ Product - Pecel Lele Arshaka
   Halaman pemilihan banyak produk dengan keranjang sementara.
   Produk yang dipilih masuk ke keranjang, lalu dipindahkan sekaligus ke Sales
   melalui tombol ADD ALL.
   ========================================================================== */

import { MenuItem } from '../types/transaction';
import { getMenuItems, getAvailableMenuItems } from '../data/menu';
import { router } from '../router';

export function createAddProductPage(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'page-container add-product-page';

  // ==================== STATE ====================
  // Keranjang sementara: menuItemId -> { menuItem, quantity }
  let tempCart: { [key: string]: { menuItem: MenuItem; quantity: number } } = {};
  let searchTerm = '';
  let activeCategory = 'Semua';

  // ==================== DOM ELEMENTS ====================
  el.innerHTML = `
    <!-- ==================== HEADER ==================== -->
    <header class="add-product-header">
      <div class="add-product-header-left">
        <button class="add-product-btn-back" id="add-product-btn-back" type="button">
          <span class="add-product-back-icon"><</span> BACK
        </button>
        <h1 class="add-product-header-title">Add Product</h1>
      </div>
      <div class="add-product-header-right">
        <div class="add-product-search-wrapper">
          <span class="add-product-search-icon">🔍</span>
          <input type="text" class="add-product-search-input glass-input" id="add-product-search-input" placeholder="Cari produk..." autocomplete="off" />
        </div>
        <button class="add-product-btn-cart" id="add-product-btn-cart" type="button" aria-label="Keranjang Sementara">
          <span class="add-product-cart-icon">🛒</span>
          <span class="add-product-cart-badge" id="add-product-cart-badge">0</span>
        </button>
      </div>
    </header>

    <!-- ==================== CATEGORY FILTER ==================== -->
    <div class="add-product-category-bar">
      <div class="add-product-category-scroll">
        <button class="add-product-category-tab active" data-category="Semua" type="button">Semua</button>
        <button class="add-product-category-tab" data-category="Makanan" type="button">Makanan</button>
        <button class="add-product-category-tab" data-category="Lauk Pendamping" type="button">Lauk Pendamping</button>
        <button class="add-product-category-tab" data-category="Minuman" type="button">Minuman</button>
        <button class="add-product-category-tab" data-category="Nasi" type="button">Nasi</button>
      </div>
    </div>

    <!-- ==================== PRODUCT GRID ==================== -->
    <div class="add-product-grid-wrapper">
      <div class="add-product-grid" id="add-product-grid">
        <!-- Produk diisi oleh renderProductGrid() -->
      </div>
    </div>

    <!-- ==================== EMPTY STATE ==================== -->
    <div class="add-product-empty" id="add-product-empty" style="display: none;">
      <div class="add-product-empty-icon">📭</div>
      <p class="add-product-empty-text">Produk tidak ditemukan</p>
    </div>

    <!-- ==================== KERANJANG SENTARA PANEL ==================== -->
    <div class="add-product-cart-panel" id="add-product-cart-panel" style="display: none;">
      <div class="add-product-cart-backdrop" id="add-product-cart-backdrop"></div>
      <div class="add-product-cart-drawer">
        <div class="add-product-cart-header">
          <h2 class="add-product-cart-title">Keranjang Sementara</h2>
          <button class="add-product-cart-close" id="add-product-cart-close" type="button">×</button>
        </div>
        <div class="add-product-cart-body">
          <div class="add-product-cart-items" id="add-product-cart-items">
            <!-- Item keranjang diisi oleh renderCart() -->
          </div>
        </div>
        <div class="add-product-cart-footer">
          <div class="add-product-cart-summary">
            <span class="add-product-cart-summary-label">Total Item</span>
            <span class="add-product-cart-summary-value" id="add-product-cart-summary-items">0</span>
          </div>
          <div class="add-product-cart-summary add-product-cart-summary-total">
            <span class="add-product-cart-summary-label">Total Harga</span>
            <span class="add-product-cart-summary-value" id="add-product-cart-summary-total">Rp 0</span>
          </div>
          <div class="add-product-cart-actions">
            <button class="add-product-btn-clear-cart" id="add-product-btn-clear-cart" type="button">Kosongkan</button>
            <button class="add-product-btn-add-all btn-primary" id="add-product-btn-add-all" type="button" disabled>
              ADD ALL
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  // ==================== DOM REFERENCES ====================
  const productGrid = el.querySelector('#add-product-grid') as HTMLElement;
  const emptyState = el.querySelector('#add-product-empty') as HTMLElement;
  const searchInput = el.querySelector('#add-product-search-input') as HTMLInputElement;
  const backBtn = el.querySelector('#add-product-btn-back') as HTMLButtonElement;
  const cartBtn = el.querySelector('#add-product-btn-cart') as HTMLButtonElement;
  const cartBadge = el.querySelector('#add-product-cart-badge') as HTMLElement;
  const cartPanel = el.querySelector('#add-product-cart-panel') as HTMLElement;
  const cartBackdrop = el.querySelector('#add-product-cart-backdrop') as HTMLElement;
  const cartDrawer = el.querySelector('#add-product-cart-drawer') as HTMLElement;
  const cartClose = el.querySelector('#add-product-cart-close') as HTMLButtonElement;
  const cartItems = el.querySelector('#add-product-cart-items') as HTMLElement;
  const cartSummaryItems = el.querySelector('#add-product-cart-summary-items') as HTMLElement;
  const cartSummaryTotal = el.querySelector('#add-product-cart-summary-total') as HTMLElement;
  const btnClearCart = el.querySelector('#add-product-btn-clear-cart') as HTMLButtonElement;
  const btnAddAll = el.querySelector('#add-product-btn-add-all') as HTMLButtonElement;

  // ==================== HELPER FUNCTIONS ====================
  function formatCurrency(amount: number): string {
    return `Rp ${amount.toLocaleString('id-ID')}`;
  }

  function getCategoryIcon(category: string): string {
    const icons: Record<string, string> = {
      'Makanan': '🍚',
      'Lauk Pendamping': '🍗',
      'Minuman': '🥤',
      'Nasi': '🍚',
    };
    return icons[category] || '🍽️';
  }

  function getTotalCartItems(): number {
    return Object.values(tempCart).reduce((sum, item) => sum + item.quantity, 0);
  }

  function getTotalCartPrice(): number {
    return Object.values(tempCart).reduce((sum, item) => sum + item.menuItem.price * item.quantity, 0);
  }

  function updateCartBadge(): void {
    const total = getTotalCartItems();
    cartBadge.textContent = total.toString();
    cartBadge.classList.remove('add-product-cart-badge-animate');
    void cartBadge.offsetHeight; // trigger reflow
    cartBadge.classList.add('add-product-cart-badge-animate');
    btnAddAll.disabled = total === 0;
  }

  function addToTempCart(menuItem: MenuItem): void {
    if (tempCart[menuItem.id]) {
      tempCart[menuItem.id].quantity += 1;
    } else {
      tempCart[menuItem.id] = { menuItem, quantity: 1 };
    }
    updateCartBadge();
  }

  function removeFromTempCart(menuItemId: string): void {
    delete tempCart[menuItemId];
    updateCartBadge();
    renderProductGrid();
    renderCart();
  }

  function changeQuantity(menuItemId: string, delta: number): void {
    const item = tempCart[menuItemId];
    if (!item) return;
    item.quantity += delta;
    if (item.quantity <= 0) {
      delete tempCart[menuItemId];
    }
    updateCartBadge();
    renderProductGrid();
    renderCart();
  }

  // ==================== RENDER PRODUCT GRID ====================
  function renderProductGrid(): void {
    let items = getAvailableMenuItems();

    // Filter by category
    if (activeCategory !== 'Semua') {
      items = items.filter((item) => item.category === activeCategory);
    }

    // Filter by search term
    if (searchTerm) {
      items = items.filter((item) =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Show/hide empty state
    if (items.length === 0) {
      productGrid.style.display = 'none';
      emptyState.style.display = 'flex';
    } else {
      productGrid.style.display = 'grid';
      emptyState.style.display = 'none';
    }

    productGrid.innerHTML = items.map((item) => {
      const cartItem = tempCart[item.id];
      const qty = cartItem ? cartItem.quantity : 0;
      const isSelected = qty > 0;
      const isAvailable = item.available;

      return `
        <div class="add-product-card glass-card ${!isAvailable ? 'unavailable' : ''} ${isSelected ? 'selected' : ''}" data-id="${item.id}">
          <div class="add-product-card-image">${getCategoryIcon(item.category)}</div>
          <div class="add-product-card-info">
            <div class="add-product-card-name">${item.name}</div>
            <div class="add-product-card-category">${item.category}</div>
            <div class="add-product-card-price">${formatCurrency(item.price)}</div>
          </div>
          <div class="add-product-card-actions">
            ${!isAvailable
              ? `<span class="add-product-unavailable">Tidak Tersedia</span>`
              : `
                <button class="add-product-btn-add" data-id="${item.id}" type="button" aria-label="Tambah ${item.name}">
                  <span class="add-product-add-icon">+</span>
                </button>
              `}
          </div>
        </div>
      `;
    }).join('');

    // Event listeners for ADD buttons
    productGrid.querySelectorAll('.add-product-btn-add').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id')!;
        const menuItem = getMenuItems().find((i) => i.id === id);
        if (menuItem && menuItem.available) {
          // Animasi tombol
          btn.classList.add('add-product-btn-add-anim');
          setTimeout(() => btn.classList.remove('add-product-btn-add-anim'), 300);

          addToTempCart(menuItem);
          renderProductGrid();
        }
      });
    });
  }

  // ==================== RENDER KERANJANG ====================
  function renderCart(): void {
    const cartEntries = Object.entries(tempCart);

    if (cartEntries.length === 0) {
      cartItems.innerHTML = `
        <div class="add-product-cart-empty">
          <div class="add-product-cart-empty-icon">🛒</div>
          <p class="add-product-cart-empty-text">Keranjang masih kosong</p>
          <p class="add-product-cart-empty-hint">Pilih produk dengan menekan tombol + pada kartu produk</p>
        </div>
      `;
    } else {
      cartItems.innerHTML = cartEntries.map(([id, item]) => {
        const subtotal = item.menuItem.price * item.quantity;
        return `
          <div class="add-product-cart-item" data-id="${id}">
            <div class="add-product-cart-item-info">
              <div class="add-product-cart-item-name">${item.menuItem.name}</div>
              <div class="add-product-cart-item-price">${formatCurrency(item.menuItem.price)}</div>
            </div>
            <div class="add-product-cart-item-controls">
              <button class="add-product-cart-item-qty-dec" data-id="${id}" type="button">−</button>
              <span class="add-product-cart-item-qty">${item.quantity}</span>
              <button class="add-product-cart-item-qty-inc" data-id="${id}" type="button">+</button>
            </div>
            <div class="add-product-cart-item-subtotal">${formatCurrency(subtotal)}</div>
            <button class="add-product-cart-item-remove" data-id="${id}" type="button" aria-label="Hapus ${item.menuItem.name}">×</button>
          </div>
        `;
      }).join('');

      // Event listeners for cart item controls
      cartItems.querySelectorAll('.add-product-cart-item-qty-inc').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = btn.getAttribute('data-id')!;
          changeQuantity(id, 1);
        });
      });

      cartItems.querySelectorAll('.add-product-cart-item-qty-dec').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = btn.getAttribute('data-id')!;
          changeQuantity(id, -1);
        });
      });

      cartItems.querySelectorAll('.add-product-cart-item-remove').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = btn.getAttribute('data-id')!;
          removeFromTempCart(id);
        });
      });
    }

    cartSummaryItems.textContent = getTotalCartItems().toString();
    cartSummaryTotal.textContent = formatCurrency(getTotalCartPrice());
  }

  // ==================== EVENT LISTENERS ====================
  // Back button - kembali ke Sales, pertahankan keranjang
  backBtn.addEventListener('click', () => {
    router.navigate('kasir');
  });

  // Search input
  searchInput.addEventListener('input', () => {
    searchTerm = searchInput.value.trim();
    renderProductGrid();
  });

  // Category tabs
  el.querySelectorAll('.add-product-category-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      activeCategory = tab.getAttribute('data-category')!;
      el.querySelectorAll('.add-product-category-tab').forEach((t) => {
        t.classList.toggle('active', t === tab);
      });
      renderProductGrid();
    });
  });

  // Cart button - buka/tutup panel keranjang
  cartBtn.addEventListener('click', () => {
    const isOpen = cartPanel.style.display !== 'none';
    if (isOpen) {
      closeCartPanel();
    } else {
      openCartPanel();
    }
  });

  // Cart backdrop - tutup panel
  cartBackdrop.addEventListener('click', () => {
    closeCartPanel();
  });

  // Cart close button
  cartClose.addEventListener('click', () => {
    closeCartPanel();
  });

  // Clear cart
  btnClearCart.addEventListener('click', () => {
    tempCart = {};
    updateCartBadge();
    renderProductGrid();
    renderCart();
  });

  // ADD ALL - pindahkan semua produk ke Sales
  btnAddAll.addEventListener('click', () => {
    const totalItems = getTotalCartItems();
    if (totalItems === 0) return;

    try {
      // Simpan seluruh produk ke sessionStorage sebagai array
      const cartArray = Object.values(tempCart).map((item) => ({
        menuItem: item.menuItem,
        quantity: item.quantity,
      }));
      sessionStorage.setItem('add_product_cart', JSON.stringify(cartArray));

      // Kosongkan keranjang sementara setelah berhasil disimpan
      tempCart = {};
      updateCartBadge();
      renderProductGrid();
      renderCart();

      // Tutup panel dan kembali ke Sales
      closeCartPanel();
      router.navigate('kasir');
    } catch (error) {
      console.error('ADD ALL gagal:', error);
      alert('Gagal memindahkan produk ke daftar pesanan. Silakan coba lagi.');
      // Jangan kosongkan keranjang jika gagal
    }
  });

  function openCartPanel(): void {
    renderCart();
    cartPanel.style.display = 'flex';
    cartPanel.classList.add('add-product-cart-panel-open');
    cartBackdrop.classList.add('add-product-cart-backdrop-show');
    document.body.style.overflow = 'hidden';
  }

  function closeCartPanel(): void {
    cartPanel.classList.remove('add-product-cart-panel-open');
    cartBackdrop.classList.remove('add-product-cart-backdrop-show');
    setTimeout(() => {
      cartPanel.style.display = 'none';
      document.body.style.overflow = '';
    }, 300);
  }

  // ==================== INITIALIZE ====================
  renderProductGrid();
  return el;
}
