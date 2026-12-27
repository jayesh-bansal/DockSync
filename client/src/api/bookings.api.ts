import { ArrivalOutcome, Booking } from '../types/domain';
import { http } from './http';

export interface RequestBookingPayload {
  dockSlotId: string;
  referenceNumber: string;
  vehicleRegistration?: string;
}

export interface RecordArrivalPayload {
  arrivalOutcome: ArrivalOutcome;
  actualArrivalAt?: string;
}

export async function requestBooking(payload: RequestBookingPayload): Promise<Booking> {
  const { data } = await http.post<Booking>('/bookings', payload);
  return data;
}

export async function getCarrierBookings(): Promise<Booking[]> {
  const { data } = await http.get<Booking[]>('/bookings/carrier');
  return data;
}

export async function getFacilityBookings(): Promise<Booking[]> {
  const { data } = await http.get<Booking[]>('/bookings/facility');
  return data;
}

export async function approveBooking(bookingId: string): Promise<Booking> {
  const { data } = await http.patch<Booking>(`/bookings/${bookingId}/approve`);
  return data;
}

export async function rejectBooking(bookingId: string): Promise<Booking> {
  const { data } = await http.patch<Booking>(`/bookings/${bookingId}/reject`);
  return data;
}

export async function cancelBooking(bookingId: string): Promise<Booking> {
  const { data } = await http.patch<Booking>(`/bookings/${bookingId}/cancel`);
  return data;
}

export async function recordArrival(
  bookingId: string,
  payload: RecordArrivalPayload,
): Promise<Booking> {
  const { data } = await http.patch<Booking>(`/bookings/${bookingId}/arrival`, payload);
  return data;
}

export async function uploadPod(bookingId: string, formData: FormData): Promise<Booking> {
  const { data } = await http.post<Booking>(`/bookings/${bookingId}/pod`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}
