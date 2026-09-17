// components/ui/ToastContainer.tsx
import Toast from './Toast';
import { useToastStore } from '../../store/toastStore';

export default function ToastContainer() {
    const toasts = useToastStore((state) => state.toasts);
    if (!toasts.length) return
    return (<>
        {
            toasts.length && toasts.map((toast, index) => (
                <Toast
                    index={index + 1}
                    key={toast.id}
                    id={toast.id}
                    message={toast.message}
                    type={toast.type}
                />
            ))
        }
    </>);
}