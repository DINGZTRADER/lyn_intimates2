'use client';

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { CartItem, Product } from '../lib/types';

type CartContextValue = {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  addItem: (product: Product, quantity: number, size?: string) => void;
  removeItem: (productId: string, size?: string) => void;
  updateQuantity: (productId: string, quantity: number, size?: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = 'lyn-intimates-cart';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);

    if (!raw) {
      return;
    }

    try {
      setItems(JSON.parse(raw) as CartItem[]);
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  const value = useMemo<CartContextValue>(() => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    return {
      items,
      itemCount,
      subtotal,
      addItem: (product, quantity, size) => {
        setItems((current) => {
          const safeQuantity = Math.max(1, Math.min(quantity, Math.max(product.inventory, 1)));
          const existing = current.find(
            (item) => item.productId === product.id && item.size === size,
          );

          if (existing) {
            return current.map((item) =>
              item.productId === product.id && item.size === size
                ? {
                    ...item,
                    quantity: Math.min(
                      item.quantity + safeQuantity,
                      Math.max(product.inventory, 1),
                    ),
                  }
                : item,
            );
          }

          return [
            ...current,
            {
              productId: product.id,
              slug: product.slug,
              name: product.name,
              price: product.price,
              image: product.images[0],
              size,
              quantity: safeQuantity,
            },
          ];
        });
      },
      removeItem: (productId, size) => {
        setItems((current) =>
          current.filter((item) => !(item.productId === productId && item.size === size)),
        );
      },
      updateQuantity: (productId, quantity, size) => {
        setItems((current) =>
          current
            .map((item) =>
              item.productId === productId && item.size === size
                ? { ...item, quantity: Math.max(1, quantity) }
                : item,
            )
            .filter((item) => item.quantity > 0),
        );
      },
      clearCart: () => setItems([]),
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart must be used inside CartProvider');
  }

  return context;
}
