// lib/utils.ts
import { type Appointment } from '../types';
import { format } from 'date-fns';
import { nanoid } from "nanoid"

export const DAYS = [
    { key: 'sunday', label: 'Domingo' },
    { key: 'monday', label: 'Lunes' },
    { key: 'tuesday', label: 'Martes' },
    { key: 'wednesday', label: 'Miércoles' },
    { key: 'thursday', label: 'Jueves' },
    { key: 'friday', label: 'Viernes' },
    { key: 'saturday', label: 'Sábado' },
];

export function calculateEndTime(startTime: string, duration: number): string {
    const [hours, minutes] = startTime.split(':').map(Number);
    const date = new Date(2025, 0, 1, hours, minutes);
    date.setMinutes(date.getMinutes() + duration);
    return format(date, 'HH:mm');
}

export function hasOverlap(start1: string, end1: string, start2: string, end2: string): boolean {
    return start1 < end2 && end1 > start2;
}

export function translate({ component, value }: { component: string; value: string }) {
    if (value === 'error') return 'Error obteniendo estado'
    const dictionary: Record<string, Record<string, string>> = {
        status: {
            pending: 'Pendiente',
            confirmed: 'Confirmado',
            canceled: 'Cancelado',
            paid: 'Cobrado/Terminado',
            expired: 'Expirado'
        },
        status_toast: {
            pending: 'Reserva pendiente',
            confirmed: 'Reserva confirmada',
            canceled: 'Reserva cancelada',
            paid: 'Turno finalizado',
            expired: 'Reserva expirada'
        },
        filter: {
            all: 'Todas las reservas',
            pending: 'Reservas pendientes',
            confirmed: 'Reservas confirmadas',
            canceled: 'Reservas canceladas',
            paid: 'Reservas completadas/cobradas',
            expired: 'Reservas expiradas'
        }
    };
    return dictionary[component]?.[value] || value;
}

export function sortAppointments(appointments: Appointment[]) {
    const sortedByTimestamp = [...appointments].sort((a, b) =>
        getTimestampFromAppointment(a) - getTimestampFromAppointment(b)
    );
    let useless: Appointment[] = []
    const useful = sortedByTimestamp.filter(element => {
        if (element.status === 'pending' || element.status === 'confirmed') {
            return element
        } else {
            useless.push(element)
        }
    })
    return useful.concat(useless)
}

export const getTimestampFromAppointment = (element: any): number => {
    const [hh, mm] = element.startTime.split(':').map(Number);
    const [y, m, d] = element.date.split('-')
    const date = new Date()
    date.setFullYear(y)
    date.setMonth(m - 1)
    date.setDate(d)
    date.setHours(hh, mm, 0, 0);
    return date.getTime()
};

export function getStatus(appointments: Appointment[]) {
    let excluded = []
    let included = []

    for (const element of appointments) {
        const expired = getTimestampFromAppointment(element) < Date.now()
        if (expired) element.status = 'expired'
        if (element.status === 'canceled' || element.status == 'expired') {
            excluded.push(element)
        } else {
            included.push(element)
        }
    }
    return [excluded, included]
}

export function getHeaderInformation(url: string) {
    switch (url) {
        case '/selector': return {
            title: 'Bienvenido',
            description: 'Elegí tu servicio y horario',
        }
        case "/my-appointment": return {
            title: 'Mis Reservas',
            description: 'Historial de turnos',
        }
        case "/dashboard": return {
            title: 'Panel de Staff',
            description: `Bienvenido - sección de personal`,
        }
        default:
            return {}
    }
}

export const generateDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 0; i < 14; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        const formatted = date.toISOString().split('T')[0]; // YYYY-MM-DD
        dates.push({ formatted, day: date.getDay() });
    }
    return dates;
};

export const generateDatesMonth = () => {
    let days = []
    const date = new Date(Date.now())
    const month = date.getMonth()
    date.setDate(1)
    date.setHours(0, 0, 0, 0)

    for (let i = 1; i <= 31; i++) {
        const formatted = date.toISOString().split('T')[0]; // YYYY-MM-DD
        days.push({
            id: nanoid(),
            i: i,
            qt: 0,
            date: formatted
        })
        date.setDate(date.getDate() + 1)
        if (date.getMonth() != month) break;
    }

    return days
}

export const formatDisplay = (dateStr: string, type: 'short' | 'long' | 'day' = 'short', l?: boolean) => {
    const [yy, mm, dd] = dateStr.split('-').map(Number)
    const date = new Date();
    date.setFullYear(yy)
    date.setMonth(mm - 1)
    date.setDate(dd)
    if (type == 'day') return date.toLocaleDateString(!l ? 'es-AR' : 'en', { weekday: 'long' });
    return date.toLocaleDateString(!l ? 'es-AR' : 'en', {
        weekday: type,
        day: 'numeric',
        month: type,
    });
};
