import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../hooks/useToast';
import { type Appointment } from '../types';
import { translate, sortAppointments, getStatus } from '../lib/utils';
import { apiFetch } from '../api/client';
import AppointmentQR from '../components/booking/AppointmentQR';

export default function MyAppointment() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const { addToast } = useToast();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null)
    const navigate = useNavigate();

    // Cargar desde localStorage
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        const saved = localStorage.getItem('appointments');
        if (saved) {
            try {
                const parsed: Appointment[] = JSON.parse(saved);
                setAppointments(sortAppointments(parsed));
            } catch (e) {
                setError('Error obteniendo el historial de turnos')
                console.error('Error parsing appointments', e);
                localStorage.removeItem('appointments');
            }
            finally {
                setLoading(false);
            }
        }
    }, []);

    // Actualizar estado de los turnos pendientes
    const updateAppointmentsStatus = async () => {
        try {
            const [excluded, included] = getStatus(appointments);
            const updatedPending: Appointment[] = await Promise.all(
                included.map(async (element) => {
                    try {
                        const data = await apiFetch(`/api/appointments/${element._id}`);
                        return data;
                    } catch (error) {
                        console.log('Error actualizando el estado de la reserva en updateAppointmentsStatus()')
                        console.log(error)
                        return { ...element, status: 'error' };
                    }
                })
            );
            const [expired, pending] = getStatus(updatedPending);
            const result = pending.concat(expired).concat(excluded);
            setAppointments(result);

            // Actualizar también localStorage
            localStorage.setItem('appointments', JSON.stringify(result));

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

    if (loading || error) {
        return <div className="flex center w-100 "><p>{error ? error : loading ? 'Cargando reserva/s...' : ''}</p></div>;
    }

    return (<div className='container flex column responsive center gap-05 padding-b-1'>
        {appointments.length > 0 ? <>
            {appointments.map((app) => (
                <AppointmentQR
                    key={app._id}
                    appointment={app}
                    deleteThis={deleteThis}
                />
            ))}
        </> : <>
            <h3>Sin reservas</h3>
            <p>Reservá tu primer turno ahora</p>
        </>}
        <button
            className="w-100"
            onClick={goToNewBooking}
        >{appointments.length > 0 ? 'Hacer otra reserva' : 'Hacer una reserva'}</button>
    </div>
    )
}