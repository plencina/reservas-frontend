"use client";
import QRCode from 'react-qr-code';
import { useState } from 'react';
import { useToast } from '../../hooks/useToast';
import { useConfirmationStore } from '../../store/confirmationStore';
import { translate, getTimestampFromAppointment, formatDisplay } from '../../lib/utils';
import { type Appointment } from '../../types/index';
import { apiFetch } from '../../api/client';

interface Props {
    appointment: Appointment;
    deleteThis: (id: string) => void;
}

export default function AppointmentQR({ appointment, deleteThis }: Props) {
    const { addToast } = useToast();
    const [isCancelling, setIsCancelling] = useState(false);

    const expired = appointment.status === 'expired' ||
        getTimestampFromAppointment(appointment) < Date.now()
    const paid = appointment.status === 'paid'
    const canceled = appointment.status === 'canceled'
    const error = appointment.status === 'error'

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
            await apiFetch(`/api/appointments/${appointment._id}`, {
                method: 'PATCH',
                body: JSON.stringify({ status: 'canceled' })
            })
            addToast('Turno cancelado correctamente', 'success');
            deleteThis(appointment._id!);
            window.scrollTo({ behavior: 'smooth', top: 0 });
        } catch {
            addToast('No se pudo cancelar el turno, intente más tarde', 'error');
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
        if (expired || paid || canceled || error) {
            deleteThis(appointment._id!)
            window.scrollTo({ behavior: 'smooth', top: 0 });
        } else {
            handleCancel()
        }
    }

    const ampm = Number(appointment.startTime.split(':')[0]) < 12 ? 'AM' : 'PM';
    const durationhs = Number(appointment.endTime?.split(':')[0]) - Number(appointment.startTime?.split(':')[0])
    const durationmins = Number(appointment.endTime?.split(':')[1]) - Number(appointment.startTime?.split(':')[1])

    return (
        <div className="card">
            <h2 className="text-center">{expired ? 'Reserva expirada' : 'Hermes'}</h2>
            <p className="text-center">Mostrá este código QR al llegar</p>
            <div className='flex padding-t-1 center'>
                <QRCode value={qrValue} size={260} />
            </div>
            <div className="padding-t-1 padding-b-1">
                <p>Profesional electo - {appointment.staffName}</p>
                <p>Servicio - {appointment.serviceName}</p>
                <p>Día - {formatDisplay(appointment.date, 'long')}</p >
                <p>Horario -  {appointment.startTime} {ampm} / {appointment.endTime} {ampm}</p>
                <p>Duración - {`${durationhs && (`${durationhs} hora${durationhs > 1 ? 's' : ''}`)}`}{`${durationmins > 1 ? `, ${durationmins} minutos` : ''}`}</p>
                <p>Momento de creación -  {new Date(appointment.createdAt!).toLocaleDateString('es-AR', {
                    day: 'numeric',
                    month: 'long',
                    hour: '2-digit',
                    minute: '2-digit'
                })}</p>
                <p>Estado - {error ? 'Cancelado por staff' : translate({ component: 'status', value: appointment.status })}</p>
            </div>
            <button
                disabled={isCancelling}
                onClick={cancelOrDelete}
            >{(expired || paid || error) ? 'Eliminar ticket' : isCancelling ? 'Cancelando' : 'Cancelar reserva'}</button>
        </div>
    );
}