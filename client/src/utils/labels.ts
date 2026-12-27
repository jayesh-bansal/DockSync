import {
  ArrivalOutcome,
  BookingStatus,
  CarrierApprovalStatus,
  DockSlotStatus,
  DockType,
  ReviewDirection,
  UserRole,
} from '../types/domain';

export function formatRole(role: UserRole): string {
  switch (role) {
    case UserRole.ADMIN:
      return 'Platform Admin';
    case UserRole.DOCK_MANAGER:
      return 'Dock Manager';
    case UserRole.CARRIER_REP:
      return 'Carrier Representative';
    default:
      return role;
  }
}

export function formatDockType(type: string): string {
  switch (type as DockType) {
    case DockType.CONTAINER:
      return 'Container';
    case DockType.LTL:
      return 'LTL Freight';
    case DockType.REEFER:
      return 'Refrigerated';
    case DockType.FLATBED:
      return 'Flatbed';
    default:
      return type;
  }
}

export function formatSlotStatus(status: string): string {
  switch (status as DockSlotStatus) {
    case DockSlotStatus.DRAFT:
      return 'Draft';
    case DockSlotStatus.PUBLISHED:
      return 'Published';
    case DockSlotStatus.CLOSED:
      return 'Closed';
    case DockSlotStatus.CANCELLED:
      return 'Cancelled';
    default:
      return status;
  }
}

export function formatBookingStatus(status: string): string {
  switch (status as BookingStatus) {
    case BookingStatus.REQUESTED:
      return 'Pending';
    case BookingStatus.APPROVED:
      return 'Confirmed';
    case BookingStatus.REJECTED:
      return 'Declined';
    case BookingStatus.CANCELLED:
      return 'Cancelled';
    case BookingStatus.COMPLETED:
      return 'Completed';
    case BookingStatus.NO_SHOW:
      return 'No-show';
    default:
      return status;
  }
}

export function formatArrivalOutcome(outcome: ArrivalOutcome | null): string {
  if (!outcome) return '—';
  switch (outcome) {
    case ArrivalOutcome.ON_TIME:
      return 'On time';
    case ArrivalOutcome.LATE:
      return 'Late';
    case ArrivalOutcome.NO_SHOW:
      return 'No-show';
    default:
      return outcome;
  }
}

export function formatCarrierStatus(status: CarrierApprovalStatus): string {
  switch (status) {
    case CarrierApprovalStatus.PENDING:
      return 'Pending review';
    case CarrierApprovalStatus.APPROVED:
      return 'Approved';
    case CarrierApprovalStatus.SUSPENDED:
      return 'Suspended';
    default:
      return status;
  }
}

export function formatReviewDirection(direction: string): string {
  if (direction === ReviewDirection.CARRIER_REVIEWS_FACILITY) {
    return 'Carrier rated warehouse';
  }
  if (direction === ReviewDirection.FACILITY_REVIEWS_CARRIER) {
    return 'Warehouse rated carrier';
  }
  return direction;
}

export function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatSlotWindow(startIso: string, endIso: string): string {
  return `${formatDateTime(startIso)} → ${formatDateTime(endIso)}`;
}

export function toDateTimeLocalValue(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}
