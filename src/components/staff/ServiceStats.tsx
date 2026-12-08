import LineGraph from "../ui/LineGraph"
import SquareGraph from "../ui/SquareGraph"
import Loading from "../ui/Loading"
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

    useEffect(() => {
        getData()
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
        },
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
    })

    const qtDates = appointments.slice().reduce((acc: Record<string, number>, element) => {
        if (element.date in acc) {
            acc[element.date] = acc[element.date] + 1
        } else {
            acc[element.date] = 1
        }
        return acc
    }, {})

    if (isLoading || error) {
        if (isLoading) return <Loading />
        if (error) return
        return <p className="flex center w-100 ">{error}</p>;
    }

    return <>
        <h2 className="padding-b-1">Estadísticas</h2>
        <div className="container-stats">
            {
                qtServices && <LineGraph title="Reservas por servicio" values={Object.values(qtServices!)} />
            }
            {
                qtDays && <LineGraph title="Reservas por día de la semana" values={Object.values(qtDays!)} />
            }
            {
                <SquareGraph title="Reservas por día del mes" values={qtDates} />
            }
            <div className="card resume">
                <h3>Resumen</h3>
                <div className="flex">
                    <p className="resume-number">{appointments.length.toString().padStart(2, '0')}</p>
                    <p>Reservas en total</p>
                </div>
                <div className="flex">
                    <p className="resume-number">{services.length.toString().padStart(2, '0')}</p>
                    <p>Servicios brindados</p>
                </div>
                <div className="flex">
                    <p className="resume-number">{'02'}</p>
                    <p>Personas en el grupo de trabajo</p>
                </div>
            </div>
        </div>
    </>
}