// store/toastStore.ts
import { create } from 'zustand';

type Toast = {
    id: number;
    message: string;
    type: 'success' | 'error' | 'info';
};

interface ToastStore {
    toasts: Toast[];
    addToast: (message: string, type?: 'success' | 'error' | 'info') => void;
    removeToast: (id: number) => void;
}

let toastCounter = 0;

export const useToastStore = create<ToastStore>((set) => ({
    toasts: [],

    addToast: (message, type = 'success') => {
        const id = Date.now() + toastCounter++;

        set((state) => ({
            toasts: [...state.toasts, { id, message, type }]
        }));
    },

    removeToast: (id) => {
        set((state) => ({
            toasts: state.toasts.filter((toast) => toast.id !== id)
        }));
    },
}));
