import { describe, expect, it } from 'vitest';
import {
  canAccessRoute,
  canCheckOutEquipment,
  computeSupplyStatus,
  resolveCheckInAvailability,
} from './gymLogic';

describe('gymLogic', () => {
  it('computes supply stock status accurately', () => {
    expect(computeSupplyStatus(0, 10)).toBe('out_of_stock');
    expect(computeSupplyStatus(-2, 10)).toBe('out_of_stock');
    expect(computeSupplyStatus(10, 10)).toBe('low_stock');
    expect(computeSupplyStatus(5, 10)).toBe('low_stock');
    expect(computeSupplyStatus(11, 10)).toBe('in_stock');
  });

  it('resolves equipment check-in availability from condition', () => {
    expect(resolveCheckInAvailability('good')).toBe('available');
    expect(resolveCheckInAvailability('needs_repair')).toBe('available');
    expect(resolveCheckInAvailability('out_of_service')).toBe('maintenance');
  });

  it('validates whether equipment can be checked out', () => {
    expect(canCheckOutEquipment('available', 'good')).toBe(true);
    expect(canCheckOutEquipment('checked_out', 'good')).toBe(false);
    expect(canCheckOutEquipment('available', 'out_of_service')).toBe(false);
  });

  it('enforces owner vs trainer route permissions', () => {
    expect(canAccessRoute('owner', '/gyms')).toBe(true);
    expect(canAccessRoute('owner', '/trainers')).toBe(true);
    expect(canAccessRoute('trainer', '/gyms')).toBe(false);
    expect(canAccessRoute('trainer', '/trainers')).toBe(false);
    expect(canAccessRoute('trainer', '/customers')).toBe(true);
    expect(canAccessRoute('trainer', '/inventory')).toBe(true);
    expect(canAccessRoute('trainer', '/maintenance')).toBe(true);
  });
});
