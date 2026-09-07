import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client';
import { useToast } from '../../hooks/useToast';
import { translate } from '../../lib/utils';
import { type Appointment } from '../../types';
import { useConfirmationStore } from '../../store/confirmationStore';
import { sortAppointments } from '../../lib/utils';

export default function AppointmentsPanel() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [hasMore, setHasMore] = useState(false);
    const [filter, setFilter] = useState('all')
    const { addToast } = useToast();

    const loadAppointments = async (pageNumber: number) => {

        try {
            setLoading(true);
            let length = appointments.length

            const data = await apiFetch(`/api/staff/appointments?requestNumber=${pageNumber}`);
            if (Array.isArray(data)) {
                const map = new Map(appointments.map(b => [b._id, b]))
                for (let element of data) {
                    map.set(element._id, element)
                }
                //const inOrder = sortAppointments(Array.from(map.values()))
                setAppointments(Array.from(map.values()))

                setHasMore(data.length === 10);
                if (appointments.length === length) addToast('Sin nuevas reservas', 'info')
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
        loadAppointments(0);
        console.log('Efecto ejecutado')
        return () => console.log('Limpieza del efecto')
    }, []);

    const loadMore = () => {
        const nextPage = page + 1;
        hasMore && setPage(nextPage);
        loadAppointments(hasMore ? nextPage : page);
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

            addToast(`Turno marcado como ${translate({ component: 'status', value: status })
                .toLowerCase()}`, 'success');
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

    const filteredAppointments = appointments
        .filter(element => filter === 'all' || element.status === filter)

    return (<>
        <div className='flex between'>
            <h2 className="padding-b-1">Reserva de Agenda</h2>
            <select
                onChange={(e) => setFilter(e.target.value)}
                id="filter">
                <option className='testt' value="all">Todo</option>
                <option value="confirmed">Confirmado</option>
                <option value="pending">Pendiente</option>
                <option value="canceled">Cancelado</option>
                <option value="expired">Expirado</option>
                <option value="paid">Cobrado</option>
            </select>
        </div>
        {filteredAppointments.length === 0 ? (
            <p>No hay turnos registrados.</p>
        ) : (
            <div className="flex wrap gap-05">
                {filteredAppointments.map((app) => (
                    <div key={app._id} className="card">
                        <h3 className="padding-b-1">{app.serviceName}</h3>
                        <p>Cliente - {app.clientName}</p>
                        <p>Teléfono - {app.clientPhone}</p>
                        <p>Fecha - {new Date(app.date).toLocaleDateString('es-AR', {
                            weekday: 'long',
                            day: 'numeric',
                            month: 'long',
                        })}</p>
                        <p>Horario - {app.startTime} {Number(app.startTime.slice(0, 2)) > 12 ? 'PM' : 'AM'}</p>
                        <p>Reserva creada -  {new Date(app.createdAt!).toLocaleDateString('es-AR', {
                            day: 'numeric',
                            month: 'long',
                        })}</p>
                        <p>Profesional electo - {app.staffName}</p>
                        <p>Estado - {translate({ component: 'status', value: app.status })}</p>
                        <div className='flex gap-05 padding-t-1'>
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
        <button
            disabled={loading}
            onClick={loadMore}>
            {loading ? 'Cargando...' : 'Cargar más'}
        </button>
    </>);
}