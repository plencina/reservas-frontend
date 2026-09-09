// lib/utils.ts
import { type Appointment } from '../types';
import { format } from 'date-fns';

export const DAYS = [
    { key: 'monday', label: 'Lunes' },
    { key: 'tuesday', label: 'Martes' },
    { key: 'wednesday', label: 'Miércoles' },
    { key: 'thursday', label: 'Jueves' },
    { key: 'friday', label: 'Viernes' },
    { key: 'saturday', label: 'Sábado' },
    { key: 'sunday', label: 'Domingo' },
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
    const dictionary: Record<string, Record<string, string>> = {
        status: {
            pending: 'Pendiente',
            confirmed: 'Confirmado',
            canceled: 'Cancelado',
            paid: 'Cobrado/Terminado',
            expired: 'Expirado'
        },
        status_toast: {
            pending: 'Su reserva está pendiente',
            confirmed: 'Su reserva fué confirmada',
            canceled: 'Reserva cancelada',
            paid: 'Turno finalizado',
            expired: 'Su reserva expiró'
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
    return [...appointments].sort((a, b) =>
        getTimestampFromAppointment(a) - getTimestampFromAppointment(b)
    );
}

export const getTimestampFromAppointment = (element: Appointment): number => {
    const [hh, mm] = element.startTime.split(':').map(Number)
    return new Date(element.date).setHours(hh, mm, 0, 0)
}

export function parseDate(time: string) {
    const date = new Date(time)
    return date.toLocaleDateString('es-AR', {
        month: 'long',
        day: 'numeric',
    })
}

export function getStatus(appointments: Appointment[]) {
    let excluded = []
    let included = []

    for (const element of appointments) {
        if (getTimestampFromAppointment(element) < Date.now()) {
            element.status = 'expired'
            excluded.push(element)
        } else if (element.status === 'canceled') {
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
            title: 'bienvenido',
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
    const dates: string[] = [];
    const today = new Date();

    for (let i = 0; i < 14; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() + i);
        const formatted = date.toISOString().split('T')[0]; // YYYY-MM-DD
        dates.push(formatted);
    }
    return dates;
};

export const formatDisplay = (dateStr: string) => {
    const date = new Date(dateStr + 'T12:00:00');
    return date.toLocaleDateString('es-AR', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
    });
};

export const getLegibleDate = (app: Appointment) => {
    const months = [
        'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
        'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
    ];
    const [, month, day] = app.date.split('-');
    return `${getDayName(app.date)}, ${Number(day)} de ${months[Number(month) - 1]}`
}

export function getDayName(dateStr: string): string {
    const [_, mm, dd] = dateStr.split('-').map(Number)
    const date = new Date(2025, 1, 1);
    date.setMonth(mm)
    date.setDate(dd)
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const result = DAYS.filter(element => element.key == days[date.getDay() - 1])
    if (!result.length) return 'Error interpretando el día'
    return result[0].label;
}