/* ==========================================================================
   Komponen Pemilih Tema - Pecel Lele Arshaka
   ========================================================================== */

import { themeManager, THEMES, type ThemeName } from '../theme';
import { ThemeInfo } from '../types';

export function createThemeSelector(container: HTMLElement) {
  const themes = themeManager.getAllThemes();
  const currentTheme = themeManager.getCurrentTheme();
  const lsAvailable = themeManager.isLocalStorageAvailable();

  const html = `
    <div class="theme-selector" style="display: flex; align-items: center; gap: var(--space-2);">
      <div style="width: 1px; height: 16px; background-color: var(--color-border);"></div>
      <div class="theme-picker-trigger glass-btn" style="display: flex; align-items: center; gap: var(--space-2); cursor: pointer; padding: var(--space-2) var(--space-3); font-size: var(--font-size-sm); color: var(--color-text-primary);">
        <span style="font-size: var(--font-size-lg);">🎨</span>
        <span>Tema</span>
        <span style="font-size: var(--font-size-xs); color: var(--color-text-muted);">▾</span>
      </div>
      <div class="theme-dropdown glass-modal" style="display: none; position: absolute; top: 100%; right: 0; margin-top: var(--space-2); padding: var(--space-3); z-index: var(--z-dropdown); min-width: 260px;">
        <div style="font-size: var(--font-size-xs); font-weight: var(--font-weight-semibold); color: var(--color-text-secondary); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: var(--space-3); padding-bottom: var(--space-2); border-bottom: 1px solid var(--color-border);">
          Pilih Tema
        </div>
        <div class="theme-options" style="display: flex; flex-direction: column; gap: var(--space-2);">
          ${themes.map((t) => {
            const isActive = t.id === currentTheme;
            return `
              <div class="theme-option glass-card" data-theme="${t.id}" style="display: flex; align-items: center; gap: var(--space-3); padding: var(--space-3); border-radius: var(--radius-md); cursor: pointer; border: ${isActive ? '2px solid var(--color-accent)' : '1px solid transparent'}; background-color: ${isActive ? 'var(--color-bg-panel-hover)' : 'transparent'}; transition: all var(--transition-fast);">
                <div class="theme-preview" style="width: 32px; height: 32px; border-radius: var(--radius-md); background-color: ${t.previewColor}; display: flex; align-items: center; justify-content: center; font-size: var(--font-size-sm); flex-shrink: 0;"></div>
                <div>
                  <div style="font-size: var(--font-size-sm); font-weight: var(--font-weight-semibold); color: var(--color-text-primary);">${t.name}</div>
                  <div style="font-size: var(--font-size-xs); color: var(--color-text-muted);">${t.description}</div>
                </div>
                ${isActive ? '<span style="margin-left: auto; font-size: var(--font-size-xs); color: var(--color-accent); font-weight: var(--font-weight-semibold);">Aktif</span>' : ''}
              </div>
            `;
          }).join('')}
        </div>
        ${!lsAvailable ? `
          <div style="margin-top: var(--space-3); padding-top: var(--space-2); border-top: 1px solid var(--color-border);">
            <div style="font-size: var(--font-size-xs); color: var(--color-text-muted);">
              Preferensi tema tidak dapat disimpan (localStorage tidak tersedia)
            </div>
          </div>
        ` : ''}
      </div>
    </div>
  `;

  container.insertAdjacentHTML('beforeend', html);

  const trigger = container.querySelector('.theme-picker-trigger') as HTMLElement;
  const dropdown = container.querySelector('.theme-dropdown') as HTMLElement;
  const options = container.querySelectorAll('.theme-option');

  let isOpen = false;

  function toggleDropdown() {
    isOpen = !isOpen;
    dropdown.style.display = isOpen ? 'block' : 'none';
  }

  function closeDropdown() {
    isOpen = false;
    dropdown.style.display = 'none';
  }

  trigger.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleDropdown();
  });

  options.forEach((option) => {
    const opt = option as HTMLElement;
    opt.addEventListener('click', () => {
      const themeId = opt.getAttribute('data-theme');
      if (themeId && themeId in THEMES) {
        themeManager.applyTheme(themeId as ThemeName);
        closeDropdown();
        // Update visual
        options.forEach((o) => {
          const el = o as HTMLElement;
          const isActive = el.getAttribute('data-theme') === themeId;
          el.classList.toggle('active', isActive);
          el.style.border = isActive ? '2px solid var(--color-accent)' : '1px solid transparent';
          el.style.backgroundColor = isActive ? 'var(--color-bg-panel-hover)' : 'transparent';
          const activeBadge = el.querySelector('span:last-child') as HTMLElement;
          if (activeBadge) {
            activeBadge.textContent = isActive ? 'Aktif' : '';
            activeBadge.style.color = isActive ? 'var(--color-accent)' : '';
            activeBadge.style.fontWeight = isActive ? 'var(--font-weight-semibold)' : '';
          }
        });
      }
    });
  });

  // Tutup dropdown saat klik di luar
  document.addEventListener('click', closeDropdown);

  return {
    refresh: () => {
      // Re-render jika diperlukan
    },
  };
}