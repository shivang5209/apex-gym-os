import {
  EquipmentAvailability,
  EquipmentCondition,
  SupplyStatus,
  UserRole,
} from '../types/models';

/**
 * Computes supply stock status from current quantity and minimum threshold.
 */
export function computeSupplyStatus(
  quantity: number,
  minThreshold: number
): SupplyStatus {
  if (quantity <= 0) return 'out_of_stock';
  if (quantity <= minThreshold) return 'low_stock';
  return 'in_stock';
}

/**
 * Determines next equipment availability after a check-in based on condition.
 */
export function resolveCheckInAvailability(
  condition: EquipmentCondition
): EquipmentAvailability {
  if (condition === 'out_of_service') return 'maintenance';
  return 'available';
}

/**
 * Validates whether an equipment item can currently be checked out.
 */
export function canCheckOutEquipment(
  availability: EquipmentAvailability,
  condition: EquipmentCondition
): boolean {
  return availability === 'available' && condition !== 'out_of_service';
}

const OWNER_ONLY_ROUTES = new Set(['/gyms', '/trainers']);

/**
 * Checks whether a user role is permitted to access a given route path.
 */
export function canAccessRoute(role: UserRole, path: string): boolean {
  if (role === 'owner') return true;
  return !OWNER_ONLY_ROUTES.has(path);
}
