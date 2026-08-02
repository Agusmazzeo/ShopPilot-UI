import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Shop } from '@/models/shop.model';

interface ShopState {
  selectedShopId: string | null;
  shops: Shop[];
  setSelectedShopId: (id: string | null) => void;
  setShops: (shops: Shop[]) => void;
}

export const useShopStore = create<ShopState>()(
  persist(
    (set) => ({
      selectedShopId: null,
      shops: [],
      setSelectedShopId: (id) => set({ selectedShopId: id }),
      setShops: (shops) => set({ shops }),
    }),
    {
      name: 'shoppilot-shop',
      partialize: (state) => ({ selectedShopId: state.selectedShopId }),
    }
  )
);
