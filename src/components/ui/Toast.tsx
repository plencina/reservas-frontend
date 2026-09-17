// components/ui/Toast.tsx
import { useEffect } from 'react';
import { useToastStore } from '../../store/toastStore';

export default function Toast({ id, message, type, index }: {
    id: number;
    message: string;
    type: 'success' | 'error' | 'info',
    index: number
}) {
    const { removeToast } = useToastStore()
    useEffect(() => {
        const timer = setTimeout(() => removeToast(id), 4200);
        return () => clearTimeout(timer);
    }, [id, removeToast]);

    return (
        <div style={{ top: `${index * 4}rem` }} className={`toast blur w-100 flex center ${type}`}>
            <p>{message}</p>
        </div>
    );
}  