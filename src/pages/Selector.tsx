import { useEffect } from 'react';
import { useBookingStore } from '../store/bookingStore';
import ServiceSelector from '../components/booking/ServiceSelector';
import DateSelector from '../components/booking/DateSelector';
import AvailableStaffSelector from '../components/booking/AvailableStaffSelector';
import ClientForm from '../components/booking/ClientForm';

export default function Selector() {
    const { selectedService, selectedDate, selectedStaff, selectedTime } = useBookingStore();

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }, []);

    return (
        <div className="container responsive flex column gap05">
            <ServiceSelector />

            {selectedService && <DateSelector />}

            {selectedService && selectedDate && (
                <AvailableStaffSelector />
            )}

            {selectedService && selectedDate && selectedStaff && selectedTime && (
                <ClientForm />
            )}
        </div>
    );
}