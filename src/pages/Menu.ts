/* ==========================================================================
   Halaman Menu - Pecel Lele Arshaka
   ========================================================================== */

import { getMenuItems, addMenuItem, updateMenuItem, removeMenuItem, toggleMenuAvailability } from '../data/menu';
import { MenuItem } from '../types/transaction';

export function createMenuPage(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'page-container';
  let menuItems: MenuItem[] = getMenuItems();
  let editingId: string | null = null;

  function render() {
    menuItems = getMenuItems();
    const categories = [...new Set(menuItems.map(m => m.category))];
    
    el.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Menu</h1>
        <p class="page-subtitle">Kelola daftar menu restoran</p>
      </div>

      <div class="card" style="margin-bottom: var(--space-4);">
        <div class="card-header">
          <h2 class="card-title">${editingId ? 'Edit Menu' : 'Tambah Menu Baru'}</h2>
        </div>
        <form id="menu-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:var(--space-3);">
          <div class="form-group">
            <label class="form-label">Nama Menu</label>
            <input type="text" id="menu-name" class="form-input" required />
          </div>
          <div class="form-group">
            <label class="form-label">Kategori</label>
            <input type="text" id="menu-category" class="form-input" list="category-list" required />
            <datalist id="category-list">
              ${categories.map(c => `<option value="${c}">`).join('')}
            </datalist>
          </div>
          <div class="form-group">
            <label class="form-label">Harga (Rp)</label>
            <input type="number" id="menu-price" class="form-input" min="0" required />
          </div>
          <div class="form-group">
            <label class="form-label">Status</label>
            <select id="menu-available" class="form-select">
              <option value="true">Tersedia</option>
              <option value="false">Habis</option>
            </select>
          </div>
          <div style="grid-column:1/-1;display:flex;gap:var(--space-2);">
            <button type="submit" class="btn btn-primary">${editingId ? 'Simpan Perubahan' : 'Tambah Menu'}</button>
            ${editingId ? `<button type="button" class="btn btn-secondary" id="cancel-edit">Batal</button>` : ''}
          </div>
        </form>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Daftar Menu</h2>
        </div>
        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:var(--color-bg-surface);">
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Nama</th>
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Kategori</th>
                <th style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Harga</th>
                <th style="text-align:center;padding:var(--space-2);border:1px solid var(--color-border);">Status</th>
                <th style="text-align:center;padding:var(--space-2);border:1px solid var(--color-border);">Aksi</th>
              </tr>
            </thead>
            <tbody>
              ${menuItems.map(item => `
                <tr>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${item.name}</td>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${item.category}</td>
                  <td style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Rp ${item.price.toLocaleString('id-ID')}</td>
                  <td style="text-align:center;padding:var(--space-2);border:1px solid var(--color-border);">${item.available ? 'Tersedia' : 'Habis'}</td>
                  <td style="text-align:center;padding:var(--space-2);border:1px solid var(--color-border);display:flex;gap:var(--space-1);justify-content:center;flex-wrap:wrap;">
                    <button class="btn btn-sm btn-secondary" data-action="edit" data-id="${item.id}">Edit</button>
                    <button class="btn btn-sm btn-secondary" data-action="toggle" data-id="${item.id}">${item.available ? 'Nonaktifkan' : 'Aktifkan'}</button>
                    <button class="btn btn-sm btn-secondary" data-action="delete" data-id="${item.id}">Hapus</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    // Form submit
    const form = el.querySelector('#menu-form') as HTMLFormElement;
    form.onsubmit = (e) => {
      e.preventDefault();
      const name = (el.querySelector('#menu-name') as HTMLInputElement).value.trim();
      const category = (el.querySelector('#menu-category') as HTMLInputElement).value.trim();
      const price = parseFloat((el.querySelector('#menu-price') as HTMLInputElement).value);
      const available = (el.querySelector('#menu-available') as HTMLSelectElement).value === 'true';

      if (!name || !category || isNaN(price) || price < 0) {
        alert('Data tidak valid');
        return;
      }

      if (editingId) {
        updateMenuItem(editingId, { name, category, price, available });
        editingId = null;
      } else {
        addMenuItem({ name, category, price, available });
      }
      form.reset();
      render();
    };

    const cancelBtn = el.querySelector('#cancel-edit');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        editingId = null;
        form.reset();
        render();
      });
    }

    // Table actions
    el.querySelectorAll('button[data-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-action');
        const id = btn.getAttribute('data-id')!;
        if (action === 'edit') {
          const item = menuItems.find(m => m.id === id);
          if (item) {
            editingId = id;
            // Render dulu (judul form berubah jadi "Edit Menu"), BARU isi
            // field-nya. Mengisi sebelum render membuat nilai terhapus
            // oleh render ulang innerHTML.
            render();
            (el.querySelector('#menu-name') as HTMLInputElement).value = item.name;
            (el.querySelector('#menu-category') as HTMLInputElement).value = item.category;
            (el.querySelector('#menu-price') as HTMLInputElement).value = item.price.toString();
            (el.querySelector('#menu-available') as HTMLSelectElement).value = item.available ? 'true' : 'false';
            (el.querySelector('#menu-name') as HTMLInputElement).focus();
          }
        } else if (action === 'toggle') {
          toggleMenuAvailability(id);
          render();
        } else if (action === 'delete') {
          if (confirm('Hapus menu ini?')) {
            removeMenuItem(id);
            render();
          }
        }
      });
    });
  }

  render();
  return el;
}