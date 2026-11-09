import { useEffect, useState, useRef } from 'react';
import { useBookingStore } from '../../store/bookingStore';
import { apiFetch } from '../../api/client';
import { type Service } from '../../types';

export default function ServiceSelector() {
    const { selectedService, setService, reset } = useBookingStore();
    const [services, setServices] = useState<Service[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const ref = useRef<HTMLHeadingElement>(null)

    useEffect(() => {
        if (ref.current) {
            window.scrollTo({ top: (ref.current.offsetTop - 16 * 4), behavior: 'smooth' })
        }
    }, [ref])

    useEffect(() => {
        const loadServices = async () => {
            try {
                setIsLoading(true);
                const data = await apiFetch('/api/services');
                setServices(data);
            } catch (err: any) {
                setError(err.message || 'Error al cargar servicios');
            } finally {
                setIsLoading(false);
            }
        };

        loadServices();
    }, []);

    if (isLoading || error) {
        return <div className="flex center w-100 "><p>{error ? error : isLoading ? 'Cargando servicios...' : ''}</p></div>;
    }
    const select = (service: Service) => {
        reset()
        setService(service)
    }
    return (
        <>
            <h3 ref={ref} className="text-center">Elegí el servicio</h3>
            {services.map((service) => (
                <div key={service._id} className="service-selector flex column center gap-05 padding-t-1">
                    <h5 className="padding-b-05">{service.name}</h5>
                    <p className="text-center">{service.description}</p>
                    <p className="padding-t-05"></p>
                    <button
                        className={`${(selectedService?._id === service._id) && "active"}`}
                        onClick={() => select(service)}
                    >
                        <strong>${service.price} - {service.duration} min</strong>
                    </button>
                </div>
            ))}
        </>);
}
