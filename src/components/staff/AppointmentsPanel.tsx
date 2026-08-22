import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client';
import { useToast } from '../../hooks/useToast';
import { translate } from '../../lib/utils';
import { type Appointment } from '../../types';
import Button from '../ui/Button';
import styles from './AppointmentsPanel.module.css';

export default function AppointmentsPanel() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const { addToast } = useToast();

    const loadAppointments = async (pageNumber: number, reset = false) => {
        try {
            setLoading(true);
            const data = await apiFetch(`/api/staff/appointments?requestNumber=${pageNumber}`);

            if (Array.isArray(data)) {
                setAppointments((prev) => (reset ? data : [...prev, ...data]));
                setHasMore(data.length === 10);
            } else {
                setHasMore(false);
            }
        } catch (error: any) {
            if (error.message?.includes('No hay más')) {
                setHasMore(false);
            } else {
                addToast(error.message || 'Error al cargar turnos', 'error');
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAppointments(0, true);
    }, []);

    const loadMore = () => {
        const nextPage = page + 1;
        setPage(nextPage);
        loadAppointments(nextPage);
    };

    const updateStatus = async (id: string, status: string) => {
        try {
            await apiFetch(`/api/appointments/${id}`, {
                method: 'PATCH',
                body: JSON.stringify({ status }),
            });

            setAppointments((prev) =>
                prev.map((app) => (app._id === id ? { ...app, status: status as any } : app))
            );

            addToast(`Turno marcado como ${translate({ component: 'status', value: status })}`, 'success');
        } catch (error: any) {
            addToast(error.message || 'Error al actualizar', 'error');
        }
    };

    const deleteAppointment = async (id: string) => {
        if (!confirm('¿Eliminar este turno?')) return;

        try {
            await apiFetch(`/api/appointments/${id}`, {
                method: 'DELETE',
            });

            setAppointments((prev) => prev.filter((app) => app._id !== id));
            addToast('Turno eliminado', 'success');
        } catch (error: any) {
            addToast(error.message || 'Error al eliminar', 'error');
        }
    };

    if (loading && appointments.length === 0) {
        return <div className={styles.container}>Cargando turnos...</div>;
    }

    return (
        <div className={styles.container}>
            <h2 className={styles.title}>Turnos</h2>

            {appointments.length === 0 ? (
                <p>No hay turnos registrados.</p>
            ) : (
                <div className={styles.list}>
                    {appointments.map((app) => (
                        <div key={app._id} className={styles.card}>
                            <div className={styles.info}>
                                <strong>{app.clientName}</strong>
                                <span>{app.clientPhone}</span>
                                <span>{app.serviceName}</span>
                                <span>
                                    {app.date} — {app.startTime}
                                </span>
                                <span>Profesional: {app.staffName}</span>
                                <span className={styles.status}>
                                    {translate({ component: 'status', value: app.status })}
                                </span>
                            </div>

                            <div className={styles.actions}>
                                {app.status === 'pending' && (
                                    <>
                                        <Button
                                            type={2}
                                            disabled={false}
                                            onClick={() => updateStatus(app._id!, 'confirmed')}
                                        >
                                            Confirmar
                                        </Button>
                                        <Button
                                            type={3}
                                            disabled={false}
                                            onClick={() => updateStatus(app._id!, 'canceled')}
                                        >
                                            Cancelar
                                        </Button>
                                    </>
                                )}

                                {app.status === 'confirmed' && (
                                    <Button
                                        type={2}
                                        disabled={false}
                                        onClick={() => updateStatus(app._id!, 'paid')}
                                    >
                                        Cobrado
                                    </Button>
                                )}

                                <Button
                                    type={3}
                                    disabled={false}
                                    onClick={() => deleteAppointment(app._id!)}
                                >
                                    Eliminar
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {hasMore && (
                <div className={styles.loadMore}>
                    <Button type={2} disabled={loading} onClick={loadMore}>
                        {loading ? 'Cargando...' : 'Cargar más'}
                    </Button>
                </div>
            )}
        </div>
    );
}