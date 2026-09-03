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

    const staffId = currentStaff?.id || currentStaff?._id;

    useEffect(() => {
        if (!staffId) return;

        const loadSchedule = async () => {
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

    const resetSchedule = (key: string, dayPeriod: string) => {
        updateDay(key, `start${dayPeriod}`, dayPeriod == "Morning" ? "08:00" : "17:00")
        updateDay(key, `end${dayPeriod}`, dayPeriod == "Morning" ? "13:00" : "21:00")
    }
    return (<>
        <button
            onClick={() => console.log(schedule)}
        >ok</button>
        <h2 className="padding-b-1">Horas</h2>
        <div className="flex wrap gap-05">
            {DAYS.map(({ key, label }) => {
                const day = schedule[key] || {};
                return (
                    <div key={key} className="card">
                        <h3>{label}</h3>
                        <p>Mañana</p>
                        <div className="flex between">
                            <p>Inicio</p>
                            <p>Final</p>
                        </div>
                        <div className="flex between">
                            <input
                                type="time"
                                value={day.startMorning || ''}
                                onChange={(e) => updateDay(key, 'startMorning', e.target.value)}
                            />
                            <div
                                className="icon flex center"
                                onClick={() => resetSchedule(key, 'Morning')}>
                                <LuTimerReset />
                            </div>
                            <input
                                type="time"
                                value={day.endMorning || ''}
                                onChange={(e) => updateDay(key, 'endMorning', e.target.value)}
                            />
                        </div>
                        <p className='padding-t-1'>Tarde/noche</p>
                        <div>
                            <div className="flex between">
                                <p>Inicio</p>
                                <p>Final</p>
                            </div>
                            <div className="flex between">
                                <input
                                    type="time"
                                    value={day.startAfternoon || ''}
                                    onChange={(e) => updateDay(key, 'startAfternoon', e.target.value)}
                                />
                                <div
                                    className="icon flex center"
                                    onClick={() => resetSchedule(key, 'Afternoon')}>
                                    <LuTimerReset />
                                </div>
                                <input
                                    type="time"
                                    value={day.endAfternoon || ''}
                                    onChange={(e) => updateDay(key, 'endAfternoon', e.target.value)}
                                />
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