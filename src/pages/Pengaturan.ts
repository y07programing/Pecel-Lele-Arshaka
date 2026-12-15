/* ==========================================================================
   Halaman Pengaturan - Pecel Lele Arshaka
   ========================================================================== */

import { themeManager, THEMES, type ThemeName } from '../theme';
import { themeStorage } from '../storage';
import { getSession } from '../services/auth-service';
import {
  exportBackup,
  downloadBackup,
  readBackupFile,
  restoreBackup,
  type BackupPreview,
  type RestoreResult,
} from '../services/backup-service';

export function createPengaturanPage(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'page-container';

  const currentTheme = themeManager.getCurrentTheme();
  const lsAvailable = themeManager.isLocalStorageAvailable();
  const session = getSession();
  const currentUser = session?.user || 'unknown';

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
      <h2>Backup & Restore Data</h2>
      <p style="font-size: var(--font-size-sm); color: var(--color-text-secondary); margin-bottom: var(--space-4);">
        Backup seluruh data operasional (menu, stok, pengeluaran, shift, transaksi, tema) ke file JSON.
        Data login/session <strong>tidak</strong> disertakan dalam backup untuk keamanan.
      </p>

      <div class="backup-actions" style="display: flex; gap: var(--space-3); flex-wrap: wrap; margin-bottom: var(--space-4);">
        <button type="button" class="btn btn-primary" id="btn-backup">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: var(--space-2); vertical-align: middle;">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="17 8 12 3 7 8"></polyline>
            <line x1="12" y1="3" x2="12" y2="15"></line>
          </svg>
          Backup Data (JSON)
        </button>
        <button type="button" class="btn btn-secondary" id="btn-restore">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: var(--space-2); vertical-align: middle;">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 8 12 3 17 8"></polyline>
            <line x1="12" y1="3" x2="12" y2="15"></line>
          </svg>
          Restore Data
        </button>
      </div>

      <div id="restore-file-container" style="display: none; margin-bottom: var(--space-4);">
        <input type="file" id="restore-file-input" accept=".json" style="display: none;">
        <div id="restore-preview" style="padding: var(--space-4); background-color: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-md);"></div>
        <div style="display: flex; gap: var(--space-2); margin-top: var(--space-3);">
          <button type="button" class="btn btn-danger" id="btn-confirm-restore" style="display: none;">Konfirmasi Restore</button>
          <button type="button" class="btn btn-secondary" id="btn-cancel-restore" style="display: none;">Batal</button>
        </div>
      </div>

      <div id="backup-status" style="min-height: 24px; font-size: var(--font-size-sm);"></div>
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

  // Backup/Restore event listeners
  const btnBackup = el.querySelector('#btn-backup') as HTMLButtonElement;
  const btnRestore = el.querySelector('#btn-restore') as HTMLButtonElement;
  const restoreFileContainer = el.querySelector('#restore-file-container') as HTMLElement;
  const restoreFileInput = el.querySelector('#restore-file-input') as HTMLInputElement;
  const restorePreview = el.querySelector('#restore-preview') as HTMLElement;
  const btnConfirmRestore = el.querySelector('#btn-confirm-restore') as HTMLButtonElement;
  const btnCancelRestore = el.querySelector('#btn-cancel-restore') as HTMLButtonElement;
  const backupStatus = el.querySelector('#backup-status') as HTMLElement;

  let selectedBackupData: Awaited<ReturnType<typeof readBackupFile>>['backupData'] | null = null;

  function showStatus(message: string, type: 'success' | 'error' | 'info' = 'info') {
    const colors = {
      success: 'var(--color-success)',
      error: 'var(--color-error)',
      info: 'var(--color-text-secondary)',
    };
    backupStatus.innerHTML = `<span style="color: ${colors[type]};">${message}</span>`;
    setTimeout(() => { backupStatus.innerHTML = ''; }, 5000);
  }

  function formatPreview(preview: BackupPreview): string {
    const meta = preview.metadata;
    const counts = preview.counts;
    let html = `
      <div style="margin-bottom: var(--space-3); padding-bottom: var(--space-3); border-bottom: 1px solid var(--color-border);">
        <strong>Informasi Backup:</strong>
        <ul style="margin: var(--space-2) 0 0 0; padding-left: var(--space-4); font-size: var(--font-size-xs); color: var(--color-text-secondary);">
          <li>Versi: ${meta.version}</li>
          <li>Aplikasi: ${meta.appName}</li>
          <li>Dibuat: ${new Date(meta.createdAt).toLocaleString('id-ID')}</li>
          <li>Oleh: ${meta.createdBy}</li>
          <li>Deskripsi: ${meta.description}</li>
        </ul>
      </div>
      <div style="margin-bottom: var(--space-3);">
        <strong>Jumlah Data:</strong>
        <ul style="margin: var(--space-2) 0 0 0; padding-left: var(--space-4); font-size: var(--font-size-xs); color: var(--color-text-secondary);">
          <li>Menu: ${counts.menu} item</li>
          <li>Stok: ${counts.stock} item</li>
          <li>Log Stok: ${counts.stockLog} entri</li>
          <li>Pengeluaran: ${counts.expenses} entri</li>
          <li>Shift: ${counts.shifts} shift</li>
          <li>Transaksi: ${counts.transactions} transaksi</li>
        </ul>
      </div>
    `;
    if (preview.dateRange) {
      html += `
        <div style="margin-bottom: var(--space-3); padding: var(--space-2); background-color: var(--color-info-bg); border-radius: var(--radius-sm); font-size: var(--font-size-xs); color: var(--color-info);">
          <strong>Rentang Tanggal Data:</strong> ${new Date(preview.dateRange.earliest).toLocaleDateString('id-ID')} - ${new Date(preview.dateRange.latest).toLocaleDateString('id-ID')}
        </div>
      `;
    }
    if (!preview.valid) {
      html += `
        <div style="padding: var(--space-2); background-color: var(--color-error-bg); border-radius: var(--radius-sm); font-size: var(--font-size-xs); color: var(--color-error);">
          <strong>Peringatan:</strong> ${preview.errors.join(', ')}
        </div>
      `;
    }
    return html;
  }

  btnBackup?.addEventListener('click', async () => {
    btnBackup.disabled = true;
    btnBackup.textContent = 'Membuat backup...';
    showStatus('Membuat backup...', 'info');

    try {
      const { blob, filename } = await exportBackup(currentUser);
      downloadBackup(blob, filename);
      showStatus(`Backup berhasil: ${filename}`, 'success');
    } catch (error) {
      showStatus(`Backup gagal: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
    } finally {
      btnBackup.disabled = false;
      btnBackup.innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-right: var(--space-2); vertical-align: middle;">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
          <polyline points="17 8 12 3 7 8"></polyline>
          <line x1="12" y1="3" x2="12" y2="15"></line>
        </svg>
        Backup Data (JSON)
      `;
    }
  });

  btnRestore?.addEventListener('click', () => {
    restoreFileContainer.style.display = 'block';
    restoreFileInput.click();
  });

  restoreFileInput?.addEventListener('change', async (e) => {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) {
      restoreFileContainer.style.display = 'none';
      return;
    }

    showStatus('Membaca file backup...', 'info');
    const result = await readBackupFile(file);

    if (!result.valid || !result.preview || !result.backupData) {
      showStatus(`File tidak valid: ${result.errors.join(', ')}`, 'error');
      restoreFileContainer.style.display = 'none';
      restoreFileInput.value = '';
      return;
    }

    selectedBackupData = result.backupData;
    restorePreview.innerHTML = formatPreview(result.preview);
    btnConfirmRestore.style.display = 'inline-flex';
    btnCancelRestore.style.display = 'inline-flex';
    showStatus('File backup valid. Tinjau preview di atas sebelum restore.', 'info');
  });

  btnCancelRestore?.addEventListener('click', () => {
    restoreFileContainer.style.display = 'none';
    restoreFileInput.value = '';
    restorePreview.innerHTML = '';
    btnConfirmRestore.style.display = 'none';
    btnCancelRestore.style.display = 'none';
    selectedBackupData = null;
    showStatus('Restore dibatalkan', 'info');
  });

  btnConfirmRestore?.addEventListener('click', async () => {
    if (!selectedBackupData) {
      showStatus('Tidak ada data backup yang dipilih', 'error');
      return;
    }

    // Final confirmation
    const confirmed = confirm(
      'PERINGATAN: Restore akan MENIMPA semua data operasional saat ini (menu, stok, pengeluaran, shift, transaksi, tema).\n' +
      'Data login/session TIDAK terpengaruh.\n' +
      'Backup otomatis kondisi saat ini akan dibuat untuk rollback jika gagal.\n\n' +
      'Lanjutkan restore?'
    );

    if (!confirmed) {
      showStatus('Restore dibatalkan oleh pengguna', 'info');
      return;
    }

    btnConfirmRestore.disabled = true;
    btnConfirmRestore.textContent = 'Memulihkan...';
    showStatus('Memulihkan data...', 'info');

    try {
      const result: RestoreResult = await restoreBackup(selectedBackupData);

      if (result.success) {
        showStatus(
          `Restore berhasil! Menu: ${result.restoredCounts?.menu}, Stok: ${result.restoredCounts?.stock}, ` +
          `Log: ${result.restoredCounts?.stockLog}, Pengeluaran: ${result.restoredCounts?.expenses}, ` +
          `Shift: ${result.restoredCounts?.shifts}, Transaksi: ${result.restoredCounts?.transactions}. ` +
          `Silakan muat ulang halaman (F5) untuk melihat perubahan.`,
          'success'
        );
      } else {
        showStatus(`Restore gagal: ${result.error || result.message}`, 'error');
      }
    } catch (error) {
      showStatus(`Restore error: ${error instanceof Error ? error.message : 'Unknown error'}`, 'error');
    } finally {
      btnConfirmRestore.disabled = false;
      btnConfirmRestore.textContent = 'Konfirmasi Restore';
      restoreFileContainer.style.display = 'none';
      restoreFileInput.value = '';
      restorePreview.innerHTML = '';
      btnConfirmRestore.style.display = 'none';
      btnCancelRestore.style.display = 'none';
      selectedBackupData = null;
    }
  });

  return el;
}