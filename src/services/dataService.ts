import {
  DocumentData,
  UpdateData,
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { db, getSecondaryAuth, isFirebaseConfigured } from '../lib/firebase';
import {
  Customer,
  EquipmentCondition,
  EquipmentItem,
  EquipmentLog,
  GymBranch,
  MaintenanceTask,
  StaffMember,
  SupplyItem,
  Trainer,
  VisitLog,
  VisitSessionType,
} from '../types/models';
import {
  canCheckOutEquipment,
  computeSupplyStatus,
  resolveCheckInAvailability,
} from '../utils/gymLogic';
import { DemoStoreState, INITIAL_SEED_DATA } from './seedData';

const DEMO_STORAGE_KEY = 'apex_gym_os_demo_v1';

type CollectionKey = keyof DemoStoreState;
type Listener = () => void;

const listeners = new Set<Listener>();

function loadDemoStore(): DemoStoreState {
  try {
    const raw = localStorage.getItem(DEMO_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as DemoStoreState;
  } catch {
    // ignore corrupted localStorage
  }
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(INITIAL_SEED_DATA));
  return structuredClone(INITIAL_SEED_DATA);
}

let demoStore: DemoStoreState = loadDemoStore();

function saveDemoStore(next: DemoStoreState) {
  demoStore = next;
  localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(next));
  listeners.forEach((fn) => fn());
}

function makeId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function resetDemoData() {
  saveDemoStore(structuredClone(INITIAL_SEED_DATA));
}

export function clearDemoData() {
  saveDemoStore({
    gyms: [],
    trainers: [],
    customers: [],
    equipment: [],
    equipmentLogs: [],
    supplies: [],
    staff: [],
    maintenanceTasks: [],
    visitLogs: [],
  });
}

export function subscribeCollection<K extends CollectionKey>(
  key: K,
  callback: (items: DemoStoreState[K]) => void
): () => void {
  if (isFirebaseConfigured && db) {
    const colRef = collection(db, key);
    return onSnapshot(colRef, (snapshot) => {
      const items = snapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as DemoStoreState[K];
      callback(items);
    });
  }

  callback(demoStore[key]);
  const listener = () => callback(demoStore[key]);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export async function addRecord<K extends CollectionKey>(
  key: K,
  data: Omit<DemoStoreState[K][number], 'id'>
): Promise<string> {
  if (isFirebaseConfigured && db) {
    const ref = await addDoc(collection(db, key), data);
    return ref.id;
  }
  const id = makeId(key.slice(0, 3));
  const next = {
    ...demoStore,
    [key]: [{ id, ...data }, ...demoStore[key]],
  };
  saveDemoStore(next);
  return id;
}

export async function updateRecord<K extends CollectionKey>(
  key: K,
  id: string,
  patch: Partial<DemoStoreState[K][number]>
): Promise<void> {
  if (isFirebaseConfigured && db) {
    await updateDoc(doc(db, key, id), patch as UpdateData<DocumentData>);
    return;
  }
  const nextList = (demoStore[key] as Array<{ id: string }>).map((item) =>
    item.id === id ? { ...item, ...patch } : item
  );
  saveDemoStore({ ...demoStore, [key]: nextList });
}

export async function deleteRecord<K extends CollectionKey>(
  key: K,
  id: string
): Promise<void> {
  if (isFirebaseConfigured && db) {
    await deleteDoc(doc(db, key, id));
    return;
  }
  const nextList = (demoStore[key] as Array<{ id: string }>).filter(
    (item) => item.id !== id
  );
  saveDemoStore({ ...demoStore, [key]: nextList });
}

/**
 * Provisions a Trainer profile (and Firebase Auth account when Firebase is configured).
 */
export async function createTrainerWithAccount(
  trainer: Omit<Trainer, 'id' | 'uid'>,
  password: string
): Promise<void> {
  let uid: string | undefined;

  if (isFirebaseConfigured && db) {
    const secondaryAuth = getSecondaryAuth();
    if (secondaryAuth) {
      const cred = await createUserWithEmailAndPassword(
        secondaryAuth,
        trainer.email,
        password
      );
      uid = cred.user.uid;
      await secondaryAuth.signOut();
      const trainerId = await addRecord('trainers', { ...trainer, uid });
      await setDoc(doc(db, 'users', uid), {
        uid,
        email: trainer.email,
        name: trainer.name,
        role: 'trainer',
        trainerId,
      });
      return;
    }
  }

  uid = makeId('tr-uid');
  await addRecord('trainers', { ...trainer, uid });
}

export async function toggleCustomerCheckIn(
  customer: Customer,
  trainerName?: string,
  sessionType: VisitSessionType = customer.trainerId ? 'trainer_session' : 'gym_floor'
): Promise<void> {
  const nextCheckedIn = !customer.checkedIn;
  const now = new Date().toISOString();
  await updateRecord('customers', customer.id, {
    checkedIn: nextCheckedIn,
    lastCheckIn: nextCheckedIn ? now : customer.lastCheckIn,
  });

  if (nextCheckedIn) {
    await addRecord('visitLogs', {
      customerId: customer.id,
      customerName: customer.name,
      gymId: customer.gymId,
      trainerId: customer.trainerId,
      trainerName,
      visitDate: now.slice(0, 10),
      checkInAt: now,
      sessionType,
    });
  } else if (!isFirebaseConfigured) {
    const openVisit = demoStore.visitLogs.find(
      (v) => v.customerId === customer.id && !v.checkOutAt
    );
    if (openVisit) {
      await updateRecord('visitLogs', openVisit.id, { checkOutAt: now });
    }
  }
}

export async function checkOutEquipment(
  item: EquipmentItem,
  actorName: string,
  actorType: EquipmentLog['actorType'],
  notes?: string
): Promise<void> {
  if (!canCheckOutEquipment(item.availability, item.condition)) {
    throw new Error('Equipment is not available for check-out.');
  }
  const now = new Date().toISOString();
  await updateRecord('equipment', item.id, {
    availability: 'checked_out',
    checkedOutBy: actorName,
    checkedOutAt: now,
  });
  await addRecord('equipmentLogs', {
    equipmentId: item.id,
    equipmentName: item.name,
    gymId: item.gymId,
    action: 'check_out',
    actorName,
    actorType,
    notes,
    timestamp: now,
  });
}

export async function checkInEquipment(
  item: EquipmentItem,
  condition: EquipmentCondition,
  notes?: string
): Promise<void> {
  const now = new Date().toISOString();
  const actorName = item.checkedOutBy || 'Staff';
  await updateRecord('equipment', item.id, {
    availability: resolveCheckInAvailability(condition),
    condition,
    checkedOutBy: '',
    checkedOutAt: '',
  });
  await addRecord('equipmentLogs', {
    equipmentId: item.id,
    equipmentName: item.name,
    gymId: item.gymId,
    action: 'check_in',
    actorName,
    actorType: 'staff',
    notes,
    timestamp: now,
  });
}

export async function adjustSupplyQuantity(
  item: SupplyItem,
  delta: number
): Promise<void> {
  const nextQty = Math.max(0, item.quantity + delta);
  const nextStatus = computeSupplyStatus(nextQty, item.minThreshold);
  await updateRecord('supplies', item.id, {
    quantity: nextQty,
    status: nextStatus,
    lastRestockedAt:
      delta > 0 ? new Date().toISOString().slice(0, 10) : item.lastRestockedAt,
  });
}

export type {
  GymBranch,
  Trainer,
  Customer,
  EquipmentItem,
  EquipmentLog,
  SupplyItem,
  StaffMember,
  MaintenanceTask,
  VisitLog,
};
