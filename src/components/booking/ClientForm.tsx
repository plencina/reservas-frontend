import { useBookingStore } from '../../store/bookingStore';
import SubmitButton from '../booking/SubmitButton';
import { useRef, useEffect } from "react"

export default function ClientForm({ hll }: { hll: number }) {
    const { formData, setFormData } = useBookingStore()

    const ref = useRef<HTMLHeadingElement>(null)

    useEffect(() => {
        if (ref.current) {
            window.scrollTo({ top: (ref.current.offsetTop - 16 * 4), behavior: 'smooth' })
        }
    }, [ref.current, hll])



    return (<div className='card-test client-form'>
        <h3 ref={ref} className="text-center padding-t-1 padding-b-05" id="form">Cliente </h3>
        <div className="form">
            <p>Nombre completo</p>
            <input
                type="text"
                placeholder="Roberto Carlos"
                value={formData.clientName}
                onChange={(e) => setFormData({ clientName: e.target.value })}
                required
            />
            <p>Número de teléfono</p>
            <input
                type="tel"
                placeholder="3446987654"
                value={formData.clientPhone}
                onChange={(e) => setFormData({ clientPhone: e.target.value })}
                required
            />
            <p># Estos datos se guardan cifrados</p>
            <SubmitButton />
        </div>
    </div>
    );
}