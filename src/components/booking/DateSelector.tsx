import { useBookingStore } from '../../store/bookingStore';
import { generateDates, formatDisplay } from '../../lib/utils';

export default function DateSelector() {
    const { selectedDate, setDate } = useBookingStore();
    const dates = generateDates(); // 14 días

    return (<>
        <h3>Elegí la fecha</h3>
        <div className='date-selector'>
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