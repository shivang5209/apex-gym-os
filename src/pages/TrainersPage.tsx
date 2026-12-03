import React, { useEffect, useState } from 'react';
import { Award, Mail, Phone, Plus, Trash2, UserCheck } from 'lucide-react';
import { GlideReveal, ParallaxBanner } from '../components/Motion/ParallaxScroll';
import { useGyms } from '../context/GymContext';
import { useAnimatedDelete } from '../hooks/useAnimatedDelete';
import {
  Trainer,
  createTrainerWithAccount,
  deleteRecord,
  subscribeCollection,
  updateRecord,
} from '../services/dataService';
import { TrainerStatus } from '../types/models';

export const TrainersPage: React.FC = () => {
  const { gyms, selectedGymId, getGymName } = useGyms();
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const { triggerDelete, isDeleting } = useAnimatedDelete((id) =>
    deleteRecord('trainers', id)
  );
  const [showModal, setShowModal] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('Trainer123!');
  const [phone, setPhone] = useState('');
  const [gymId, setGymId] = useState('');
  const [specialties, setSpecialties] = useState('Strength, Conditioning');
  const [shift, setShift] = useState('Morning (06:00 – 14:00)');
  const [hourlyRate, setHourlyRate] = useState(50);
  const [error, setError] = useState('');

  useEffect(() => {
    return subscribeCollection('trainers', setTrainers);
  }, []);

  const visibleTrainers =
    selectedGymId === 'all'
      ? trainers
      : trainers.filter((t) => t.gymIds.includes(selectedGymId));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const targetGym = gymId || gyms[0]?.id || 'gym-downtown';
      await createTrainerWithAccount(
        {
          name,
          email,
          phone,
          gymIds: [targetGym],
          specialties: specialties
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          shift,
          hourlyRate: Number(hourlyRate),
          status: 'active',
        },
        password
      );
      setName('');
      setEmail('');
      setPhone('');
      setShowModal(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create trainer');
    }
  };

  const cycleStatus = async (t: Trainer) => {
    const order: TrainerStatus[] = ['active', 'on_leave', 'inactive'];
    const next = order[(order.indexOf(t.status) + 1) % order.length];
    await updateRecord('trainers', t.id, { status: next });
  };

  return (
    <>
      <ParallaxBanner
        badge="COACHING & ACCOUNTS"
        title="Trainers & Account Access"
        subtitle="Provision trainer login accounts, assign gym branches, manage specialties, shifts, and hourly rates."
        imageUrl="https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1600&q=80"
        action={
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={16} /> Add Trainer Account
          </button>
        }
      />

      <div className="card-grid">
        {visibleTrainers.map((t, idx) => (
          <GlideReveal key={t.id} delayMs={idx * 60}>
            <div
              className={`card ${isDeleting(t.id) ? 'card--deleting' : ''}`}
              style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <UserCheck size={20} />
                  <div>
                    <h3
                      className={t.isExample ? 'example-blur' : ''}
                      style={{ fontSize: 17 }}
                    >
                      {t.name}
                    </h3>
                    {t.isExample && <span className="example-tag">Sample Example</span>}
                    <div className="muted">${t.hourlyRate}/hr · {t.shift}</div>
                  </div>
                </div>
                <button
                  className={`badge ${
                    t.status === 'active'
                      ? 'badge-ok'
                      : t.status === 'on_leave'
                      ? 'badge-warn'
                      : 'badge-danger'
                  }`}
                  style={{ border: 'none', cursor: 'pointer' }}
                  onClick={() => void cycleStatus(t)}
                  title="Click to cycle trainer status"
                >
                  {t.status.replace('_', ' ')}
                </button>
              </div>

              <div className="muted" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Mail size={14} /> {t.email}
              </div>
              <div className="muted" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Phone size={14} /> {t.phone}
              </div>
              <div className="muted" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Award size={14} /> {t.specialties.join(' · ')}
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {t.gymIds.map((gid) => (
                  <span key={gid} className="badge badge-neutral">
                    {getGymName(gid)}
                  </span>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
                <button
                  className="btn btn-danger"
                  style={{ padding: '6px 12px', fontSize: 12 }}
                  onClick={() => triggerDelete(t.id)}
                >
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          </GlideReveal>
        ))}
      </div>

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: 20 }}>Create Trainer & Login Account</h2>
            <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input
                className="input"
                placeholder="Trainer Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <div className="form-grid">
                <input
                  className="input"
                  type="email"
                  placeholder="Account Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <input
                  className="input"
                  type="password"
                  placeholder="Initial Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <div className="form-grid">
                <input
                  className="input"
                  placeholder="Phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
                <input
                  className="input"
                  type="number"
                  placeholder="Hourly Rate ($)"
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(Number(e.target.value))}
                  required
                />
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
              <input
                className="input"
                placeholder="Specialties (comma separated)"
                value={specialties}
                onChange={(e) => setSpecialties(e.target.value)}
              />
              <input
                className="input"
                placeholder="Shift Schedule"
                value={shift}
                onChange={(e) => setShift(e.target.value)}
              />
              {error && <div style={{ color: '#ef4444', fontSize: 13 }}>{error}</div>}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Provision Trainer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
