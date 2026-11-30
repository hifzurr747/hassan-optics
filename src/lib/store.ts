"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  id: string; // Unique combination of productId + selectedColor + lensOption
  productId: string;
  slug: string;
  name: string;
  brand: string;
  image: string;
  selectedColor?: string;
  lensOption: string;
  lensPrice: number;
  unitPrice: number;
  quantity: number;
}

export interface WishlistItem {
  productId: string;
  slug: string;
  name: string;
  brand: string;
  price: number;
  image: string;
  category: string;
}

interface CartStore {
  items: CartItem[];
  wishlist: WishlistItem[];
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  addItem: (item: Omit<CartItem, "id">) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  getSubtotal: () => number;
  getItemCount: () => number;
  toggleWishlist: (item: WishlistItem) => void;
  isWishlisted: (productId: string) => boolean;
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      wishlist: [],
      isCartOpen: false,

      openCart: () => set({ isCartOpen: true }),
      closeCart: () => set({ isCartOpen: false }),
      toggleCart: () => set((state) => ({ isCartOpen: !state.isCartOpen })),

      addItem: (item) => {
        const id = `${item.productId}-${item.selectedColor || "default"}-${item.lensOption}`;
        const existing = get().items.find((i) => i.id === id);

        if (existing) {
          set({
            items: get().items.map((i) =>
              i.id === id ? { ...i, quantity: i.quantity + item.quantity } : i
            ),
            isCartOpen: true,
          });
        } else {
          set({
            items: [...get().items, { ...item, id }],
            isCartOpen: true,
          });
        }
      },

      removeItem: (id) => {
        set({
          items: get().items.filter((i) => i.id !== id),
        });
      },

      updateQuantity: (id, quantity) => {
        if (quantity <= 0) {
          get().removeItem(id);
          return;
        }
        set({
          items: get().items.map((i) => (i.id === id ? { ...i, quantity } : i)),
        });
      },

      clearCart: () => set({ items: [] }),

      getSubtotal: () => {
        return get().items.reduce(
          (sum, item) => sum + (item.unitPrice + item.lensPrice) * item.quantity,
          0
        );
      },

      getItemCount: () => {
        return get().items.reduce((count, item) => count + item.quantity, 0);
      },

      toggleWishlist: (item) => {
        const exists = (get().wishlist || []).some((w) => w.productId === item.productId);
        if (exists) {
          set({
            wishlist: (get().wishlist || []).filter((w) => w.productId !== item.productId),
          });
        } else {
          set({
            wishlist: [item, ...(get().wishlist || [])],
          });
        }
      },

      isWishlisted: (productId) => {
        return (get().wishlist || []).some((w) => w.productId === productId);
      },
    }),
    {
      name: "hassan-optics-cart",
      skipHydration: true,
    }
  )
);
