import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../hooks/useToast';
import { type Appointment } from '../types';
import { translate, sortAppointments, getStatus } from '../lib/utils';
import { apiFetch } from '../api/client';
import AppointmentQR from '../components/booking/AppointmentQR';

export default function MyAppointment() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const { addToast } = useToast();

    // Cargar desde localStorage
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        const saved = localStorage.getItem('appointments');
        if (saved) {
            try {
                const parsed: Appointment[] = JSON.parse(saved);
                setAppointments(sortAppointments(parsed));
            } catch (e) {
                console.error('Error parsing appointments', e);
                localStorage.removeItem('appointments');
            }
        }
        setLoading(false);
    }, []);

    // Actualizar estado de los turnos pendientes
    const updateAppointmentsStatus = async () => {
        try {
            const [expired_storage, pending_storage] = getStatus(appointments);

            const updatedPending: Appointment[] = await Promise.all(
                pending_storage.map(async (element) => {
                    try {
                        const data = await apiFetch(`/api/appointments/${element._id}`);
                        return data;
                    } catch (error) {
                        console.log('Error actualizando el estado de la reserva en updateAppointmentsStatus()')
                        console.log(error)
                        return { ...element, status: 'expired' };
                    }
                })
            );
            const [expired, pending] = getStatus(updatedPending);
            const resultList = pending.concat(expired).concat(expired_storage);
            setAppointments(resultList);

            // Actualizar también localStorage
            localStorage.setItem('appointments', JSON.stringify(resultList));

            if (pending[0]?.status) {
                addToast(
                    translate({
                        component: 'status_toast',
                        value: pending[0].status,
                    }),
                    'info'
                );
            }
        } catch (error) {
            console.log("Error en updateAppointmentsStatus()")
            console.log(error);
        }
    };

    useEffect(() => {
        if (appointments.length > 0) {
            updateAppointmentsStatus();
        }
    }, [appointments.length]);

    const goToNewBooking = () => navigate('/selector');

    const deleteThis = (id: string) => {
        const updated = appointments.filter((app) => app._id !== id);
        const sorted = sortAppointments(updated);
        setAppointments(sorted);
        localStorage.setItem('appointments', JSON.stringify(sorted));
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center text-white">
                Cargando tus turnos...
            </div>
        );
    }

    return (
        <div className="container flex-center column">
            <div className="flex-center reservations">
                {appointments.length > 0 ? <>
                    {appointments.map((app) => (
                        <AppointmentQR
                            key={app._id}
                            appointment={app}
                            deleteThis={deleteThis}
                        />
                    ))}
                </> : <>
                    <h2>Sin reservas</h2>
                    <p>Reservá tu primer turno ahora</p>
                </>}
                <button
                    onClick={goToNewBooking}
                >{appointments.length > 0 ? 'Hacer otra reserva' : 'Hacer una reserva'}</button>
            </div>
        </div>
    )
}