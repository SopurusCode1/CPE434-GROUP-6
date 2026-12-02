import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { CartItem, ProductResponse } from '../types';
import { getStoredCart, setStoredCart } from '../utils/storage';

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  addToCart: (product: ProductResponse, quantity?: number) => { added: number; capped: boolean };
  updateQuantity: (productId: number, quantity: number) => void;
  removeItem: (productId: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => getStoredCart());

  useEffect(() => {
    setStoredCart(items);
  }, [items]);

  const addToCart = useCallback(
    (product: ProductResponse, quantity = 1) => {
      if (product.stockQuantity <= 0) {
        return { added: 0, capped: true };
      }

      let addedAmount = 0;
      let wasCapped = false;

      setItems((prev) => {
        const existing = prev.find((i) => i.productId === product.id);
        if (existing) {
          const desired = existing.quantity + quantity;
          const clamped = Math.min(desired, product.stockQuantity);
          addedAmount = Math.max(0, clamped - existing.quantity);
          wasCapped = desired > product.stockQuantity;
          return prev.map((i) =>
            i.productId === product.id
              ? {
                  ...i,
                  name: product.name,
                  price: product.price,
                  imageUrl: product.imageUrl,
                  storeName: product.storeName,
                  stockQuantity: product.stockQuantity,
                  quantity: clamped,
                }
              : i,
          );
        }

        const clamped = Math.min(quantity, product.stockQuantity);
        addedAmount = clamped;
        wasCapped = quantity > product.stockQuantity;
        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            price: product.price,
            imageUrl: product.imageUrl,
            storeName: product.storeName,
            quantity: clamped,
            stockQuantity: product.stockQuantity,
          },
        ];
      });

      return { added: addedAmount, capped: wasCapped };
    },
    [],
  );

  const updateQuantity = useCallback((productId: number, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((i) => i.productId !== productId);
      }
      return prev.map((item) =>
        item.productId === productId
          ? {
              ...item,
              quantity: Math.min(Math.max(1, quantity), item.stockQuantity),
            }
          : item,
      );
    });
  }, []);

  const removeItem = useCallback((productId: number) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const subtotal = useMemo(
    () =>
      Number(
        items
          .reduce((sum, item) => sum + item.price * item.quantity, 0)
          .toFixed(2),
      ),
    [items],
  );

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        subtotal,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
