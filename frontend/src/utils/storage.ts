import type { ApiMode, CartItem, UserResponse } from '../types';

const KEYS = {
  token: 'hebron_mall_token',
  user: 'hebron_mall_user',
  cart: 'hebron_mall_cart',
  apiMode: 'hebron_mall_api_mode',
} as const;

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(KEYS.token);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      localStorage.setItem(KEYS.token, token);
    } else {
      localStorage.removeItem(KEYS.token);
    }
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}

export function getStoredUser(): UserResponse | null {
  try {
    const raw = localStorage.getItem(KEYS.user);
    return raw ? (JSON.parse(raw) as UserResponse) : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user: UserResponse | null): void {
  try {
    if (user) {
      localStorage.setItem(KEYS.user, JSON.stringify(user));
    } else {
      localStorage.removeItem(KEYS.user);
    }
  } catch {
    // Ignore storage errors
  }
}

export function clearAuthStorage(): void {
  setStoredToken(null);
  setStoredUser(null);
}

export function getStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(KEYS.cart);
    return raw ? (JSON.parse(raw) as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function setStoredCart(items: CartItem[]): void {
  try {
    localStorage.setItem(KEYS.cart, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}

export function getStoredApiMode(): ApiMode {
  try {
    const raw = localStorage.getItem(KEYS.apiMode);
    if (raw === 'live' || raw === 'preview') return raw;
  } catch {
    // Ignore
  }
  return import.meta.env.VITE_API_MODE === 'live' ? 'live' : 'preview';
}

export function setStoredApiMode(mode: ApiMode): void {
  try {
    localStorage.setItem(KEYS.apiMode, mode);
  } catch {
    // Ignore
  }
}
