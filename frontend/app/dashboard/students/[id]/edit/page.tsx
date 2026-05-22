'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const CLASSES = ['LKG','UKG','Class 1','Class 2','Class 3','Class 4','Class 5','Class 6','Class 7','Class 8','Class 9','Class 10','Class 11','Class 12'];
const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

export default function EditStudentPage() {
  const { id } = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<any>({});
  const [files, setFiles] = useState<Record<string, File | null>>({});

  useEffect(() => {
    api.get(`/students/${id}`).then(res => {
      const s = res.data.student;
      setForm({
        studentName: s.studentName || '', gender: s.gender || '', 
        dateOfBirth: s.dateOfBirth ? s.dateOfBirth.split('T')[0] : '',
        bloodGroup: s.bloodGroup || '', aadhaarNumber: s.aadhaarNumber || '',
        fatherName: s.fatherName || '', motherName: s.motherName || '',
        parentPhone: s.parentPhone || '', parentOccupation: s.parentOccupation || '',
        address: s.address || '', city: s.city || '', district: s.district || '', pincode: s.pincode || '',
        previousSchool: s.previousSchool || '', previousMarks: s.previousMarks || '',
        classApplyingFor: s.classApplyingFor || '',
        admissionDate: s.admissionDate ? s.admissionDate.split('T')[0] : '',
        feeStatus: s.feeStatus || 'Pending'
      });
    }).catch(() => { toast.error('Student not found'); router.push('/dashboard/students'); })
    .finally(() => setLoading(false));
  }, [id]);

  const set = (k: string, v: string) => setForm((f: any) => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v !== undefined && v !== '') fd.append(k, String(v)); });
      Object.entries(files).forEach(([k, f]) => { if (f) fd.append(k, f); });
      await api.put(`/students/${id}`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Student updated successfully');
      router.push(`/dashboard/students/${id}`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally { setSaving(false); }
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center' }}><div className="animate-spin" style={{ width: 32, height: 32, border: '3px solid var(--border-color)', borderTopColor: 'var(--accent-primary)', borderRadius: '50%', margin: '0 auto' }} /></div>;

  const Input = ({ name, type='text', label, placeholder='' }: any) => (
    <div>
      <label className="label">{label}</label>
      <input className="input" type={type} value={form[name] ?? ''} onChange={e => set(name, e.target.value)} placeholder={placeholder} />
    </div>
  );
  const Select = ({ name, label, options, placeholder }: any) => (
    <div>
      <label className="label">{label}</label>
      <select className="input" value={form[name] ?? ''} onChange={e => set(name, e.target.value)}>
        <option value="">{placeholder}</option>
        {options.map((o: string) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
  const FileInput = ({ name, label }: any) => (
    <div>
      <label className="label">{label}</label>
      <div style={{ border: '2px dashed var(--border-color)', borderRadius: 8, padding: '12px 16px' }}>
        <input type="file" accept=".jpg,.jpeg,.png,.pdf" id={`f-${name}`} style={{ display: 'none' }}
          onChange={e => setFiles(f => ({ ...f, [name]: e.target.files?.[0] || null }))} />
        <label htmlFor={`f-${name}`} style={{ cursor: 'pointer', fontSize: 13, color: files[name] ? 'var(--accent-primary)' : 'var(--text-secondary)' }}>
          {files[name] ? files[name]!.name : `Upload new file (optional)`}
        </label>
      </div>
    </div>
  );
  const Section = ({ title, children }: any) => (
    <div className="card" style={{ padding: 24, marginBottom: 20 }}>
      <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--accent-primary)', marginBottom: 18, paddingBottom: 10, borderBottom: '1px solid var(--border-color)' }}>{title}</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 16 }}>{children}</div>
    </div>
  );

  return (
    <div className="animate-fadeInUp" style={{ maxWidth: 900, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
        <button className="btn btn-secondary btn-sm" onClick={() => router.back()}>← Back</button>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700 }}>Edit Student</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Update student admission details</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <Section title="Student Information">
          <Input name="studentName" label="Student Name *" placeholder="Full name" />
          <Select name="gender" label="Gender *" options={['Male','Female','Other']} placeholder="Select gender" />
          <Input name="dateOfBirth" type="date" label="Date of Birth *" />
          <Select name="bloodGroup" label="Blood Group" options={BLOOD_GROUPS} placeholder="Select blood group" />
          <Input name="aadhaarNumber" label="Aadhaar Number" placeholder="12-digit" />
        </Section>
        <Section title="Parent Information">
          <Input name="fatherName" label="Father Name *" placeholder="Father's name" />
          <Input name="motherName" label="Mother Name *" placeholder="Mother's name" />
          <Input name="parentPhone" label="Phone *" placeholder="10-digit mobile" />
          <Input name="parentOccupation" label="Occupation" placeholder="Occupation" />
        </Section>
        <Section title="Address">
          <div style={{ gridColumn: '1 / -1' }}>
            <label className="label">Address *</label>
            <textarea className="input" value={form.address ?? ''} onChange={e => set('address', e.target.value)} rows={2} style={{ resize: 'vertical' }} />
          </div>
          <Input name="city" label="City *" placeholder="City" />
          <Input name="district" label="District *" placeholder="District" />
          <Input name="pincode" label="Pincode *" placeholder="6-digit" />
        </Section>
        <Section title="Academic Details">
          <Select name="classApplyingFor" label="Class *" options={CLASSES} placeholder="Select class" />
          <Input name="previousSchool" label="Previous School" placeholder="School name" />
          <Input name="previousMarks" type="number" label="Previous Marks (%)" placeholder="0-100" />
          <Input name="admissionDate" type="date" label="Admission Date" />
          <Select name="feeStatus" label="Fee Status" options={['Paid','Pending','Partial']} placeholder="Select" />
        </Section>
        <div className="card" style={{ padding: 24, marginBottom: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--accent-primary)', marginBottom: 16, paddingBottom: 10, borderBottom: '1px solid var(--border-color)' }}>Documents (Upload to replace)</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            <FileInput name="studentPhoto" label="Student Photo" />
            <FileInput name="birthCertificate" label="Birth Certificate" />
            <FileInput name="transferCertificate" label="Transfer Certificate" />
            <FileInput name="marksheet" label="Marksheet" />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-secondary" onClick={() => router.back()}>Cancel</button>
          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
