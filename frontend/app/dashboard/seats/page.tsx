'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';

interface SeatData { class: string; total: number; admitted: number; available: number; }

export default function SeatsPage() {
  const [seats, setSeats] = useState<SeatData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/students/meta/seats')
      .then(res => setSeats(res.data.seats))
      .catch(() => toast.error('Failed to load seat data'))
      .finally(() => setLoading(false));
  }, []);

  const totalSeats = seats.reduce((a, s) => a + s.total, 0);
  const totalAdmitted = seats.reduce((a, s) => a + s.admitted, 0);
  const totalAvailable = seats.reduce((a, s) => a + s.available, 0);

  return (
    <div className="animate-fadeInUp">
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)' }}>Seat Availability</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>Class-wise seat occupancy status</p>
      </div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 28 }}>
        {[
          { label: 'Total Seats', value: totalSeats, color: '#4f8ef7', bg: 'rgba(79,142,247,0.1)' },
          { label: 'Admitted', value: totalAdmitted, color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
          { label: 'Available', value: totalAvailable, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
          { label: 'Occupancy', value: totalSeats ? Math.round((totalAdmitted/totalSeats)*100) + '%' : '0%', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
        ].map((s,i) => (
          <div key={i} className="stat-card">
            <div style={{ fontSize: 28, fontWeight: 700, color: s.color, marginBottom: 6 }}>{s.value}</div>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{s.label}</div>
          </div>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 16 }}>
          {[...Array(12)].map((_, i) => <div key={i} className="skeleton" style={{ height: 100 }} />)}
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {seats.map(seat => {
            const pct = seat.total > 0 ? Math.round((seat.admitted / seat.total) * 100) : 0;
            const isFull = seat.available === 0;
            const isAlmostFull = seat.available > 0 && seat.available <= 5;
            const color = isFull ? '#ef4444' : isAlmostFull ? '#f59e0b' : '#10b981';
            return (
              <div key={seat.class} className="card" style={{ padding: 20, transition: 'all 0.2s' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 }}>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>{seat.class}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 2 }}>
                      {seat.admitted} admitted / {seat.total} total
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color }}>
                      {isFull ? 'FULL' : seat.available}
                    </div>
                    {!isFull && <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>seats left</div>}
                  </div>
                </div>
                <div style={{ background: 'var(--bg-secondary)', borderRadius: 6, height: 8, overflow: 'hidden', marginBottom: 10 }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: `linear-gradient(90deg, ${color}, ${color}cc)`, borderRadius: 6, transition: 'width 0.8s ease' }} />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{pct}% occupied</span>
                  <span className={`badge ${isFull ? 'badge-red' : isAlmostFull ? 'badge-yellow' : 'badge-green'}`} style={{ fontSize: 11 }}>
                    {isFull ? 'Full' : isAlmostFull ? 'Almost Full' : 'Available'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
