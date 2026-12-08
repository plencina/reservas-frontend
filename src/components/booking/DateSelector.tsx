import { useBookingStore } from '../../store/bookingStore';
import { generateDates, formatDisplay } from '../../lib/utils';
import { useState, useEffect, useRef } from "react"
import { apiFetch } from "../../api/client"
import Loading from '../ui/Loading';

interface _ {
    formatted: string
    day: number
}

export default function DateSelector({ hll }: { hll: number }) {
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(false)
    const { selectedDate, setDate, setStaff, setTime, setFormData } = useBookingStore();
    const [workingDates, setWorkingDates] = useState<string[]>([])
    const [inactive, setInactive] = useState<boolean>(false)
    const ref = useRef<HTMLHeadingElement>(null)

    useEffect(() => {
        getConfig()
        if (ref.current) {
            window.scrollTo({ top: (ref.current.offsetTop - 16 * 4), behavior: 'smooth' })
        }
    }, [ref.current, hll])

    const select = (date: string) => {
        setDate(date)
        setStaff(null)
        setTime(null)
        setFormData({ clientName: '', clientPhone: '' })
    }

    const filterDays = (workingDays: number[], dates: _[]) =>
        dates.reduce((acc: string[], element) => workingDays.includes(element.day)
            ? [...acc, element.formatted]
            : acc, [])

    const getConfig = async () => {
        const dates = generateDates()
        let result: string[] = []
        try {
            const configurationObject = await apiFetch('/api/config')
            // esto esta medio feo y podría avisar si está en mantenimiento
            if (configurationObject.systemStatus === 'inactive') setInactive(true)
            result = filterDays(configurationObject.defaultSchedule.workingDays, dates)
        } catch (err: any) {
            setError(err || err.message || 'Error obteniendo los días laborales')
        } finally {
            setIsLoading(false)
            setWorkingDates(result.length > 1 ? result : dates.map(element => element.formatted))
        }
    }

    if (isLoading || error) {
        if (isLoading) return <Loading />
        if (error) return
        return <p className="flex center w-100 ">{error}</p>;
    }
    if (inactive) {
        return <p className='w-100 center red text-center padding-t-1 padding-b-1'>El servicio está inactivo</p>
    }

    return (<div className='card-test'>
        <h3 ref={ref} className="text-center padding-t-1 padding-b-1" id="date">Día seleccionado</h3>
        <div className='flex wrap gap-05'>
            {workingDates.map((date) => (
                <button
                    key={date}
                    className={`date-selector ${selectedDate === date && "active"}`}
                    onClick={() => select(date)}
                >
                    {formatDisplay(date)}
                </button>
            ))}
        </div>
    </div>);
}
