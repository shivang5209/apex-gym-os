import React, { useState } from 'react';
import { Building2, Clock, MapPin, Phone, Plus, Trash2, Users } from 'lucide-react';
import { GlideReveal, ParallaxBanner } from '../components/Motion/ParallaxScroll';
import { useGyms } from '../context/GymContext';
import { useAnimatedDelete } from '../hooks/useAnimatedDelete';
import { addRecord, deleteRecord, updateRecord } from '../services/dataService';
import { GymStatus } from '../types/models';

export const GymsPage: React.FC = () => {
  const { gyms } = useGyms();
  const { triggerDelete, isDeleting } = useAnimatedDelete((id) =>
    deleteRecord('gyms', id)
  );
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [openHours, setOpenHours] = useState('05:30 AM – 11:00 PM');
  const [capacity, setCapacity] = useState(150);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    await addRecord('gyms', {
      name,
      address,
      phone,
      openHours,
      capacity: Number(capacity),
      status: 'active',
    });
    setName('');
    setAddress('');
    setPhone('');
    setShowModal(false);
  };

  const cycleStatus = async (id: string, current: GymStatus) => {
    const order: GymStatus[] = ['active', 'maintenance', 'closed'];
    const next = order[(order.indexOf(current) + 1) % order.length];
    await updateRecord('gyms', id, { status: next });
  };

  return (
    <>
      <ParallaxBanner
        badge="MULTI-BRANCH PORTFOLIO"
        title="Gym Locations & Facilities"
        subtitle="Configure operating hours, floor capacity, and operational status across every gym branch."
        imageUrl="https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=1600&q=80"
        action={
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={16} /> Add Gym Branch
          </button>
        }
      />

      <div className="card-grid">
        {gyms.map((gym, idx) => (
          <GlideReveal key={gym.id} delayMs={idx * 70}>
            <div
              className={`card ${isDeleting(gym.id) ? 'card--deleting' : ''}`}
              style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <Building2 size={20} />
                  <div>
                    <h3
                      className={gym.isExample ? 'example-blur' : ''}
                      style={{ fontSize: 18 }}
                    >
                      {gym.name}
                    </h3>
                    {gym.isExample && <span className="example-tag">Sample Example</span>}
                  </div>
                </div>
                <button
                  className={`badge ${
                    gym.status === 'active'
                      ? 'badge-ok'
                      : gym.status === 'maintenance'
                      ? 'badge-warn'
                      : 'badge-danger'
                  }`}
                  style={{ border: 'none', cursor: 'pointer' }}
                  onClick={() => void cycleStatus(gym.id, gym.status)}
                  title="Click to cycle status"
                >
                  {gym.status}
                </button>
              </div>

              <div className="muted" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MapPin size={14} /> {gym.address}
              </div>
              <div className="muted" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Phone size={14} /> {gym.phone}
              </div>
              <div className="muted" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Clock size={14} /> {gym.openHours}
              </div>
              <div className="muted" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Users size={14} /> Max Capacity: {gym.capacity} members
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4 }}>
                <button
                  className="btn btn-danger"
                  style={{ padding: '6px 12px', fontSize: 12 }}
                  onClick={() => triggerDelete(gym.id)}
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
            <h2 style={{ fontSize: 20 }}>Add New Gym Branch</h2>
            <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input
                className="input"
                placeholder="Branch Name (e.g., Apex Midtown)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              <input
                className="input"
                placeholder="Street Address"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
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
                  placeholder="Capacity"
                  value={capacity}
                  onChange={(e) => setCapacity(Number(e.target.value))}
                  required
                />
              </div>
              <input
                className="input"
                placeholder="Opening Hours"
                value={openHours}
                onChange={(e) => setOpenHours(e.target.value)}
                required
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 6 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Create Branch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
