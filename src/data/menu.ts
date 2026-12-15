/* ==========================================================================
   Data Menu Demo - Pecel Lele Arshaka
   Data ini adalah data contoh untuk pengujian fungsi POS.
   Menu dan harga dapat diubah dan nanti diganti dengan data dari database.
   ========================================================================== */

import { MenuItem } from '../types/transaction';

const INITIAL_MENU_ITEMS: MenuItem[] = [
  { id: 'm001', name: 'Pecel Lele', price: 15000, category: 'Makanan', available: true },
  { id: 'm002', name: 'Pecel Ayam', price: 14000, category: 'Makanan', available: true },
  { id: 'm003', name: 'Ayam Goreng', price: 13000, category: 'Makanan', available: true },
  { id: 'm004', name: 'Tempe Goreng', price: 3000, category: 'Lauk Pendamping', available: true },
  { id: 'm005', name: 'Tahu Goreng', price: 3000, category: 'Lauk Pendamping', available: true },
  { id: 'm006', name: 'Nasi Putih', price: 5000, category: 'Nasi', available: true },
  { id: 'm007', name: 'Es Teh', price: 4000, category: 'Minuman', available: true },
  { id: 'm008', name: 'Teh Hangat', price: 4000, category: 'Minuman', available: true },
  { id: 'm009', name: 'Es Jeruk', price: 5000, category: 'Minuman', available: true },
  { id: 'm010', name: 'Jeruk Hangat', price: 5000, category: 'Minuman', available: true },
];

const MENU_STORAGE_KEY = 'arskaka_menu';

function loadMenuItems(): MenuItem[] {
  try {
    const raw = localStorage.getItem(MENU_STORAGE_KEY);
    if (!raw) return [...INITIAL_MENU_ITEMS];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [...INITIAL_MENU_ITEMS];
    const valid = parsed.filter(
      (item): item is MenuItem =>
        !!item &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.price === 'number' &&
        typeof item.category === 'string' &&
        typeof item.available === 'boolean'
    );
    return valid.length > 0 ? valid : [...INITIAL_MENU_ITEMS];
  } catch {
    return [...INITIAL_MENU_ITEMS];
  }
}

function persistMenuItems(): void {
  try {
    localStorage.setItem(MENU_STORAGE_KEY, JSON.stringify(menuItems));
  } catch {
    // localStorage penuh/tidak tersedia: menu tetap dipakai di sesi ini.
  }
}

let menuItems: MenuItem[] = loadMenuItems();

export function getMenuItems(): MenuItem[] {
  return [...menuItems];
}

export function getMenuItemById(id: string): MenuItem | undefined {
  return menuItems.find((item) => item.id === id);
}

export function getAvailableMenuItems(): MenuItem[] {
  return menuItems.filter((item) => item.available);
}

export function addMenuItem(item: Omit<MenuItem, 'id'>): MenuItem {
  // ID dari nomor terbesar yang ada (bukan panjang array) agar tidak
  // duplikat setelah ada menu yang dihapus.
  const maxSeq = menuItems.reduce((max, existing) => {
    const match = existing.id.match(/^m(\d+)$/);
    return match ? Math.max(max, parseInt(match[1], 10)) : max;
  }, 0);
  const newId = `m${String(maxSeq + 1).padStart(3, '0')}`;
  const newItem: MenuItem = { ...item, id: newId };
  menuItems.push(newItem);
  persistMenuItems();
  return newItem;
}

export function updateMenuItem(id: string, updates: Partial<MenuItem>): MenuItem | undefined {
  const index = menuItems.findIndex((item) => item.id === id);
  if (index === -1) return undefined;

  menuItems[index] = { ...menuItems[index], ...updates };
  persistMenuItems();
  return menuItems[index];
}

export function removeMenuItem(id: string): boolean {
  const index = menuItems.findIndex((item) => item.id === id);
  if (index === -1) return false;
  menuItems.splice(index, 1);
  persistMenuItems();
  return true;
}

export function toggleMenuAvailability(id: string): MenuItem | undefined {
  const item = getMenuItemById(id);
  if (!item) return undefined;
  return updateMenuItem(id, { available: !item.available });
}

export function resetMenuToDefault(): void {
  menuItems = [...INITIAL_MENU_ITEMS];
  persistMenuItems();
}