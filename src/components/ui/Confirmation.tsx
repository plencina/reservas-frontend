import { useState, useEffect } from "react";
import { useConfirmationStore } from "../../store/confirmationStore";

export default function Confirmation() {
    const [disabled, setDisabled] = useState(false)
    const { isOpen, options, close, confirm } = useConfirmationStore();

    // Cerrar con Escape
    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape" && isOpen) close();
        };
        window.addEventListener("keydown", handleEsc);
        return () => window.removeEventListener("keydown", handleEsc);
    }, [isOpen, close]);

    if (!isOpen || !options) return null;

    const {
        title,
        message,
        type = "default",
        confirmText = "Aceptar",
        cancelText = "Cancelar",
        showCancel = true,
    } = options;

    return (
        <div className="modal flex center padding-1">
            <div className={`card ${type}`}>
                <h3>{title}</h3>
                <p>{message}</p>
                <div className="flex gap-05 padding-t-1">
                    <button
                        disabled={disabled}
                        onClick={async () => {
                            setDisabled(true)
                            await confirm()
                            setDisabled(false)
                        }}>
                        {confirmText}
                    </button>
                    {showCancel && (
                        <button onClick={close}>
                            {cancelText}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

/*
// model use example
const handleDelete = () => {
  useConfirmationStore.getState().open({
    title: "Eliminar turno",
    message: "¿Estás seguro? Esta acción no se puede deshacer.",
    type: "danger",
    confirmText: "Sí, eliminar",
    onConfirm: async () => {
      // lógica de eliminación
    }
  });
};
*/