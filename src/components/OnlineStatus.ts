/* ==========================================================================
   Komponen Status Koneksi - Pecel Lele Arshaka
   ========================================================================== */

export function createOnlineStatus(container: HTMLElement) {
  const html = `
    <div class="status-indicator" id="online-status" style="margin-left: var(--space-2);">
      <span class="status-dot" id="status-dot"></span>
      <span id="status-text">Memeriksa...</span>
    </div>
  `;

  container.insertAdjacentHTML('beforeend', html);

  const dotEl = document.getElementById('status-dot');
  const textEl = document.getElementById('status-text');

  return {
    setOnline: (isOnline: boolean) => {
      if (dotEl && textEl) {
        if (isOnline) {
          dotEl.className = 'status-dot online';
          textEl.textContent = 'Online';
          textEl.style.color = 'var(--color-text-secondary)';
        } else {
          dotEl.className = 'status-dot offline';
          textEl.textContent = 'Offline';
          textEl.style.color = 'var(--color-error)';
        }
      }
    },
  };
}