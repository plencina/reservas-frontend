import { useBookingStore } from '../../store/bookingStore';
import { useAvailability } from '../../hooks/useAvailability';
import { format } from "date-fns"
import { type Staff } from '../../types';
import { useEffect, useRef } from "react"

export default function AvailableStaffSelector({ hll }: { hll: number }) {
    const { selectedDate, selectedService, selectedTime, setStaff, setTime, setFormData } = useBookingStore();
    const { availableStaff, isLoading, error, refetch } = useAvailability(selectedDate!, selectedService?._id!, selectedService?.duration!);

    const ref = useRef<HTMLHeadingElement>(null)

    useEffect(() => {
        if (ref.current) {
            window.scrollTo({ top: (ref.current.offsetTop - 16 * 4), behavior: 'smooth' })
        }
    }, [ref.current, hll])

    const select = (staff: Staff, time: string) => {
        setStaff(staff);
        setTime(time);
        setFormData({ clientName: '', clientPhone: '' })
    }

    if (isLoading || error) {
        return <div className="flex center w-100 "><p>{error ? error : isLoading ? 'Cargando disponibilidad...' : ''}</p>
            {error && <button onClick={refetch}>Reintentar</button>}
        </div>;
    }

    if (availableStaff.length === 0) {
        return (
            <div className="padding-1">
                <p className="text-center">No hay horarios disponibles para esta fecha.</p>
            </div>
        );
    }
    const today = new Date(Date.now())
    const minutes = today.getHours() * 60 + today.getMinutes()
    const isToday = format(today, 'yyyy-MM-dd') === selectedDate

    return (
        <div className='card-test'>
            <h3 ref={ref} className="text-center padding-t-1"
                id="appointment">Personal seleccionado</h3>
            {availableStaff.map((staff) => (
                <div key={staff._id} className="w-100">
                    <p className="padding-t-1">{staff.name}</p>
                    <p className="padding-b-1">Horarios disponibles:</p>
                    <div className="flex wrap gap-05">
                        {staff.availableSlots?.map((slot: string) => {
                            const isAfter = isToday && parseInt(slot.split(':')[0]) * 60 + parseInt(slot.split(':')[1]) < minutes
                            if (isAfter) return
                            return <button
                                key={slot}
                                className={`${selectedTime === slot && "slotActive"}`}
                                onClick={() => select(staff, slot)}
                            > {slot}
                            </button>
                        })}
                    </div>
                </div>
            ))}
        </div>
    );
}