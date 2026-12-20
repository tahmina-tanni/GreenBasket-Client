"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import { getErrorMessage } from "@/lib/api/client";
import { useAuth } from "@/providers/AuthProvider";
import { cartService } from "@/services/commerce.service";
import type { CartView } from "@/types/commerce";

interface CartContextValue {
  cart: CartView | null;
  count: number;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  addItem: (productId: string, quantity?: number) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
}

interface CartSnapshot {
  cart: CartView | null;
  loading: boolean;
  error: string | null;
}

const EMPTY_CART_STATE: CartSnapshot = { cart: null, loading: false, error: null };
const CartContext = createContext<CartContextValue | null>(null);

type CartResponse = { data: { cart: CartView } };

class CartStore {
  private state: CartSnapshot = EMPTY_CART_STATE;
  private readonly listeners = new Set<() => void>();
  private generation = 0;

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = () => this.state;

  getServerSnapshot = () => EMPTY_CART_STATE;

  private emit(next: CartSnapshot) {
    if (Object.is(this.state, next)) return;
    this.state = next;
    this.listeners.forEach((listener) => listener());
  }

  private nextGeneration() {
    this.generation += 1;
    return this.generation;
  }

  private isCurrent(generation: number) {
    return generation === this.generation;
  }

  reset = () => {
    this.nextGeneration();
    this.emit(EMPTY_CART_STATE);
  };

  syncCustomer = (enabled: boolean) => {
    if (!enabled) {
      this.reset();
      return;
    }
    void this.refresh();
  };

  refresh = async () => {
    const generation = this.nextGeneration();
    this.emit({ ...this.state, loading: true, error: null });
    try {
      const { data } = await cartService.get();
      if (this.isCurrent(generation)) {
        this.emit({ cart: data.cart, loading: false, error: null });
      }
    } catch (caught) {
      if (this.isCurrent(generation)) {
        this.emit({ cart: null, loading: false, error: getErrorMessage(caught) });
      }
    }
  };

  private mutate = async (request: Promise<CartResponse>) => {
    const generation = this.nextGeneration();
    this.emit({ ...this.state, loading: true, error: null });
    try {
      const { data } = await request;
      if (this.isCurrent(generation)) {
        this.emit({ cart: data.cart, loading: false, error: null });
      }
    } catch (caught) {
      if (this.isCurrent(generation)) {
        this.emit({ ...this.state, loading: false, error: getErrorMessage(caught) });
      }
      throw caught;
    }
  };

  addItem = (productId: string, quantity: number) =>
    this.mutate(cartService.add(productId, quantity));

  updateQuantity = (productId: string, quantity: number) =>
    this.mutate(cartService.update(productId, quantity));

  removeItem = (productId: string) => this.mutate(cartService.remove(productId));

  clear = () => this.mutate(cartService.clear());
}

const cartStore = new CartStore();

export function CartProvider({ children }: { children: React.ReactNode }) {
  const { user, status } = useAuth();
  const state = useSyncExternalStore(
    cartStore.subscribe,
    cartStore.getSnapshot,
    cartStore.getServerSnapshot,
  );
  const isCustomer = status === "authenticated" && user?.role === "customer";

  useEffect(() => {
    cartStore.syncCustomer(isCustomer);
  }, [isCustomer]);

  const refresh = useCallback(async () => {
    if (!isCustomer) return;
    await cartStore.refresh();
  }, [isCustomer]);

  const addItem = useCallback(
    async (productId: string, quantity = 1) => {
      if (!isCustomer) return;
      await cartStore.addItem(productId, quantity);
    },
    [isCustomer],
  );

  const updateQuantity = useCallback(
    async (productId: string, quantity: number) => {
      if (!isCustomer) return;
      await cartStore.updateQuantity(productId, quantity);
    },
    [isCustomer],
  );

  const removeItem = useCallback(
    async (productId: string) => {
      if (!isCustomer) return;
      await cartStore.removeItem(productId);
    },
    [isCustomer],
  );

  const clearCart = useCallback(async () => {
    if (!isCustomer) return;
    await cartStore.clear();
  }, [isCustomer]);

  const value = useMemo<CartContextValue>(
    () => ({
      cart: state.cart,
      count: state.cart?.summary.totalQuantity ?? 0,
      loading: state.loading,
      error: state.error,
      refresh,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [state, refresh, addItem, updateQuantity, removeItem, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside <CartProvider>");
  return context;
}
