export enum UserRole {
  ADMIN = 'ADMIN',
  DOCK_MANAGER = 'DOCK_MANAGER',
  CARRIER_REP = 'CARRIER_REP',
}

export enum DockType {
  CONTAINER = 'CONTAINER',
  LTL = 'LTL',
  REEFER = 'REEFER',
  FLATBED = 'FLATBED',
}

export enum DockSlotStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  CLOSED = 'CLOSED',
  CANCELLED = 'CANCELLED',
}

export enum CarrierApprovalStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  SUSPENDED = 'SUSPENDED',
}

export enum BookingStatus {
  REQUESTED = 'REQUESTED',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  CANCELLED = 'CANCELLED',
  COMPLETED = 'COMPLETED',
  NO_SHOW = 'NO_SHOW',
}

export enum ArrivalOutcome {
  ON_TIME = 'ON_TIME',
  LATE = 'LATE',
  NO_SHOW = 'NO_SHOW',
}

export enum ReviewDirection {
  CARRIER_REVIEWS_FACILITY = 'CARRIER_REVIEWS_FACILITY',
  FACILITY_REVIEWS_CARRIER = 'FACILITY_REVIEWS_CARRIER',
}

export interface Facility {
  id: string;
  name: string;
  address: string | null;
  city: string | null;
  timezone: string;
  operatingHoursStart: string | null;
  operatingHoursEnd: string | null;
  isActive: boolean;
}

export interface CarrierCompany {
  id: string;
  name: string;
  registrationNumber: string | null;
  approvalStatus: CarrierApprovalStatus;
  reliabilityScore: string | null;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  facilityId: string | null;
  facility?: Facility | null;
  carrierCompanyId: string | null;
  carrierCompany?: CarrierCompany | null;
  isActive: boolean;
}

export interface DockSlot {
  id: string;
  title: string;
  description: string | null;
  slotStart: string;
  slotEnd: string;
  dockType: DockType;
  capacity: number;
  bookedCount: number;
  status: DockSlotStatus;
  photoUrl: string | null;
  facilityId: string;
  facility?: Facility;
  publishedById: string;
}

export interface Review {
  id: string;
  bookingId: string;
  authorId: string;
  direction: ReviewDirection;
  rating: number;
  comment: string | null;
  isReported?: boolean;
  reportedAt?: string | null;
  createdAt: string;
}

export interface Booking {
  id: string;
  dockSlotId: string;
  dockSlot?: DockSlot;
  carrierCompanyId: string;
  carrierCompany?: CarrierCompany;
  requestedById: string;
  requestedBy?: Pick<User, 'id' | 'fullName' | 'email'>;
  referenceNumber: string;
  vehicleRegistration: string | null;
  status: BookingStatus;
  arrivalOutcome: ArrivalOutcome | null;
  actualArrivalAt: string | null;
  podDocumentUrl: string | null;
  reviews?: Review[];
  createdAt: string;
}
