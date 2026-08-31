import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client';
import { useToast } from '../../hooks/useToast';
import { translate } from '../../lib/utils';
import { type Appointment } from '../../types';
import { useConfirmationStore } from '../../store/confirmationStore';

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

            if (Array.isArray(data)) setAppointments((prev) => (reset ? data : [...prev, ...data]));
            setHasMore(data.length === 10);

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
        hasMore && setPage(nextPage);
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

        useConfirmationStore.getState().open({
            title: "Eliminar turno",
            message: "¿Estás seguro? Esta acción no se puede deshacer.",
            type: "danger",
            confirmText: "Sí, eliminar",
            onConfirm: async () => remove()
        });

        const remove = async () => {
            try {
                await apiFetch(`/api/appointments/${id}`, {
                    method: 'DELETE',
                });
                setAppointments((prev) => prev.filter((app) => app._id !== id));
                addToast('Turno eliminado', 'success');
            } catch (error: any) {
                addToast(error.message || 'Error al eliminar', 'error');
            }
        }

    };

    if (loading && appointments.length === 0) {
        return <div>Cargando turnos...</div>;
    }

    return (<>
        <h2>Turnos</h2>
        {appointments.length === 0 ? (
            <p>No hay turnos registrados.</p>
        ) : (
            <div className="grid">
                {appointments.map((app) => (
                    <div key={app._id} className="card">
                        <h3>{app.serviceName}</h3>
                        <p>Cliente: {app.clientName}</p>
                        <p>Teléfono: {app.clientPhone}</p>
                        <p>Fecha: {app.date}</p>
                        <p>Horario: {`${app.startTime} ${Number(app.startTime.slice(0, 2)) < 12 ? 'AM' : 'PM'}`}</p>
                        <p>Profesional electo: {app.staffName}</p>
                        <p>Estado: {translate({ component: 'status', value: app.status })}</p>
                        <div className='flex-center padding-t-1'>
                            <button
                                disabled={app.status == 'canceled' ||
                                    app.status == 'expired' ||
                                    app.status == 'paid' ||
                                    app.status == 'confirmed'
                                }
                                onClick={() => updateStatus(app._id!, app.status == 'pending' ?
                                    'confirmed' : 'paid')}
                            >
                                {app.status == 'pending' ? 'Confirmar' :
                                    app.status == 'canceled' ? 'Cancelado' :
                                        app.status == 'expired' ? 'Expiró' :
                                            app.status == 'paid' ? 'Cobrado' :
                                                app.status == 'confirmed' ? 'Confirmado' :
                                                    'Trabajo realizado'}
                            </button>
                            <button
                                onClick={() => {
                                    if (app.status == 'pending') {
                                        updateStatus(app._id!, 'canceled')
                                    } else {
                                        deleteAppointment(app._id!)
                                    }
                                }}
                            >
                                {app.status == 'pending' ? 'Cancelar' :
                                    app.status == 'confirmed' ? 'Cancelar' :
                                        'Eliminar'}
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        )}
        <button disabled={loading} onClick={loadMore}>
            {loading ? 'Cargando...' : 'Cargar más'}
            . token inválido o expirado por auth middleware
        </button>
    </>);
}