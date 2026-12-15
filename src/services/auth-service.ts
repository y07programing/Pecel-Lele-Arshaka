/* ==========================================================================
   Auth Service - Pecel Lele Arshaka
   Manajemen session dan role pengguna
   ========================================================================== */

export type UserRole = 'admin' | 'kasir';

export interface UserSession {
  user: string;
  name: string;
  role: UserRole;
  loginAt: string;
}

const SESSION_KEY = 'arskaka_session';

export function getSession(): UserSession | null {
  try {
    const data = localStorage.getItem(SESSION_KEY);
    if (!data) return null;
    const session = JSON.parse(data);
    if (!session || !session.user || !session.role) return null;
    if (session.role !== 'admin' && session.role !== 'kasir') return null;
    return session as UserSession;
  } catch {
    return null;
  }
}

export function isAuthenticated(): boolean {
  return getSession() !== null;
}

export function getRole(): UserRole | null {
  const session = getSession();
  return session?.role || null;
}

export function hasRole(role: UserRole | UserRole[]): boolean {
  const userRole = getRole();
  if (!userRole) return false;
  if (Array.isArray(role)) {
    return role.includes(userRole);
  }
  return userRole === role;
}

export function requireAuth(): UserSession {
  const session = getSession();
  if (!session) {
    throw new Error('UNAUTHENTICATED');
  }
  return session;
}

export function logout(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {}
  window.location.reload();
}

export function canAccessRoute(page: string, role: UserRole | null): boolean {
  if (!role) return false;
  
  // Admin can access everything
  if (role === 'admin') return true;
  
  // Kasir restrictions - only operational pages
  const kasirAllowed = ['dashboard', 'kasir', 'riwayat', 'invoice'];
  if (kasirAllowed.includes(page)) return true;
  
  // Kasir cannot access admin pages
  const adminOnly = ['menu', 'stok', 'pengeluaran', 'laporan', 'laporan-penjualan', 'pengaturan', 'shift'];
  if (adminOnly.includes(page)) return false;
  
  return kasirAllowed.includes(page);
}
