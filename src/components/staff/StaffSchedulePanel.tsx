import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client';
import { useToast } from '../../hooks/useToast';
import Changes from '../ui/Changes';
import { DAYS } from '../../lib/utils';
import Loading from '../ui/Loading';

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
        <button
            className="reset"
            onClick={() => reset(k, dayPeriod)}
        >Reiniciar</button>
    </div >

export default function StaffSchedulePanel({ currentStaff }: Props) {
    const [schedule, setSchedule] = useState<any>({});
    const [isLoading, setIsLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [byDefault, setByDefault] = useState()
    const { addToast } = useToast();
    const [changes, setChanges] = useState(false)
    const staffId = currentStaff?.id || currentStaff?._id;

    const loadSchedule = async () => {
        try {
            setIsLoading(true);
            const data = await apiFetch(`/api/staff/${staffId}/schedule`);
            if (data.staffMember) {
                setSchedule(data.staffMember)
            }
            if (data.byDefault) {
                setByDefault(data.byDefault)
            }
        } catch (error: any) {
            addToast(error.message || 'Error al cargar horario', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        if (!staffId) return;
        loadSchedule();
    }, [staffId]);

    const updateDay = (day: string, field: string, value: string) => {
        setChanges(true)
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
            setChanges(false)
            addToast('Horario guardado correctamente', 'success');
        } catch (error: any) {
            addToast(error.message || 'Error al guardar horario', 'error');
        } finally {
            setSaving(false);
        }
    };

    if (isLoading) return <Loading />

    // !!! reset horario debe recibir de api pero esta plano
    const resetSchedule = (key: string,
        dayPeriod: 'startMorning' | 'endMorning' | 'startAfternoon' | 'endAfternoon') => {
        const schedules = {
            startMorning: byDefault?.[dayPeriod] || "08:00",
            endMorning: byDefault?.[dayPeriod] || "13:00",
            startAfternoon: byDefault?.[dayPeriod] || "17:00",
            endAfternoon: byDefault?.[dayPeriod] || "21:00"
        }
        updateDay(key, dayPeriod, schedules[dayPeriod])
    }

    return (<>
        {changes && <Changes />}
        <h2 className="padding-b-1">Horario laboral</h2>
        <div className="flex wrap gap-05">
            {DAYS.map(({ key, label }) => {
                const day = schedule[key] || {};
                return (
                    <div key={key} className="card flex column gap-05">
                        <h3>{label}</h3>
                        <p>Horario de inicio (mañana)</p>
                        <TimeRow
                            k={key}
                            day={day}
                            dayPeriod="startMorning"
                            update={updateDay}
                            reset={resetSchedule}
                        />
                        <p>Horario de fin (mañana)</p>
                        <TimeRow
                            k={key}
                            day={day}
                            dayPeriod="endMorning"
                            update={updateDay}
                            reset={resetSchedule}
                        />
                        <p>Horario de inicio (tarde/noche)</p>
                        <TimeRow
                            k={key}
                            day={day}
                            dayPeriod="startAfternoon"
                            update={updateDay}
                            reset={resetSchedule}
                        />
                        <p>Horario de fin (tarde/noche)</p>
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
            {saving ? 'Guardando...' : 'Guardar cambios'}
        </button>
    </>);
}
