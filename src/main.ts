/* ==========================================================================
   Entry Point - Pecel Lele Arshaka
   Inisialisasi aplikasi, tema, navigasi, dan status koneksi
   ========================================================================== */

import './styles/design-tokens.css';
import './styles/themes.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/pages.css';

import { themeManager } from './theme';
import { router } from './router';
import { ThemeName } from './types';
import { createNavigation } from './components/Navigation';
import { createThemeSelector } from './components/ThemeSelector';
import { createOnlineStatus } from './components/OnlineStatus';
import { createDashboardPage } from './pages/Dashboard';
import { createKasirPage } from './pages/Kasir';
import { createAddProductPage } from './pages/AddProduct';
import { createTransaksiPage } from './pages/Transaksi';
import { createRiwayatPage } from './pages/RiwayatTransaksi';
import { createMenuPage } from './pages/Menu';
import { createStokPage } from './pages/Stok';
import { createPengeluaranPage } from './pages/Pengeluaran';
import { createLaporanPage } from './pages/Laporan';
import { createPengaturanPage } from './pages/Pengaturan';
import { createInvoicePage } from './pages/Invoice';
import { createLaporanPenjualanPage } from './pages/LaporanPenjualan';
import { createLoginPage } from './pages/Login';
import { createShiftPage } from './pages/Shift';
import { getSession, isAuthenticated, logout as authLogout, canAccessRoute } from './services/auth-service';

// Inisialisasi tema saat aplikasi dimuat (sebelum render untuk mencegah flash)
const currentTheme = themeManager.getCurrentTheme();
if (currentTheme !== 'midnight-ember') {
  const themeInfo = themeManager.getThemeInfo(currentTheme);
  if (themeInfo?.bodyClass) {
    document.body.classList.add(themeInfo.bodyClass);
  }
}

function checkAuth(): boolean {
  return isAuthenticated();
}

function logout() {
  authLogout();
}

// Elemen DOM
const appEl = document.getElementById('app');
if (!appEl) {
  throw new Error('Elemen #app tidak ditemukan dalam index.html');
}

// Render login or app
if (!checkAuth()) {
  try {
    appEl.innerHTML = '';
    const loginEl = createLoginPage(() => {
      location.reload();
    });
    appEl.appendChild(loginEl);
    document.documentElement.style.height = '100%';
    document.body.style.height = '100%';
    document.body.style.margin = '0';
    console.log('Pecel Lele Arshaka - Login dimuat');
    console.log(`Tema aktif: ${themeManager.getCurrentTheme()}`);
  } catch (e) {
    console.error('Login error:', e);
    appEl.innerHTML = '<div style="padding:20px;color:red;">Error loading login</div>';
  }
} else {
  // Buat shell aplikasi
  appEl.innerHTML = `
    <div class="app-shell">
      <aside class="app-sidebar" id="sidebar"></aside>
      <div class="app-content-with-sidebar">
        <header class="app-header" id="header"></header>
        <main class="app-main">
          <div class="page-container" id="page-container"></div>
        </main>
      </div>
      <nav class="app-bottom-nav" id="bottom-nav"></nav>
    </div>
  `;

  const sidebarEl = document.getElementById('sidebar');
  const headerEl = document.getElementById('header');
  const pageContainer = document.getElementById('page-container');
  const bottomNavEl = document.getElementById('bottom-nav');

  if (!sidebarEl || !headerEl || !pageContainer || !bottomNavEl) {
    throw new Error('Beberapa elemen DOM utama tidak ditemukan');
  }

  // Inisialisasi komponen
  const navigation = createNavigation(sidebarEl, bottomNavEl, (page: string) => {
    router.navigate(page as any);
  });

  const themeSelector = createThemeSelector(headerEl);
  createOnlineStatus(headerEl);

  // Add user identity
  try {
    const session = getSession();
    if (session) {
      const userInfo = document.createElement('div');
      userInfo.className = 'header-user';
      userInfo.innerHTML = `<span class="header-user-avatar">👤</span><span class="header-user-name">${session.name || session.user} (${session.role})</span>`;
      headerEl.appendChild(userInfo);
    }
  } catch {}

  // Add logout button to header
  const logoutBtn = document.createElement('button');
  logoutBtn.className = 'btn btn-sm btn-secondary';
  logoutBtn.textContent = 'Keluar';
  logoutBtn.style.marginLeft = '8px';
  logoutBtn.addEventListener('click', logout);
  headerEl.appendChild(logoutBtn);

  // Daftarkan rute
  router.register('dashboard', createDashboardPage);
  router.register('kasir', createKasirPage);
  router.register('add-product', createAddProductPage);
  router.register('transaksi', createTransaksiPage);
  router.register('riwayat', createRiwayatPage);
  router.register('menu', createMenuPage);
  router.register('stok', createStokPage);
  router.register('pengeluaran', createPengeluaranPage);
  router.register('laporan', createLaporanPage);
  router.register('pengaturan', createPengaturanPage);
  router.register('invoice', createInvoicePage);
  router.register('laporan-penjualan', createLaporanPenjualanPage);
  router.register('shift', createShiftPage);

  // Inisialisasi router
  router.init(pageContainer, (page) => {
    navigation.setActive(page);
  });

  // Navigasi ke halaman default dengan proteksi
  const session = getSession();
  const defaultPage = session?.role === 'kasir' ? 'kasir' : 'dashboard';
  if (session && canAccessRoute(defaultPage, session.role)) {
    router.navigate(defaultPage as any);
  } else if (session) {
    router.navigate('kasir' as any);
  } else {
    router.navigate('dashboard' as any);
  }

  // Log inisialisasi (hanya untuk pengembangan)
  console.log('Pecel Lele Arshaka - Phase 1 dimuat');
  console.log(`Tema aktif: ${themeManager.getCurrentTheme()}`);
}

if (checkAuth()) {
  // Status koneksi browser
  function updateOnlineStatus(): void {
    const os = document.querySelector('.online-status');
    // onlineStatus is added via component; just try to update
  }

  window.addEventListener('online', () => {
    const el = document.querySelector('.status-dot');
    if (el) el.classList.add('online');
  });
  window.addEventListener('offline', () => {
    const el = document.querySelector('.status-dot');
    if (el) el.classList.remove('online');
  });
}