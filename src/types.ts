/* ==========================================================================
   Type Definitions - Pecel Lele Arshaka
   ========================================================================== */

export type ThemeName = 'midnight-ember' | 'obsidian-gold' | 'ivory-espresso' | 'emerald-luxe' | 'spectrum-vivid' | 'tropical-breeze';

export interface ThemeInfo {
  id: ThemeName;
  name: string;
  description: string;
  bodyClass: string;
  previewColor: string;
}

export interface PageRoute {
  path: string;
  label: string;
  icon: string;
}

export interface AppState {
  theme: ThemeName;
  isOnline: boolean;
  currentPage: string;
}