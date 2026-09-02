import { useBookingStore } from '../../store/bookingStore';
import SubmitButton from '../booking/SubmitButton';

export default function ClientForm() {
    const { formData, setFormData } = useBookingStore()
    return (<>
        <h3 className="text-center padding-t-1 padding-b-05" id="form">Completá con tus datos</h3>
        <div className="form">
            <p>Nombre completo</p>
            <input
                type="text"
                placeholder="Rebecca Purple"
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
            <p>Tus datos se guardan totalmente cifrados</p>
            <SubmitButton />
        </div>
    </>
    );
}