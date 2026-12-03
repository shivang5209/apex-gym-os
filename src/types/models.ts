export type UserRole = 'owner' | 'trainer';

export interface AppUser {
  uid: string;
  email: string;
  name: string;
  role: UserRole;
  trainerId?: string;
}

export type GymStatus = 'active' | 'maintenance' | 'closed';

export interface GymBranch {
  id: string;
  name: string;
  address: string;
  phone: string;
  openHours: string;
  capacity: number;
  status: GymStatus;
  isExample?: boolean;
}

export type TrainerStatus = 'active' | 'on_leave' | 'inactive';

export interface Trainer {
  id: string;
  uid?: string;
  name: string;
  email: string;
  phone: string;
  gymIds: string[];
  specialties: string[];
  shift: string;
  hourlyRate: number;
  status: TrainerStatus;
  isExample?: boolean;
}

export type MembershipPlan = 'basic' | 'pro' | 'vip';
export type MembershipStatus = 'active' | 'frozen' | 'expired';
export type PaymentStatus = 'paid' | 'pending' | 'overdue';

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  gymId: string;
  trainerId?: string;
  plan: MembershipPlan;
  membershipStatus: MembershipStatus;
  paymentStatus: PaymentStatus;
  expiresAt: string;
  checkedIn: boolean;
  lastCheckIn?: string;
  isExample?: boolean;
}

export type EquipmentCondition = 'good' | 'needs_repair' | 'out_of_service';
export type EquipmentAvailability = 'available' | 'checked_out' | 'maintenance';

export interface EquipmentItem {
  id: string;
  name: string;
  category: string;
  assetTag: string;
  gymId: string;
  condition: EquipmentCondition;
  availability: EquipmentAvailability;
  checkedOutBy?: string;
  checkedOutAt?: string;
  isExample?: boolean;
}

export interface EquipmentLog {
  id: string;
  equipmentId: string;
  equipmentName: string;
  gymId: string;
  action: 'check_out' | 'check_in';
  actorName: string;
  actorType: 'customer' | 'trainer' | 'staff';
  notes?: string;
  timestamp: string;
}

export type SupplyStatus = 'in_stock' | 'low_stock' | 'out_of_stock';

export interface SupplyItem {
  id: string;
  name: string;
  category: string;
  gymId: string;
  quantity: number;
  unit: string;
  minThreshold: number;
  status: SupplyStatus;
  lastRestockedAt: string;
  isExample?: boolean;
}

export type StaffRole = 'cleaning' | 'maintenance' | 'both';
export type StaffStatus = 'active' | 'off_duty' | 'on_leave';

export interface StaffMember {
  id: string;
  name: string;
  role: StaffRole;
  phone: string;
  gymIds: string[];
  shift: 'morning' | 'afternoon' | 'night';
  status: StaffStatus;
  isExample?: boolean;
}

export type TaskCategory = 'cleaning' | 'equipment_repair' | 'facility';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'pending' | 'in_progress' | 'completed';

export interface MaintenanceTask {
  id: string;
  title: string;
  category: TaskCategory;
  gymId: string;
  assignedStaffId?: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  notes?: string;
  isExample?: boolean;
}

export type VisitSessionType = 'gym_floor' | 'trainer_session' | 'assessment';

export interface VisitLog {
  id: string;
  customerId: string;
  customerName: string;
  gymId: string;
  trainerId?: string;
  trainerName?: string;
  visitDate: string;
  checkInAt: string;
  checkOutAt?: string;
  sessionType: VisitSessionType;
  notes?: string;
  isExample?: boolean;
}
