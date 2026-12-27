import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem, Product, ProductExtra, ProductVariation } from '../types';
import { buildCartItemKey, calculateSubtotalKobo, calculateUnitPriceKobo } from '../utils/commerce';
import { buildTenantCartStorageKey } from '../utils/tenant';
import { usePlatform } from './PlatformContext';

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotalKobo: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (params: {
    product: Product;
    quantity: number;
    variation?: ProductVariation;
    extras?: ProductExtra[];
  }) => void;
  updateQuantity: (key: string, delta: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { activeTenantId } = usePlatform();
  const storageKey = useMemo(() => buildTenantCartStorageKey(activeTenantId), [activeTenantId]);
  const [items, setItems] = useState<CartItem[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Load isolated cart strictly for active restaurant tenant
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        setItems(Array.isArray(parsed) ? parsed : []);
      } else {
        setItems([]);
      }
    } catch {
      setItems([]);
    }
  }, [storageKey]);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      // ignore
    }
  }, [storageKey, items]);

  const addItem = useCallback(
    ({
      product,
      quantity,
      variation,
      extras = [],
    }: {
      product: Product;
      quantity: number;
      variation?: ProductVariation;
      extras?: ProductExtra[];
    }) => {
      if (!product.isAvailable || product.isArchived || quantity <= 0) return;
      const key = buildCartItemKey(product.id, variation, extras);
      const unitPriceKobo = calculateUnitPriceKobo(product.priceKobo, variation, extras);

      setItems((prev) => {
        const existing = prev.find((i) => i.key === key);
        if (existing) {
          return prev.map((i) => (i.key === key ? { ...i, quantity: i.quantity + quantity } : i));
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            name: product.name,
            imageUrl: product.imageUrl,
            basePriceKobo: product.priceKobo,
            variation,
            extras,
            unitPriceKobo,
            quantity,
          },
        ];
      });
    },
    []
  );

  const updateQuantity = useCallback((key: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const itemCount = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);
  const subtotalKobo = useMemo(() => calculateSubtotalKobo(items), [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotalKobo,
        isDrawerOpen,
        openDrawer: () => setIsDrawerOpen(true),
        closeDrawer: () => setIsDrawerOpen(false),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
