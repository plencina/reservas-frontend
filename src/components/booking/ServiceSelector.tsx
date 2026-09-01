import { useEffect, useState } from 'react';
import { useBookingStore } from '../../store/bookingStore';
import { apiFetch } from '../../api/client';
import { type Service } from '../../types';

export default function ServiceSelector() {
    const { selectedService, setService } = useBookingStore();
    const [services, setServices] = useState<Service[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const loadServices = async () => {
            try {
                setLoading(true);
                const data = await apiFetch('/api/services');
                setServices(data);
            } catch (err: any) {
                setError(err.message || 'Error al cargar servicios');
            } finally {
                setLoading(false);
            }
        };

        loadServices();
    }, []);

    if (loading) {
        return <div className="container">Cargando servicios...</div>;
    }

    if (error) {
        return <div className="container">{error}</div>;
    }

    return (
        <>
            <h3 className="text-center">Elegí el servicio</h3>
            {services.map((service) => (
                <button
                    key={service._id}
                    className={`${(selectedService?._id === service._id) && "active"}`}
                    onClick={() => setService(service)}
                >
                    <h5 className="padding-b-05">{service.name}</h5>
                    <p>{service.description}</p>
                    <h3 className="padding-t-1">${service.price} - {service.duration} min</h3>
                </button>
            ))}
        </>);
}   