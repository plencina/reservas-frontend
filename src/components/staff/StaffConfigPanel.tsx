import { apiFetch } from '../../api/client';
import { useToast } from '../../hooks/useToast';
import { useState, useEffect } from "react"
import Loading from '../ui/Loading';
import Changes from '../ui/Changes';

//import { type Configuration } from '../../types';

export default function ConfigPanel() {
    const [error, setError] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState<boolean>(false)
    const [systemStatus, setSystemStatus] = useState('cargando datos')
    const [timezone, setTimezone] = useState('America/Argentina/Buenos_Aires')
    const [changes, setChanges] = useState<boolean>(false)
    const [defaultSchedule, setDefaultSchedule] = useState({
        workingDays: [1, 2, 3, 4, 5], // 1: Lunes, 5: Viernes
        startMorning: "08:00",
        endMorning: "13:00",
        startAfternoon: "17:00",
        endAfternoon: "21:00",
    })
    const { addToast } = useToast()
    const days = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado']

    const getConfig = async () => {
        setIsLoading(true)
        try {
            const data = await apiFetch('/api/config')
            setSystemStatus(data.systemStatus)
            setTimezone(data.timezone)
            setDefaultSchedule(data.defaultSchedule)
        } catch (error: any) {
            // !!! hk si no hay objeto de configuracion podria usar uno por defecto en lugar de hacer render del texto error
            // esto ni idea cuando lo leo estoy en otro tema hahaha
            setError(error.message || 'Error obteniendo la configuración')
            console.error(error)
            addToast(error.message || 'Error al cargar configuración', 'error');
        } finally {
            setIsLoading(false)
        }
    }


    useEffect(() => {
        getConfig()
    }, [])

    const saveConfig = async () => {
        try {
            console.log(systemStatus)
            await apiFetch('/api/config', {
                method: 'PUT',
                body: JSON.stringify({ systemStatus, timezone, defaultSchedule })
            })
            addToast('Guardado con éxito', 'success')
        } catch (e: any) {
            console.error(e)
            addToast(e || 'Error guardando configuración', 'error')
        } finally {
            setChanges(false)
            setIsLoading(false)
        }
    }

    // agregar el model ErrorLog y definir en que parte es buena practica usar esto

    const toggleDay = (weekDay: number) => {
        setChanges(true)
        if (!defaultSchedule.workingDays.includes(weekDay)) {
            setDefaultSchedule({ ...defaultSchedule, workingDays: [...defaultSchedule.workingDays, weekDay].sort() })
        } else {
            setDefaultSchedule({ ...defaultSchedule, workingDays: defaultSchedule.workingDays.filter(e => e !== weekDay) })
        }
    }

    if (isLoading || error) {
        if (isLoading) return <Loading />
        if (error) return
        return <p className="flex center w-100 ">{error}</p>;
    }

    const toggleServiceStatus = async () => {
        setSystemStatus(systemStatus === 'active' ? 'inactive' : 'active')
        setChanges(true)
    }

    const inputEvent = (key: string, value: string) => {
        setDefaultSchedule({ ...defaultSchedule, [key]: value })
        setChanges(true)
    }

    const color = systemStatus === 'inactive' ? 'red' : systemStatus === 'active' ? 'green' : 'black'

    return <>
        {changes && <Changes />}
        <h2 className='padding-b-1'>Configuración General</h2>
        <div className='flex wrap gap-05'>
            <div className='card config-state'>
                <h3>Estado</h3>
                <div className="flex gap-05 align-center">
                    <p style={{ color }}>{systemStatus === 'active' ? 'Activo' :
                        systemStatus === 'inactive' ? 'Inactivo' :
                            systemStatus === 'maintenance' ? 'En mantenimiento' : 'Error'}</p>
                </div>
                <p style={{ color }}>{
                    systemStatus === 'active' ? 'El servicio está funcionando con normalidad, cualquier cliente puede hacer reservas' :
                        systemStatus === 'inactive' ? 'El servicio está desactivado, ningún cliente puede hacer reservas (esto no elimina las reservas existentes)' :
                            systemStatus === 'maintenance' ? 'El servicio está en mantenimiento, no se pueden hacer reservas' : 'Error'}</p>
                <button onClick={toggleServiceStatus}
                    className='margin-t-1'>{systemStatus === 'active' ? 'Desactivar' : 'Activar'}</button>
            </div>
            <div className='card gap-05 flex'>
                <h3>Días laborales</h3>
                <div className='flex wrap gap-05'>
                    {days.map((day, index) => <button
                        onClick={() => toggleDay(index)}
                        className={`${defaultSchedule.workingDays.includes(index) && 'selected'} btnp`}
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
                    onChange={(e) => inputEvent('startMorning', e.target.value)}
                />
                <p>Horario de fin (mañana)</p>
                <input
                    type='time'
                    value={defaultSchedule.endMorning}
                    onChange={(e) => inputEvent('endMorning', e.target.value)}
                />
                <p>Horario de inicio (tarde/noche)</p>
                <input
                    type='time'
                    value={defaultSchedule.startAfternoon}
                    onChange={(e) => inputEvent('startAfternoon', e.target.value)}
                />
                <p>Horario de fin (tarde/noche)</p>
                <input
                    type='time'
                    value={defaultSchedule.endAfternoon}
                    onChange={(e) => inputEvent('endAfternoon', e.target.value)}
                />
            </div>
        </div>
        <button onClick={saveConfig}>Guardar configuración</button>
    </>
}