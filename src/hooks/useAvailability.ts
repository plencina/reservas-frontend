import { useState, useEffect, useCallback } from 'react';
import { type Staff } from '../types';
import { apiFetch } from '../api/client';

interface UseAvailabilityReturn {
    availableStaff: Staff[];
    isLoading: boolean;
    error: string | null;
    refetch: () => void;
}

export function useAvailability(date: string, serviceId: string, duration: number): UseAvailabilityReturn {
    const [availableStaff, setAvailableStaff] = useState<Staff[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchAvailability = useCallback(async () => {
        if (!date || !serviceId || duration <= 0) {
            setAvailableStaff([]);
            setError(null);
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            const data = await apiFetch(
                `/api/staff/availability?date=${date}&duration=${duration}&serviceId=${serviceId}`
            );
            setAvailableStaff(data);
        } catch (err: any) {
            console.error(err);
            setError(err.message || 'No se pudo cargar la disponibilidad');
            setAvailableStaff([]);
        } finally {
            setIsLoading(false);
        }
    }, [date, serviceId, duration]);

    useEffect(() => {
        fetchAvailability();
    }, [fetchAvailability]);

    return {
        availableStaff,
        isLoading,
        error,
        refetch: fetchAvailability,
    };
}