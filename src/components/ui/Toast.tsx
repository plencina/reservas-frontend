// components/ui/Toast.tsx
import { useEffect } from 'react';
import { useToastStore } from '../../store/toastStore';

export default function Toast({ id, message, type }: {
    id: number;
    message: string;
    type: 'success' | 'error' | 'info'
}) {
    const { removeToast } = useToastStore()
    useEffect(() => {
        const timer = setTimeout(() => removeToast(id), 4200);
        return () => clearTimeout(timer);
    }, [id, removeToast]);

    return (
        <div className={`toast blur w-100 flex center ${type}`}>
            <p>{message}</p>
        </div>
    );
} 