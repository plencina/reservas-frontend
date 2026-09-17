"use client";
import QRCode from 'react-qr-code';
import { useState } from 'react';
import { useToast } from '../../hooks/useToast';
import { useConfirmationStore } from '../../store/confirmationStore';
import { translate, getTimestampFromAppointment, formatDisplay } from '../../lib/utils';
import { type Appointment } from '../../types/index';
const API_URL = import.meta.env.VITE_API_URL;

interface Props {
    appointment: Appointment;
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
            const res = await fetch(`${API_URL}/api/appointments/${appointment._id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status: 'canceled' })
            });

            if (res.ok) {
                addToast('Turno cancelado correctamente', 'success');
                deleteThis(appointment._id!);
                window.scrollTo({ behavior: 'smooth', top: 0 });
            } else {
                console.log(res)
                addToast('No se pudo cancelar el turno', 'error');
            }
        } catch {
            addToast('Error de conexión', 'error');
        } finally {
            setIsCancelling(false);
        }
    };

    const handleCancel = () => {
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
            handleCancel()
        }
    }

    return (
        <div className="card">
            <h2 className="text-center">{expired ? 'Reserva expirada' : 'The Salon'}</h2>
            <p className="text-center">Mostrá este código QR al llegar</p>
            <div className='flex padding-t-1 center'>
                <QRCode value={qrValue} size={260} />
            </div>
            <div className="padding-t-1 padding-b-1">
                <p>Barbero/Peluquero - {appointment.staffName}</p>
                <p>Servicio - {appointment.serviceName}</p>
                <p>Día - {formatDisplay(appointment.date, 'long')}</p >
                <p>Horario -  {appointment.startTime} {Number(appointment.startTime.split(':')[0]) < 12 ? 'AM' : 'PM'}</p>
                <p>Momento de creación -  {new Date(appointment.createdAt!).toLocaleDateString('es-AR', {
                    day: 'numeric',
                    month: 'long',
                    hour: '2-digit',
                    minute: '2-digit'
                })}</p>
                <p>Estado - {translate({ component: 'status', value: appointment.status })}</p>
            </div>
            <button
                disabled={isCancelling}
                onClick={cancelOrDelete}
            >{expired ? 'Eliminar ticket' : isCancelling ? 'Cancelando' : 'Cancelar reserva'}</button>
        </div>
    );
}