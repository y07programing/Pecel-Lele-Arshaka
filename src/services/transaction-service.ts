/* ==========================================================================
   Layanan Transaksi - Pecel Lele Arshaka
   Penyimpanan transaksi lokal menggunakan IndexedDB.
   Data hanya tersimpan di browser/perangkat saat ini, belum tersinkronkan.
   ========================================================================== */

import {
  Transaction,
  CreateTransactionRequest,
  TransactionItem,
  OrderType,
  PaymentMethod,
  PaymentStatus,
  TransactionStatus,
} from '../types/transaction';

const DB_NAME = 'PecelLeleArshakaDB';
const DB_VERSION = 1;
const STORE_NAME = 'transactions';

const BUSINESS_CODE = 'PCL01';

// Koneksi DB sengaja dibiarkan terbuka selama aplikasi berjalan.
// Menutupnya di setiap akhir transaksi membuat operasi konkuren
// (mis. Promise.all di halaman Laporan) gagal dengan InvalidStateError.
let dbPromise: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      reject(new Error('Gagal membuka IndexedDB'));
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onupgradeneeded = (event) => {
      const database = (event.target as IDBOpenDBRequest).result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        const store = database.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('invoiceNumber', 'invoiceNumber', { unique: true });
        store.createIndex('createdAt', 'createdAt', { unique: false });
      }
    };
  });

  return dbPromise;
}

/**
 * Tanggal (YYYY-MM-DD) dalam zona waktu Asia/Jakarta untuk sebuah waktu.
 * Dipakai konsisten di seluruh aplikasi: `createdAt` tersimpan sebagai ISO
 * UTC, jadi perbandingan tanggal TIDAK boleh memakai `startsWith` pada
 * string UTC (meleset antara pukul 00:00-06:59 WIB).
 */
export function getJakartaDateString(input?: string | Date): string {
  const date = input === undefined ? new Date() : input instanceof Date ? input : new Date(input);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '';
  return `${get('year')}-${get('month')}-${get('day')}`;
}

function getCurrentJakartaDate(): string {
  return getJakartaDateString();
}

function formatJakartaTime(): string {
  const now = new Date();
  return now.toLocaleString('id-ID', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
}

export function generateInvoiceNumber(): string {
  const date = getCurrentJakartaDate();
  const yyMMdd = date.replace(/-/g, '').substring(2); // YYMMDD
  return `${BUSINESS_CODE}-${yyMMdd}`;
}

export async function getNextSequenceNumber(date: string): Promise<number> {
  const db = await openDB();
  const tx = db.transaction(STORE_NAME, 'readonly');
  const store = tx.objectStore(STORE_NAME);
  const request = store.getAll();

  return new Promise((resolve, reject) => {
    request.onsuccess = () => {
      const transactions = request.result as Transaction[];
      // Filter berdasarkan tanggal Jakarta dari createdAt (bukan range UTC),
      // agar nomor urut tidak ter-reset/duplikat pada pukul 00:00-06:59 WIB.
      const maxSeq = transactions
        .filter((t) => getJakartaDateString(t.createdAt) === date)
        .reduce((max, t) => {
          const match = t.invoiceNumber.match(/-(\d{3})$/);
          return match ? Math.max(max, parseInt(match[1], 10)) : max;
        }, 0);
      resolve(maxSeq + 1);
    };
    request.onerror = () => {
      reject(new Error('Gagal membaca nomor urut transaksi'));
    };
  });
}

export class TransactionService {
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized) return;
    await openDB();
    this.initialized = true;
  }

  async saveTransaction(request: CreateTransactionRequest): Promise<Transaction> {
    await this.init();
    if (!request.items || request.items.length === 0) {
      throw new Error('Keranjang kosong, tidak ada item untuk disimpan');
    }

    const date = getCurrentJakartaDate();
    const sequence = await getNextSequenceNumber(date);
    const seqStr = sequence.toString().padStart(3, '0');
    const invoiceNumber = `${generateInvoiceNumber()}-${seqStr}`;

    const now = new Date();
    const createdAt = now.toISOString();

    const items: TransactionItem[] = request.items.map((item) => ({
      menuItemId: item.menuItem.id,
      menuItemName: item.menuItem.name,
      price: item.menuItem.price,
      quantity: item.quantity,
      subtotal: item.subtotal,
    }));

    const subtotal = items.reduce((sum, item) => sum + item.subtotal, 0);
    const total = subtotal;

    let cashReceived: number | undefined;
    let change: number | undefined;
    let paymentStatus: PaymentStatus = 'pending';

    if (request.paymentMethod === 'cash') {
      cashReceived = request.cashReceived;
      if (cashReceived === undefined || cashReceived < total) {
        throw new Error('Jumlah uang diterima tidak mencukupi');
      }
      change = cashReceived - total;
      paymentStatus = 'paid';
    } else {
      // QRIS dan transfer: menunggu verifikasi
      paymentStatus = 'pending';
    }

    const transaction: Transaction = {
      id: `txn_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      invoiceNumber,
      items,
      subtotal,
      total,
      orderType: request.orderType,
      paymentMethod: request.paymentMethod,
      paymentStatus,
      cashReceived,
      change,
      createdAt,
      status: 'completed',
    };

    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);

    return new Promise((resolve, reject) => {
      const addRequest = store.add(transaction);

      addRequest.onsuccess = () => {
        resolve(transaction);
      };

      addRequest.onerror = () => {
        reject(new Error('Gagal menyimpan transaksi ke IndexedDB'));
      };

    });
  }

  async getAllTransactions(): Promise<Transaction[]> {
    await this.init();
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);

    return new Promise((resolve, reject) => {
      const request = store.getAll();

      request.onsuccess = () => {
        const transactions = request.result as Transaction[];
        transactions.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        resolve(transactions);
      };

      request.onerror = () => {
        reject(new Error('Gagal membaca transaksi'));
      };

    });
  }

  async getTransactionById(id: string): Promise<Transaction | null> {
    await this.init();
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);

    return new Promise((resolve, reject) => {
      const request = store.get(id);

      request.onsuccess = () => {
        resolve((request.result as Transaction) || null);
      };

      request.onerror = () => {
        reject(new Error('Gagal membaca transaksi'));
      };

    });
  }

  async getTransactionByInvoice(invoiceNumber: string): Promise<Transaction | null> {
    await this.init();
    const db = await openDB();
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const index = store.index('invoiceNumber');

    return new Promise((resolve, reject) => {
      const request = index.get(invoiceNumber);

      request.onsuccess = () => {
        resolve((request.result as Transaction) || null);
      };

      request.onerror = () => {
        reject(new Error('Gagal mencari transaksi'));
      };

    });
  }

  async searchTransactions(query: string): Promise<Transaction[]> {
    const all = await this.getAllTransactions();
    const q = query.toLowerCase();
    return all.filter(
      (t) =>
        t.invoiceNumber.toLowerCase().includes(q) ||
        t.items.some((item) => item.menuItemName.toLowerCase().includes(q))
    );
  }

  async filterByDate(date: string): Promise<Transaction[]> {
    const all = await this.getAllTransactions();
    return all.filter((t) => getJakartaDateString(t.createdAt) === date);
  }

  async getSummary(): Promise<{
    totalTransactions: number;
    totalRevenue: number;
    totalToday: number;
    countToday: number;
  }> {
    const all = await this.getAllTransactions();
    const today = getCurrentJakartaDate();
    const todayTransactions = all.filter((t) => getJakartaDateString(t.createdAt) === today);

    return {
      totalTransactions: all.length,
      totalRevenue: all.reduce((sum, t) => sum + t.total, 0),
      totalToday: todayTransactions.reduce((sum, t) => sum + t.total, 0),
      countToday: todayTransactions.length,
    };
  }

  isIndexedDBAvailable(): boolean {
    return typeof indexedDB !== 'undefined';
  }
}

export const transactionService = new TransactionService();