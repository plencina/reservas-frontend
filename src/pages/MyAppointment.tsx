import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../hooks/useToast';
import { useNavStore } from '../store/navStore';
import { type Appointment } from '../types';
import { translate, sortAppointments, getStatus } from '../lib/utils';
import { apiFetch } from '../api/client';
import AppointmentQR from '../components/booking/AppointmentQR';
import Button from '../components/ui/Button';
import styles from './MyAppointment.module.css'; // ajustá el path si es necesario

export default function MyAppointment() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const { addToast } = useToast();
    const { setData } = useNavStore();

    useEffect(() => {
        setData({
            logo: true,
            title: 'Mis Reservas',
            description: 'Historial de turnos',
        });
    }, [setData]);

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
                        return { ...element, status: 'expired' };
                    }
                })
            );

            const [expired, pending] = getStatus(updatedPending);
            const finalList = pending.concat(expired).concat(expired_storage);
            setAppointments(finalList);

            // Actualizar también localStorage
            localStorage.setItem('appointments', JSON.stringify(finalList));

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
            console.error(error);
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
        <div className={styles.main}>
            {appointments.length > 0 ? (
                <div className={styles.cards}>
                    {appointments.map((app) => (
                        <AppointmentQR
                            key={app._id}
                            appointment={app}
                            deleteThis={deleteThis}
                        />
                    ))}

                    <button className={styles.newBooking} onClick={goToNewBooking}>
                        Hacer otra reserva
                    </button>
                </div>
            ) : (
                <div className={styles.empty}>
                    <h2>Sin reservas</h2>
                    <p>Reservá tu primer turno ahora</p>
                    <Button disabled={false} type={2} onClick={goToNewBooking}>
                        Hacer una reserva
                    </Button>
                </div>
            )}
        </div>
    );
}