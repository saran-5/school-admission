'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const API_BASE = 'http://localhost:5000';
const FEE_BADGES: Record<string,string> = { Paid: 'badge-green', Pending: 'badge-red', Partial: 'badge-yellow' };

export default function StudentProfilePage() {
  const { id } = useParams();
  const router = useRouter();
  const [student, setStudent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showDelete, setShowDelete] = useState(false);

  useEffect(() => {
    api.get(`/students/${id}`)
      .then(res => setStudent(res.data.student))
      .catch(() => { toast.error('Student not found'); router.push('/dashboard/students'); })
      .finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    try {
      await api.delete(`/students/${id}`);
      toast.success('Deleted successfully');
      router.push('/dashboard/students');
    } catch { toast.error('Delete failed'); }
  };

  if (loading) return (
    <div style={{ display: 'grid', gap: 16 }}>
      {[...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: 120 }} />)}
    </div>
  );
  if (!student) return null;

  const InfoRow = ({ label, value }: { label: string; value: string }) => (
    <div style={{ paddingBottom: 14, borderBottom: '1px solid var(--border-color)' }}>
      <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--text-primary)' }}>{value || '—'}</div>
    </div>
  );

  return (
    <div className="animate-fadeInUp">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => router.back()}>← Back</button>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700 }}>{student.studentName}</h1>
            <div style={{ color: 'var(--accent-primary)', fontWeight: 600, fontSize: 14 }}>{student.admissionNumber}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary" onClick={() => window.print()}>Print Slip</button>
          <Link href={`/dashboard/students/${id}/edit`} className="btn btn-primary">Edit</Link>
          <button className="btn btn-danger" onClick={() => setShowDelete(true)}>Delete</button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 20, alignItems: 'start' }}>
        {/* Photo + Summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ padding: 24, textAlign: 'center' }}>
            <div style={{ width: 100, height: 100, borderRadius: '50%', background: 'var(--bg-secondary)', margin: '0 auto 16px', overflow: 'hidden', border: '3px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, fontWeight: 700, color: 'var(--accent-primary)' }}>
              {student.studentPhoto
                ? <img src={`${API_BASE}${student.studentPhoto}`} alt={student.studentName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                : student.studentName[0]?.toUpperCase()
              }
            </div>
            <h2 style={{ fontSize: 17, fontWeight: 700, marginBottom: 4 }}>{student.studentName}</h2>
            <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>{student.classApplyingFor}</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span className={`badge ${FEE_BADGES[student.feeStatus]}`} style={{ alignSelf: 'center' }}>{student.feeStatus}</span>
              <span className="badge badge-blue" style={{ alignSelf: 'center' }}>{student.gender}</span>
              {student.bloodGroup && <span className="badge badge-purple" style={{ alignSelf: 'center' }}>{student.bloodGroup}</span>}
            </div>
          </div>

          {/* Documents */}
          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 14, color: 'var(--text-secondary)' }}>Documents</h3>
            {[
              { label: 'Student Photo', key: 'studentPhoto' },
              { label: 'Birth Certificate', key: 'birthCertificate' },
              { label: 'Transfer Certificate', key: 'transferCertificate' },
              { label: 'Marksheet', key: 'marksheet' },
            ].map(d => (
              <div key={d.key} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-color)' }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{d.label}</span>
                {student[d.key]
                  ? <a href={`${API_BASE}${student[d.key]}`} target="_blank" rel="noreferrer" className="badge badge-green" style={{ fontSize: 11 }}>View</a>
                  : <span className="badge badge-red" style={{ fontSize: 11 }}>Missing</span>
                }
              </div>
            ))}
          </div>
        </div>

        {/* Details */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[
            { title: 'Personal Information', fields: [
              ['Admission Number', student.admissionNumber],
              ['Date of Birth', student.dateOfBirth ? format(new Date(student.dateOfBirth), 'dd MMMM yyyy') : ''],
              ['Gender', student.gender], ['Blood Group', student.bloodGroup],
              ['Aadhaar Number', student.aadhaarNumber],
            ]},
            { title: 'Parent / Guardian', fields: [
              ['Father Name', student.fatherName], ['Mother Name', student.motherName],
              ['Phone', student.parentPhone], ['Occupation', student.parentOccupation],
            ]},
            { title: 'Address', fields: [
              ['Street Address', student.address], ['City', student.city],
              ['District', student.district], ['Pincode', student.pincode],
            ]},
            { title: 'Academic Details', fields: [
              ['Class Applying For', student.classApplyingFor], ['Previous School', student.previousSchool],
              ['Previous Marks', student.previousMarks ? student.previousMarks + '%' : ''],
              ['Admission Date', student.admissionDate ? format(new Date(student.admissionDate), 'dd MMM yyyy') : ''],
              ['Fee Status', student.feeStatus],
            ]},
          ].map(section => (
            <div key={section.title} className="card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--accent-primary)', marginBottom: 18, paddingBottom: 10, borderBottom: '1px solid var(--border-color)' }}>{section.title}</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px 24px' }}>
                {section.fields.map(([l, v]) => <InfoRow key={l} label={l} value={v as string} />)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Delete Modal */}
      {showDelete && (
        <div className="modal-overlay" onClick={() => setShowDelete(false)}>
          <div className="modal-content" style={{ padding: 28, maxWidth: 360, width: '100%' }} onClick={e => e.stopPropagation()}>
            <h3 style={{ fontSize: 17, fontWeight: 600, marginBottom: 12, textAlign: 'center' }}>Delete this student?</h3>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', textAlign: 'center', marginBottom: 20 }}>This cannot be undone.</p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setShowDelete(false)}>Cancel</button>
              <button className="btn btn-danger" style={{ flex: 1, background: 'var(--accent-danger)', color: 'white' }} onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
