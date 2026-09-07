import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client';
import { useToast } from '../../hooks/useToast';
import { LuTimerReset } from "react-icons/lu";

interface Props {
    currentStaff: any;
}
interface Day {
    _id: string
    startMorning: string,
    endMorning: string,
    startAfternoon: string,
    endAfternoon: string,
}

const DAYS = [
    { key: 'monday', label: 'Lunes' },
    { key: 'tuesday', label: 'Martes' },
    { key: 'wednesday', label: 'Miércoles' },
    { key: 'thursday', label: 'Jueves' },
    { key: 'friday', label: 'Viernes' },
    { key: 'saturday', label: 'Sábado' },
    { key: 'sunday', label: 'Domingo' },
];

const TimeRow = ({ k, day, dayPeriod, update, reset }: {
    k: string, day: Day, dayPeriod: 'startMorning' | 'endMorning' | 'startAfternoon' | 'endAfternoon',
    update: (day: string, field: string, value: string) => void,
    reset: (key: string, dayPeriod: 'startMorning' | 'endMorning' | 'startAfternoon' | 'endAfternoon') => void
}) => <div
    key={day._id}
    className="flex between gap-05 w-100">
        <input
            type="time"
            onChange={(e) => update(k, dayPeriod, e.target.value)}
            value={day[dayPeriod] || ''}
        />
        <div
            className="icon flex center"
            onClick={() => reset(k, dayPeriod)}>
            <LuTimerReset />
        </div>
    </div >

export default function StaffSchedulePanel({ currentStaff }: Props) {
    const [schedule, setSchedule] = useState<any>({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const { addToast } = useToast();
    const staffId = currentStaff?.id || currentStaff?._id;

    useEffect(() => {
        if (!staffId) return;

        const loadSchedule = async () => {
            console.log('fetch')
            try {
                setLoading(true);
                const data = await apiFetch(`/api/staff/${staffId}/schedule`);
                setSchedule(data.defaultSchedule || data || {});
            } catch (error: any) {

                addToast(error.message || 'Error al cargar horario', 'error');
            } finally {
                setLoading(false);
            }
        };

        loadSchedule();
    }, [staffId]);

    const updateDay = (day: string, field: string, value: string) => {
        setSchedule((prev: any) => ({
            ...prev,
            [day]: {
                ...(prev[day] || {}),
                [field]: value,
            },
        }));
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            await apiFetch(`/api/staff/${staffId}/schedule`, {
                method: 'PUT',
                body: JSON.stringify({ defaultSchedule: schedule }),
            });
            addToast('Horario guardado correctamente', 'success');
        } catch (error: any) {
            addToast(error.message || 'Error al guardar horario', 'error');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="container">Cargando horario...</div>;
    }

    const resetSchedule = (key: string,
        dayPeriod: 'startMorning' | 'endMorning' | 'startAfternoon' | 'endAfternoon') => {
        const schedules = {
            startMorning: "08:00",
            endMorning: "13:00",
            startAfternoon: "13:00",
            endAfternoon: "21:00"
        }
        updateDay(key, dayPeriod, schedules[dayPeriod])
    }

    return (<>
        <h2 className="padding-b-1">Cobertura horaria</h2>
        <div className="flex wrap gap-05">
            {DAYS.map(({ key, label }) => {
                const day = schedule[key] || {};
                return (
                    <div key={key} className="card">
                        <h3>{label}</h3>
                        <p>Desde (inicio del día)</p>
                        <TimeRow
                            k={key}
                            day={day}
                            dayPeriod="startMorning"
                            update={updateDay}
                            reset={resetSchedule}
                        />
                        <p>Hasta (final de la mañana)</p>
                        <TimeRow
                            k={key}
                            day={day}
                            dayPeriod="endMorning"
                            update={updateDay}
                            reset={resetSchedule}
                        />
                        <p>Desde (inicio de la tarde/noche)</p>
                        <TimeRow
                            k={key}
                            day={day}
                            dayPeriod="startAfternoon"
                            update={updateDay}
                            reset={resetSchedule}
                        />
                        <p>Hasta (final de la tarde/noche)</p>
                        <TimeRow
                            k={key}
                            day={day}
                            dayPeriod="endAfternoon"
                            update={updateDay}
                            reset={resetSchedule}
                        />
                    </div>
                );
            })}
        </div >
        <button
            disabled={saving}
            onClick={handleSave}>
            {saving ? 'Guardando...' : 'Guardar horario'}
        </button>
    </>);
}
