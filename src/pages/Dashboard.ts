/* ==========================================================================
   Halaman Dashboard - Pecel Lele Arshaka
   ========================================================================== */

import { router, PageName } from '../router';
import { themeManager } from '../theme';
import { getSession } from '../services/auth-service';
import { transactionService } from '../services/transaction-service';

export function createDashboardPage(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'page-container';
  const session = getSession();
  const isAdmin = session?.role === 'admin';

  const cards: { icon: string; title: string; desc: string; page: PageName; adminOnly?: boolean }[] = [
    { icon: '🧾', title: 'Kasir', desc: 'Proses transaksi pelanggan dengan cepat dan akurat.', page: 'kasir' },
    { icon: '⏰', title: 'Shift Kasir', desc: 'Buka dan tutup shift, catat modal awal dan selisih kas.', page: 'shift' },
    { icon: '📜', title: 'Riwayat Transaksi', desc: 'Lihat dan cari semua transaksi yang telah dilakukan.', page: 'riwayat' },
    { icon: '🍗', title: 'Menu', desc: 'Kelola daftar menu, harga, dan ketersediaan.', page: 'menu', adminOnly: true },
    { icon: '📦', title: 'Stok', desc: 'Pantau dan sesuaikan stok menu beserta riwayatnya.', page: 'stok', adminOnly: true },
    { icon: '💸', title: 'Pengeluaran', desc: 'Catat pengeluaran operasional usaha.', page: 'pengeluaran', adminOnly: true },
    { icon: '📈', title: 'Laporan', desc: 'Ringkasan penjualan hari ini dan semua transaksi.', page: 'laporan', adminOnly: true },
    { icon: '💰', title: 'Laporan Penjualan', desc: 'Settlement penjualan per bulan.', page: 'laporan-penjualan', adminOnly: true },
  ];

  const visibleCards = cards.filter((c) => !c.adminOnly || isAdmin);

  el.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">Selamat Datang di Pecel Lele Arshaka</h1>
      <p class="page-subtitle">Aplikasi kasir untuk operasional restoran Anda</p>
    </div>

    <div class="dashboard-welcome">
      <h1>Pecel Lele Arshaka</h1>
      <p>Sistem kasir modern yang dirancang untuk membantu Anda mengelola transaksi restoran dengan efisien dan profesional. Aplikasi ini siap digunakan di HP, tablet, dan laptop.</p>
    </div>

    <div class="content-section">
      <h2 style="font-size: var(--font-size-lg); font-weight: var(--font-weight-semibold); color: var(--color-text-primary); margin-bottom: var(--space-3);">Ringkasan Hari Ini</h2>
      <div class="card">
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:var(--space-3);">
          <div><strong>Transaksi Hari Ini:</strong> <span id="dashboard-today-count">Memuat...</span></div>
          <div><strong>Penjualan Hari Ini:</strong> <span id="dashboard-today-total">Memuat...</span></div>
          <div><strong>Total Transaksi:</strong> <span id="dashboard-total-count">Memuat...</span></div>
          <div><strong>Total Penjualan:</strong> <span id="dashboard-total-revenue">Memuat...</span></div>
        </div>
      </div>
    </div>

    <div class="dashboard-grid">
      ${visibleCards.map((c) => `
        <div class="dashboard-card">
          <div class="card-icon">${c.icon}</div>
          <h3>${c.title}</h3>
          <p>${c.desc}</p>
          <button class="btn btn-secondary btn-sm" data-page="${c.page}">Buka</button>
        </div>
      `).join('')}
    </div>

    <div class="content-section">
      <h2 style="font-size: var(--font-size-lg); font-weight: var(--font-weight-semibold); color: var(--color-text-primary); margin-bottom: var(--space-3);">Status Sistem</h2>
      <div class="card">
        <div class="list-item">
          <div class="list-item-content">
            <div class="list-item-title">Status Koneksi Browser</div>
            <div class="list-item-subtitle">Menunjukkan konektivitas perangkat, bukan status database</div>
          </div>
          <span class="badge badge-neutral" id="dashboard-status-badge">Memeriksa...</span>
        </div>
        <div class="list-item">
          <div class="list-item-content">
            <div class="list-item-title">Tema Aktif</div>
            <div class="list-item-subtitle">Dapat diubah melalui halaman Pengaturan</div>
          </div>
          <span class="badge badge-info" id="dashboard-theme-badge">${themeManager.getThemeInfo(themeManager.getCurrentTheme()).name}</span>
        </div>
        <div class="list-item">
          <div class="list-item-content">
            <div class="list-item-title">Pengguna</div>
            <div class="list-item-subtitle">Sesi login saat ini</div>
          </div>
          <span class="badge badge-neutral">${session ? `${session.name} (${session.role})` : '-'}</span>
        </div>
        <div class="list-item">
          <div class="list-item-content">
            <div class="list-item-title">Versi Aplikasi</div>
            <div class="list-item-subtitle">POS lokal (IndexedDB + localStorage)</div>
          </div>
          <span class="badge badge-neutral">1.0.0</span>
        </div>
      </div>
    </div>

    <div class="content-section">
      <div class="alert alert-success">
        <strong>Status:</strong> Aplikasi siap digunakan. Akses fitur sesuai role pengguna.
      </div>
    </div>
  `;

  el.querySelectorAll('button[data-page]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const page = btn.getAttribute('data-page') as PageName | null;
      if (page) router.navigate(page);
    });
  });

  const statusBadge = el.querySelector('#dashboard-status-badge');
  const themeBadge = el.querySelector('#dashboard-theme-badge');

  function updateStatus() {
    if (!el.isConnected) return;
    if (statusBadge) {
      if (navigator.onLine) {
        statusBadge.textContent = 'Online';
        statusBadge.className = 'badge badge-success';
      } else {
        statusBadge.textContent = 'Offline';
        statusBadge.className = 'badge badge-error';
      }
    }
    if (themeBadge) {
      themeBadge.textContent = themeManager.getThemeInfo(themeManager.getCurrentTheme()).name;
    }
  }

  window.addEventListener('online', updateStatus);
  window.addEventListener('offline', updateStatus);
  updateStatus();

  transactionService.getSummary().then((summary) => {
    if (!el.isConnected) return;
    const setText = (id: string, value: string) => {
      const node = el.querySelector(id);
      if (node) node.textContent = value;
    };
    setText('#dashboard-today-count', String(summary.countToday));
    setText('#dashboard-today-total', `Rp ${summary.totalToday.toLocaleString('id-ID')}`);
    setText('#dashboard-total-count', String(summary.totalTransactions));
    setText('#dashboard-total-revenue', `Rp ${summary.totalRevenue.toLocaleString('id-ID')}`);
  }).catch(() => {
    if (!el.isConnected) return;
    ['#dashboard-today-count', '#dashboard-today-total', '#dashboard-total-count', '#dashboard-total-revenue'].forEach((id) => {
      const node = el.querySelector(id);
      if (node) node.textContent = 'Gagal memuat';
    });
  });

  return el;
}
