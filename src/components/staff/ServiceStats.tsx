import LineGraph from "../ui/LineGraph"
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
    const [qtServices, setQtServices] = useState<Record<string, InterfaceGraph>>()
    const [qtDays, setQtDays] = useState<Record<string, InterfaceGraph>>()
    const [services, setServices] = useState<Service[]>([])

    const getServices = async () => {
        const services = await apiFetch('/api/servicestats/services')
        setServices(services)
    }
    const getReservations = async () => {
        const allAppointments = await apiFetch('/api/servicestats/appointments')
        setAppointments(allAppointments)
        console.log(appointments)
    }

    useEffect(() => {
        if (appointments.length) {
            const qtServices = appointments.slice().reduce((acc: Record<string, InterfaceGraph>, element) => {
                if (element.serviceId in acc) {
                    acc[element.serviceId].quantity = acc[element.serviceId].quantity + 1
                } else {
                    acc[element.serviceId] = { name: element.serviceName, quantity: 1 }
                }
                return acc
            }, {})
            setQtServices(qtServices)

            const qtDays = appointments.slice().reduce((acc: Record<string, InterfaceGraph>, element) => {
                const day = formatDisplay(element.date, 'day', true).toLowerCase()
                console.log(day)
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
            setQtDays(qtDays)
        }
    }, [appointments])

    return <>
        <h2>Estadísticas</h2>
        <div className="card">
            <p>Servicios totales: {services.length}</p>
            <p>Reservas totales: {appointments.length}</p>
        </div>
        <button onClick={getServices}>hc</button>
        <button onClick={() => {
            const result: Record<string, InterfaceGraph> = {}
            const date = new Date()
            for (let i = 0; i <= 6; i++) {
                const r = date.toLocaleDateString('en', { weekday: 'long' }).toLowerCase()
                result[r] = { name: formatDisplay(date.toISOString().split('T')[0], 'day'), quantity: 0 }
                date.setDate(date.getDate() + 1)
            }
            console.log(result)
        }}>logro</button>
        <button onClick={() => { appointments.length < 1 ? getReservations() : setAppointments([]) }}>ht</button>
        {
            qtServices && <LineGraph values={Object.values(qtServices!)} />
        }
        {
            qtDays && <LineGraph values={Object.values(qtDays!)} />
        }

    </>
}

[
    {
        "_id": "6ad948607e6b8beb98f8d2c8",
        "clientId": "19a1826a-7e8b-4b84-9ea7-834768582e46",
        "serviceId": "6a87506a20c4328050810a14",
        "serviceName": "Reacondicionado de barba",
        "staffId": "6abd823f85b1eab0fbf48f61",
        "staffName": "Leff Saint - American Megatrends",
        "date": "2026-10-28",
        "startTime": "08:45",
        "endTime": "09:30",
        "clientName": "ea0983a3b2ac7728a3c9b61e403f4b8de9165f2632c1b51fd61a24747b20fcb5038c56b2720261e9ceb498b411d344c24281e8b9df304dbb11cc099b6e1f5520fee53b36f2b2675ec92b7c6d37c2da40db98e0a1bbb43e221871a4a25e85d8037034f608c3b0a03f8cbf365adc99",
        "clientPhone": "963de671de02c0aa5bd8a614706922007c3fbebb7575c9f435978b7a26d89e2a2645861cbc7dc5c6ce70058f8648439133643e21337eaf5375aec5199372e789d76a9a726c972706171e80cac506e4b0a58ef818a3db1fa54bf26d1dd88a4e1f3e185f367abc139a",
        "status": "confirmed",
        "createdAt": "2026-10-21T23:18:56.310Z",
        "updatedAt": "2026-10-21T23:19:14.181Z",
        "__v": 0,
        "by": {
            "name": "Leff Saint - American Megatrends",
            "role": "admin",
            "moment": "2026-10-21T23:19:14.180Z"
        }
    }
]