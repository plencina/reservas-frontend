import { useEffect } from 'react';
import { useBookingStore } from '../../store/bookingStore';
import { useAvailability } from '../../hooks/useAvailability';
import { type Staff } from '../../types';

export default function AvailableStaffSelector() {
    const { selectedStaff, selectedDate, selectedService, selectedTime, setStaff, setTime } = useBookingStore();
    const { availableStaff, loading, error, refetch } = useAvailability(selectedDate!, selectedService?._id!, selectedService?.duration!);

    const select = (staff: Staff, time: string) => {
        setStaff(staff);
        setTime(time);
    }

    if (loading) return <p>Cargando disponibilidad...</p>

    if (error) {
        return (
            <div>
                <p>{error}</p>
                <button onClick={refetch}>
                    Reintentar
                </button>
            </div>
        );
    }

    if (availableStaff.length === 0) {
        return (
            <div>
                <p>No hay horarios disponibles para esta fecha.</p>
            </div>
        );
    }

    return (
        <>
            <h3>Elegí profesional y horario</h3>
            {availableStaff.map((staff) => (
                <div className="staff-selector" key={staff._id}>
                    <p>{staff.name}</p>
                    <p>Horarios disponibles:</p>
                    <div className="flex-center">
                        {staff.availableSlots?.map((slot: any) => (
                            <button
                                key={slot}
                                className={`${selectedTime === slot && "slotActive"}`}
                                onClick={() => select(staff, slot)}
                            >
                                {slot}
                            </button>
                        ))}
                    </div>

                </div>
            ))}
        </>
    );
}