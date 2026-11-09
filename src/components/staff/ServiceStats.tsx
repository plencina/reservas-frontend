import LineGraph from "../ui/LineGraph"
import SquareGraph from "../ui/SquareGraph"
import { useState, useEffect } from "react"
import { apiFetch } from "../../api/client"
import { type Appointment, type Service } from "../../types"
import { formatDisplay } from "../../lib/utils"

interface InterfaceGraph {
    name: string
    quantity: number
}

export default function ServiceStats() {
    const [appointments, setAppointments] = useState<Appointment[]>([])
    const [services, setServices] = useState<Service[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState(false)

    useEffect(() => {
        const getData = async () => {
            try {
                setIsLoading(true)
                const [services, reservations] = await Promise.all([
                    apiFetch('/api/servicestats/services'),
                    apiFetch('/api/servicestats/appointments')])
                setServices(services)
                setAppointments(reservations)
            } catch (err: any) {
                setError(err.message || 'Error al cargar servicios');
            } finally {
                setIsLoading(false)
            }
        }
        getData()
        return () => {
            setAppointments([])
            setServices([])
        }
    }, [])

    const qtServices = appointments.slice().reduce((acc: Record<string, InterfaceGraph>, element) => {
        if (element.serviceId in acc) {
            acc[element.serviceId].quantity = acc[element.serviceId].quantity + 1
        } else {
            acc[element.serviceId] = { name: element.serviceName, quantity: 1 }
        }
        return acc
    }, {})

    const qtDays = appointments.slice().reduce((acc: Record<string, InterfaceGraph>, element) => {
        const day = formatDisplay(element.date, 'day', true).toLowerCase()
        acc[day].quantity = acc[day].quantity + 1
        return acc
    }, {
        "thursday": {
            "name": "jueves",
            "quantity": 0
        },
        "friday": {
            "name": "viernes",
            "quantity": 0
        },
        "saturday": {
            "name": "sábado",
            "quantity": 0
        },
        "sunday": {
            "name": "domingo",
            "quantity": 0
        },
        "monday": {
            "name": "lunes",
            "quantity": 0
        },
        "tuesday": {
            "name": "martes",
            "quantity": 0
        },
        "wednesday": {
            "name": "miércoles",
            "quantity": 0
        }
    })


    if (isLoading || error) {
        return <div className="flex center w-100 "><p>{error ? error : isLoading ? 'Cargando servicios...' : ''}</p></div>;
    }

    return <>
        <h2>Estadísticas</h2>
        <button onClick={() => {
            console.log(Object.values(qtServices))
            console.log(Object.values(qtDays))
        }}>info</button>
        <div className="card stats">
            <p>Servicios totales: {services.length}</p>
            <p>Reservas totales: {appointments.length}</p>
        </div>
        {
            qtServices && <LineGraph title="Reservas por servicio" values={Object.values(qtServices!)} />
        }
        {
            qtDays && <LineGraph title="Reservas por día de la semana" values={Object.values(qtDays!)} />
        }
        <SquareGraph />

    </>
}