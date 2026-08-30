import { useEffect, useState } from 'react';
import { apiFetch } from '../../api/client';
import { useToast } from '../../hooks/useToast';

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
/*
const DEFAULT = {
    morning: {
        start: "08:00",
        end: "01:00"
    },
    afternoon: {
        start: "17:00",
        end: "21:00"
    }
}
    */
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
        console.log(field, value)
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

    return (<>
        <h2>Mi horario laboral</h2>
        <div className="grid">
            {DAYS.map(({ key, label }) => {
                const day = schedule[key] || {};
                return (
                    <div key={key} className="card">
                        <h3>{label}</h3>
                        <p>Horario de mañana</p>
                        <div className="flex-between">
                            <div>
                                <p>Inicio</p>
                                <input
                                    type="time"
                                    value={day.startMorning || ''}
                                    onChange={(e) => updateDay(key, 'startMorning', e.target.value)}
                                />
                            </div>
                            <div>
                                <p>Final</p>
                                <input
                                    type="time"
                                    value={day.endMorning || ''}
                                    onChange={(e) => updateDay(key, 'endMorning', e.target.value)}
                                />
                            </div>
                        </div>
                        <span>
                            <p>Horario de tarde/noche</p>
                        </span>
                        <div className="flex-between">
                            <div>
                                <p>Inicio</p>
                                <input
                                    type="time"
                                    value={day.startAfternoon || ''}
                                    onChange={(e) => updateDay(key, 'startAfternoon', e.target.value)}
                                />
                            </div>
                            <div>
                                <p>Final</p>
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