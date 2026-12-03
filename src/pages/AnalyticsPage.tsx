import React, { useEffect, useState } from 'react';
import { BarChart3, PieChart as PieIcon, History } from 'lucide-react';
import { GlideReveal, ParallaxBanner } from '../components/Motion/ParallaxScroll';
import { useGyms } from '../context/GymContext';
import {
  EquipmentLog,
  MaintenanceTask,
  VisitLog,
  subscribeCollection,
} from '../services/dataService';

const CHART_COLORS = [
  '#c8f135',
  '#38bdf8',
  '#f97316',
  '#10b981',
  '#a78bfa',
  '#f43f5e',
];

interface PieSlice {
  label: string;
  count: number;
  pct: number;
  color: string;
}

function buildTrainerSlices(visits: VisitLog[]): PieSlice[] {
  const counts = new Map<string, number>();
  for (const v of visits) {
    const key = v.trainerName || 'Gym Floor Only';
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const total = visits.length || 1;
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([label, count], idx) => ({
      label,
      count,
      pct: Math.round((count / total) * 100),
      color: CHART_COLORS[idx % CHART_COLORS.length],
    }));
}

export const AnalyticsPage: React.FC = () => {
  const { selectedGymId, getGymName } = useGyms();
  const [visits, setVisits] = useState<VisitLog[]>([]);
  const [eqLogs, setEqLogs] = useState<EquipmentLog[]>([]);
  const [tasks, setTasks] = useState<MaintenanceTask[]>([]);

  useEffect(() => {
    const u1 = subscribeCollection('visitLogs', setVisits);
    const u2 = subscribeCollection('equipmentLogs', setEqLogs);
    const u3 = subscribeCollection('maintenanceTasks', setTasks);
    return () => {
      u1();
      u2();
      u3();
    };
  }, []);

  const byGym = <T extends { gymId: string }>(items: T[]) =>
    selectedGymId === 'all' ? items : items.filter((i) => i.gymId === selectedGymId);

  const visibleVisits = byGym(visits);
  const visibleEqLogs = byGym(eqLogs);
  const visibleTasks = byGym(tasks);

  const slices = buildTrainerSlices(visibleVisits);

  // Build SVG donut arc segments
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  let cumulative = 0;

  // Daily visit bar data
  const dateMap = new Map<string, number>();
  for (const v of visibleVisits) {
    dateMap.set(v.visitDate, (dateMap.get(v.visitDate) ?? 0) + 1);
  }
  const dailyBars = Array.from(dateMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .slice(-7);
  const maxDaily = Math.max(1, ...dailyBars.map((d) => d[1]));

  // Session type counts
  const sessionCounts = {
    trainer_session: visibleVisits.filter((v) => v.sessionType === 'trainer_session').length,
    gym_floor: visibleVisits.filter((v) => v.sessionType === 'gym_floor').length,
    assessment: visibleVisits.filter((v) => v.sessionType === 'assessment').length,
  };

  return (
    <>
      <ParallaxBanner
        badge="VISUAL LOGS & ANALYTICS"
        title="History & Trainer Visit Charts"
        subtitle="Visual breakdown of past trainer visits, session types, daily attendance trends, and facility log history."
        imageUrl="https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&w=1600&q=80"
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: 20,
        }}
      >
        <GlideReveal delayMs={60}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: 18 }}>Trainer Visits Distribution</h3>
              <PieIcon size={18} />
            </div>

            {visibleVisits.length === 0 ? (
              <p className="muted">No visit records yet. Check in members to populate the pie chart.</p>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
                <svg width="190" height="190" viewBox="0 0 190 190">
                  <g transform="translate(95, 95) rotate(-90)">
                    {slices.map((s) => {
                      const dash = (s.count / visibleVisits.length) * circumference;
                      const offset = -cumulative;
                      cumulative += dash;
                      return (
                        <circle
                          key={s.label}
                          r={radius}
                          cx={0}
                          cy={0}
                          fill="transparent"
                          stroke={s.color}
                          strokeWidth={28}
                          strokeDasharray={`${dash} ${circumference}`}
                          strokeDashoffset={offset}
                        />
                      );
                    })}
                  </g>
                  <text
                    x="95"
                    y="90"
                    textAnchor="middle"
                    fill="currentColor"
                    style={{ fontSize: 26, fontWeight: 800, fontFamily: 'var(--font-display)' }}
                  >
                    {visibleVisits.length}
                  </text>
                  <text
                    x="95"
                    y="112"
                    textAnchor="middle"
                    fill="var(--page-muted)"
                    style={{ fontSize: 11, fontWeight: 600 }}
                  >
                    TOTAL VISITS
                  </text>
                </svg>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flex: 1, minWidth: 160 }}>
                  {slices.map((s) => (
                    <div
                      key={s.label}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: 13,
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span
                          style={{
                            width: 10,
                            height: 10,
                            borderRadius: 999,
                            background: s.color,
                            display: 'inline-block',
                          }}
                        />
                        <span style={{ fontWeight: 600 }}>{s.label}</span>
                      </div>
                      <span className="muted">
                        {s.count} ({s.pct}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </GlideReveal>

        <GlideReveal delayMs={120}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: 18 }}>Daily Visit Volume</h3>
              <BarChart3 size={18} />
            </div>

            {dailyBars.length === 0 ? (
              <p className="muted">No daily visit data recorded yet.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {dailyBars.map(([date, count]) => (
                  <div key={date} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                      <span style={{ fontWeight: 600 }}>{date}</span>
                      <span className="muted">{count} visits</span>
                    </div>
                    <div
                      style={{
                        height: 10,
                        borderRadius: 999,
                        background: 'var(--page-surface-alt)',
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${(count / maxDaily) * 100}%`,
                          height: '100%',
                          borderRadius: 999,
                          background: 'var(--page-accent)',
                          transition: 'width 400ms ease',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 10,
                paddingTop: 10,
                borderTop: '1px solid var(--page-border)',
              }}
            >
              <div>
                <div className="muted">Trainer</div>
                <div style={{ fontWeight: 800, fontSize: 18 }}>{sessionCounts.trainer_session}</div>
              </div>
              <div>
                <div className="muted">Gym Floor</div>
                <div style={{ fontWeight: 800, fontSize: 18 }}>{sessionCounts.gym_floor}</div>
              </div>
              <div>
                <div className="muted">Assessment</div>
                <div style={{ fontWeight: 800, fontSize: 18 }}>{sessionCounts.assessment}</div>
              </div>
            </div>
          </div>
        </GlideReveal>
      </div>

      <GlideReveal delayMs={180}>
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: 18 }}>Combined Operations History</h3>
            <History size={18} />
          </div>
          <div className="kpi-grid">
            <div style={{ padding: 14, borderRadius: 14, background: 'var(--page-surface-alt)' }}>
              <div className="muted">Logged Member Visits</div>
              <div className="kpi-value">{visibleVisits.length}</div>
            </div>
            <div style={{ padding: 14, borderRadius: 14, background: 'var(--page-surface-alt)' }}>
              <div className="muted">Equipment Movements</div>
              <div className="kpi-value">{visibleEqLogs.length}</div>
            </div>
            <div style={{ padding: 14, borderRadius: 14, background: 'var(--page-surface-alt)' }}>
              <div className="muted">Completed Maintenance</div>
              <div className="kpi-value">
                {visibleTasks.filter((t) => t.status === 'completed').length} / {visibleTasks.length}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
            {visibleVisits.slice(0, 5).map((v) => (
              <div
                key={v.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingBottom: 8,
                  borderBottom: '1px solid var(--page-border)',
                  fontSize: 13,
                }}
              >
                <div>
                  <strong>{v.customerName}</strong> visited{' '}
                  <strong>{v.trainerName || 'Gym Floor'}</strong> · {getGymName(v.gymId)}
                </div>
                <span className="muted">{v.visitDate}</span>
              </div>
            ))}
          </div>
        </div>
      </GlideReveal>
    </>
  );
};
