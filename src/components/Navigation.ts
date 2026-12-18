/* ==========================================================================
   Komponen Navigasi Horizontal - Pecel Lele Arshaka
   ========================================================================== */

import { PageName } from '../router';
import { getSession } from '../services/auth-service';

const ALL_NAV_ITEMS: { path: PageName; label: string; icon: string; roles?: ('admin' | 'kasir')[] }[] = [
  { path: 'dashboard', label: 'Dashboard', icon: '📊', roles: ['admin', 'kasir'] },
  { path: 'kasir', label: 'Sales', icon: '🛒', roles: ['admin', 'kasir'] },
  { path: 'shift', label: 'Shift', icon: '⏰', roles: ['admin'] },
  { path: 'riwayat', label: 'Riwayat', icon: '📜', roles: ['admin', 'kasir'] },
  { path: 'menu', label: 'Menu', icon: '🍗', roles: ['admin'] },
  { path: 'stok', label: 'Stok', icon: '📦', roles: ['admin'] },
  { path: 'pengeluaran', label: 'Pengeluaran', icon: '💸', roles: ['admin'] },
  { path: 'laporan', label: 'Laporan', icon: '📈', roles: ['admin'] },
  { path: 'laporan-penjualan', label: 'Laporan Penjualan', icon: '💰', roles: ['admin'] },
  { path: 'pengaturan', label: 'Pengaturan', icon: '⚙️', roles: ['admin'] },
];

export function createNavigation(
  containerEl: HTMLElement,
  onNavigate: (page: string) => void
) {
  let activePage: PageName = 'dashboard';
  const session = getSession();
  const role = session?.role;
  const NAV_ITEMS = ALL_NAV_ITEMS.filter((item) => {
    if (!item.roles) return true;
    if (!role) return false;
    return item.roles.includes(role);
  });

  // Render horizontal top navigation
  const navHtml = `
    <nav class="top-nav" role="navigation" aria-label="Navigasi Utama">
      <div class="top-nav-track">
        ${NAV_ITEMS.map((item) => `
          <button class="top-nav-item ${item.path === activePage ? 'active' : ''}" data-path="${item.path}" type="button">
            <span class="top-nav-icon">${item.icon}</span>
            <span class="top-nav-label">${item.label}</span>
          </button>
        `).join('')}
      </div>
      <button class="top-nav-scroll top-nav-scroll-left" id="top-nav-scroll-left" type="button" disabled>‹</button>
      <button class="top-nav-scroll top-nav-scroll-right" id="top-nav-scroll-right" type="button">›</button>
    </nav>
  `;

  containerEl.innerHTML = navHtml;

  const trackEl = containerEl.querySelector('.top-nav-track') as HTMLElement;
  const scrollLeftBtn = containerEl.querySelector('#top-nav-scroll-left') as HTMLButtonElement;
  const scrollRightBtn = containerEl.querySelector('#top-nav-scroll-right') as HTMLButtonElement;

  // Event listeners untuk navigasi
  containerEl.querySelectorAll('.top-nav-item').forEach((el) => {
    el.addEventListener('click', () => {
      const path = el.getAttribute('data-path');
      if (path) {
        onNavigate(path);
      }
    });
  });

  // Fungsi untuk update tombol scroll
  function updateScrollButtons(): void {
    const scrollLeft = trackEl.scrollLeft;
    const maxScroll = trackEl.scrollWidth - trackEl.clientWidth;
    scrollLeftBtn.disabled = scrollLeft <= 0;
    scrollRightBtn.disabled = scrollLeft >= maxScroll - 1;
  }

  // Scroll dengan tombol panah
  scrollLeftBtn.addEventListener('click', () => {
    trackEl.scrollBy({ left: -200, behavior: 'smooth' });
    setTimeout(updateScrollButtons, 300);
  });

  scrollRightBtn.addEventListener('click', () => {
    trackEl.scrollBy({ left: 200, behavior: 'smooth' });
    setTimeout(updateScrollButtons, 300);
  });

  // Scroll dengan drag mouse
  let isDragging = false;
  let startX = 0;
  let scrollLeft = 0;

  trackEl.addEventListener('mousedown', (e) => {
    if (e.target instanceof HTMLButtonElement) return;
    isDragging = true;
    startX = e.pageX - trackEl.offsetLeft;
    scrollLeft = trackEl.scrollLeft;
    trackEl.style.cursor = 'grabbing';
  });

  trackEl.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    e.preventDefault();
    const x = e.pageX - trackEl.offsetLeft;
    const walk = (x - startX) * 1.5;
    trackEl.scrollLeft = scrollLeft - walk;
    updateScrollButtons();
  });

  trackEl.addEventListener('mouseup', () => {
    isDragging = false;
    trackEl.style.cursor = 'default';
  });

  trackEl.addEventListener('mouseleave', () => {
    isDragging = false;
    trackEl.style.cursor = 'default';
  });

  // Scroll dengan swipe touch
  let touchStartX = 0;
  let touchScrollLeft = 0;

  trackEl.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].pageX - trackEl.offsetLeft;
    touchScrollLeft = trackEl.scrollLeft;
  }, { passive: true });

  trackEl.addEventListener('touchmove', (e) => {
    const x = e.touches[0].pageX - trackEl.offsetLeft;
    const walk = (x - touchStartX) * 1.5;
    trackEl.scrollLeft = touchScrollLeft - walk;
    updateScrollButtons();
  }, { passive: true });

  trackEl.addEventListener('touchend', () => {
    updateScrollButtons();
  });

  // Update tombol scroll saat scroll melalui wheel
  trackEl.addEventListener('scroll', () => {
    updateScrollButtons();
  });

  // Inisialisasi tombol scroll
  updateScrollButtons();

  return {
    setActive: (page: string) => {
      activePage = page as PageName;
      containerEl.querySelectorAll('.top-nav-item').forEach((el) => {
        const isActive = el.getAttribute('data-path') === page;
        el.classList.toggle('active', isActive);
      });
    },
  };
}
