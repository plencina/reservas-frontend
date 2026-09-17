// types/index.ts
export interface Service {
    _id: string;
    name: string;
    description?: string;
    price: number;
    duration: number;
}

export interface Staff {
    _id: string;
    name: string;
    username?: string;
    role: 'admin' | 'empleado';
    defaultSchedule?: Record<string, any>;
    servicesProvided?: Service[];
    availableSlots?: string[];
}

export interface Appointment {
    _id?: string;
    serviceId: string;
    serviceName: string;
    staffId: string;
    staffName: string;
    date: string;
    startTime: string;
    endTime?: string;
    clientName: string;
    clientPhone: string;
    status: 'pending' | 'confirmed' | 'canceled' | 'paid' | 'expired' | 'error';
    createdAt?: Date;
    by?: {
        name?: string;
        role?: string;
        moment?: Date;
    };
}

export interface BookingForm {
    clientName: string;
    clientPhone: string;
}

export interface BookingState {
    selectedService: Service | null;
    selectedDate: string | null;
    selectedStaff: Staff | null;
    selectedTime: string | null;
    formData: BookingForm;

    setService: (service: Service | null) => void;
    setDate: (date: string | null) => void;
    setStaff: (staff: Staff | null) => void;
    setTime: (time: string | null) => void;
    setFormData: (data: Partial<BookingForm>) => void;
    reset: () => void;

}

export interface Configuration {
    // Configuración general del sistema
    systemStatus: 'active' | 'maintenance',
    timezone: string,
    // Horarios y reglas de turnos
    defaultSchedule: {
        workingDays: number[], // 0 domingo, 1 lunes, 2 martes, 3 miercoles, 4 jueves, 5 viernes, 6 sabado
        startMorning: string,
        endMorning: string,
        startAfternoon: string,
        endAfternoon: string,
    }
}

/*
export interface ErrorLog {
    route: string,
    method: string,
    message: string,
    timestamp: Date,
}
*/