/* ==========================================================================
   Halaman Stok - Pecel Lele Arshaka
   ========================================================================== */

import { stockService } from '../services/stock-service';
import { getMenuItems } from '../data/menu';

export function createStokPage(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'page-container';
  let stock = stockService.getStock();
  let logs = stockService.getStockLogs();
  const menuItems = getMenuItems();

  function getCurrentUser() {
    try {
      const s = localStorage.getItem('arskaka_session');
      return s ? JSON.parse(s).user : 'Admin';
    } catch {
      return 'Admin';
    }
  }

  function render() {
    stock = stockService.getStock();
    logs = stockService.getStockLogs();
    el.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Stok</h1>
        <p class="page-subtitle">Kelola stok menu</p>
      </div>

      <div class="card" style="margin-bottom: var(--space-4);">
        <div class="card-header">
          <h2 class="card-title">Penyesuaian Stok</h2>
        </div>
        <form id="stock-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:var(--space-3);">
          <div class="form-group">
            <label class="form-label">Menu</label>
            <select id="stock-menu" class="form-select" required>
              <option value="">Pilih Menu</option>
              ${menuItems.map(m => `<option value="${m.id}|${m.name}">${m.name}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Tipe</label>
            <select id="stock-type" class="form-select">
              <option value="in">Tambah Stok</option>
              <option value="out">Kurangi Stok</option>
              <option value="adjustment">Atur Stok</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Jumlah</label>
            <input type="number" id="stock-qty" class="form-input" min="0" required />
          </div>
          <div class="form-group">
            <label class="form-label">Alasan</label>
            <input type="text" id="stock-reason" class="form-input" required />
          </div>
          <div style="grid-column:1/-1;">
            <button type="submit" class="btn btn-primary">Simpan</button>
          </div>
        </form>
      </div>

      <div class="card" style="margin-bottom: var(--space-4);">
        <div class="card-header">
          <h2 class="card-title">Daftar Stok</h2>
        </div>
        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:var(--color-bg-surface);">
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Menu</th>
                <th style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Jumlah</th>
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Terakhir Update</th>
              </tr>
            </thead>
            <tbody>
              ${stock.length === 0 ? `<tr><td colspan="3" style="padding:var(--space-4);text-align:center;">Belum ada data stok</td></tr>` : stock.map(s => `
                <tr>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${s.menuName}</td>
                  <td style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">${s.quantity}</td>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${new Date(s.lastUpdated).toLocaleString('id-ID')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Riwayat Perubahan Stok</h2>
        </div>
        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:var(--color-bg-surface);">
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Waktu</th>
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Menu</th>
                <th style="text-align:center;padding:var(--space-2);border:1px solid var(--color-border);">Tipe</th>
                <th style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Jumlah</th>
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Alasan</th>
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Pengguna</th>
              </tr>
            </thead>
            <tbody>
              ${logs.length === 0 ? `<tr><td colspan="6" style="padding:var(--space-4);text-align:center;">Belum ada riwayat</td></tr>` : logs.slice(0, 50).map(l => `
                <tr>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${new Date(l.createdAt).toLocaleString('id-ID')}</td>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${l.menuName}</td>
                  <td style="text-align:center;padding:var(--space-2);border:1px solid var(--color-border);">${l.type === 'in' ? 'Tambah' : l.type === 'out' ? 'Kurangi' : 'Atur'}</td>
                  <td style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">${l.quantity}</td>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${l.reason}</td>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${l.user}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const form = el.querySelector('#stock-form') as HTMLFormElement;
    form.onsubmit = (e) => {
      e.preventDefault();
      const menuVal = (el.querySelector('#stock-menu') as HTMLSelectElement).value;
      const type = (el.querySelector('#stock-type') as HTMLSelectElement).value as any;
      const qty = parseFloat((el.querySelector('#stock-qty') as HTMLInputElement).value);
      const reason = (el.querySelector('#stock-reason') as HTMLInputElement).value.trim();
      if (!menuVal || isNaN(qty) || qty < 0 || !reason) {
        alert('Data tidak valid');
        return;
      }
      const [menuId, menuName] = menuVal.split('|');
      stockService.adjustStock(menuId, menuName, qty, type, reason, getCurrentUser());
      form.reset();
      render();
    };
  }

  render();
  return el;
}