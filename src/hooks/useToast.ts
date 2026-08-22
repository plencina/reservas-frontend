// hooks/useToast.ts
import { useToastStore } from '../store/toastStore';

export function useToast() {
    const addToast = useToastStore((state) => state.addToast);
    return { addToast };
}   