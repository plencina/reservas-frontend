import { useBookingStore } from '../../store/bookingStore';
import { generateDates, formatDisplay } from '../../lib/utils';
import { useEffect, useRef } from "react"

export default function DateSelector() {
    const { selectedDate, setDate, setStaff, setTime, setFormData } = useBookingStore();
    const dates = generateDates(); // 14 días 
    const ref = useRef<HTMLHeadingElement>(null)

    useEffect(() => {
        if (ref.current) { ref.current.scrollIntoView({ behavior: 'smooth' }) }
    }, [ref])

    const select = (date: string) => {
        setDate(date)
        setStaff(null)
        setTime(null)
        setFormData({ clientName: '', clientPhone: '' })
    }

    return (<>
        <h3 ref={ref} className="text-center padding-t-1 padding-b-1" id="date">Elegí la fecha</h3>
        <div className='flex wrap gap-05'>
            {dates.map((date) => (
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