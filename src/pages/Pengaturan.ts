/* ==========================================================================
   Halaman Pengaturan - Pecel Lele Arshaka
   ========================================================================== */

import { themeManager, THEMES, type ThemeName } from '../theme';
import { themeStorage } from '../storage';

export function createPengaturanPage(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'page-container';

  const currentTheme = themeManager.getCurrentTheme();
  const lsAvailable = themeManager.isLocalStorageAvailable();

  el.innerHTML = `
    <div class="page-header">
      <h1 class="page-title">Pengaturan</h1>
      <p class="page-subtitle">Kelola konfigurasi aplikasi Pecel Lele Arshaka</p>
    </div>

    <div class="settings-section">
      <h2>Informasi Usaha</h2>
      <div class="business-info">
        <div class="business-name">Pecel Lele Arshaka</div>
        <div class="business-value">Aplikasi kasir premium - Phase 1</div>
      </div>
      <p style="font-size: var(--font-size-xs); color: var(--color-text-muted); margin-top: var(--space-3);">
        Nama usaha ditampilkan di seluruh aplikasi. Pengaturan operasional lainnya akan ditambahkan pada fase berikutnya.
      </p>
    </div>

    <div class="settings-section">
      <h2>Tampilan & Tema</h2>
      <p style="font-size: var(--font-size-sm); color: var(--color-text-secondary); margin-bottom: var(--space-4);">
        Pilih tema yang sesuai dengan preferensi Anda. Perubahan akan langsung diterapkan tanpa perlu memuat ulang halaman.
      </p>
      <div class="theme-selector-grid" id="theme-grid">
        ${Object.values(THEMES).map((t) => {
          const isActive = t.id === currentTheme;
          return `
            <div class="theme-card ${isActive ? 'active' : ''}" data-theme="${t.id}">
              <div class="theme-preview" style="background-color: ${t.previewColor};">
                ${t.name.charAt(0)}
              </div>
              <div class="theme-name">${t.name}</div>
              <div class="theme-description">${t.description}</div>
              ${isActive ? '<div style="margin-top: var(--space-2); font-size: var(--font-size-xs); color: var(--color-accent); font-weight: var(--font-weight-semibold);">● Tema Aktif</div>' : ''}
            </div>
          `;
        }).join('')}
      </div>
      ${!lsAvailable ? `
        <div style="margin-top: var(--space-4); padding: var(--space-3); background-color: var(--color-warning-bg); border: 1px solid var(--color-warning); border-radius: var(--radius-md); color: var(--color-warning); font-size: var(--font-size-xs);">
          <strong>Perhatian:</strong> Preferensi tema tidak dapat disimpan karena localStorage tidak tersedia di browser ini. Tema akan kembali ke default setelah halaman dimuat ulang.
        </div>
      ` : ''}
    </div>

    <div class="settings-section">
      <h2>Fitur Mendatang</h2>
      <p style="font-size: var(--font-size-sm); color: var(--color-text-secondary); margin-bottom: var(--space-3);">
        Fitur berikut akan ditambahkan pada fase pengembangan berikutnya:
      </p>
      <ul style="list-style: none; padding: 0; margin: 0; font-size: var(--font-size-sm); color: var(--color-text-secondary);">
        <li style="margin-bottom: var(--space-2);">✧ Sistem transaksi kasir penuh</li>
        <li style="margin-bottom: var(--space-2);">✧ Manajemen menu dan stok</li>
        <li style="margin-bottom: var(--space-2);">✧ Riwayat transaksi dan laporan</li>
        <li style="margin-bottom: var(--space-2);">✧ Pencatatan pengeluaran</li>
        <li style="margin-bottom: var(--space-2);">✧ Sinkronisasi data antarperangkat</li>
        <li style="margin-bottom: var(--space-2);">✧ Dukungan transaksi offline</li>
      </ul>
    </div>
  `;

  // Event listeners untuk kartu tema
  const themeCards = el.querySelectorAll('.theme-card');
  themeCards.forEach((card) => {
    const cardEl = card as HTMLElement;
    cardEl.addEventListener('click', () => {
      const themeId = cardEl.getAttribute('data-theme');
      if (themeId && themeId in THEMES) {
        themeManager.applyTheme(themeId as ThemeName);

        // Update visual state
        themeCards.forEach((c) => {
          const ce = c as HTMLElement;
          const isActive = ce.getAttribute('data-theme') === themeId;
          ce.classList.toggle('active', isActive);

          const badge = ce.querySelector('div:last-child') as HTMLElement;
          if (badge) {
            if (isActive) {
              badge.textContent = '● Tema Aktif';
              badge.style.color = 'var(--color-accent)';
              badge.style.fontWeight = 'var(--font-weight-semibold)';
            } else {
              badge.textContent = '';
            }
          }
        });
      }
    });
  });

  return el;
}