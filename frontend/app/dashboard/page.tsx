'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { format } from 'date-fns';

interface Stats {
  total: number; boys: number; girls: number;
  byClass: { _id: string; count: number }[];
  byFee: { _id: string; count: number }[];
  recent: any[];
  monthly: { _id: { year: number; month: number }; count: number }[];
}

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const FEE_COLORS: Record<string,string> = { Paid: '#10b981', Pending: '#ef4444', Partial: '#f59e0b' };
const FEE_BADGES: Record<string,string> = { Paid: 'badge-green', Pending: 'badge-red', Partial: 'badge-yellow' };

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard/stats')
      .then(res => setStats(res.data.stats))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 16, marginBottom: 24 }}>
      {[...Array(4)].map((_,i) => <div key={i} className="skeleton" style={{ height: 120 }} />)}
    </div>
  );
  if (!stats) return <div style={{ color: 'var(--text-secondary)' }}>Failed to load stats</div>;

  const monthlyData = stats.monthly.map(m => ({
    name: MONTHS[m._id.month - 1],
    count: m.count
  }));

  const topClasses = [...stats.byClass].sort((a,b) => b.count - a.count).slice(0, 8);

  return (
    <div className="animate-fadeInUp">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '-0.5px' }}>Dashboard</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>Overview of school admissions</p>
      </div>

      {/* Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 28 }}>
        {[
          { label: 'Total Admissions', value: stats.total, color: '#4f8ef7', bg: 'rgba(79,142,247,0.1)',
            icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          },
          { label: 'Boys', value: stats.boys, color: '#4f8ef7', bg: 'rgba(79,142,247,0.08)',
            icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4"/><path d="M6 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/></svg>
          },
          { label: 'Girls', value: stats.girls, color: '#ec4899', bg: 'rgba(236,72,153,0.08)',
            icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4"/><path d="M6 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/></svg>
          },
          { label: 'Fee Pending', value: stats.byFee.find(f=>f._id==='Pending')?.count || 0, color: '#f59e0b', bg: 'rgba(245,158,11,0.08)',
            icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>
          },
        ].map((s, i) => (
          <div key={i} className="stat-card" style={{ animationDelay: `${i * 0.08}s` }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: s.bg, color: s.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {s.icon}
              </div>
              <span style={{ fontSize: 32, fontWeight: 700, color: s.color }}>{s.value}</span>
            </div>
            <div style={{ fontSize: 14, color: 'var(--text-secondary)', fontWeight: 500 }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20, marginBottom: 28 }}>
        {/* Monthly Trend */}
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 20, color: 'var(--text-primary)' }}>Monthly Admissions</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyData}>
              <XAxis dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 8, color: 'var(--text-primary)' }} />
              <Bar dataKey="count" radius={[6,6,0,0]}>
                {monthlyData.map((_, i) => <Cell key={i} fill={i === monthlyData.length-1 ? '#4f8ef7' : '#2d3748'} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Class Distribution */}
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 16, color: 'var(--text-primary)' }}>Class-wise Admissions</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {topClasses.map((cls, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 72, fontSize: 12, color: 'var(--text-secondary)', flexShrink: 0 }}>{cls._id}</div>
                <div style={{ flex: 1, background: 'var(--bg-secondary)', borderRadius: 4, height: 8, overflow: 'hidden' }}>
                  <div style={{ width: `${Math.min((cls.count / (stats.total || 1)) * 100 * 2, 100)}%`, height: '100%', background: 'linear-gradient(90deg, #4f8ef7, #7c3aed)', borderRadius: 4 }} />
                </div>
                <div style={{ width: 24, fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', textAlign: 'right' }}>{cls.count}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Admissions */}
      <div className="card">
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)' }}>Recent Admissions</h3>
          <Link href="/dashboard/students" className="btn btn-secondary btn-sm">View All</Link>
        </div>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Admission No.</th>
                <th>Student Name</th>
                <th>Class</th>
                <th>Gender</th>
                <th>Fee Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {stats.recent.map(s => (
                <tr key={s._id}>
                  <td>
                    <Link href={`/dashboard/students/${s._id}`} style={{ color: 'var(--accent-primary)', fontWeight: 600, textDecoration: 'none', fontSize: 13 }}>
                      {s.admissionNumber}
                    </Link>
                  </td>
                  <td style={{ fontWeight: 500 }}>{s.studentName}</td>
                  <td><span className="badge badge-blue">{s.classApplyingFor}</span></td>
                  <td style={{ color: 'var(--text-secondary)' }}>{s.gender}</td>
                  <td><span className={`badge ${FEE_BADGES[s.feeStatus]}`}>{s.feeStatus}</span></td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                    {s.admissionDate ? format(new Date(s.admissionDate), 'dd MMM yyyy') : '-'}
                  </td>
                </tr>
              ))}
              {stats.recent.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>No admissions yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
