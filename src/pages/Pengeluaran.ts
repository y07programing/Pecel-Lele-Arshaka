/* ==========================================================================
   Halaman Pengeluaran - Pecel Lele Arshaka
   ========================================================================== */

import { expenseService } from '../services/expense-service';

export function createPengeluaranPage(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'page-container';
  let expenses = expenseService.getExpenses();

  function getCurrentUser() {
    try {
      const s = localStorage.getItem('arskaka_session');
      return s ? JSON.parse(s).user : 'Admin';
    } catch {
      return 'Admin';
    }
  }

  function render() {
    expenses = expenseService.getExpenses();
    const total = expenses.reduce((s, e) => s + e.amount, 0);

    el.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Pengeluaran</h1>
        <p class="page-subtitle">Catat pengeluaran operasional</p>
      </div>

      <div class="card" style="margin-bottom: var(--space-4);">
        <div class="card-header">
          <h2 class="card-title">Tambah Pengeluaran</h2>
        </div>
        <form id="expense-form" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:var(--space-3);">
          <div class="form-group">
            <label class="form-label">Tanggal</label>
            <input type="date" id="expense-date" class="form-input" value="${new Date().toISOString().split('T')[0]}" required />
          </div>
          <div class="form-group">
            <label class="form-label">Kategori</label>
            <select id="expense-category" class="form-select" required>
              <option value="">Pilih Kategori</option>
              <option value="Bahan Baku">Bahan Baku</option>
              <option value="Bumbu">Bumbu</option>
              <option value="Gas">Gas</option>
              <option value="Listrik">Listrik</option>
              <option value="Air">Air</option>
              <option value="Gaji">Gaji</option>
              <option value="Transportasi">Transportasi</option>
              <option value="Perawatan">Perawatan</option>
              <option value="Lain-lain">Lain-lain</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Deskripsi</label>
            <input type="text" id="expense-desc" class="form-input" required />
          </div>
          <div class="form-group">
            <label class="form-label">Nominal (Rp)</label>
            <input type="number" id="expense-amount" class="form-input" min="0" required />
          </div>
          <div class="form-group">
            <label class="form-label">Metode Pembayaran</label>
            <select id="expense-method" class="form-select">
              <option value="cash">Tunai</option>
              <option value="transfer">Transfer</option>
              <option value="other">Lainnya</option>
            </select>
          </div>
          <div style="grid-column:1/-1;">
            <button type="submit" class="btn btn-primary">Simpan</button>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Daftar Pengeluaran (Total: Rp ${total.toLocaleString('id-ID')})</h2>
        </div>
        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:var(--color-bg-surface);">
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Tanggal</th>
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Kategori</th>
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Deskripsi</th>
                <th style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Nominal</th>
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Metode</th>
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">User</th>
              </tr>
            </thead>
            <tbody>
              ${expenses.length === 0 ? `<tr><td colspan="6" style="padding:var(--space-4);text-align:center;">Belum ada pengeluaran</td></tr>` : expenses.map(e => `
                <tr>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${e.date}</td>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${e.category}</td>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${e.description}</td>
                  <td style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Rp ${e.amount.toLocaleString('id-ID')}</td>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${e.paymentMethod || '-'}</td>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${e.user}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const form = el.querySelector('#expense-form') as HTMLFormElement;
    form.onsubmit = (e) => {
      e.preventDefault();
      const date = (el.querySelector('#expense-date') as HTMLInputElement).value;
      const category = (el.querySelector('#expense-category') as HTMLSelectElement).value;
      const description = (el.querySelector('#expense-desc') as HTMLInputElement).value.trim();
      const amount = parseFloat((el.querySelector('#expense-amount') as HTMLInputElement).value);
      const paymentMethod = (el.querySelector('#expense-method') as HTMLSelectElement).value;
      if (!date || !category || !description || isNaN(amount) || amount <= 0) {
        alert('Data tidak valid');
        return;
      }
      expenseService.addExpense({ date, category, description, amount, paymentMethod, user: getCurrentUser() });
      form.reset();
      (el.querySelector('#expense-date') as HTMLInputElement).value = new Date().toISOString().split('T')[0];
      render();
    };
  }

  render();
  return el;
}