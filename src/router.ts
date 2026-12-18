/* ==========================================================================
   Router - Pecel Lele Arshaka
   Router sederhana untuk navigasi antar halaman
   ========================================================================== */

import { getSession, canAccessRoute } from './services/auth-service';

export type PageName = 'dashboard' | 'kasir' | 'transaksi' | 'add-product' | 'riwayat' | 'menu' | 'stok' | 'pengeluaran' | 'laporan' | 'pengaturan' | 'invoice' | 'laporan-penjualan' | 'shift';

export interface Route {
  path: PageName;
  component: () => HTMLElement;
}

class Router {
  private routes: Map<PageName, () => HTMLElement> = new Map();
  private currentPage: PageName = 'dashboard';
  private container: HTMLElement | null = null;
  private onPageChange?: (page: PageName) => void;

  init(container: HTMLElement, onPageChange?: (page: PageName) => void): void {
    this.container = container;
    this.onPageChange = onPageChange;
  }

  register(path: PageName, component: () => HTMLElement): void {
    this.routes.set(path, component);
  }

  navigate(path: PageName): void {
    if (!this.routes.has(path)) {
      console.warn(`Route ${path} tidak terdaftar`);
      return;
    }

    try {
      const session = getSession();
      if (!session) {
        window.location.reload();
        return;
      }
      if (!canAccessRoute(path, session.role)) {
        alert('Akses ditolak untuk role ini.');
        return;
      }
    } catch {}

    this.currentPage = path;

    if (this.container) {
      this.container.innerHTML = '';
      const component = this.routes.get(path)!();
      this.container.appendChild(component);
    }

    if (this.onPageChange) {
      this.onPageChange(path);
    }
  }

  getCurrentPage(): PageName {
    return this.currentPage;
  }
}

export const router = new Router();