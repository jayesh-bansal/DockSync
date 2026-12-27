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
