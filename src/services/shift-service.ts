/* ==========================================================================
   Shift Service - Pecel Lele Arshaka
   ========================================================================== */

import { Shift } from '../types/transaction';

const SHIFTS_KEY = 'arskaka_shifts';
const ACTIVE_SHIFT_KEY = 'arskaka_active_shift';

class ShiftService {
  private getShifts(): Shift[] {
    try {
      const data = localStorage.getItem(SHIFTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  private saveShifts(shifts: Shift[]): void {
    try {
      localStorage.setItem(SHIFTS_KEY, JSON.stringify(shifts));
    } catch {
      // ignore
    }
  }

  getActiveShift(): Shift | null {
    try {
      const data = localStorage.getItem(ACTIVE_SHIFT_KEY);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  private saveActiveShift(shift: Shift | null): void {
    try {
      if (shift) {
        localStorage.setItem(ACTIVE_SHIFT_KEY, JSON.stringify(shift));
      } else {
        localStorage.removeItem(ACTIVE_SHIFT_KEY);
      }
    } catch {
      // ignore
    }
  }

  openShift(cashier: string, initialCash: number): Shift {
    const active = this.getActiveShift();
    if (active && active.status === 'open') {
      throw new Error('Masih ada shift aktif yang belum ditutup');
    }

    const shift: Shift = {
      id: `SHIFT-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      cashier,
      startTime: new Date().toISOString(),
      initialCash,
      status: 'open',
      totalTransactions: 0,
      totalSales: 0,
      totalCash: 0,
      totalNonCash: 0,
      transactionIds: []
    };

    this.saveActiveShift(shift);
    const shifts = this.getShifts();
    shifts.unshift(shift);
    this.saveShifts(shifts);
    return shift;
  }

  closeShift(actualCash: number, notes?: string): Shift {
    const active = this.getActiveShift();
    if (!active || active.status !== 'open') {
      throw new Error('Tidak ada shift aktif');
    }

    const expectedCash = active.initialCash + active.totalCash;
    const difference = actualCash - expectedCash;

    const closed: Shift = {
      ...active,
      status: 'closed',
      endTime: new Date().toISOString(),
      closedAt: new Date().toISOString(),
      actualCash,
      expectedCash,
      difference,
      notes
    };

    this.saveActiveShift(null);
    const shifts = this.getShifts();
    const idx = shifts.findIndex(s => s.id === active.id);
    if (idx >= 0) {
      shifts[idx] = closed;
    } else {
      shifts.unshift(closed);
    }
    this.saveShifts(shifts);
    return closed;
  }

  addTransactionToShift(transaction: any): void {
    const active = this.getActiveShift();
    if (!active || active.status !== 'open') return;

    active.totalTransactions += 1;
    active.totalSales += transaction.total || 0;
    if (transaction.paymentMethod === 'cash') {
      active.totalCash += transaction.total || 0;
    } else {
      active.totalNonCash += transaction.total || 0;
    }
    if (transaction.id) {
      if (!active.transactionIds) active.transactionIds = [];
      if (!active.transactionIds.includes(transaction.id)) {
        active.transactionIds.push(transaction.id);
      }
    }

    this.saveActiveShift(active);
    const shifts = this.getShifts();
    const idx = shifts.findIndex(s => s.id === active.id);
    if (idx >= 0) {
      shifts[idx] = active;
      this.saveShifts(shifts);
    }
  }

  getAllShifts(): Shift[] {
    return this.getShifts();
  }
}

export const shiftService = new ShiftService();
