// lib/utils.ts
import { type Appointment } from '../types';
import { format } from 'date-fns';

export function calculateEndTime(startTime: string, duration: number): string {
    const [hours, minutes] = startTime.split(':').map(Number);
    const date = new Date(2025, 0, 1, hours, minutes);
    date.setMinutes(date.getMinutes() + duration);
    return format(date, 'HH:mm');
}

export function getDayName(dateStr: string): string {
    const date = new Date(dateStr);
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    return days[date.getDay()];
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

export function sortAppointments(appointments: any[]) {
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
    let expired = []
    let pending = []
    for (const element of appointments) {
        const positive = element.status === 'canceled' || getTimestampFromAppointment(element) < Date.now()
        if (positive) {
            element.status = 'expired'
            expired.push(element)
        } else { pending.push(element) }
    }
    return [expired, pending]
}

export function getHeaderInformation(url: string) {
    switch (url) {
        case '/selector': return {
            title: 'Reservar Turno',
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

export const scrollTo = (id: string) => {
    try {
        const timeOutId = setTimeout(() => {
            console.log('dentro del timeOut, inicio de la función')
            const element = document.getElementById(id)
            element && element.scrollIntoView({ behavior: 'smooth' })
            console.log(element)
            clearTimeout(timeOutId)
            console.log('fin de la función')
        }, 500)
    } catch (error) {
        console.log('error por try/catch')
        console.log(error)
    }

}