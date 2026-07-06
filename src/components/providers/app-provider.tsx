"use client";

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { MenuItem, User } from "@/lib/types";

export type CartLine = {
  id: string;
  menuItemId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
  customizations: {
    size: string;
    extras: string[];
    spiceLevel: string;
    instructions?: string;
  };
};

type AppContextValue = {
  cart: CartLine[];
  cartCount: number;
  cartSubtotal: number;
  activeUser: Omit<User, "password"> | null;
  setActiveUser: (user: Omit<User, "password"> | null) => void;
  addToCart: (item: MenuItem, options?: Partial<CartLine["customizations"]>, quantity?: number) => void;
  updateCartLine: (id: string, quantity: number) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
};

const AppContext = createContext<AppContextValue | null>(null);

function readStoredValue<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;

  try {
    const stored = window.localStorage.getItem(key);
    return stored ? (JSON.parse(stored) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [activeUser, setActiveUserState] = useState<Omit<User, "password"> | null>(null);
  const [storageHydrated, setStorageHydrated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setCart(readStoredValue("dupz-cart", []));
      setActiveUserState(readStoredValue<Omit<User, "password"> | null>("dupz-user", null));
      setStorageHydrated(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function hydrateSession() {
      try {
        const response = await fetch("/api/auth/session", { cache: "no-store" });
        if (!response.ok) return;

        const data = (await response.json()) as { user?: Omit<User, "password"> | null };
        if (cancelled) return;

        if (!data.user) {
          setActiveUserState(null);
          window.localStorage.removeItem("dupz-user");
          return;
        }

        setActiveUserState(data.user);
        window.localStorage.setItem("dupz-user", JSON.stringify(data.user));
      } catch {
        // The app can still render public pages if the session endpoint is unavailable.
      }
    }

    hydrateSession();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!storageHydrated) return;
    window.localStorage.setItem("dupz-cart", JSON.stringify(cart));
  }, [cart, storageHydrated]);

  const setActiveUser = useCallback((user: Omit<User, "password"> | null) => {
    setActiveUserState(user);
    if (user) {
      window.localStorage.setItem("dupz-user", JSON.stringify(user));
    } else {
      window.localStorage.removeItem("dupz-user");
    }
  }, []);

  const addToCart = useCallback(
    (item: MenuItem, options?: Partial<CartLine["customizations"]>, quantity = 1) => {
      const customizations = {
        size: options?.size ?? "Regular",
        extras: options?.extras ?? [],
        spiceLevel: options?.spiceLevel ?? "Chef's balance",
        instructions: options?.instructions,
      };
      const key = `${item.id}-${customizations.size}-${customizations.extras.join("|")}-${
        customizations.spiceLevel
      }-${customizations.instructions ?? ""}`;

      setCart((current) => {
        const existing = current.find((line) => line.id === key);
        if (existing) {
          return current.map((line) =>
            line.id === key ? { ...line, quantity: line.quantity + quantity } : line,
          );
        }
        return [
          ...current,
          {
            id: key,
            menuItemId: item.id,
            name: item.name,
            price: item.price,
            image: item.image,
            quantity,
            customizations,
          },
        ];
      });
    },
    [],
  );

  const updateCartLine = useCallback((id: string, quantity: number) => {
    setCart((current) =>
      quantity <= 0
        ? current.filter((line) => line.id !== id)
        : current.map((line) => (line.id === id ? { ...line, quantity } : line)),
    );
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setCart((current) => current.filter((line) => line.id !== id));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const value = useMemo<AppContextValue>(
    () => ({
      cart,
      cartCount: cart.reduce((sum, line) => sum + line.quantity, 0),
      cartSubtotal: cart.reduce((sum, line) => sum + line.price * line.quantity, 0),
      activeUser,
      setActiveUser,
      addToCart,
      updateCartLine,
      removeFromCart,
      clearCart,
    }),
    [activeUser, addToCart, cart, clearCart, removeFromCart, setActiveUser, updateCartLine],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error("useApp must be used inside AppProvider");
  return value;
}
