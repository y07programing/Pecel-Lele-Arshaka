/* ==========================================================================
   Storage Utility - Pecel Lele Arshaka
   Wrapper untuk localStorage dengan fallback jika tidak tersedia
   ========================================================================== */

const STORAGE_KEY = 'arskaka_theme';

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

class ThemeStorage {
  private storage: StorageLike | null;
  private available: boolean;

  constructor() {
    this.available = this.isAvailable();
    this.storage = this.available ? localStorage : null;
  }

  private isAvailable(): boolean {
    try {
      const testKey = '__arskaka_test__';
      const ls = window.localStorage;
      ls.setItem(testKey, testKey);
      ls.removeItem(testKey);
      return true;
    } catch (e) {
      return false;
    }
  }

  getTheme(): string | null {
    if (!this.available || !this.storage) {
      return null;
    }
    try {
      return this.storage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  setTheme(theme: string): void {
    if (!this.available || !this.storage) {
      return;
    }
    try {
      this.storage.setItem(STORAGE_KEY, theme);
    } catch (e) {
      // Silent fail - localStorage may be full or blocked
    }
  }

  isLocalStorageAvailable(): boolean {
    return this.available;
  }
}

export const themeStorage = new ThemeStorage();