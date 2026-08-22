// store/bookingStore.ts
import { create } from 'zustand';
import { type BookingState, type Service, type Staff } from '../types';

export const useBookingStore = create<BookingState>((set, get) => ({
    selectedService: null,
    selectedDate: null,
    selectedStaff: null,
    selectedTime: null,
    formData: { clientName: '', clientPhone: '' },

    setService: (service: Service | null) =>
        set({
            selectedService: service,
            selectedStaff: null,
            selectedTime: null
        }),

    setDate: (date: string | null) =>
        set({
            selectedDate: date,
            selectedStaff: null,
            selectedTime: null
        }),

    setStaff: (staff: Staff | null) =>
        set({
            selectedStaff: staff,
            selectedTime: null
        }),

    setTime: (time: string | null) =>
        set({ selectedTime: time }),

    setFormData: (data: Partial<{ clientName: string; clientPhone: string }>) =>
        set((state) => ({
            formData: { ...state.formData, ...data }
        })),

    reset: () => set({
        selectedService: null,
        selectedDate: null,
        selectedStaff: null,
        selectedTime: null,
        formData: { clientName: '', clientPhone: '' },
    }),

    canProceedToStaff: () => {
        const { selectedService, selectedDate } = get();
        return Boolean(selectedService && selectedDate);
    },

    canProceedToForm: () => {
        const { selectedService, selectedDate, selectedStaff, selectedTime } = get();
        return Boolean(selectedService && selectedDate && selectedStaff && selectedTime);
    }
}));