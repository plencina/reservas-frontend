// store/navStore.ts
import { create } from "zustand";
import { type NavState } from '../types';

export const useNavStore = create<NavState>((set) => ({
    title: '',
    description: '',
    setData: (data) => set((state) => ({ ...state, ...data })),

    activeTab: 'appointments',
    setActiveTab: (tab) => set(({ activeTab: tab }))
}));