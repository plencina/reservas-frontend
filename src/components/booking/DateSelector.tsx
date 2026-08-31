import { useBookingStore } from '../../store/bookingStore';
import { generateDates, formatDisplay } from '../../lib/utils';

export default function DateSelector() {
    const { selectedDate, setDate } = useBookingStore();
    const dates = generateDates(); // 14 días

    return (<>
        <h3 className="t-center">Elegí la fecha</h3>
        <div className='flex wrap gap05'>
            {dates.map((date) => (
                <button
                    key={date}
                    className={`${selectedDate === date && "active"}`}
                    onClick={() => setDate(date)}
                >
                    {formatDisplay(date)}
                </button>
            ))}
        </div>
    </>);
}