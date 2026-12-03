import React, { useEffect, useState } from 'react';
import { Calendar, Download, LogOut, Plus, Trash2 } from 'lucide-react';
import { GlideReveal, ParallaxBanner } from '../components/Motion/ParallaxScroll';
import { useAuth } from '../context/AuthContext';
import { useGyms } from '../context/GymContext';
import {
  Customer,
  Trainer,
  VisitLog,
  addRecord,
  deleteRecord,
  subscribeCollection,
  updateRecord,
} from '../services/dataService';
import { VisitSessionType } from '../types/models';

export const VisitLogsPage: React.FC = () => {
  const { user } = useAuth();
  const { gyms, selectedGymId, getGymName } = useGyms();
  const [visits, setVisits] = useState<VisitLog[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);

  const [dateFilter, setDateFilter] = useState('');
  const [trainerFilter, setTrainerFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);

  const [customerId, setCustomerId] = useState('');
  const [trainerId, setTrainerId] = useState('');
  const [gymId, setGymId] = useState('');
  const [sessionType, setSessionType] = useState<VisitSessionType>('trainer_session');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    const u1 = subscribeCollection('visitLogs', setVisits);
    const u2 = subscribeCollection('customers', setCustomers);
    const u3 = subscribeCollection('trainers', setTrainers);
    return () => {
      u1();
      u2();
      u3();
    };
  }, []);

  const filtered = visits.filter((v) => {
    if (selectedGymId !== 'all' && v.gymId !== selectedGymId) return false;
    if (user?.role === 'trainer' && user.trainerId && v.trainerId !== user.trainerId) {
      return false;
    }
    if (dateFilter && v.visitDate !== dateFilter) return false;
    if (trainerFilter !== 'all' && v.trainerId !== trainerFilter) return false;
    return true;
  });

  const handleLogVisit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cust = customers.find((c) => c.id === customerId) ?? customers[0];
    if (!cust) return;
    const tr = trainers.find((t) => t.id === (trainerId || cust.trainerId));
    const now = new Date().toISOString();

    await addRecord('visitLogs', {
      customerId: cust.id,
      customerName: cust.name,
      gymId: gymId || cust.gymId || gyms[0]?.id || 'gym-downtown',
      trainerId: tr?.id,
      trainerName: tr?.name,
      visitDate: now.slice(0, 10),
      checkInAt: now,
      sessionType,
      notes: notes || undefined,
    });
    setNotes('');
    setShowModal(false);
  };

  const handleCheckOutVisit = async (visit: VisitLog) => {
    await updateRecord('visitLogs', visit.id, {
      checkOutAt: new Date().toISOString(),
    });
  };

  const exportCsv = () => {
    const headers = [
      'Visit Date',
      'Customer',
      'Trainer Visited',
      'Branch',
      'Session Type',
      'Check-In Time',
      'Check-Out Time',
      'Notes',
    ];
    const rows = filtered.map((v) => [
      v.visitDate,
      v.customerName,
      v.trainerName || 'Gym Floor Only',
      getGymName(v.gymId),
      v.sessionType,
      new Date(v.checkInAt).toLocaleTimeString(),
      v.checkOutAt ? new Date(v.checkOutAt).toLocaleTimeString() : 'Active',
      (v.notes || '').replace(/"/g, '""'),
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => `"${cell}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `apex-gym-visit-sheet-${dateFilter || 'all'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <>
      <ParallaxBanner
        badge="CONNECTED ATTENDANCE & TRAINER SHEET"
        title="Visit & Trainer Record Log"
        subtitle="Complete connected database of every member who visited the gym or trained with a coach—filterable by date and exportable to CSV."
        imageUrl="https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=1600&q=80"
        action={
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="btn btn-ghost" onClick={exportCsv}>
              <Download size={15} /> Export CSV Sheet
            </button>
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <Plus size={16} /> Log Visit
            </button>
          </div>
        }
      />

      <GlideReveal delayMs={60}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Calendar size={16} />
            <input
              className="input"
              type="date"
              style={{ width: 'auto' }}
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
            <button
              className="btn btn-ghost"
              style={{ padding: '8px 14px', fontSize: 12 }}
              onClick={() => setDateFilter(dateFilter === todayStr ? '' : todayStr)}
            >
              {dateFilter === todayStr ? 'Show All Dates' : 'Today'}
            </button>
          </div>

          {user?.role === 'owner' && (
            <select
              className="select"
              style={{ width: 'auto', minWidth: 200 }}
              value={trainerFilter}
              onChange={(e) => setTrainerFilter(e.target.value)}
            >
              <option value="all">All Trainers ({trainers.length})</option>
              {trainers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          )}

          <span className="badge badge-ok" style={{ padding: '8px 14px' }}>
            {filtered.length} Recorded Visits
          </span>
        </div>
      </GlideReveal>

      <GlideReveal delayMs={120}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Customer</th>
                <th>Trainer Visited</th>
                <th>Branch</th>
                <th>Session</th>
                <th>Check-In / Out</th>
                <th>Notes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="muted" style={{ textAlign: 'center', padding: 28 }}>
                    No visit records match the selected filters.
                  </td>
                </tr>
              ) : (
                filtered.map((v) => (
                  <tr key={v.id}>
                    <td>{v.visitDate}</td>
                    <td>
                      <div className={v.isExample ? 'example-blur' : ''} style={{ fontWeight: 700 }}>
                        {v.customerName}
                      </div>
                      {v.isExample && <span className="example-tag">Sample Example</span>}
                    </td>
                    <td>{v.trainerName || <span className="muted">Gym Floor Only</span>}</td>
                    <td>{getGymName(v.gymId)}</td>
                    <td>
                      <span className="badge badge-neutral">
                        {v.sessionType.replace('_', ' ')}
                      </span>
                    </td>
                    <td>
                      <div>In: {new Date(v.checkInAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                      <div className="muted">
                        {v.checkOutAt
                          ? `Out: ${new Date(v.checkOutAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                          : 'Currently Active'}
                      </div>
                    </td>
                    <td className="muted">{v.notes || '—'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 8 }}>
                        {!v.checkOutAt && (
                          <button
                            className="btn btn-ghost"
                            style={{ padding: '6px 10px', fontSize: 12 }}
                            onClick={() => void handleCheckOutVisit(v)}
                          >
                            <LogOut size={13} /> Check Out
                          </button>
                        )}
                        {user?.role === 'owner' && (
                          <button
                            className="btn btn-danger"
                            style={{ padding: '6px 10px', fontSize: 12 }}
                            onClick={() => void deleteRecord('visitLogs', v.id)}
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </GlideReveal>

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: 20 }}>Log Member / Trainer Visit</h2>
            <form onSubmit={handleLogVisit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <select
                className="select"
                value={customerId || customers[0]?.id || ''}
                onChange={(e) => setCustomerId(e.target.value)}
                required
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <div className="form-grid">
                <select
                  className="select"
                  value={trainerId}
                  onChange={(e) => setTrainerId(e.target.value)}
                >
                  <option value="">Gym Floor (No Trainer)</option>
                  {trainers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
                <select
                  className="select"
                  value={sessionType}
                  onChange={(e) => setSessionType(e.target.value as VisitSessionType)}
                >
                  <option value="trainer_session">Trainer Session</option>
                  <option value="gym_floor">Gym Floor</option>
                  <option value="assessment">Fitness Assessment</option>
                </select>
              </div>
              <select
                className="select"
                value={gymId || gyms[0]?.id || ''}
                onChange={(e) => setGymId(e.target.value)}
              >
                {gyms.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
              <textarea
                className="textarea"
                rows={3}
                placeholder="Session notes (workout focus, assessment, remarks)..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Visit Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
