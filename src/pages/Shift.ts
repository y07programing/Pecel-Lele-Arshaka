/* ==========================================================================
   Halaman Shift Kasir - Pecel Lele Arshaka
   ========================================================================== */

import { shiftService } from '../services/shift-service';
import { Shift } from '../types/transaction';

export function createShiftPage(): HTMLElement {
  const el = document.createElement('div');
  el.className = 'page-container';

  let activeShift: Shift | null = shiftService.getActiveShift();
  let shifts: Shift[] = shiftService.getAllShifts();

  function render() {
    const currentUser = (() => {
      try {
        const s = localStorage.getItem('arskaka_session');
        return s ? JSON.parse(s).user : 'Kasir';
      } catch {
        return 'Kasir';
      }
    })();

    el.innerHTML = `
      <div class="page-header">
        <h1 class="page-title">Shift Kasir</h1>
        <p class="page-subtitle">Buka dan tutup shift kasir</p>
      </div>

      <div class="card" style="margin-bottom: var(--space-4);">
        <div class="card-header">
          <h2 class="card-title">Status Shift</h2>
        </div>
        ${activeShift && activeShift.status === 'open' ? `
          <div style="display:flex;flex-direction:column;gap:var(--space-2);">
            <div><strong>Kasir:</strong> ${activeShift.cashier}</div>
            <div><strong>Status:</strong> Sedang Berjalan</div>
            <div><strong>Waktu Mulai:</strong> ${new Date(activeShift.startTime).toLocaleString('id-ID')}</div>
            <div><strong>Modal Awal:</strong> Rp ${activeShift.initialCash.toLocaleString('id-ID')}</div>
            <div><strong>Jumlah Transaksi:</strong> ${activeShift.totalTransactions}</div>
            <div><strong>Total Penjualan:</strong> Rp ${activeShift.totalSales.toLocaleString('id-ID')}</div>
            <div><strong>Total Tunai:</strong> Rp ${activeShift.totalCash.toLocaleString('id-ID')}</div>
            <div><strong>Total Non-Tunai:</strong> Rp ${activeShift.totalNonCash.toLocaleString('id-ID')}</div>
          </div>
          <button class="btn btn-primary" id="btn-close-shift" style="margin-top:var(--space-4);">Tutup Shift</button>
        ` : `
          <div style="display:flex;flex-direction:column;gap:var(--space-2);">
            <div><strong>Status:</strong> Belum Dibuka</div>
            <div><strong>Kasir:</strong> ${currentUser}</div>
          </div>
          <button class="btn btn-primary" id="btn-open-shift" style="margin-top:var(--space-4);">Buka Shift</button>
        `}
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Riwayat Shift</h2>
        </div>
        <div style="overflow-x:auto;">
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:var(--color-bg-surface);">
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Kasir</th>
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Mulai</th>
                <th style="text-align:left;padding:var(--space-2);border:1px solid var(--color-border);">Selesai</th>
                <th style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Modal Awal</th>
                <th style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Total Penjualan</th>
                <th style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Selisih</th>
                <th style="text-align:center;padding:var(--space-2);border:1px solid var(--color-border);">Status</th>
              </tr>
            </thead>
            <tbody>
              ${shifts.map(s => `
                <tr>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${s.cashier}</td>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${new Date(s.startTime).toLocaleString('id-ID')}</td>
                  <td style="padding:var(--space-2);border:1px solid var(--color-border);">${s.endTime ? new Date(s.endTime).toLocaleString('id-ID') : '-'}</td>
                  <td style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Rp ${s.initialCash.toLocaleString('id-ID')}</td>
                  <td style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">Rp ${s.totalSales.toLocaleString('id-ID')}</td>
                  <td style="text-align:right;padding:var(--space-2);border:1px solid var(--color-border);">${s.difference !== undefined ? `Rp ${s.difference.toLocaleString('id-ID')}` : '-'}</td>
                  <td style="text-align:center;padding:var(--space-2);border:1px solid var(--color-border);">${s.status === 'open' ? 'Berjalan' : 'Ditutup'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <div id="shift-modal" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.5);align-items:center;justify-content:center;z-index:1000;">
        <div class="card" style="width:100%;max-width:420px;margin:var(--space-4);">
          <div class="card-header">
            <h2 class="card-title" id="shift-modal-title">Buka Shift</h2>
          </div>
          <div id="shift-modal-body" style="display:flex;flex-direction:column;gap:var(--space-3);"></div>
          <div style="display:flex;gap:var(--space-2);margin-top:var(--space-4);">
            <button class="btn btn-secondary" id="shift-modal-cancel">Batal</button>
            <button class="btn btn-primary" id="shift-modal-ok">Konfirmasi</button>
          </div>
        </div>
      </div>
    `;

    // Events
    const btnOpen = el.querySelector('#btn-open-shift');
    if (btnOpen) {
      btnOpen.addEventListener('click', () => {
        openModal('open', currentUser);
      });
    }

    const btnClose = el.querySelector('#btn-close-shift');
    if (btnClose) {
      btnClose.addEventListener('click', () => {
        openModal('close', currentUser);
      });
    }

    const modal = el.querySelector('#shift-modal') as HTMLElement;
    const modalCancel = el.querySelector('#shift-modal-cancel');
    if (modalCancel) {
      modalCancel.addEventListener('click', () => {
        modal.style.display = 'none';
      });
    }
  }

  function openModal(type: 'open' | 'close', cashier: string) {
    const modal = el.querySelector('#shift-modal') as HTMLElement;
    const title = el.querySelector('#shift-modal-title') as HTMLElement;
    const body = el.querySelector('#shift-modal-body') as HTMLElement;
    const ok = el.querySelector('#shift-modal-ok') as HTMLButtonElement;

    modal.style.display = 'flex';

    if (type === 'open') {
      title.textContent = 'Buka Shift';
      body.innerHTML = `
        <div><strong>Kasir:</strong> ${cashier}</div>
        <div><strong>Waktu:</strong> ${new Date().toLocaleString('id-ID')}</div>
        <div class="form-group">
          <label class="form-label">Modal Awal Kas</label>
          <input type="number" id="initial-cash" class="form-input" placeholder="0" min="0" />
        </div>
      `;
      ok.onclick = () => {
        const input = body.querySelector('#initial-cash') as HTMLInputElement;
        const val = parseFloat(input.value);
        if (isNaN(val) || val < 0) {
          alert('Modal awal tidak valid');
          return;
        }
        try {
          shiftService.openShift(cashier, val);
          activeShift = shiftService.getActiveShift();
          shifts = shiftService.getAllShifts();
          modal.style.display = 'none';
          render();
        } catch (e: any) {
          alert(e.message);
        }
      };
    } else {
      title.textContent = 'Tutup Shift';
      const current = shiftService.getActiveShift();
      if (!current) return;
      const expected = current.initialCash + current.totalCash;
      body.innerHTML = `
        <div><strong>Kasir:</strong> ${current.cashier}</div>
        <div><strong>Mulai:</strong> ${new Date(current.startTime).toLocaleString('id-ID')}</div>
        <div><strong>Modal Awal:</strong> Rp ${current.initialCash.toLocaleString('id-ID')}</div>
        <div><strong>Total Transaksi:</strong> ${current.totalTransactions}</div>
        <div><strong>Total Penjualan:</strong> Rp ${current.totalSales.toLocaleString('id-ID')}</div>
        <div><strong>Total Tunai:</strong> Rp ${current.totalCash.toLocaleString('id-ID')}</div>
        <div><strong>Total Non-Tunai:</strong> Rp ${current.totalNonCash.toLocaleString('id-ID')}</div>
        <div><strong>Kas yang Diharapkan:</strong> Rp ${expected.toLocaleString('id-ID')}</div>
        <div class="form-group">
          <label class="form-label">Kas Aktual di Laci</label>
          <input type="number" id="actual-cash" class="form-input" placeholder="0" min="0" />
        </div>
        <div class="form-group">
          <label class="form-label">Catatan</label>
          <input type="text" id="close-notes" class="form-input" placeholder="Opsional" />
        </div>
      `;
      ok.onclick = () => {
        const input = body.querySelector('#actual-cash') as HTMLInputElement;
        const notes = (body.querySelector('#close-notes') as HTMLInputElement).value;
        const val = parseFloat(input.value);
        if (isNaN(val) || val < 0) {
          alert('Kas aktual tidak valid');
          return;
        }
        try {
          shiftService.closeShift(val, notes);
          activeShift = shiftService.getActiveShift();
          shifts = shiftService.getAllShifts();
          modal.style.display = 'none';
          render();
        } catch (e: any) {
          alert(e.message);
        }
      };
    }
  }

  render();
  return el;
}
