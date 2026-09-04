import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client';
import { useToast } from '../../hooks/useToast';
import { LuTimerReset } from "react-icons/lu";

interface Props {
    currentStaff: any;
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

export default function StaffSchedulePanel({ currentStaff }: Props) {
    const [schedule, setSchedule] = useState<any>({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const { addToast } = useToast();

    const [h, hh] = useState('')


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

    useEffect(() => {
        console.log('schedule')
    }, [schedule])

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

    const resetSchedule = (key: string, dayPeriod: string, type: boolean) => {
        type && updateDay(key, `start${dayPeriod}`, dayPeriod == "Morning" ? "08:00" : "17:00")
        !type && updateDay(key, `end${dayPeriod}`, dayPeriod == "Morning" ? "13:00" : "21:00")
    }


    const TimeRow = ({ day, dayPeriod }:
        { day: string, dayPeriod: string }) => <div
            key={day + dayPeriod}
            className="flex between gap-05">
            <p>{day} - {dayPeriod} - {h}</p>
            <input
                type="time"
                onChange={(e) => {
                    //updateDay(day, dayPeriod, e.target.value)
                    // my bad
                    console.log(e.target.value)
                    hh(e.target.value)
                }}
                value={schedule[day][dayPeriod] || ''}
            />
            <div
                className="icon flex center"
                onClick={() => resetSchedule(day, dayPeriod.includes('s') ? 'Morning' : 'Afternoon', true)}>
                <LuTimerReset />
            </div>
        </div >

    return (<>
        <h2 className="padding-b-1">Horas</h2>
        <div className="flex wrap gap-05">
            {DAYS.map(({ key, label }) => {
                const day = schedule[key] || {};
                return (
                    <div key={key} className="card">
                        <h3>{label}</h3>
                        <p>Inicio del día</p>
                        <TimeRow day={key} dayPeriod="startMorning" />
                        <div className="flex between gap-05">
                            <input
                                type="time"
                                onChange={(e) => updateDay(key, 'startMorning', e.target.value)}
                                value={day.startMorning || ''}
                            />
                            <div
                                className="icon flex center"
                                onClick={() => resetSchedule(key, 'Morning', true)}>
                                <LuTimerReset />
                            </div>
                        </div>

                        <p>Final de la mañana</p>
                        <div className="flex between gap-05">
                            <input
                                type="time"
                                value={day.endMorning || ''}
                                onChange={(e) => updateDay(key, 'endMorning', e.target.value)}
                            />
                            <div
                                className="icon flex center"
                                onClick={() => resetSchedule(key, 'Morning', false)}>
                                <LuTimerReset />
                            </div>
                        </div>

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

/*
onChange={(e) => updateDay(key, 'startAfternoon', e.target.value)}
                                    onChange={(e) => updateDay(key, 'endAfternoon', e.target.value)}
                                    onClick={() => resetSchedule(key, 'Afternoon')}>
x

*/