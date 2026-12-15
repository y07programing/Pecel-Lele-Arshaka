/* ==========================================================================
   Expense Service - Pecel Lele Arshaka
   ========================================================================== */

export interface Expense {
  id: string;
  date: string;
  category: string;
  description: string;
  amount: number;
  paymentMethod?: string;
  user: string;
  createdAt: string;
}

const EXPENSE_KEY = 'arskaka_expenses';

class ExpenseService {
  getExpenses(): Expense[] {
    try {
      const data = localStorage.getItem(EXPENSE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  saveExpenses(expenses: Expense[]): void {
    try {
      localStorage.setItem(EXPENSE_KEY, JSON.stringify(expenses));
    } catch {}
  }

  addExpense(expense: Omit<Expense, 'id' | 'createdAt'>): Expense {
    const expenses = this.getExpenses();
    const newExpense: Expense = {
      ...expense,
      id: `EXP-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString()
    };
    expenses.unshift(newExpense);
    this.saveExpenses(expenses);
    return newExpense;
  }
}

export const expenseService = new ExpenseService();
