/* ==========================================================================
   Backup/Restore Service - Pecel Lele Arshaka
   Export/Import seluruh data operasional ke JSON dengan validasi.
   ========================================================================== */

import { transactionService } from './transaction-service';
import { stockService, StockItem, StockLog } from './stock-service';
import { expenseService, Expense } from './expense-service';
import { shiftService } from './shift-service';
import { getMenuItems } from '../data/menu';
import { themeStorage } from '../storage';
import { Shift } from '../types/transaction';

export const BACKUP_VERSION = 1;
export const BACKUP_APP_NAME = 'Pecel Lele Arshaka';

export interface BackupMetadata {
  version: number;
  appName: string;
  createdAt: string;
  createdBy: string;
  description: string;
}

export interface BackupData {
  metadata: BackupMetadata;
  menu: MenuItem[];
  stock: StockItem[];
  stockLog: StockLog[];
  expenses: Expense[];
  shifts: Shift[];
  activeShift: Shift | null;
  theme: string | null;
  transactions: Transaction[];
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
  available: boolean;
}

export interface Transaction {
  id: string;
  invoiceNumber: string;
  items: TransactionItem[];
  subtotal: number;
  total: number;
  orderType: string;
  paymentMethod: string;
  paymentStatus: string;
  cashReceived?: number;
  change?: number;
  createdAt: string;
  status: string;
}

export interface TransactionItem {
  menuItemId: string;
  menuItemName: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface RestoreResult {
  success: boolean;
  message: string;
  restoredCounts?: {
    menu: number;
    stock: number;
    stockLog: number;
    expenses: number;
    shifts: number;
    transactions: number;
  };
  error?: string;
}

export interface BackupPreview {
  metadata: BackupMetadata;
  counts: {
    menu: number;
    stock: number;
    stockLog: number;
    expenses: number;
    shifts: number;
    transactions: number;
  };
  dateRange?: {
    earliest: string;
    latest: string;
  };
  valid: boolean;
  errors: string[];
}

/**
 * Generate backup filename with timestamp
 */
function generateBackupFilename(): string {
  const now = new Date();
  const dateStr = now.toISOString().split('T')[0].replace(/-/g, '');
  const timeStr = now.toTimeString().split(' ')[0].replace(/:/g, '');
  return `backup-arshaka-${dateStr}-${timeStr}.json`;
}

/**
 * Validate backup structure and version
 */
function validateBackup(data: unknown): { valid: boolean; errors: string[]; backupData?: BackupData } {
  const errors: string[] = [];

  if (!data || typeof data !== 'object') {
    errors.push('File backup tidak valid: bukan objek JSON');
    return { valid: false, errors };
  }

  const backup = data as Record<string, unknown>;

  // Check metadata
  if (!backup.metadata || typeof backup.metadata !== 'object') {
    errors.push('Metadata backup tidak ditemukan');
  } else {
    const meta = backup.metadata as Record<string, unknown>;
    if (typeof meta.version !== 'number') {
      errors.push('Versi backup tidak valid');
    } else if (meta.version > BACKUP_VERSION) {
      errors.push(`Versi backup (${meta.version}) lebih baru dari aplikasi (${BACKUP_VERSION}). Perbarui aplikasi terlebih dahulu.`);
    }
    if (typeof meta.appName !== 'string' || meta.appName !== BACKUP_APP_NAME) {
      errors.push('Nama aplikasi tidak cocok');
    }
  }

  // Check required arrays
  const requiredArrays = ['menu', 'stock', 'stockLog', 'expenses', 'shifts', 'transactions'];
  for (const key of requiredArrays) {
    if (!Array.isArray(backup[key])) {
      errors.push(`Data ${key} tidak ditemukan atau bukan array`);
    }
  }

  // Check optional fields
  if (backup.activeShift !== null && backup.activeShift !== undefined && typeof backup.activeShift !== 'object') {
    errors.push('Data activeShift tidak valid');
  }

  if (backup.theme !== null && backup.theme !== undefined && typeof backup.theme !== 'string') {
    errors.push('Data theme tidak valid');
  }

  if (errors.length > 0) {
    return { valid: false, errors };
  }

  return { valid: true, errors: [], backupData: backup as unknown as BackupData };
}

/**
 * Create preview of backup data
 */
function createPreview(backup: BackupData): BackupPreview {
  const counts = {
    menu: backup.menu.length,
    stock: backup.stock.length,
    stockLog: backup.stockLog.length,
    expenses: backup.expenses.length,
    shifts: backup.shifts.length,
    transactions: backup.transactions.length,
  };

  let dateRange: BackupPreview['dateRange'] = undefined;
  const allDates: string[] = [];

  // Collect dates from transactions
  for (const tx of backup.transactions) {
    if (tx.createdAt) allDates.push(tx.createdAt);
  }
  // Collect dates from expenses
  for (const exp of backup.expenses) {
    if (exp.createdAt) allDates.push(exp.createdAt);
  }
  // Collect dates from shifts
  for (const shift of backup.shifts) {
    if (shift.startTime) allDates.push(shift.startTime);
    if (shift.endTime) allDates.push(shift.endTime);
  }
  // Collect dates from stock logs
  for (const log of backup.stockLog) {
    if (log.createdAt) allDates.push(log.createdAt);
  }

  if (allDates.length > 0) {
    allDates.sort();
    dateRange = {
      earliest: allDates[0],
      latest: allDates[allDates.length - 1],
    };
  }

  return {
    metadata: backup.metadata,
    counts,
    dateRange,
    valid: true,
    errors: [],
  };
}

/**
 * Export all operational data to JSON
 */
export async function exportBackup(currentUser: string = 'system'): Promise<{ blob: Blob; filename: string }> {
  // Get all data
  const [transactions, menu, stock, stockLog, expenses, shifts, activeShift] = await Promise.all([
    transactionService.getAllTransactions(),
    Promise.resolve(getMenuItems()),
    Promise.resolve(stockService.getStock()),
    Promise.resolve(stockService.getStockLogs()),
    Promise.resolve(expenseService.getExpenses()),
    Promise.resolve(shiftService.getAllShifts()),
    Promise.resolve(shiftService.getActiveShift()),
  ]);

  const theme = themeStorage.getTheme();

  const metadata: BackupMetadata = {
    version: BACKUP_VERSION,
    appName: BACKUP_APP_NAME,
    createdAt: new Date().toISOString(),
    createdBy: currentUser,
    description: 'Backup data operasional Pecel Lele Arshaka',
  };

  const backupData: BackupData = {
    metadata,
    menu,
    stock,
    stockLog,
    expenses,
    shifts,
    activeShift,
    theme,
    transactions,
  };

  const json = JSON.stringify(backupData, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const filename = generateBackupFilename();

  return { blob, filename };
}

/**
 * Download backup file
 */
export function downloadBackup(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Read and validate backup file
 */
export function readBackupFile(file: File): Promise<{ valid: boolean; errors: string[]; preview?: BackupPreview; backupData?: BackupData }> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content);
        const validation = validateBackup(data);
        if (!validation.valid) {
          resolve({ valid: false, errors: validation.errors });
          return;
        }
        const preview = createPreview(validation.backupData!);
        resolve({ valid: true, errors: [], preview, backupData: validation.backupData });
      } catch (err) {
        resolve({ valid: false, errors: ['File tidak valid: ' + (err instanceof Error ? err.message : 'Format JSON salah')] });
      }
    };
    reader.onerror = () => {
      resolve({ valid: false, errors: ['Gagal membaca file'] });
    };
    reader.readAsText(file);
  });
}

/**
 * Create backup of current state before restore (for rollback)
 */
async function createRollbackBackup(): Promise<BackupData> {
  const [transactions, menu, stock, stockLog, expenses, shifts, activeShift] = await Promise.all([
    transactionService.getAllTransactions(),
    Promise.resolve(getMenuItems()),
    Promise.resolve(stockService.getStock()),
    Promise.resolve(stockService.getStockLogs()),
    Promise.resolve(expenseService.getExpenses()),
    Promise.resolve(shiftService.getAllShifts()),
    Promise.resolve(shiftService.getActiveShift()),
  ]);

  const theme = themeStorage.getTheme();

  return {
    metadata: {
      version: BACKUP_VERSION,
      appName: BACKUP_APP_NAME,
      createdAt: new Date().toISOString(),
      createdBy: 'system-rollback',
      description: 'Rollback backup sebelum restore',
    },
    menu,
    stock,
    stockLog,
    expenses,
    shifts,
    activeShift,
    theme,
    transactions,
  };
}

/**
 * Apply rollback backup
 */
async function applyRollbackBackup(rollback: BackupData): Promise<void> {
  // Restore localStorage data
  try {
    localStorage.setItem('arskaka_menu', JSON.stringify(rollback.menu));
    localStorage.setItem('arskaka_stock', JSON.stringify(rollback.stock));
    localStorage.setItem('arskaka_stock_log', JSON.stringify(rollback.stockLog));
    localStorage.setItem('arskaka_expenses', JSON.stringify(rollback.expenses));
    localStorage.setItem('arskaka_shifts', JSON.stringify(rollback.shifts));
    if (rollback.activeShift) {
      localStorage.setItem('arskaka_active_shift', JSON.stringify(rollback.activeShift));
    } else {
      localStorage.removeItem('arskaka_active_shift');
    }
    if (rollback.theme) {
      themeStorage.setTheme(rollback.theme);
    }
  } catch (e) {
    console.error('Rollback localStorage failed:', e);
  }

  // For IndexedDB transactions, we need to clear and re-insert
  // This is complex - for now we'll note that rollback of transactions is not fully implemented
  // In a production app, we'd need a proper transaction restore mechanism
}

/**
 * Restore data from backup
 */
export async function restoreBackup(backup: BackupData): Promise<RestoreResult> {
  // Create rollback backup first
  const rollback = await createRollbackBackup();

  try {
    // Restore menu (localStorage)
    localStorage.setItem('arskaka_menu', JSON.stringify(backup.menu));

    // Restore stock
    localStorage.setItem('arskaka_stock', JSON.stringify(backup.stock));
    localStorage.setItem('arskaka_stock_log', JSON.stringify(backup.stockLog));

    // Restore expenses
    localStorage.setItem('arskaka_expenses', JSON.stringify(backup.expenses));

    // Restore shifts
    localStorage.setItem('arskaka_shifts', JSON.stringify(backup.shifts));
    if (backup.activeShift) {
      localStorage.setItem('arskaka_active_shift', JSON.stringify(backup.activeShift));
    } else {
      localStorage.removeItem('arskaka_active_shift');
    }

    // Restore theme
    if (backup.theme) {
      themeStorage.setTheme(backup.theme);
    }

    // Restore transactions (IndexedDB) - clear and re-insert
    await restoreTransactionsToIndexedDB(backup.transactions);

    return {
      success: true,
      message: 'Restore berhasil',
      restoredCounts: {
        menu: backup.menu.length,
        stock: backup.stock.length,
        stockLog: backup.stockLog.length,
        expenses: backup.expenses.length,
        shifts: backup.shifts.length,
        transactions: backup.transactions.length,
      },
    };
  } catch (error) {
    // Attempt rollback
    try {
      await applyRollbackBackup(rollback);
    } catch (rollbackError) {
      console.error('Rollback gagal:', rollbackError);
    }
    return {
      success: false,
      message: 'Restore gagal, rollback telah dicoba',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

/**
 * Restore transactions to IndexedDB
 */
async function restoreTransactionsToIndexedDB(transactions: Transaction[]): Promise<void> {
  const DB_NAME = 'PecelLeleArshakaDB';
  const DB_VERSION = 1;
  const STORE_NAME = 'transactions';

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => reject(new Error('Gagal membuka IndexedDB untuk restore'));

    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);

      // Clear existing transactions
      const clearRequest = store.clear();

      clearRequest.onsuccess = () => {
        // Insert backed up transactions
        let completed = 0;
        let hasError = false;

        if (transactions.length === 0) {
          resolve();
          return;
        }

        for (const transaction of transactions) {
          const addRequest = store.add(transaction);
          addRequest.onsuccess = () => {
            completed++;
            if (completed === transactions.length && !hasError) {
              resolve();
            }
          };
          addRequest.onerror = () => {
            if (!hasError) {
              hasError = true;
              reject(new Error('Gagal menyimpan transaksi saat restore'));
            }
          };
        }
      };

      clearRequest.onerror = () => reject(new Error('Gagal menghapus transaksi lama saat restore'));
    };

    request.onupgradeneeded = () => {
      // Should not happen as DB already exists
    };
  });
}

/**
 * Trigger storage event to notify other tabs/components of changes
 */
export function notifyStorageChange(): void {
  window.dispatchEvent(new StorageEvent('storage', {
    key: 'arskaka_menu',
    newValue: localStorage.getItem('arskaka_menu'),
    oldValue: null,
    storageArea: localStorage,
  }));
}