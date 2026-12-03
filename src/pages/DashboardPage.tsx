import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  ClipboardList,
  PackageCheck,
  RefreshCw,
  Users,
} from 'lucide-react';
import { GlideReveal, ParallaxBanner } from '../components/Motion/ParallaxScroll';
import { useAuth } from '../context/AuthContext';
import { useGyms } from '../context/GymContext';
import {
  Customer,
  EquipmentItem,
  MaintenanceTask,
  SupplyItem,
  Trainer,
  resetDemoData,
  subscribeCollection,
} from '../services/dataService';

export const DashboardPage: React.FC = () => {
  const { user, isDemoMode } = useAuth();
  const { gyms, selectedGymId, getGymName } = useGyms();
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [equipment, setEquipment] = useState<EquipmentItem[]>([]);
  const [supplies, setSupplies] = useState<SupplyItem[]>([]);
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);

  useEffect(() => {
    const u1 = subscribeCollection('trainers', setTrainers);
    const u2 = subscribeCollection('customers', setCustomers);
    const u3 = subscribeCollection('equipment', setEquipment);
    const u4 = subscribeCollection('supplies', setSupplies);
    const u5 = subscribeCollection('maintenanceTasks', setTasks);
    return () => {
      u1();
      u2();
      u3();
      u4();
      u5();
    };
  }, []);

  const byGym = <T extends { gymId: string }>(items: T[]) =>
    selectedGymId === 'all' ? items : items.filter((i) => i.gymId === selectedGymId);

  const visibleCustomers = byGym(customers);
  const visibleEquipment = byGym(equipment);
  const visibleSupplies = byGym(supplies);
  const visibleTasks = byGym(tasks);

  const checkedInCount = visibleCustomers.filter((c) => c.checkedIn).length;
  const checkedOutGear = visibleEquipment.filter((e) => e.availability === 'checked_out').length;
  const lowSupplies = visibleSupplies.filter((s) => s.status !== 'in_stock');
  const openTasks = visibleTasks.filter((t) => t.status !== 'completed');

  return (
    <>
      <ParallaxBanner
        badge={user?.role === 'owner' ? 'OWNER COMMAND CENTER' : 'TRAINER PORTAL'}
        title={`Welcome back, ${user?.name ?? 'Team'}`}
        subtitle="Real-time pulse across your gym floors, equipment check-ins, stock availability, and facility readiness."
        imageUrl="https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=1600&q=80"
        action={
          isDemoMode ? (
            <button className="btn btn-primary" onClick={resetDemoData}>
              <RefreshCw size={15} /> Reset Demo Data
            </button>
          ) : undefined
        }
      />

      <GlideReveal delayMs={60}>
        <div className="kpi-grid">
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="muted">Active Branches</span>
              <Building2 size={18} />
            </div>
            <div className="kpi-value">{gyms.filter((g) => g.status === 'active').length}</div>
            <div className="muted">{trainers.filter((t) => t.status === 'active').length} active trainers</div>
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="muted">Members Checked In</span>
              <Users size={18} />
            </div>
            <div className="kpi-value">{checkedInCount}</div>
            <div className="muted">of {visibleCustomers.length} total members</div>
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="muted">Equipment Checked Out</span>
              <PackageCheck size={18} />
            </div>
            <div className="kpi-value">{checkedOutGear}</div>
            <div className="muted">{visibleEquipment.length} tracked assets</div>
          </div>

          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="muted">Alerts & Open Tasks</span>
              <AlertTriangle size={18} />
            </div>
            <div className="kpi-value">{lowSupplies.length + openTasks.length}</div>
            <div className="muted">
              {lowSupplies.length} low stock · {openTasks.length} tasks
            </div>
          </div>
        </div>
      </GlideReveal>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 20,
        }}
      >
        <GlideReveal delayMs={120}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontSize: 18 }}>Low & Out-of-Stock Supplies</h3>
              <span className="badge badge-warn">{lowSupplies.length} Alerts</span>
            </div>
            {lowSupplies.length === 0 ? (
              <p className="muted">All required supplies are fully stocked.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {lowSupplies.map((s) => (
                  <div
                    key={s.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingBottom: 10,
                      borderBottom: '1px solid var(--page-border)',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600 }}>{s.name}</div>
                      <div className="muted">{getGymName(s.gymId)}</div>
                    </div>
                    <span className={`badge ${s.status === 'out_of_stock' ? 'badge-danger' : 'badge-warn'}`}>
                      {s.quantity} {s.unit}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </GlideReveal>

        <GlideReveal delayMs={180}>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontSize: 18 }}>Active Cleaning & Maintenance</h3>
              <ClipboardList size={18} />
            </div>
            {openTasks.length === 0 ? (
              <p className="muted">No pending cleaning or repair tasks.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {openTasks.map((t) => (
                  <div
                    key={t.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingBottom: 10,
                      borderBottom: '1px solid var(--page-border)',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600 }}>{t.title}</div>
                      <div className="muted">
                        {getGymName(t.gymId)} · Due {t.dueDate}
                      </div>
                    </div>
                    <span className={`badge ${t.priority === 'urgent' ? 'badge-danger' : 'badge-warn'}`}>
                      {t.priority}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </GlideReveal>
      </div>
    </>
  );
};
