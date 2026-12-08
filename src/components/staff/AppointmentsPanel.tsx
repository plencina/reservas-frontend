import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client';
import { useToast } from '../../hooks/useToast';
import { translate, formatDisplay } from '../../lib/utils';
import { type Appointment } from '../../types';
import { useConfirmationStore } from '../../store/confirmationStore';
import { sortAppointments } from '../../lib/utils';
import Loading from '../../components/ui/Loading'

const legibleDate = (date: string | Date) => new Date(date).toLocaleDateString('es-AR', {
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
})

export default function AppointmentsPanel() {
    const [appointments, setAppointments] = useState<Appointment[]>([]);
    const [options, setOptions] = useState<Appointment | null>(null)
    const [isLoading, setIsLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [hasMore, setHasMore] = useState(false);
    const [filter, setFilter] = useState('all')
    const { addToast } = useToast();

    const loadAppointments = async (pageNumber: number = 0) => {
        try {
            setIsLoading(true);
            const data = await apiFetch(`/api/staff/appointments?requestNumber=${pageNumber}`);
            setHasMore(data.length === 10);
            const map = new Map(appointments.map(element => [element._id, element]))
            for (let element of data) {
                map.set(element._id, element)
            }
            const result: Appointment[] = Array.from(map.values())
            const inOrder = sortAppointments(result)
            if (appointments.length === result.length) addToast('Sin nuevas reservas', 'info')
            setAppointments(inOrder)

        } catch (error: any) {
            if (error.message?.includes('No hay más')) {
                setHasMore(false);
            } else {
                addToast(error.message || 'Error al cargar turnos', 'error');
            }
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        loadAppointments()
    }, [])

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
                prev.map((app) => (app._id === id ? { ...app, status: status as 'pending' | 'confirmed' | 'canceled' | 'paid' | 'expired' } : app))
            );

            addToast(`Estado actualizado a ${translate({ component: 'status', value: status })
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


    if (isLoading && appointments.length === 0) return <Loading />


    const filteredAppointments = appointments
        .filter(element => filter === 'all' || element.status === filter)

    return (<>
        <div className='flex between'>
            <h2 className="padding-b-1">Reservas</h2>
            <select
                defaultValue={'all'}
                onChange={(e) => setFilter(e.target.value)}
                id="filter">
                <option value="all">Todo</option>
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
                    <div key={app._id} className="card j-top">
                        <h3 className='padding-b-1'>{app.serviceName}</h3>
                        <p>Cliente - {app.clientName}</p>
                        <p>Teléfono - {app.clientPhone}</p>
                        <p>Fecha - {formatDisplay(app.date, 'long')}</p>
                        <p>Horario - {app.startTime} {Number(app.startTime.slice(0, 2)) > 12 ? 'PM' : 'AM'}</p>
                        <p>Personal electo - {app.staffName}</p>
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
                                                    'Error obteniendo estado'}
                            </button>

                            {
                                options &&
                                <div className="modal flex center blur">
                                    <div className="card flex column">
                                        <h3 className="padding-b-1">Información completa de la reserva</h3>
                                        <p>Fecha de creación: {legibleDate(options.createdAt!)}</p>
                                        <p>Tipo de servicio : {options.serviceName}</p>
                                        <p>Fecha de la reserva: {legibleDate(options.date)}</p>
                                        <p>Horario de la reserva: {options.startTime} - {options.endTime}</p>
                                        <p>Nombre del cliente: {options.clientName}</p>
                                        <p>Teléfono del cliente: {options.clientPhone}</p>
                                        <p>Personal electo: {options.staffName}</p>
                                        <p>Estado: {translate({ component: 'status', value: options.status }).toLocaleLowerCase()}</p>
                                        {
                                            options.by && <>
                                                <p>Reserva cancelada por: {options.by.name!}</p>
                                                <p>Fecha y horario de cancelación: {legibleDate(options.by.moment!)}</p>
                                            </>
                                        }
                                        <div className="flex column gap-05 padding-t-1">
                                            <select value={options.status} name="estado" onChange={(e) => {
                                                updateStatus(app._id!, e.target.value)
                                                setOptions(null)
                                            }}>
                                                <option value="pending">Pendiente</option>
                                                <option value="confirmed">Confirmado</option>
                                                <option value="paid">Pago/Cobrado</option>
                                                <option value="canceled">Cancelado</option>
                                            </select>
                                            <button
                                                onClick={() => setOptions(null)}>Aceptar</button>
                                        </div>
                                    </div>
                                </div>
                            }
                            <button
                                onClick={() => setOptions(app)}
                                className="info flex column center"
                            >+ info</button>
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
            disabled={isLoading}
            onClick={loadMore}>
            {isLoading ? 'Cargando...' : 'Cargar más'}
        </button>
    </>);
}