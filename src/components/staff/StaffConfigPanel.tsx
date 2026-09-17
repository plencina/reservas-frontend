import { apiFetch } from '../../api/client';
import { useToast } from '../../hooks/useToast';
import { useState, useEffect } from "react"
import { type Configuration } from '../../types';


export default function ConfigPanel() {
    const [error, setError] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState<boolean>(false)
    const [systemStatus, setSystemStatus] = useState('active')
    const [timezone, setTimezone] = useState('America/Argentina/Buenos_Aires')
    const [defaultSchedule, setDefaultSchedule] = useState({
        workingDays: [1, 2, 3, 4, 5], // 1: Lunes, 5: Viernes
        startMorning: "08:00",
        endMorning: "13:00",
        startAfternoon: "17:00",
        endAfternoon: "21:00",
    })
    const { addToast } = useToast()
    const days = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']

    const saveConfig = async () => {
        try {
            const response = await apiFetch('/api/staff/config', {
                method: 'POST',
                body: JSON.stringify({ systemStatus, timezone, defaultSchedule })
            })
            if (response.success) {
                addToast('Guardado con éxito', 'success')
            } else {
                throw 'Error guardando configuración'
            }

        } catch (e: any) {
            console.error(e)
            addToast(e || 'Error guardando configuración', 'error')
            setError(e || 'Error guardando la configuración')
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        const getConfig = async () => {
            setIsLoading(true)
            try {
                const data = await apiFetch('/api/staff/config', {
                    method: 'POST',
                    body: JSON.stringify({ systemStatus, timezone, defaultSchedule })
                })
                if (data.success) {
                    setSystemStatus(data.systemStatus)
                    setTimezone(data.timezone)
                    setDefaultSchedule(data.defaultSchedule)
                } else {
                    console.log(data)
                    throw 'Error obteniendo datos'
                }
            } catch (e: any) {
                console.error(e)
                addToast(e || 'Error obteniendo datos de configuración', 'error')
            } finally {
                // loading false
            }
        }
        getConfig()
    }, [])


    // revisar bien esto y definir con el endpoint
    // agregar el model ErrorLog y definir en que parte es buena practica usar esto
    // observar que el backend tiene la voluntad de presentar los datos que recibe

    if (isLoading || error) {
        return <div className="flex center w-100 "><p>{error ? error : isLoading ? 'Cargando configuración...' : ''}</p>
        </div>;
    }
    return <>
        <h2 className='padding-b-1'>Configuración General</h2>
        <div className='card'>
            <h3>Estado</h3>
            <p>{systemStatus === 'active' ? 'activo' : 'error'}</p>
        </div>
        <div className='card gap-05 flex'>
            <h3>Días laborales</h3>
            <div className='flex wrap gap-05'>
                {days.map((day, index) => <button
                    className={defaultSchedule.workingDays.indexOf(index) ? 'selected' : ''}
                    key={index + 20}>
                    {day}
                </button>)}
            </div>
        </div>
        <div className="card flex column gap-05">
            <h3>Horarios por defecto</h3>
            <p>Horario de inicio (mañana)</p>
            <input
                type='time'
                value={defaultSchedule.startMorning}
                onChange={(e) => setDefaultSchedule({ ...defaultSchedule, startMorning: e.target.value })}
            />
            <p>Horario de fin (mañana)</p>
            <input
                type='time'
                value={defaultSchedule.endMorning}
                onChange={(e) => setDefaultSchedule({ ...defaultSchedule, endMorning: e.target.value })}
            />
            <p>Horario de inicio (tarde/noche)</p>
            <input
                type='time'
                value={defaultSchedule.startAfternoon}
                onChange={(e) => setDefaultSchedule({ ...defaultSchedule, startAfternoon: e.target.value })}
            />
            <p>Horario de fin (tarde/noche)</p>
            <input
                type='time'
                value={defaultSchedule.endAfternoon}
                onChange={(e) => setDefaultSchedule({ ...defaultSchedule, endAfternoon: e.target.value })}
            />
        </div >
        <button onClick={saveConfig}>Guardar configuración</button>
    </>
}