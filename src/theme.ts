/* ==========================================================================
   Theme Manager - Pecel Lele Arshaka
   Mengelola pemilihan dan penerapan tema aplikasi
   ========================================================================== */

import { ThemeName, ThemeInfo } from './types';

export type { ThemeName };
import { themeStorage } from './storage';

const DEFAULT_THEME: ThemeName = 'midnight-ember';

export const THEMES: Record<ThemeName, ThemeInfo> = {
  'midnight-ember': {
    id: 'midnight-ember',
    name: 'Midnight Ember',
    description: 'Charcoal gelap dengan aksen oranye hangat',
    bodyClass: 'theme-midnight-ember',
    previewColor: '#f59e0b',
  },
  'obsidian-gold': {
    id: 'obsidian-gold',
    name: 'Obsidian Gold',
    description: 'Hitam pekat dengan aksen emas champagne',
    bodyClass: 'theme-obsidian-gold',
    previewColor: '#d4af37',
  },
  'ivory-espresso': {
    id: 'ivory-espresso',
    name: 'Ivory Espresso',
    description: 'Krem hangat dengan cokelat espresso',
    bodyClass: 'theme-ivory-espresso',
    previewColor: '#8d6e63',
  },
  'emerald-luxe': {
    id: 'emerald-luxe',
    name: 'Emerald Luxe',
    description: 'Hijau zamrud gelap dengan aksen emas',
    bodyClass: 'theme-emerald-luxe',
    previewColor: '#d4af37',
  },
  'spectrum-vivid': {
    id: 'spectrum-vivid',
    name: 'Spectrum Vivid',
    description: 'Putih dengan aksen hijau, biru, dan merah',
    bodyClass: 'theme-spectrum-vivid',
    previewColor: '#10b981',
  },
  'tropical-breeze': {
    id: 'tropical-breeze',
    name: 'Tropical Breeze',
    description: 'Aksen biru tua, ungu, dan oranye cerah',
    bodyClass: 'theme-tropical-breeze',
    previewColor: '#3b82f6',
  },
};

export class ThemeManager {
  private currentTheme: ThemeName;
  private element: HTMLElement;

  constructor(element: HTMLElement = document.body) {
    this.element = element;
    this.currentTheme = this.loadTheme();
    this.applyTheme(this.currentTheme);
  }

  private loadTheme(): ThemeName {
    const stored = themeStorage.getTheme();
    if (stored && stored in THEMES) {
      return stored as ThemeName;
    }
    return DEFAULT_THEME;
  }

  public applyTheme(theme: ThemeName): void {
    // Hapus semua kelas tema dari body
    Object.values(THEMES).forEach((t) => {
      this.element.classList.remove(t.bodyClass);
    });

    // Tambahkan kelas tema yang dipilih
    this.element.classList.add(THEMES[theme].bodyClass);
    this.currentTheme = theme;

    // Simpan ke localStorage
    themeStorage.setTheme(theme);

    // Perbarui meta theme-color untuk browser
    this.updateMetaThemeColor(theme);
  }

  public getCurrentTheme(): ThemeName {
    return this.currentTheme;
  }

  public getThemeInfo(theme: ThemeName): ThemeInfo {
    return THEMES[theme];
  }

  public getAllThemes(): ThemeInfo[] {
    return Object.values(THEMES);
  }

  public isLocalStorageAvailable(): boolean {
    return themeStorage.isLocalStorageAvailable();
  }

  private updateMetaThemeColor(theme: ThemeName): void {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      // Gunakan warna background primary dari tema
      const themeColor = this.getThemeBgColor(theme);
      meta.setAttribute('content', themeColor);
    }
  }

  private getThemeBgColor(theme: ThemeName): string {
    const bgColors: Record<ThemeName, string> = {
      'midnight-ember': '#1a1a24',
      'obsidian-gold': '#0a0a0a',
      'ivory-espresso': '#fdfaf5',
      'emerald-luxe': '#0b2a1e',
      'spectrum-vivid': '#ffffff',
      'tropical-breeze': '#f0f9ff',
    };
    return bgColors[theme];
  }
}

export const themeManager = new ThemeManager();