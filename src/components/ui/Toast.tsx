// components/ui/Toast.tsx
import { useEffect } from 'react';
import { useToastStore } from '../../store/toastStore';
import styles from './Toast.module.css';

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
        <div className={`${styles.toast} ${styles[type]}`}>
            <p>{message}</p>
        </div>
    );
}