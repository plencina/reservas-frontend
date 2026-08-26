"use client";
import QRCode from 'react-qr-code';
import { useState } from 'react';
import { useToast } from '../../hooks/useToast';
import { useConfirmationStore } from '../../store/confirmationStore';
import { translate, getTimestampFromAppointment } from '../../lib/utils';
//import { AiFillCaretUp } from "react-icons/ai";

interface Props {
    appointment: any;
    deleteThis: (id: string) => void;
}

export default function AppointmentQR({ appointment, deleteThis }: Props) {
    const { addToast } = useToast();
    const [isCancelling, setIsCancelling] = useState(false);


    const expired = getTimestampFromAppointment(appointment) < Date.now() ||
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

    const cancelOrDelete = () => {
        if (expired) {
            deleteThis(appointment._id!)
            window.scrollTo({ behavior: 'smooth', top: 0 });
        } else {
            handleCancelClick()
        }
    }

    return (
        <div className='card qr'>
            {expired && <h4>Reserva caducada</h4>}
            <h2>The Salon</h2>
            <p>Mostrá este código QR al llegar</p>
            <QRCode value={qrValue} size={260} />
            <p><strong>Servicio:</strong> {appointment.serviceName}</p>
            <p><strong>Barbero:</strong> {appointment.staffName}</p>
            <p><strong>Fecha:</strong> {new Date(appointment.date).toLocaleDateString('es-ES')}</p>
            <p><strong>Hora:</strong> {appointment.startTime}</p>
            <p><strong>Estado: {translate({ component: 'status', value: appointment.status })}</strong></p>
            <button
                disabled={isCancelling}
                onClick={cancelOrDelete}
            >{expired ? 'Eliminar ticket' : isCancelling ? 'Cancelando' : 'Cancelar reserva'}</button>
        </div>
    );
}