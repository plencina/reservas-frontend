import { create } from 'zustand';

interface ConfirmationOptions {
    title: string;
    message: string;
    type?: 'default' | 'danger' | 'success';
    confirmText?: string;
    cancelText?: string;
    showCancel?: boolean;
    onConfirm?: () => void | Promise<void>;
    onCancel?: () => void;
}

interface ConfirmationStore {
    isOpen: boolean;
    options: ConfirmationOptions | null;
    open: (opts: ConfirmationOptions) => void;
    close: () => void;
    confirm: () => void;
}

export const useConfirmationStore = create<ConfirmationStore>((set, get) => ({
    isOpen: false,
    options: null,

    open: (options) => set({ isOpen: true, options }),

    close: () => set({ isOpen: false, options: null }),

    confirm: async () => {
        const { options } = get();
        if (options?.onConfirm) {
            await options.onConfirm();
        }
        get().close();
    },
}));