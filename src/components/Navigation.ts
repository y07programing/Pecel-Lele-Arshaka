/* ==========================================================================
   Komponen Navigasi - Pecel Lele Arshaka
   ========================================================================== */

import { PageName } from '../router';
import { getSession } from '../services/auth-service';

const ALL_NAV_ITEMS: { path: PageName; label: string; icon: string; roles?: ('admin' | 'kasir')[] }[] = [
  { path: 'dashboard', label: 'Dashboard', icon: '📊', roles: ['admin', 'kasir'] },
  { path: 'kasir', label: 'Sales', icon: '🛒', roles: ['admin', 'kasir'] },
  { path: 'transaksi', label: 'Transaksi', icon: '💳', roles: ['admin', 'kasir'] },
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
  sidebarEl: HTMLElement,
  bottomNavEl: HTMLElement,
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

  // Render sidebar (tablet/desktop)
  const sidebarHtml = `
    <div class="sidebar-header glass-panel" style="padding: var(--space-5); margin-bottom: var(--space-4);">
      <div style="font-size: 1.25rem; font-weight: 700; color: var(--color-text-primary);">
        Pecel Lele<span style="color: var(--color-accent)">Arshaka</span>
      </div>
      <div style="font-size: 0.75rem; color: var(--color-text-muted); margin-top: 0.25rem;">
        Aplikasi Kasir
      </div>
    </div>
    <nav class="sidebar-nav glass-panel" style="padding: var(--space-3);">
      ${NAV_ITEMS.map((item) => `
        <div class="sidebar-nav-item ${item.path === activePage ? 'active' : ''}" data-path="${item.path}">
          <span class="icon">${item.icon}</span>
          ${item.label}
        </div>
      `).join('')}
    </nav>
  `;

  // Render bottom navigation (mobile)
  const bottomNavHtml = `
    <div class="glass-bottom-nav" style="padding: var(--space-3) var(--space-4); display: flex; justify-content: space-around; align-items: center;">
      ${NAV_ITEMS.map((item) => `
        <div class="bottom-nav-item ${item.path === activePage ? 'active' : ''}" data-path="${item.path}" style="display: flex; flex-direction: column; align-items: center; gap: var(--space-1); padding: var(--space-2); border-radius: var(--radius-md); cursor: pointer; color: var(--color-text-secondary); transition: all var(--transition-fast);">
          <span class="icon" style="font-size: var(--font-size-lg);">${item.icon}</span>
          <span style="font-size: var(--font-size-xs); font-weight: var(--font-weight-medium);">${item.label}</span>
        </div>
      `).join('')}
    </div>
  `;

  sidebarEl.innerHTML = sidebarHtml;
  bottomNavEl.innerHTML = bottomNavHtml;

  // Event listeners untuk sidebar
  sidebarEl.querySelectorAll('.sidebar-nav-item').forEach((el) => {
    el.addEventListener('click', () => {
      const path = el.getAttribute('data-path');
      if (path) {
        onNavigate(path);
      }
    });
  });

  // Event listeners untuk bottom nav
  bottomNavEl.querySelectorAll('.bottom-nav-item').forEach((el) => {
    el.addEventListener('click', () => {
      const path = el.getAttribute('data-path');
      if (path) {
        onNavigate(path);
      }
    });
  });

  return {
    setActive: (page: string) => {
      activePage = page as PageName;
      // Update sidebar
      sidebarEl.querySelectorAll('.sidebar-nav-item').forEach((el) => {
        const isActive = el.getAttribute('data-path') === page;
        el.classList.toggle('active', isActive);
      });
      // Update bottom nav
      bottomNavEl.querySelectorAll('.bottom-nav-item').forEach((el) => {
        const isActive = el.getAttribute('data-path') === page;
        el.classList.toggle('active', isActive);
      });
    },
  };
}