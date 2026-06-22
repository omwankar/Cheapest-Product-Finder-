import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ProductResult } from '../types/product';

const MAX_COMPARE = 5;

interface ComparisonState {
  compareList: ProductResult[];
  addToCompare: (product: ProductResult) => boolean;
  removeFromCompare: (productId: string) => void;
  isInCompare: (productId: string) => boolean;
  clearCompare: () => void;
}

export const useComparisonStore = create<ComparisonState>()(
  persist(
    (set, get) => ({
      compareList: [],
      addToCompare: (product) => {
        const list = get().compareList;
        if (list.some((p) => p.product_id === product.product_id)) return true;
        if (list.length >= MAX_COMPARE) return false;
        set({ compareList: [...list, product] });
        return true;
      },
      removeFromCompare: (productId) =>
        set({ compareList: get().compareList.filter((p) => p.product_id !== productId) }),
      isInCompare: (productId) => get().compareList.some((p) => p.product_id === productId),
      clearCompare: () => set({ compareList: [] }),
    }),
    { name: 'cheapest-compare' },
  ),
);

export const MAX_COMPARE_ITEMS = MAX_COMPARE;
