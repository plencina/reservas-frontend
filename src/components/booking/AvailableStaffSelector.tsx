import { useBookingStore } from '../../store/bookingStore';
import { useAvailability } from '../../hooks/useAvailability';
import { type Staff } from '../../types';
import { scrollTo } from '../../lib/utils';

export default function AvailableStaffSelector() {
    const { selectedDate, selectedService, selectedTime, setStaff, setTime, setFormData } = useBookingStore();
    const { availableStaff, loading, error, refetch } = useAvailability(selectedDate!, selectedService?._id!, selectedService?.duration!);

    const select = (staff: Staff, time: string) => {
        setStaff(staff);
        setTime(time);
        setFormData({ clientName: '', clientPhone: '' })
        scrollTo('form')
    }

    if (loading) return <p>Cargando disponibilidad...</p>

    if (error) {
        return (
            <div className="flex center column gap-05 w-100">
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
            <h3 className="text-center padding-t-1 padding-b-1" id="appointment">Elegí profesional y horario</h3>
            {availableStaff.map((staff) => (
                <div key={staff._id} className="w-100">
                    <p>{staff.name}</p>
                    <p className="padding-b-1">Horarios disponibles:</p>
                    <div className="flex wrap gap-05">
                        {staff.availableSlots?.map((slot: any) => (
                            <button
                                key={slot}
                                className={`${selectedTime === slot && "slotActive"}`}
                                onClick={() => select(staff, slot)}
                            > {slot}
                            </button>
                        ))}
                    </div>

                </div>
            ))}
        </>
    );
}