import { useEffect, useState } from 'react';
import { useBookingStore } from '../../store/bookingStore';
import { apiFetch } from '../../api/client';
import { type Service } from '../../types';
import { scrollTo } from '../../lib/utils';

export default function ServiceSelector() {
    const { selectedService, setService, reset } = useBookingStore();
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


    if (loading || error) {
        return <div className="flex center w-100 ">{error ? error : loading ? 'Cargando servicios...' : ''}</div>;
    }
    const select = (service: Service) => {
        reset()
        setService(service)
        scrollTo('date')
    }
    return (
        <>
            <h3 className="text-center">Elegí el servicio</h3>
            {services.map((service) => (
                <button
                    key={service._id}
                    className={`${(selectedService?._id === service._id) && "active"}`}
                    onClick={() => select(service)}
                >
                    <h5 className="padding-b-05">{service.name}</h5>
                    <p>{service.description}</p>
                    <h3 className="padding-t-05">${service.price} - {service.duration} min</h3>
                </button>
            ))}
        </>);
}
