/* ==========================================================================
   Halaman Add+ Product - Pecel Lele Arshaka
   Halaman pemilihan produk untuk ditambahkan ke daftar pesanan di halaman Kasir.
   ========================================================================== */

import { MenuItem } from '../types/transaction';
import { getMenuItems, getAvailableMenuItems } from '../data/menu';
import { router } from '../router';

export function createAddProductPage(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'page-container add-product-page';

  // ==================== STATE ====================
  let selectedItems: { [key: string]: number } = {}; // menuItemId -> quantity
  let searchTerm = '';
  let activeCategory = 'Semua';

  // ==================== DOM ELEMENTS ====================
  el.innerHTML = `
    <!-- ==================== HEADER ==================== -->
    <header class="add-product-header">
      <div class="add-product-header-left">
        <button class="add-product-btn-back" id="add-product-btn-back">
          <span class="add-product-back-icon"><</span> BACK
        </button>
        <h1 class="add-product-header-title">Add Product</h1>
      </div>
      <div class="add-product-header-right">
        <div class="add-product-search-wrapper">
          <span class="add-product-search-icon">🔍</span>
          <input type="text" class="add-product-search-input glass-input" id="add-product-search-input" placeholder="Cari produk..." autocomplete="off" />
        </div>
      </div>
    </header>

    <!-- ==================== CATEGORY FILTER ==================== -->
    <div class="add-product-category-bar">
      <div class="add-product-category-scroll">
        <button class="add-product-category-tab active" data-category="Semua">Semua</button>
        <button class="add-product-category-tab" data-category="Makanan">Makanan</button>
        <button class="add-product-category-tab" data-category="Lauk Pendamping">Lauk Pendamping</button>
        <button class="add-product-category-tab" data-category="Minuman">Minuman</button>
        <button class="add-product-category-tab" data-category="Nasi">Nasi</button>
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
  `;

  // ==================== DOM REFERENCES ====================
  const productGrid = el.querySelector('#add-product-grid') as HTMLElement;
  const emptyState = el.querySelector('#add-product-empty') as HTMLElement;
  const searchInput = el.querySelector('#add-product-search-input') as HTMLInputElement;
  const backBtn = el.querySelector('#add-product-btn-back') as HTMLButtonElement;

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
      const qty = selectedItems[item.id] || 0;
      const isAvailable = item.available;

      return `
        <div class="add-product-card glass-card ${!isAvailable ? 'unavailable' : ''}" data-id="${item.id}">
          <div class="add-product-card-image">${getCategoryIcon(item.category)}</div>
          <div class="add-product-card-info">
            <div class="add-product-card-name">${item.name}</div>
            <div class="add-product-card-category">${item.category}</div>
            <div class="add-product-card-price">${formatCurrency(item.price)}</div>
          </div>
          <div class="add-product-card-controls">
            ${!isAvailable
              ? `<span class="add-product-unavailable">Tidak Tersedia</span>`
              : `
                <button class="add-product-qty-btn add-product-qty-decrease" data-id="${item.id}" ${qty <= 0 ? 'disabled' : ''}>−</button>
                <span class="add-product-qty-value">${qty}</span>
                <button class="add-product-qty-btn add-product-qty-increase" data-id="${item.id}">+</button>
              `}
          </div>
          <button class="add-product-btn-add-to-cart btn-primary" data-id="${item.id}" ${!isAvailable || qty <= 0 ? 'disabled' : ''}>
            ADD TO CART
          </button>
        </div>
      `;
    }).join('');

    // Event listeners for qty buttons
    productGrid.querySelectorAll('.add-product-qty-increase').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id')!;
        selectedItems[id] = (selectedItems[id] || 0) + 1;
        renderProductGrid();
      });
    });

    productGrid.querySelectorAll('.add-product-qty-decrease').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id')!;
        if (selectedItems[id] && selectedItems[id] > 0) {
          selectedItems[id] -= 1;
          if (selectedItems[id] <= 0) {
            delete selectedItems[id];
          }
          renderProductGrid();
        }
      });
    });

    // Event listeners for ADD TO CART buttons
    productGrid.querySelectorAll('.add-product-btn-add-to-cart').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id')!;
        const menuItem = getMenuItems().find((i) => i.id === id);
        if (menuItem && menuItem.available) {
          const qty = selectedItems[id] || 0;
          if (qty > 0) {
            // Navigasi kembali ke Kasir dengan data produk yang dipilih
            // Simpan ke sessionStorage
            const addData = {
              menuItem,
              quantity: qty,
            };
            sessionStorage.setItem('add_product_data', JSON.stringify(addData));
            router.navigate('kasir');
          }
        }
      });
    });
  }

  // ==================== EVENT LISTENERS ====================
  // Back button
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

  // ==================== INITIALIZE ====================
  renderProductGrid();
  return el;
}