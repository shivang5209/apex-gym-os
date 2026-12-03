import React, { useEffect, useState } from 'react';
import { LogIn, LogOut, Plus, Search, Trash2 } from 'lucide-react';
import { GlideReveal, ParallaxBanner } from '../components/Motion/ParallaxScroll';
import { useAuth } from '../context/AuthContext';
import { useGyms } from '../context/GymContext';
import {
  Customer,
  Trainer,
  addRecord,
  deleteRecord,
  subscribeCollection,
  toggleCustomerCheckIn,
} from '../services/dataService';
import { MembershipPlan } from '../types/models';

export const CustomersPage: React.FC = () => {
  const { user } = useAuth();
  const { gyms, selectedGymId, getGymName } = useGyms();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [gymId, setGymId] = useState('');
  const [trainerId, setTrainerId] = useState('');
  const [plan, setPlan] = useState<MembershipPlan>('pro');
  const [expiresAt, setExpiresAt] = useState('2027-06-01');

  useEffect(() => {
    const u1 = subscribeCollection('customers', setCustomers);
    const u2 = subscribeCollection('trainers', setTrainers);
    return () => {
      u1();
      u2();
    };
  }, []);

  const filtered = customers.filter((c) => {
    if (selectedGymId !== 'all' && c.gymId !== selectedGymId) return false;
    if (user?.role === 'trainer' && user.trainerId && c.trainerId !== user.trainerId) {
      return false;
    }
    if (search) {
      const q = search.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.plan.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await addRecord('customers', {
      name,
      email,
      phone,
      gymId: gymId || gyms[0]?.id || 'gym-downtown',
      trainerId: trainerId || undefined,
      plan,
      membershipStatus: 'active',
      paymentStatus: 'paid',
      expiresAt,
      checkedIn: false,
    });
    setName('');
    setEmail('');
    setPhone('');
    setShowModal(false);
  };

  const getTrainerName = (id?: string) =>
    trainers.find((t) => t.id === id)?.name ?? 'Unassigned';

  return (
    <>
      <ParallaxBanner
        badge="MEMBERSHIP & ATTENDANCE"
        title={user?.role === 'trainer' ? 'My Assigned Clients' : 'Customers & Gym Check-Ins'}
        subtitle="Track active members using your gyms, manage plans & billing status, and log live floor check-ins."
        imageUrl="https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=1600&q=80"
        action={
          user?.role === 'owner' ? (
            <button className="btn btn-primary" onClick={() => setShowModal(true)}>
              <Plus size={16} /> Add Customer
            </button>
          ) : undefined
        }
      />

      <GlideReveal delayMs={60}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 240 }}>
            <Search
              size={16}
              style={{ position: 'absolute', left: 14, top: 12, opacity: 0.6 }}
            />
            <input
              className="input"
              style={{ paddingLeft: 38 }}
              placeholder="Search members by name, email, or plan..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="badge badge-ok" style={{ padding: '10px 16px' }}>
            {filtered.filter((c) => c.checkedIn).length} Currently On Floor
          </div>
        </div>
      </GlideReveal>

      <GlideReveal delayMs={120}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Branch</th>
                <th>Trainer</th>
                <th>Plan & Expiry</th>
                <th>Payment</th>
                <th>Floor Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => (
                <tr key={c.id}>
                  <td>
                    <div
                      className={c.isExample ? 'example-blur' : ''}
                      style={{ fontWeight: 700 }}
                    >
                      {c.name}
                    </div>
                    {c.isExample && <span className="example-tag">Sample Example</span>}
                    <div className="muted">{c.email}</div>
                  </td>
                  <td>{getGymName(c.gymId)}</td>
                  <td>{getTrainerName(c.trainerId)}</td>
                  <td>
                    <span className="badge badge-neutral" style={{ textTransform: 'uppercase' }}>
                      {c.plan}
                    </span>
                    <div className="muted" style={{ marginTop: 4 }}>Exp: {c.expiresAt}</div>
                  </td>
                  <td>
                    <span
                      className={`badge ${
                        c.paymentStatus === 'paid'
                          ? 'badge-ok'
                          : c.paymentStatus === 'pending'
                          ? 'badge-warn'
                          : 'badge-danger'
                      }`}
                    >
                      {c.paymentStatus}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${c.checkedIn ? 'badge-ok' : 'badge-neutral'}`}>
                      {c.checkedIn ? 'Checked In' : 'Checked Out'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        className={`btn ${c.checkedIn ? 'btn-ghost' : 'btn-primary'}`}
                        style={{ padding: '6px 12px', fontSize: 12 }}
                        onClick={() =>
                          void toggleCustomerCheckIn(
                            c,
                            c.trainerId ? getTrainerName(c.trainerId) : undefined
                          )
                        }
                      >
                        {c.checkedIn ? <LogOut size={13} /> : <LogIn size={13} />}
                        {c.checkedIn ? 'Check Out' : 'Check In'}
                      </button>
                      {user?.role === 'owner' && (
                        <button
                          className="btn btn-danger"
                          style={{ padding: '6px 10px', fontSize: 12 }}
                          onClick={() => void deleteRecord('customers', c.id)}
                          aria-label={`Delete ${c.name}`}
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

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: 20 }}>Register New Customer</h2>
            <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input
                className="input"
                placeholder="Customer Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <div className="form-grid">
                <input
                  className="input"
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <input
                  className="input"
                  placeholder="Phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
              <div className="form-grid">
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
                <select
                  className="select"
                  value={trainerId}
                  onChange={(e) => setTrainerId(e.target.value)}
                >
                  <option value="">No Assigned Trainer</option>
                  {trainers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-grid">
                <select
                  className="select"
                  value={plan}
                  onChange={(e) => setPlan(e.target.value as MembershipPlan)}
                >
                  <option value="basic">Basic Plan</option>
                  <option value="pro">Pro Plan</option>
                  <option value="vip">VIP Plan</option>
                </select>
                <input
                  className="input"
                  type="date"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                  required
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Customer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
