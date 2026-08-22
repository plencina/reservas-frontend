import { useBookingStore } from '../../store/bookingStore';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../../hooks/useToast';
import { apiFetch } from '../../api/client';
import { type Appointment } from '../../types';

export default function SubmitButton() {
    const [loading, setLoading] = useState(false);
    const { addToast } = useToast();
    const navigate = useNavigate();
    const { reset,
        selectedService,
        selectedDate,
        selectedStaff,
        selectedTime,
        formData,
    } = useBookingStore()

    const handleSubmit = async () => {
        if (!selectedService || !selectedDate || !selectedStaff || !selectedTime) {
            addToast('Faltan datos de la reserva', 'error');
            return;
        }

        if (!formData.clientName.trim() || !formData.clientPhone.trim()) {
            addToast('Completá nombre y teléfono', 'error');
            return;
        }

        setLoading(true);

        try {
            const payload = {
                serviceId: selectedService._id,
                serviceName: selectedService.name,
                staffId: selectedStaff._id,
                staffName: selectedStaff.name,
                date: selectedDate,
                startTime: selectedTime,
                clientName: formData.clientName.trim(),
                clientPhone: formData.clientPhone.trim(),
                serviceDuration: selectedService.duration,
            };

            const data = await apiFetch('/api/appointments', {
                method: 'POST',
                body: JSON.stringify(payload),
            });

            if (data.success && data.appointment) {
                // Guardar en localStorage del cliente
                const saved = localStorage.getItem('appointments');
                const current: Appointment[] = saved ? JSON.parse(saved) : [];
                current.push(data.appointment);
                localStorage.setItem('appointments', JSON.stringify(current));

                addToast('¡Reserva creada con éxito!', 'success');
                reset(); // limpiar el store
                navigate('/my-appointment');
            } else {
                addToast(data.message || 'No se pudo crear la reserva', 'error');
            }
        } catch (error: any) {
            console.error(error);
            addToast(error.message || 'Error al crear la reserva', 'error');
        } finally {
            setLoading(false);
        }
    };
    return <button
        disabled={loading}
        onClick={handleSubmit}>Confirmar reserva</button>
}

/*
<div>
            <p><strong>Servicio:</strong> {selectedService?.name}</p>
            <p><strong>Fecha:</strong> {selectedDate}</p>
            <p><strong>Hora:</strong> {selectedTime}</p>
            <p><strong>Profesional:</strong> {selectedStaff?.name}</p>
        </div>
*/