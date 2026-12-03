import React, { useEffect, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Minus, Plus, Trash2 } from 'lucide-react';
import { GlideReveal, ParallaxBanner } from '../components/Motion/ParallaxScroll';
import { useAuth } from '../context/AuthContext';
import { useGyms } from '../context/GymContext';
import { useAnimatedDelete } from '../hooks/useAnimatedDelete';
import {
  EquipmentItem,
  EquipmentLog,
  SupplyItem,
  addRecord,
  adjustSupplyQuantity,
  checkInEquipment,
  checkOutEquipment,
  deleteRecord,
  subscribeCollection,
} from '../services/dataService';
import { EquipmentCondition } from '../types/models';
import { computeSupplyStatus } from '../utils/gymLogic';

export const InventoryPage: React.FC = () => {
  const { user } = useAuth();
  const { gyms, selectedGymId, getGymName } = useGyms();
  const [tab, setTab] = useState<'equipment' | 'supplies'>('equipment');
  const [equipment, setEquipment] = useState<EquipmentItem[]>([]);
  const [logs, setLogs] = useState<EquipmentLog[]>([]);
  const [supplies, setSupplies] = useState<SupplyItem[]>([]);
  const { triggerDelete: triggerDeleteSupply, isDeleting: isDeletingSupply } =
    useAnimatedDelete((id) => deleteRecord('supplies', id));

  const [showEqModal, setShowEqModal] = useState(false);
  const [showSupModal, setShowSupModal] = useState(false);
  const [checkOutTarget, setCheckOutTarget] = useState<EquipmentItem | null>(null);
  const [actorName, setActorName] = useState('');

  // New equipment form
  const [eqName, setEqName] = useState('');
  const [eqCat, setEqCat] = useState('Free Weights');
  const [eqTag, setEqTag] = useState('');
  const [eqGym, setEqGym] = useState('');

  // New supply form
  const [supName, setSupName] = useState('');
  const [supCat, setSupCat] = useState('Member Amenities');
  const [supQty, setSupQty] = useState(25);
  const [supUnit, setSupUnit] = useState('pcs');
  const [supMin, setSupMin] = useState(10);
  const [supGym, setSupGym] = useState('');

  useEffect(() => {
    const u1 = subscribeCollection('equipment', setEquipment);
    const u2 = subscribeCollection('equipmentLogs', setLogs);
    const u3 = subscribeCollection('supplies', setSupplies);
    return () => {
      u1();
      u2();
      u3();
    };
  }, []);

  const byGym = <T extends { gymId: string }>(items: T[]) =>
    selectedGymId === 'all' ? items : items.filter((i) => i.gymId === selectedGymId);

  const visibleEq = byGym(equipment);
  const visibleLogs = byGym(logs).slice(0, 8);
  const visibleSupplies = byGym(supplies);

  const handleAddEquipment = async (e: React.FormEvent) => {
    e.preventDefault();
    await addRecord('equipment', {
      name: eqName,
      category: eqCat,
      assetTag: eqTag,
      gymId: eqGym || gyms[0]?.id || 'gym-downtown',
      condition: 'good',
      availability: 'available',
    });
    setEqName('');
    setEqTag('');
    setShowEqModal(false);
  };

  const handleAddSupply = async (e: React.FormEvent) => {
    e.preventDefault();
    await addRecord('supplies', {
      name: supName,
      category: supCat,
      gymId: supGym || gyms[0]?.id || 'gym-downtown',
      quantity: Number(supQty),
      unit: supUnit,
      minThreshold: Number(supMin),
      status: computeSupplyStatus(Number(supQty), Number(supMin)),
      lastRestockedAt: new Date().toISOString().slice(0, 10),
    });
    setSupName('');
    setShowSupModal(false);
  };

  const confirmCheckOut = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkOutTarget) return;
    await checkOutEquipment(
      checkOutTarget,
      actorName || user?.name || 'Member',
      user?.role === 'trainer' ? 'trainer' : 'customer'
    );
    setActorName('');
    setCheckOutTarget(null);
  };

  const handleCheckIn = async (item: EquipmentItem, condition: EquipmentCondition = 'good') => {
    await checkInEquipment(item, condition);
  };

  return (
    <>
      <ParallaxBanner
        badge="INVENTORY & AVAILABILITY"
        title="Equipment Check-In & Required Supplies"
        subtitle="Check equipment in/out with full audit logs and monitor all required gym consumables in real time."
        imageUrl="https://images.unsplash.com/photo-1593079831268-3381b0db4a77?auto=format&fit=crop&w=1600&q=80"
        action={
          user?.role === 'owner' ? (
            <button
              className="btn btn-primary"
              onClick={() => (tab === 'equipment' ? setShowEqModal(true) : setShowSupModal(true))}
            >
              <Plus size={16} /> {tab === 'equipment' ? 'Add Equipment' : 'Add Supply Item'}
            </button>
          ) : undefined
        }
      />

      <GlideReveal delayMs={40}>
        <div className="tabs">
          <button
            className={`tab-btn ${tab === 'equipment' ? 'tab-btn--active' : ''}`}
            onClick={() => setTab('equipment')}
          >
            Equipment Check-In / Out ({visibleEq.length})
          </button>
          <button
            className={`tab-btn ${tab === 'supplies' ? 'tab-btn--active' : ''}`}
            onClick={() => setTab('supplies')}
          >
            Required Supplies & Stock ({visibleSupplies.length})
          </button>
        </div>
      </GlideReveal>

      {tab === 'equipment' ? (
        <>
          <GlideReveal delayMs={90}>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Equipment</th>
                    <th>Asset Tag</th>
                    <th>Branch</th>
                    <th>Condition</th>
                    <th>Status</th>
                    <th>Check-In / Out</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleEq.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div
                          className={item.isExample ? 'example-blur' : ''}
                          style={{ fontWeight: 700 }}
                        >
                          {item.name}
                        </div>
                        {item.isExample && <span className="example-tag">Sample Example</span>}
                        <div className="muted">{item.category}</div>
                      </td>
                      <td><code>{item.assetTag}</code></td>
                      <td>{getGymName(item.gymId)}</td>
                      <td>
                        <span
                          className={`badge ${
                            item.condition === 'good'
                              ? 'badge-ok'
                              : item.condition === 'needs_repair'
                              ? 'badge-warn'
                              : 'badge-danger'
                          }`}
                        >
                          {item.condition.replace('_', ' ')}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            item.availability === 'available'
                              ? 'badge-ok'
                              : item.availability === 'checked_out'
                              ? 'badge-warn'
                              : 'badge-danger'
                          }`}
                        >
                          {item.availability.replace('_', ' ')}
                        </span>
                        {item.checkedOutBy && (
                          <div className="muted" style={{ marginTop: 4 }}>
                            By: {item.checkedOutBy}
                          </div>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                          {item.availability === 'available' ? (
                            <button
                              className="btn btn-primary"
                              style={{ padding: '6px 12px', fontSize: 12 }}
                              onClick={() => setCheckOutTarget(item)}
                            >
                              <ArrowUpRight size={13} /> Check Out
                            </button>
                          ) : item.availability === 'checked_out' ? (
                            <button
                              className="btn btn-ghost"
                              style={{ padding: '6px 12px', fontSize: 12 }}
                              onClick={() => void handleCheckIn(item, 'good')}
                            >
                              <ArrowDownLeft size={13} /> Check In
                            </button>
                          ) : (
                            <span className="muted">In Maintenance</span>
                          )}
                          {user?.role === 'owner' && (
                            <button
                              className="btn btn-danger"
                              style={{ padding: '6px 10px', fontSize: 12 }}
                              onClick={() => void deleteRecord('equipment', item.id)}
                              aria-label={`Delete ${item.name}`}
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

          <GlideReveal delayMs={140}>
            <div className="card">
              <h3 style={{ fontSize: 18, marginBottom: 12 }}>Recent Equipment Check-In / Out Log</h3>
              {visibleLogs.length === 0 ? (
                <p className="muted">No equipment movements logged yet.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {visibleLogs.map((l) => (
                    <div
                      key={l.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingBottom: 8,
                        borderBottom: '1px solid var(--page-border)',
                      }}
                    >
                      <div>
                        <strong>{l.equipmentName}</strong> — {l.actorName} ({l.actorType})
                      </div>
                      <span className={`badge ${l.action === 'check_in' ? 'badge-ok' : 'badge-warn'}`}>
                        {l.action.replace('_', ' ')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </GlideReveal>
        </>
      ) : (
        <div className="card-grid">
          {visibleSupplies.map((s, idx) => (
            <GlideReveal key={s.id} delayMs={idx * 60}>
              <div
                className={`card ${isDeletingSupply(s.id) ? 'card--deleting' : ''}`}
                style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3
                      className={s.isExample ? 'example-blur' : ''}
                      style={{ fontSize: 17 }}
                    >
                      {s.name}
                    </h3>
                    {s.isExample && <span className="example-tag">Sample Example</span>}
                    <div className="muted">{s.category} · {getGymName(s.gymId)}</div>
                  </div>
                  <span
                    className={`badge ${
                      s.status === 'in_stock'
                        ? 'badge-ok'
                        : s.status === 'low_stock'
                        ? 'badge-warn'
                        : 'badge-danger'
                    }`}
                  >
                    {s.status.replace('_', ' ')}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                  <span className="kpi-value" style={{ marginTop: 0 }}>{s.quantity}</span>
                  <span className="muted">{s.unit} (min {s.minThreshold})</span>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className="btn btn-ghost"
                    style={{ flex: 1, padding: '8px' }}
                    onClick={() => void adjustSupplyQuantity(s, -1)}
                  >
                    <Minus size={14} /> Use 1
                  </button>
                  <button
                    className="btn btn-primary"
                    style={{ flex: 1, padding: '8px' }}
                    onClick={() => void adjustSupplyQuantity(s, 10)}
                  >
                    <Plus size={14} /> Restock +10
                  </button>
                  {user?.role === 'owner' && (
                    <button
                      className="btn btn-danger"
                      style={{ padding: '8px 11px' }}
                      onClick={() => triggerDeleteSupply(s.id)}
                      aria-label={`Delete ${s.name}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            </GlideReveal>
          ))}
        </div>
      )}

      {checkOutTarget && (
        <div className="modal-backdrop" onClick={() => setCheckOutTarget(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: 20 }}>Check Out: {checkOutTarget.name}</h2>
            <form onSubmit={confirmCheckOut} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input
                className="input"
                placeholder="Checked out by (Member or Trainer name)"
                value={actorName}
                onChange={(e) => setActorName(e.target.value)}
                required
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setCheckOutTarget(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Confirm Check-Out
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showEqModal && (
        <div className="modal-backdrop" onClick={() => setShowEqModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: 20 }}>Add Equipment Asset</h2>
            <form onSubmit={handleAddEquipment} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input
                className="input"
                placeholder="Equipment Name"
                value={eqName}
                onChange={(e) => setEqName(e.target.value)}
                required
              />
              <div className="form-grid">
                <input
                  className="input"
                  placeholder="Category"
                  value={eqCat}
                  onChange={(e) => setEqCat(e.target.value)}
                  required
                />
                <input
                  className="input"
                  placeholder="Asset Tag (e.g. DT-ROW-09)"
                  value={eqTag}
                  onChange={(e) => setEqTag(e.target.value)}
                  required
                />
              </div>
              <select
                className="select"
                value={eqGym || gyms[0]?.id || ''}
                onChange={(e) => setEqGym(e.target.value)}
              >
                {gyms.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowEqModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Equipment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showSupModal && (
        <div className="modal-backdrop" onClick={() => setShowSupModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: 20 }}>Add Required Supply Item</h2>
            <form onSubmit={handleAddSupply} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input
                className="input"
                placeholder="Supply Name (e.g. Sanitizing Wipes)"
                value={supName}
                onChange={(e) => setSupName(e.target.value)}
                required
              />
              <div className="form-grid">
                <input
                  className="input"
                  placeholder="Category"
                  value={supCat}
                  onChange={(e) => setSupCat(e.target.value)}
                  required
                />
                <input
                  className="input"
                  placeholder="Unit (pcs, bottles, boxes)"
                  value={supUnit}
                  onChange={(e) => setSupUnit(e.target.value)}
                  required
                />
              </div>
              <div className="form-grid">
                <input
                  className="input"
                  type="number"
                  placeholder="Initial Quantity"
                  value={supQty}
                  onChange={(e) => setSupQty(Number(e.target.value))}
                  required
                />
                <input
                  className="input"
                  type="number"
                  placeholder="Min Threshold"
                  value={supMin}
                  onChange={(e) => setSupMin(Number(e.target.value))}
                  required
                />
              </div>
              <select
                className="select"
                value={supGym || gyms[0]?.id || ''}
                onChange={(e) => setSupGym(e.target.value)}
              >
                {gyms.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowSupModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Supply
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
