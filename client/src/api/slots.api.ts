import { DockSlot, DockType } from '../types/domain';
import { http } from './http';

export interface SlotSearchParams {
  facilityId?: string;
  dockType?: DockType | '';
  startDate?: string;
  endDate?: string;
  onlyAvailable?: boolean;
  keyword?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
}

export interface PaginatedSlotsResponse {
  items: DockSlot[];
  total: number;
  page: number;
  limit: number;
}

export async function searchSlots(params: SlotSearchParams): Promise<PaginatedSlotsResponse> {
  const query: Record<string, string | number> = {};
  if (params.facilityId) query.facilityId = params.facilityId;
  if (params.dockType) query.dockType = params.dockType;
  if (params.startDate) query.startDate = params.startDate;
  if (params.endDate) query.endDate = params.endDate;
  if (params.onlyAvailable !== undefined) query.onlyAvailable = String(params.onlyAvailable);
  if (params.keyword) query.keyword = params.keyword;
  if (params.page) query.page = params.page;
  if (params.limit) query.limit = params.limit;
  if (params.sortBy) query.sortBy = params.sortBy;

  const { data } = await http.get<PaginatedSlotsResponse>('/slots/search', { params: query });
  return data;
}

export async function getFacilitySlots(): Promise<DockSlot[]> {
  const { data } = await http.get<DockSlot[]>('/slots/facility');
  return data;
}

export async function getSlotById(slotId: string): Promise<DockSlot> {
  const { data } = await http.get<DockSlot>(`/slots/${slotId}`);
  return data;
}

export async function createSlot(formData: FormData): Promise<DockSlot> {
  const { data } = await http.post<DockSlot>('/slots', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function publishSlot(slotId: string): Promise<DockSlot> {
  const { data } = await http.patch<DockSlot>(`/slots/${slotId}/publish`);
  return data;
}

export async function updateSlot(slotId: string, formData: FormData): Promise<DockSlot> {
  const { data } = await http.patch<DockSlot>(`/slots/${slotId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
}

export async function deleteSlot(slotId: string): Promise<void> {
  await http.delete(`/slots/${slotId}`);
}
