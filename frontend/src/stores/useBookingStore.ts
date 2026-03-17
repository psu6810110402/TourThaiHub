// frontend/src/stores/useBookingStore.ts
import { create } from 'zustand';

export interface Attendee {
  firstName: string;
  lastName: string;
  gender: string;
  dateOfBirth: string;
  allergyId?: string;
}

export interface ScheduleDetails {
  id: string;
  startDate: string | Date;
  price: number;
  maxSeats: number;
  availableSeats: number;
}

export interface RawContact {
  title: string;
  thFirst: string;
  thLast: string;
  enFirst: string;
  enLast: string;
  email: string;
  phone: string;
}

export interface RawAttendee {
  type: string;
  title: string;
  thFirst: string;
  thLast: string;
  enFirst: string;
  enLast: string;
  gender: string;
  allergyId?: string;
}

interface BookingState {
  step: number;
  scheduleId: string | null;
  selectedScheduleDetails: ScheduleDetails | null;
  totalPeople: number;
  updateBookingData: (data: Partial<BookingState>) => void;
  attendees: Attendee[];
  contactInfo: {
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    specialRequest: string;
  };
  rawContact: RawContact | null;
  rawAttendees: RawAttendee[] | null;
  promoCode: string;
  discount: number;
  idempotencyKey: string | null;
  paymentMethod: string;

  setStep: (step: number) => void;
  initBooking: (scheduleId: string, details: ScheduleDetails) => void;
  updateAttendees: (attendees: Attendee[]) => void;
  setContactInfo: (info: { contactName: string; contactEmail: string; contactPhone: string; specialRequest: string; }) => void;
  setRawForm: (rawContact: RawContact, rawAttendees: RawAttendee[]) => void;
  setPromo: (code: string, discount: number) => void;
  setPaymentMethod: (method: string) => void;
  reset: () => void;
}

export const useBookingStore = create<BookingState>((set) => ({
  step: 1,
  scheduleId: null,
  selectedScheduleDetails: null,
  totalPeople: 1,
  updateBookingData: (data) => set((state) => ({ ...state, ...data })),
  attendees: [],
  contactInfo: {
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    specialRequest: '',
  },
  rawContact: null,
  rawAttendees: null,
  promoCode: '',
  discount: 0,
  idempotencyKey: null,
  paymentMethod: 'PROMPTPAY', // ค่าเริ่มต้น

  setStep: (step) => set({ step }),
  initBooking: (scheduleId, details) => set((state) => ({
    scheduleId,
    selectedScheduleDetails: details,
    idempotencyKey: state.idempotencyKey || crypto.randomUUID(),
  })),
  updateAttendees: (attendees) => set({ attendees }),
  setContactInfo: (contactInfo) => set({ contactInfo }),
  setRawForm: (rawContact, rawAttendees) => set({ rawContact, rawAttendees }),
  setPromo: (promoCode, discount) => set({ promoCode, discount }),
  setPaymentMethod: (paymentMethod) => set({ paymentMethod }),
  reset: () => set({
    step: 1,
    scheduleId: null,
    selectedScheduleDetails: null,
    totalPeople: 1,
    attendees: [],
    promoCode: '',
    discount: 0,
    contactInfo: { contactName: '', contactEmail: '', contactPhone: '', specialRequest: '' },
    rawContact: null,
    rawAttendees: null,
    idempotencyKey: null,
    paymentMethod: 'PROMPTPAY'
  }),
}));