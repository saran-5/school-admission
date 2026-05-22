'use client';
import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const FEE_BADGES: Record<string,string> = { Paid: 'badge-green', Pending: 'badge-red', Partial: 'badge-yellow' };

export default function StudentsPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('');
  const [feeFilter, setFeeFilter] = useState('');
  const [page, setPage] = useState(1);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const CLASSES = ['LKG','UKG','Class 1','Class 2','Class 3','Class 4','Class 5','Class 6','Class 7','Class 8','Class 9','Class 10','Class 11','Class 12'];

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 15 };
      if (search) params.search = search;
      if (classFilter) params.class = classFilter;
      if (feeFilter) params.feeStatus = feeFilter;
      const res = await api.get('/students', { params });
      setStudents(res.data.students);
      setTotal(res.data.total);
    } catch { toast.error('Failed to load students'); }
    finally { setLoading(false); }
  }, [search, classFilter, feeFilter, page]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await api.delete(`/students/${deleteId}`);
      toast.success('Student deleted');
      setDeleteId(null);
      fetchStudents();
    } catch { toast.error('Delete failed'); }
    finally { setDeleting(false); }
  };

  return (
    <div className="animate-fadeInUp">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)' }}>Students</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 2 }}>{total} total admissions</p>
        </div>
        <Link href="/dashboard/admissions/new" className="btn btn-primary">+ New Admission</Link>
      </div>

      {/* Filters */}
      <div className="card" style={{ padding: 18, marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <input className="input" placeholder="Search by name, admission no., phone..." value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select className="input" style={{ width: 160 }} value={classFilter} onChange={e => { setClassFilter(e.target.value); setPage(1); }}>
          <option value="">All Classes</option>
          {CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select className="input" style={{ width: 140 }} value={feeFilter} onChange={e => { setFeeFilter(e.target.value); setPage(1); }}>
          <option value="">All Fees</option>
          {['Paid','Pending','Partial'].map(f => <option key={f} value={f}>{f}</option>)}
        </select>
        {(search || classFilter || feeFilter) && (
          <button className="btn btn-secondary btn-sm" onClick={() => { setSearch(''); setClassFilter(''); setFeeFilter(''); setPage(1); }}>Clear</button>
        )}
      </div>

      <div className="card">
        {loading ? (
          <div style={{ padding: 40, textAlign: 'center' }}>
            <div className="animate-spin" style={{ width: 32, height: 32, border: '3px solid var(--border-color)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%', margin: '0 auto' }} />
          </div>
        ) : (
          <>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Admission No.</th>
                    <th>Student Name</th>
                    <th>Class</th>
                    <th>Gender</th>
                    <th>Parent Phone</th>
                    <th>Fee Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map(s => (
                    <tr key={s._id}>
                      <td>
                        <Link href={`/dashboard/students/${s._id}`} style={{ color: 'var(--accent-primary)', fontWeight: 600, textDecoration: 'none', fontSize: 13 }}>
                          {s.admissionNumber}
                        </Link>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 13, fontWeight: 600, color: 'var(--accent-primary)' }}>
                            {s.studentPhoto ? <img src={`http://localhost:5000${s.studentPhoto}`} alt="" style={{ width: 32, height: 32, borderRadius: '50%', objectFit: 'cover' }} onError={e => { (e.target as HTMLImageElement).style.display='none'; }} /> : s.studentName[0]?.toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 500, fontSize: 14 }}>{s.studentName}</div>
                            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{s.fatherName}</div>
                          </div>
                        </div>
                      </td>
                      <td><span className="badge badge-blue">{s.classApplyingFor}</span></td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>{s.gender}</td>
                      <td style={{ fontSize: 13 }}>{s.parentPhone}</td>
                      <td><span className={`badge ${FEE_BADGES[s.feeStatus]}`}>{s.feeStatus}</span></td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
                        {s.admissionDate ? format(new Date(s.admissionDate), 'dd MMM yy') : '-'}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <Link href={`/dashboard/students/${s._id}`} className="btn btn-secondary btn-sm">View</Link>
                          <Link href={`/dashboard/students/${s._id}/edit`} className="btn btn-secondary btn-sm">Edit</Link>
                          <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(s._id)}>Del</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {students.length === 0 && (
                    <tr><td colSpan={8} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 48 }}>
                      {search ? 'No students match your search' : 'No admissions yet'}
                    </td></tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {total > 15 && (
              <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Showing {((page-1)*15)+1}–{Math.min(page*15,total)} of {total}</span>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-secondary btn-sm" disabled={page === 1} onClick={() => setPage(p => p-1)}>Prev</button>
                  <button className="btn btn-secondary btn-sm" disabled={page * 15 >= total} onClick={() => setPage(p => p+1)}>Next</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal-content" style={{ padding: 28, maxWidth: 380, width: '100%' }} onClick={e => e.stopPropagation()}>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{ width: 52, height: 52, borderRadius: '50%', background: 'rgba(239,68,68,0.1)', border: '2px solid rgba(239,68,68,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2"><polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/><path d="M10,11v6"/><path d="M14,11v6"/></svg>
              </div>
              <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: 8 }}>Delete Student?</h3>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)' }}>This action cannot be undone. All data will be permanently removed.</p>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn btn-danger" style={{ flex: 1, background: 'var(--accent-danger)', color: 'white' }} onClick={handleDelete} disabled={deleting}>
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
