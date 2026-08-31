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
        <div className="card">
            {expired && <h4>Reserva caducada</h4>}
            <h2 className="t-center">The Salon</h2>
            <p className="t-center">Mostrá este código QR al llegar</p>
            <div className='flex-center padding-t-1'>
                <QRCode value={qrValue} size={260} />
            </div>
            <div className="padding-t-1 padding-b-1">
                <p>Barbero/Peluquero - {appointment.staffName}</p>
                <p>Servicio - {appointment.serviceName}</p>
                <p>Día - {new Date(appointment.date).toLocaleDateString('es-AR', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                })}</p >
                <p>Horario -  {appointment.startTime}</p>
                <p>Momento de creación -  {new Date(appointment.createdAt).toLocaleDateString('es-AR', {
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