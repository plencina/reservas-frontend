"use client";
import styles from './AppointmentQR.module.css';
import QRCode from 'react-qr-code';
import Button from '../../components/ui/Button';
import { useState } from 'react';
import { useToast } from '../../hooks/useToast';
import { useConfirmationStore } from '../../store/confirmationStore';
import { translate, getTimestampFromAppointment } from '../../lib/utils';
import { AiFillCaretUp } from "react-icons/ai";


interface Props {
    appointment: any;
    deleteThis: (id: string) => void;
}

export default function AppointmentQR({ appointment, deleteThis }: Props) {
    const { addToast } = useToast();
    const [isCancelling, setIsCancelling] = useState(false);


    const isOld = getTimestampFromAppointment(appointment) < Date.now() ||
        appointment.status === 'expired' ||
        appointment.status === 'canceled'


    const qrValue = JSON.stringify({
        appointmentId: appointment._id,
        clientName: appointment.clientName,
        service: appointment.serviceName,
        staff: appointment.staffName,
        date: appointment.date,
        time: appointment.startTime,
        status: appointment.status
    });

    const triggerCancel = async () => {
        setIsCancelling(true);
        try {
            const res = await fetch(`/api/appointments/${appointment._id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'canceled' })
            });

            if (res.ok) {
                addToast('Turno cancelado correctamente', 'success');
                window.scrollTo({ behavior: 'smooth', top: 0 });
                deleteThis(appointment._id!);
            } else {
                addToast('No se pudo cancelar el turno', 'error');
            }
        } catch {
            addToast('Error de conexión', 'error');
        } finally {
            setIsCancelling(false);
        }
    };


    const handleCancelClick = () => {
        useConfirmationStore.getState().open({
            title: "Cancelar turno",
            message: "¿Estás seguro que deseas cancelar esta reserva?",
            type: "danger",
            confirmText: "Sí, cancelar",
            onConfirm: triggerCancel
        });
    };

    return (
        <div className={styles.qrContainer}>
            {isOld && <h4>Reserva caducada</h4>}
            <AiFillCaretUp className={styles.icon} />
            <h2>The Salon</h2>
            <p className={styles.info}>Mostrá este código QR al llegar</p>

            <div className={styles.qrBox}>
                <QRCode value={qrValue} size={260} />
            </div>

            <div className={styles.details}>
                <p><strong>Servicio:</strong> {appointment.serviceName}</p>
                <p><strong>Barbero:</strong> {appointment.staffName}</p>
                <p><strong>Fecha:</strong> {new Date(appointment.date).toLocaleDateString('es-ES')}</p>
                <p><strong>Hora:</strong> {appointment.startTime}</p>
                <p><strong>Estado: {translate({ component: 'status', value: appointment.status })}</strong></p>
            </div>

            <div className={styles.buttons}>
                {(isOld || appointment.status === 'canceled') ? (
                    <Button
                        type={2}
                        disabled={false}
                        onClick={() => {
                            deleteThis(appointment._id!)
                            window.scrollTo({ behavior: 'smooth', top: 0 });
                        }}
                    >
                        Eliminar ticket
                    </Button>
                ) : (
                    <Button
                        type={2}
                        disabled={isCancelling}
                        onClick={handleCancelClick}
                    >
                        {isCancelling ? 'Cancelando...' : 'Cancelar Reserva'}
                    </Button>
                )}
            </div>
        </div>
    );
}