// frontend/src/store/useBookingStore.ts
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

interface BookingState {
  step: number;
  scheduleId: string | null;
  selectedScheduleDetails: ScheduleDetails | null; // เก็บราคาและวันที่ไว้โชว์
  totalPeople: number;
  updateBookingData: (data: Partial<BookingState>) => void;
  attendees: Attendee[];
  //เพิ่มการเก็บข้อมูลของผู้ติดต่อ
  contactInfo: {
    contactName: string;
    contactEmail: string;
    contactPhone: string;
    specialRequest: string;
  };
  promoCode: string;
  discount: number;
  idempotencyKey: string | null;

  setStep: (step: number) => void;
  initBooking: (scheduleId: string, details: ScheduleDetails) => void;
  updateAttendees: (attendees: Attendee[]) => void;
  setContactInfo: (info: { contactName: string; contactEmail: string; contactPhone: string; specialRequest: string; }) => void;
  //เซ็ทให้ืุกๆข้อมูลลงไป void
  setPromo: (code: string, discount: number) => void;
  reset: () => void;
}

export const useBookingStore = create<BookingState>((set) => ({
  step: 1,
  scheduleId: null,
  selectedScheduleDetails: null,
  totalPeople: 1,
  updateBookingData: (data) => set((state) => ({ ...state, ...data })),
  attendees: [],
  //เพิ่มการเก็บข้อมูลของผู้ติดต่อตอนกดจอง
  contactInfo: {
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    specialRequest: '',
  },
  promoCode: '',
  discount: 0,
  idempotencyKey: null,

  setStep: (step) => set({ step }),
  initBooking: (scheduleId, details) => set({
    scheduleId,
    selectedScheduleDetails: details,
    idempotencyKey: crypto.randomUUID(), // สร้าง Key ทันทีที่เริ่มจอง
    step: 1
  }),
  updateAttendees: (attendees) => set({ attendees }),
  setContactInfo: (contactInfo) => set({ contactInfo }),
  setPromo: (promoCode, discount) => set({ promoCode, discount }),
  reset: () => set({ step: 1, scheduleId: null, attendees: [], promoCode: '', discount: 0, contactInfo: { contactName: '', contactEmail: '', contactPhone: '', specialRequest: '' } }),
}));