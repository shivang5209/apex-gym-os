import React, { useEffect, useState } from 'react';
import { CheckCircle2, Phone, Plus, Trash2, Wrench } from 'lucide-react';
import { GlideReveal, ParallaxBanner } from '../components/Motion/ParallaxScroll';
import { useAuth } from '../context/AuthContext';
import { useGyms } from '../context/GymContext';
import { useAnimatedDelete } from '../hooks/useAnimatedDelete';
import {
  MaintenanceTask,
  StaffMember,
  addRecord,
  deleteRecord,
  subscribeCollection,
  updateRecord,
} from '../services/dataService';
import { StaffRole, TaskCategory, TaskPriority, TaskStatus } from '../types/models';

export const MaintenancePage: React.FC = () => {
  const { user } = useAuth();
  const { gyms, selectedGymId, getGymName } = useGyms();
  const [tab, setTab] = useState<'tasks' | 'staff'>('tasks');
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);
  const { triggerDelete: triggerDeleteStaff, isDeleting: isDeletingStaff } =
    useAnimatedDelete((id) => deleteRecord('staff', id));

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [showStaffModal, setShowStaffModal] = useState(false);

  // Task form
  const [taskTitle, setTaskTitle] = useState('');
  const [taskCat, setTaskCat] = useState<TaskCategory>('cleaning');
  const [taskPriority, setTaskPriority] = useState<TaskPriority>('medium');
  const [taskGym, setTaskGym] = useState('');
  const [taskStaff, setTaskStaff] = useState('');
  const [taskDue, setTaskDue] = useState('2026-12-03');

  // Staff form
  const [staffName, setStaffName] = useState('');
  const [staffRole, setStaffRole] = useState<StaffRole>('cleaning');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffShift, setStaffShift] = useState<'morning' | 'afternoon' | 'night'>('morning');
  const [staffGym, setStaffGym] = useState('');

  useEffect(() => {
    const u1 = subscribeCollection('staff', setStaff);
    const u2 = subscribeCollection('maintenanceTasks', setTasks);
    return () => {
      u1();
      u2();
    };
  }, []);

  const visibleTasks =
    selectedGymId === 'all' ? tasks : tasks.filter((t) => t.gymId === selectedGymId);

  const visibleStaff =
    selectedGymId === 'all'
      ? staff
      : staff.filter((s) => s.gymIds.includes(selectedGymId));

  const getStaffName = (id?: string) =>
    staff.find((s) => s.id === id)?.name ?? 'Unassigned';

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    await addRecord('maintenanceTasks', {
      title: taskTitle,
      category: taskCat,
      gymId: taskGym || gyms[0]?.id || 'gym-downtown',
      assignedStaffId: taskStaff || undefined,
      priority: taskPriority,
      status: 'pending',
      dueDate: taskDue,
    });
    setTaskTitle('');
    setShowTaskModal(false);
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    await addRecord('staff', {
      name: staffName,
      role: staffRole,
      phone: staffPhone,
      gymIds: [staffGym || gyms[0]?.id || 'gym-downtown'],
      shift: staffShift,
      status: 'active',
    });
    setStaffName('');
    setStaffPhone('');
    setShowStaffModal(false);
  };

  const cycleTaskStatus = async (task: MaintenanceTask) => {
    const order: TaskStatus[] = ['pending', 'in_progress', 'completed'];
    const next = order[(order.indexOf(task.status) + 1) % order.length];
    await updateRecord('maintenanceTasks', task.id, { status: next });
  };

  return (
    <>
      <ParallaxBanner
        badge="FACILITY CARE & OPS"
        title="Cleaning & Maintenance Team"
        subtitle="Coordinate cleaning crews, equipment technicians, daily sanitization schedules, and urgent repairs."
        imageUrl="https://images.unsplash.com/photo-1576678927484-cc907957088c?auto=format&fit=crop&w=1600&q=80"
        action={
          <button
            className="btn btn-primary"
            onClick={() => (tab === 'tasks' ? setShowTaskModal(true) : setShowStaffModal(true))}
          >
            <Plus size={16} /> {tab === 'tasks' ? 'Log Task' : 'Add Staff Member'}
          </button>
        }
      />

      <GlideReveal delayMs={40}>
        <div className="tabs">
          <button
            className={`tab-btn ${tab === 'tasks' ? 'tab-btn--active' : ''}`}
            onClick={() => setTab('tasks')}
          >
            Cleaning & Repair Tasks ({visibleTasks.length})
          </button>
          <button
            className={`tab-btn ${tab === 'staff' ? 'tab-btn--active' : ''}`}
            onClick={() => setTab('staff')}
          >
            Cleaning & Maintenance Staff ({visibleStaff.length})
          </button>
        </div>
      </GlideReveal>

      {tab === 'tasks' ? (
        <GlideReveal delayMs={90}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Branch</th>
                  <th>Assigned To</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleTasks.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <div
                        className={t.isExample ? 'example-blur' : ''}
                        style={{ fontWeight: 700 }}
                      >
                        {t.title}
                      </div>
                      {t.isExample && <span className="example-tag">Sample Example</span>}
                      <div className="muted">
                        {t.category.replace('_', ' ')} · Due {t.dueDate}
                      </div>
                    </td>
                    <td>{getGymName(t.gymId)}</td>
                    <td>{getStaffName(t.assignedStaffId)}</td>
                    <td>
                      <span
                        className={`badge ${
                          t.priority === 'urgent' || t.priority === 'high'
                            ? 'badge-danger'
                            : 'badge-warn'
                        }`}
                      >
                        {t.priority}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          t.status === 'completed'
                            ? 'badge-ok'
                            : t.status === 'in_progress'
                            ? 'badge-warn'
                            : 'badge-neutral'
                        }`}
                      >
                        {t.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          className="btn btn-primary"
                          style={{ padding: '6px 12px', fontSize: 12 }}
                          onClick={() => void cycleTaskStatus(t)}
                        >
                          <CheckCircle2 size={13} /> Advance Status
                        </button>
                        {user?.role === 'owner' && (
                          <button
                            className="btn btn-danger"
                            style={{ padding: '6px 10px', fontSize: 12 }}
                            onClick={() => void deleteRecord('maintenanceTasks', t.id)}
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GlideReveal>
      ) : (
        <div className="card-grid">
          {visibleStaff.map((s, idx) => (
            <GlideReveal key={s.id} delayMs={idx * 60}>
              <div
                className={`card ${isDeletingStaff(s.id) ? 'card--deleting' : ''}`}
                style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <Wrench size={18} />
                    <div>
                      <h3
                        className={s.isExample ? 'example-blur' : ''}
                        style={{ fontSize: 17 }}
                      >
                        {s.name}
                      </h3>
                      {s.isExample && <span className="example-tag">Sample Example</span>}
                      <div className="muted" style={{ textTransform: 'capitalize' }}>
                        {s.role} · {s.shift} shift
                      </div>
                    </div>
                  </div>
                  <span className="badge badge-ok">{s.status}</span>
                </div>

                <div className="muted" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Phone size={14} /> {s.phone}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {s.gymIds.map((gid) => (
                    <span key={gid} className="badge badge-neutral">
                      {getGymName(gid)}
                    </span>
                  ))}
                </div>

                {user?.role === 'owner' && (
                  <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <button
                      className="btn btn-danger"
                      style={{ padding: '6px 12px', fontSize: 12 }}
                      onClick={() => triggerDeleteStaff(s.id)}
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                )}
              </div>
            </GlideReveal>
          ))}
        </div>
      )}

      {showTaskModal && (
        <div className="modal-backdrop" onClick={() => setShowTaskModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: 20 }}>Log Cleaning or Maintenance Task</h2>
            <form onSubmit={handleAddTask} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input
                className="input"
                placeholder="Task Description"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                required
              />
              <div className="form-grid">
                <select
                  className="select"
                  value={taskCat}
                  onChange={(e) => setTaskCat(e.target.value as TaskCategory)}
                >
                  <option value="cleaning">Cleaning</option>
                  <option value="equipment_repair">Equipment Repair</option>
                  <option value="facility">Facility Maintenance</option>
                </select>
                <select
                  className="select"
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value as TaskPriority)}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div className="form-grid">
                <select
                  className="select"
                  value={taskGym || gyms[0]?.id || ''}
                  onChange={(e) => setTaskGym(e.target.value)}
                >
                  {gyms.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
                <select
                  className="select"
                  value={taskStaff}
                  onChange={(e) => setTaskStaff(e.target.value)}
                >
                  <option value="">Unassigned</option>
                  {staff.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.role})
                    </option>
                  ))}
                </select>
              </div>
              <input
                className="input"
                type="date"
                value={taskDue}
                onChange={(e) => setTaskDue(e.target.value)}
                required
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowTaskModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showStaffModal && (
        <div className="modal-backdrop" onClick={() => setShowStaffModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: 20 }}>Add Cleaning / Maintenance Staff</h2>
            <form onSubmit={handleAddStaff} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input
                className="input"
                placeholder="Staff Full Name"
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                required
              />
              <div className="form-grid">
                <select
                  className="select"
                  value={staffRole}
                  onChange={(e) => setStaffRole(e.target.value as StaffRole)}
                >
                  <option value="cleaning">Cleaning</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="both">Both</option>
                </select>
                <select
                  className="select"
                  value={staffShift}
                  onChange={(e) =>
                    setStaffShift(e.target.value as 'morning' | 'afternoon' | 'night')
                  }
                >
                  <option value="morning">Morning</option>
                  <option value="afternoon">Afternoon</option>
                  <option value="night">Night</option>
                </select>
              </div>
              <div className="form-grid">
                <input
                  className="input"
                  placeholder="Phone"
                  value={staffPhone}
                  onChange={(e) => setStaffPhone(e.target.value)}
                  required
                />
                <select
                  className="select"
                  value={staffGym || gyms[0]?.id || ''}
                  onChange={(e) => setStaffGym(e.target.value)}
                >
                  {gyms.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowStaffModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Staff
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
