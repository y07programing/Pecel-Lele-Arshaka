/* ==========================================================================
   Stock Service - Pecel Lele Arshaka
   ========================================================================== */

export interface StockItem {
  menuId: string;
  menuName: string;
  quantity: number;
  lastUpdated: string;
}

export interface StockLog {
  id: string;
  menuId: string;
  menuName: string;
  type: 'in' | 'out' | 'adjustment';
  quantity: number;
  reason: string;
  user: string;
  createdAt: string;
}

const STOCK_KEY = 'arskaka_stock';
const STOCK_LOG_KEY = 'arskaka_stock_log';

class StockService {
  getStock(): StockItem[] {
    try {
      const data = localStorage.getItem(STOCK_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  saveStock(stock: StockItem[]): void {
    try {
      localStorage.setItem(STOCK_KEY, JSON.stringify(stock));
    } catch {}
  }

  getStockLogs(): StockLog[] {
    try {
      const data = localStorage.getItem(STOCK_LOG_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  saveStockLogs(logs: StockLog[]): void {
    try {
      localStorage.setItem(STOCK_LOG_KEY, JSON.stringify(logs));
    } catch {}
  }

  adjustStock(menuId: string, menuName: string, quantity: number, type: 'in' | 'out' | 'adjustment', reason: string, user: string): void {
    const stock = this.getStock();
    const idx = stock.findIndex(s => s.menuId === menuId);
    if (idx >= 0) {
      if (type === 'in') stock[idx].quantity += quantity;
      else if (type === 'out') stock[idx].quantity = Math.max(0, stock[idx].quantity - quantity);
      else stock[idx].quantity = quantity;
      stock[idx].lastUpdated = new Date().toISOString();
    } else {
      stock.push({ menuId, menuName, quantity: type === 'out' ? Math.max(0, quantity) : quantity, lastUpdated: new Date().toISOString() });
    }
    this.saveStock(stock);

    const logs = this.getStockLogs();
    logs.unshift({
      id: `LOG-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      menuId,
      menuName,
      type,
      quantity,
      reason,
      user,
      createdAt: new Date().toISOString()
    });
    this.saveStockLogs(logs);
  }
}

export const stockService = new StockService();
