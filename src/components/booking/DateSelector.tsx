import { useBookingStore } from '../../store/bookingStore';
import { generateDates, formatDisplay } from '../../lib/utils';
import { useState, useEffect, useRef } from "react"
import { apiFetch } from "../../api/client"

export default function DateSelector({ hll }: { hll: number }) {
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(false)
    const { selectedDate, setDate, setStaff, setTime, setFormData } = useBookingStore();
    const [workingDates, setWorkingDates] = useState<string[]>([])
    const allDates = generateDates(); // 14 días  
    const ref = useRef<HTMLHeadingElement>(null)

    useEffect(() => {
        if (ref.current) {
            ref.current.scrollIntoView({ behavior: 'smooth' })
        }
    }, [ref.current, hll])

    const select = (date: string) => {
        setDate(date)
        setStaff(null)
        setTime(null)
        setFormData({ clientName: '', clientPhone: '' })
    }

    useEffect(() => {
        const update = async () => {
            try {
                const result: string[] = []
                const configurationObject = await apiFetch('/api/config')
                for (let element of allDates) {
                    const workday = configurationObject.defaultSchedule.workingDays.includes(element.day)
                    if (workday) result.push(element.formatted)
                }
                setWorkingDates(result)
            } catch (e: any) {
                setError(e || e.message || 'Error obteniendo los días laborales')
            } finally {
                setIsLoading(false)
            }
        }
        update()
    }, [])

    if (isLoading || error) {
        return <div className="flex center w-100 "><p>{error ? error : isLoading ? 'Cargando configuración...' : ''}</p>
        </div>;
    }
    return (<>
        <h3 ref={ref} className="text-center padding-t-1 padding-b-1" id="date">Elegí la fecha</h3>
        <div className='flex wrap gap-05'>
            {workingDates.map((date) => (
                <button
                    key={date}
                    className={`${selectedDate === date && "active"}`}
                    onClick={() => select(date)}
                >
                    {formatDisplay(date)}
                </button>
            ))}
        </div>
    </>);
}