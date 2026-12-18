/* ==========================================================================
   Type Definitions - Transaksi Pecel Lele Arshaka
   ========================================================================== */

export type OrderType = 'dine-in' | 'takeaway' | 'delivery' | 'pickup-ojol' | 'online';

export type PaymentMethod = 'cash' | 'qris' | 'transfer';

export type PaymentStatus = 'pending' | 'paid' | 'verified' | 'failed';

export type TransactionStatus = 'completed' | 'cancelled' | 'refunded';

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
  available: boolean;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  subtotal: number;
}

export interface TransactionItem {
  menuItemId: string;
  menuItemName: string;
  price: number; // Harga saat transaksi (snapshot)
  quantity: number;
  subtotal: number;
}

export interface Transaction {
  id: string;
  invoiceNumber: string;
  items: TransactionItem[];
  subtotal: number;
  total: number;
  orderType: OrderType;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  cashReceived?: number;
  change?: number;
  createdAt: string; // ISO string dengan zona waktu Asia/Jakarta
  status: TransactionStatus;
}

export interface CreateTransactionRequest {
  items: CartItem[];
  orderType: OrderType;
  paymentMethod: PaymentMethod;
  cashReceived?: number;
}

export interface TransactionSummary {
  totalTransactions: number;
  totalRevenue: number;
  totalToday: number;
  countToday: number;
}

export interface Shift {
  id: string;
  cashier: string;
  startTime: string;
  endTime?: string;
  initialCash: number;
  status: 'open' | 'closed';
  totalTransactions: number;
  totalSales: number;
  totalCash: number;
  totalNonCash: number;
  actualCash?: number;
  expectedCash?: number;
  difference?: number;
  notes?: string;
  closedAt?: string;
  transactionIds?: string[];
}