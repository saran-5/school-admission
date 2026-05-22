'use client';
import React, { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const CLASSES = ['LKG','UKG','Class 1','Class 2','Class 3','Class 4','Class 5','Class 6','Class 7','Class 8','Class 9','Class 10','Class 11','Class 12'];
const BLOOD_GROUPS = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];

// ────────────────────────────────────────────────────────────────────────────
// Sub-components defined OUTSIDE to prevent remount on every render
// ────────────────────────────────────────────────────────────────────────────
const FormField = React.memo(({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) => (
  <div>
    <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 6 }}>{label}</label>
    {children}
    {error && <div style={{ color: 'var(--accent-danger)', fontSize: 12, marginTop: 4 }}>{error}</div>}
  </div>
));
FormField.displayName = 'FormField';

const TextInput = React.memo(({ value, onChange, placeholder = '', type = 'text', hasError = false, ...rest }: {
  value: string; onChange: (v: string) => void; placeholder?: string; type?: string; hasError?: boolean; [k: string]: any;
}) => (
  <input
    className="input" type={type} value={value} placeholder={placeholder}
    onChange={e => onChange(e.target.value)}
    style={hasError ? { borderColor: 'var(--accent-danger)' } : {}}
    {...rest}
  />
));
TextInput.displayName = 'TextInput';

const SelectInput = React.memo(({ value, onChange, options, placeholder, hasError = false }: {
  value: string; onChange: (v: string) => void; options: string[]; placeholder: string; hasError?: boolean;
}) => (
  <select className="input" value={value} onChange={e => onChange(e.target.value)}
    style={hasError ? { borderColor: 'var(--accent-danger)' } : {}}>
    <option value="">{placeholder}</option>
    {options.map(o => <option key={o} value={o}>{o}</option>)}
  </select>
));
SelectInput.displayName = 'SelectInput';

const NumberInput = React.memo(({ value, onChange, placeholder = '', min, max, hasError = false }: {
  value: string; onChange: (v: string) => void; placeholder?: string; min?: number; max?: number; hasError?: boolean;
}) => (
  <input className="input" type="number" value={value} placeholder={placeholder}
    min={min} max={max} onChange={e => onChange(e.target.value)}
    style={hasError ? { borderColor: 'var(--accent-danger)' } : {}} />
));
NumberInput.displayName = 'NumberInput';

const FileUploadInput = React.memo(({ name, label, file, onChange, accept = '.jpg,.jpeg,.png,.pdf' }: {
  name: string; label: string; file: File | null; onChange: (f: File | null) => void; accept?: string;
}) => (
  <div>
    <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 6 }}>{label}</label>
    <div style={{ border: `2px dashed ${file ? 'var(--accent-primary)' : 'var(--border-color)'}`, borderRadius: 8, padding: '12px 16px', background: file ? 'rgba(79,142,247,0.05)' : 'transparent', transition: 'all 0.2s' }}>
      <input type="file" accept={accept} style={{ display: 'none' }} id={`file-${name}`}
        onChange={e => onChange(e.target.files?.[0] || null)} />
      <label htmlFor={`file-${name}`} style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={file ? 'var(--accent-primary)' : 'var(--text-muted)'} strokeWidth="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17,8 12,3 7,8"/><line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
        <span style={{ fontSize: 13, color: file ? 'var(--accent-primary)' : 'var(--text-secondary)' }}>
          {file ? file.name : `Choose file…`}
        </span>
      </label>
    </div>
  </div>
));
FileUploadInput.displayName = 'FileUploadInput';

const PhotoPreview = React.memo(({ file, onChange }: { file: File | null; onChange: (f: File | null) => void }) => {
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    if (!file) { setPreview(null); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return (
    <div>
      <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 6 }}>Student Photo</label>
      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div style={{ width: 80, height: 80, borderRadius: 12, border: `2px dashed ${file ? 'var(--accent-primary)' : 'var(--border-color)'}`, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-secondary)', flexShrink: 0 }}>
          {preview
            ? <img src={preview} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            : <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5"><circle cx="12" cy="8" r="4"/><path d="M6 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2"/></svg>
          }
        </div>
        <div>
          <input type="file" accept=".jpg,.jpeg,.png" style={{ display: 'none' }} id="file-studentPhoto"
            onChange={e => onChange(e.target.files?.[0] || null)} />
          <label htmlFor="file-studentPhoto" className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17,8 12,3 7,8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            {file ? 'Change Photo' : 'Upload Photo'}
          </label>
          {file && (
            <button type="button" onClick={() => onChange(null)}
              style={{ display: 'block', marginTop: 6, fontSize: 12, color: 'var(--accent-danger)', background: 'none', border: 'none', cursor: 'pointer' }}>
              Remove
            </button>
          )}
          <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>JPG or PNG, max 5MB</div>
        </div>
      </div>
    </div>
  );
});
PhotoPreview.displayName = 'PhotoPreview';

const SectionCard = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="card" style={{ padding: 24, marginBottom: 20 }}>
    <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--accent-primary)', marginBottom: 20, paddingBottom: 10, borderBottom: '1px solid var(--border-color)' }}>{title}</h3>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: 16 }}>{children}</div>
  </div>
);

// ────────────────────────────────────────────────────────────────────────────
// Main Page
// ────────────────────────────────────────────────────────────────────────────
interface Errors { [k: string]: string }

const EMPTY_FORM = {
  admissionNumber: '', studentName: '', gender: '', dateOfBirth: '', bloodGroup: '',
  aadhaarNumber: '', fatherName: '', motherName: '', parentPhone: '', parentOccupation: '',
  address: '', city: '', district: '', pincode: '',
  previousSchool: '', previousMarks: '',
  classApplyingFor: '', admissionDate: new Date().toISOString().split('T')[0], feeStatus: 'Pending',
  totalFee: '', feePaid: '',
};

export default function NewAdmissionPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [admittedStudent, setAdmittedStudent] = useState<any>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [errors, setErrors] = useState<Errors>({});
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [files, setFiles] = useState<Record<string, File | null>>({ birthCertificate: null, transferCertificate: null, marksheet: null });
  const [loadingAdmNum, setLoadingAdmNum] = useState(true);

  // Fetch suggested admission number on mount
  useEffect(() => {
    api.get('/students/meta/next-admission-number')
      .then(res => setForm(f => ({ ...f, admissionNumber: res.data.suggested })))
      .catch(() => {})
      .finally(() => setLoadingAdmNum(false));
  }, []);

  const setField = useCallback((k: string, v: string) => {
    setForm(f => ({ ...f, [k]: v }));
    setErrors(e => ({ ...e, [k]: '' }));
  }, []);

  // Auto-calc fee status
  useEffect(() => {
    const total = parseFloat(form.totalFee) || 0;
    const paid = parseFloat(form.feePaid) || 0;
    if (total === 0) { setForm(f => ({ ...f, feeStatus: 'Pending' })); return; }
    if (paid >= total) setForm(f => ({ ...f, feeStatus: 'Paid' }));
    else if (paid > 0) setForm(f => ({ ...f, feeStatus: 'Partial' }));
    else setForm(f => ({ ...f, feeStatus: 'Pending' }));
  }, [form.totalFee, form.feePaid]);

  const validate = () => {
    const e: Errors = {};
    if (!form.admissionNumber.trim()) e.admissionNumber = 'Required';
    if (!form.studentName.trim()) e.studentName = 'Required';
    if (!form.gender) e.gender = 'Required';
    if (!form.dateOfBirth) e.dateOfBirth = 'Required';
    if (!form.fatherName.trim()) e.fatherName = 'Required';
    if (!form.motherName.trim()) e.motherName = 'Required';
    if (!form.parentPhone.trim()) e.parentPhone = 'Required';
    else if (!/^\d{10}$/.test(form.parentPhone)) e.parentPhone = 'Must be 10 digits';
    if (!form.address.trim()) e.address = 'Required';
    if (!form.city.trim()) e.city = 'Required';
    if (!form.district.trim()) e.district = 'Required';
    if (!form.pincode.trim()) e.pincode = 'Required';
    else if (!/^\d{6}$/.test(form.pincode)) e.pincode = 'Must be 6 digits';
    if (!form.classApplyingFor) e.classApplyingFor = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) { toast.error('Please fix the highlighted fields'); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => { if (v !== '') fd.append(k, v); });
      if (photoFile) fd.append('studentPhoto', photoFile);
      Object.entries(files).forEach(([k, f]) => { if (f) fd.append(k, f); });
      const res = await api.post('/students', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setAdmittedStudent(res.data.student);
      toast.success('Admission recorded successfully!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save admission');
    } finally { setLoading(false); }
  };

  if (admittedStudent) {
    return (
      <AdmissionSlip
        student={admittedStudent}
        onNew={() => {
          setAdmittedStudent(null);
          setForm({ ...EMPTY_FORM, admissionDate: new Date().toISOString().split('T')[0] });
          setPhotoFile(null);
          setFiles({ birthCertificate: null, transferCertificate: null, marksheet: null });
          setLoadingAdmNum(true);
          api.get('/students/meta/next-admission-number')
            .then(r => setForm(f => ({ ...f, admissionNumber: r.data.suggested })))
            .finally(() => setLoadingAdmNum(false));
        }}
        onView={() => router.push(`/dashboard/students/${admittedStudent._id}`)}
      />
    );
  }

  const feeStatusColor = { Paid: '#10b981', Pending: '#ef4444', Partial: '#f59e0b' }[form.feeStatus] || '#8892a4';

  return (
    <div style={{ maxWidth: 920, margin: '0 auto' }} className="animate-fadeInUp">
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>New Admission</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>Fill in all required fields to register a new student</p>
      </div>

      <form onSubmit={handleSubmit} autoComplete="off">
        {/* Admission Number */}
        <SectionCard title="Admission Number">
          <div style={{ gridColumn: '1 / -1' }}>
            <FormField label="Admission Number *" error={errors.admissionNumber}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <input
                  className="input"
                  value={form.admissionNumber}
                  onChange={e => setField('admissionNumber', e.target.value)}
                  placeholder={loadingAdmNum ? 'Loading...' : 'e.g. ADM20240001'}
                  style={{ maxWidth: 260, ...(errors.admissionNumber ? { borderColor: 'var(--accent-danger)' } : {}), fontWeight: 700, fontSize: 16, letterSpacing: 1 }}
                />
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>← Editable. Change if needed.</span>
              </div>
            </FormField>
          </div>
        </SectionCard>

        {/* Student Info */}
        <SectionCard title="Student Information">
          <div style={{ gridColumn: '1 / -1' }}>
            <PhotoPreview file={photoFile} onChange={setPhotoFile} />
          </div>
          <FormField label="Student Name *" error={errors.studentName}>
            <TextInput value={form.studentName} onChange={v => setField('studentName', v)} placeholder="Full name" hasError={!!errors.studentName} />
          </FormField>
          <FormField label="Gender *" error={errors.gender}>
            <SelectInput value={form.gender} onChange={v => setField('gender', v)} options={['Male','Female','Other']} placeholder="Select gender" hasError={!!errors.gender} />
          </FormField>
          <FormField label="Date of Birth *" error={errors.dateOfBirth}>
            <TextInput value={form.dateOfBirth} onChange={v => setField('dateOfBirth', v)} type="date" hasError={!!errors.dateOfBirth} />
          </FormField>
          <FormField label="Blood Group">
            <SelectInput value={form.bloodGroup} onChange={v => setField('bloodGroup', v)} options={BLOOD_GROUPS} placeholder="Select blood group" />
          </FormField>
          <FormField label="Aadhaar Number">
            <TextInput value={form.aadhaarNumber} onChange={v => setField('aadhaarNumber', v)} placeholder="12-digit Aadhaar" />
          </FormField>
        </SectionCard>

        {/* Parent Info */}
        <SectionCard title="Parent / Guardian Information">
          <FormField label="Father Name *" error={errors.fatherName}>
            <TextInput value={form.fatherName} onChange={v => setField('fatherName', v)} placeholder="Father's full name" hasError={!!errors.fatherName} />
          </FormField>
          <FormField label="Mother Name *" error={errors.motherName}>
            <TextInput value={form.motherName} onChange={v => setField('motherName', v)} placeholder="Mother's full name" hasError={!!errors.motherName} />
          </FormField>
          <FormField label="Parent Phone *" error={errors.parentPhone}>
            <TextInput value={form.parentPhone} onChange={v => setField('parentPhone', v)} placeholder="10-digit mobile" hasError={!!errors.parentPhone} />
          </FormField>
          <FormField label="Parent Occupation">
            <TextInput value={form.parentOccupation} onChange={v => setField('parentOccupation', v)} placeholder="Occupation" />
          </FormField>
        </SectionCard>

        {/* Address */}
        <SectionCard title="Address">
          <div style={{ gridColumn: '1 / -1' }}>
            <FormField label="Street Address *" error={errors.address}>
              <textarea className="input" value={form.address} onChange={e => setField('address', e.target.value)}
                placeholder="Door no., street, locality" rows={2}
                style={{ resize: 'vertical', ...(errors.address ? { borderColor: 'var(--accent-danger)' } : {}) }} />
            </FormField>
          </div>
          <FormField label="City *" error={errors.city}>
            <TextInput value={form.city} onChange={v => setField('city', v)} placeholder="City" hasError={!!errors.city} />
          </FormField>
          <FormField label="District *" error={errors.district}>
            <TextInput value={form.district} onChange={v => setField('district', v)} placeholder="District" hasError={!!errors.district} />
          </FormField>
          <FormField label="Pincode *" error={errors.pincode}>
            <TextInput value={form.pincode} onChange={v => setField('pincode', v)} placeholder="6-digit pincode" hasError={!!errors.pincode} />
          </FormField>
        </SectionCard>

        {/* Academic */}
        <SectionCard title="Academic Details">
          <FormField label="Class Applying For *" error={errors.classApplyingFor}>
            <SelectInput value={form.classApplyingFor} onChange={v => setField('classApplyingFor', v)} options={CLASSES} placeholder="Select class" hasError={!!errors.classApplyingFor} />
          </FormField>
          <FormField label="Previous School">
            <TextInput value={form.previousSchool} onChange={v => setField('previousSchool', v)} placeholder="Previous school name" />
          </FormField>
          <FormField label="Previous Marks (%)">
            <NumberInput value={form.previousMarks} onChange={v => setField('previousMarks', v)} placeholder="e.g. 85" min={0} max={100} />
          </FormField>
          <FormField label="Admission Date">
            <TextInput value={form.admissionDate} onChange={v => setField('admissionDate', v)} type="date" />
          </FormField>
        </SectionCard>

        {/* Fees */}
        <div className="card" style={{ padding: 24, marginBottom: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--accent-primary)', marginBottom: 20, paddingBottom: 10, borderBottom: '1px solid var(--border-color)' }}>Fee Details</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            <FormField label="Total Fee (₹)">
              <NumberInput value={form.totalFee} onChange={v => setField('totalFee', v)} placeholder="e.g. 15000" min={0} />
            </FormField>
            <FormField label="Amount Paid (₹)">
              <NumberInput value={form.feePaid} onChange={v => setField('feePaid', v)} placeholder="e.g. 5000" min={0} />
            </FormField>
            <FormField label="Balance (₹)">
              <div className="input" style={{ background: 'var(--bg-primary)', cursor: 'default', fontWeight: 600 }}>
                ₹ {Math.max(0, (parseFloat(form.totalFee)||0) - (parseFloat(form.feePaid)||0)).toLocaleString('en-IN')}
              </div>
            </FormField>
            <FormField label="Fee Status">
              <div className="input" style={{ background: 'var(--bg-primary)', cursor: 'default', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: feeStatusColor, display: 'inline-block' }} />
                <span style={{ fontWeight: 600, color: feeStatusColor }}>{form.feeStatus}</span>
                <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>(auto)</span>
              </div>
            </FormField>
          </div>
        </div>

        {/* Documents */}
        <div className="card" style={{ padding: 24, marginBottom: 24 }}>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: 'var(--accent-primary)', marginBottom: 20, paddingBottom: 10, borderBottom: '1px solid var(--border-color)' }}>Documents</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            <FileUploadInput name="birthCertificate" label="Birth Certificate" file={files.birthCertificate} onChange={f => setFiles(prev => ({ ...prev, birthCertificate: f }))} />
            <FileUploadInput name="transferCertificate" label="Transfer Certificate" file={files.transferCertificate} onChange={f => setFiles(prev => ({ ...prev, transferCertificate: f }))} />
            <FileUploadInput name="marksheet" label="Marksheet" file={files.marksheet} onChange={f => setFiles(prev => ({ ...prev, marksheet: f }))} />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', paddingBottom: 40 }}>
          <button type="button" className="btn btn-secondary" onClick={() => router.back()}>Cancel</button>
          <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
            {loading
              ? <><span className="animate-spin" style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', display: 'inline-block' }} /> Saving...</>
              : '✓ Submit Admission'
            }
          </button>
        </div>
      </form>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// Admission Slip
// ────────────────────────────────────────────────────────────────────────────
function AdmissionSlip({ student, onNew, onView }: { student: any; onNew: () => void; onView: () => void }) {
  return (
    <div className="animate-fadeInUp" style={{ maxWidth: 680, margin: '0 auto' }}>
      <div style={{ textAlign: 'center', marginBottom: 28 }}>
        <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(16,185,129,0.1)', border: '3px solid #10b981', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px' }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5"><polyline points="20,6 9,17 4,12"/></svg>
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 700, color: '#10b981' }}>Admission Successful!</h2>
        <p style={{ color: 'var(--text-secondary)', marginTop: 6 }}>Student registered. Print the slip below.</p>
      </div>

      <div className="card" style={{ padding: 32 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, borderBottom: '2px solid var(--border-color)', paddingBottom: 20, marginBottom: 24 }}>
          {student.studentPhoto && (
            <img src={student.studentPhoto} alt={student.studentName}
              style={{ width: 80, height: 80, borderRadius: 12, objectFit: 'cover', border: '2px solid var(--border-color)', flexShrink: 0 }} />
          )}
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Admission Slip</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--accent-primary)', letterSpacing: 1 }}>{student.admissionNumber}</div>
            <div style={{ fontSize: 18, fontWeight: 600, marginTop: 2 }}>{student.studentName}</div>
            <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{student.classApplyingFor}</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px 24px' }}>
          {[
            ['Gender', student.gender], ['Date of Birth', student.dateOfBirth ? new Date(student.dateOfBirth).toLocaleDateString('en-IN') : '-'],
            ['Blood Group', student.bloodGroup || '-'], ['Aadhaar', student.aadhaarNumber || '-'],
            ['Father Name', student.fatherName], ['Mother Name', student.motherName],
            ['Phone', student.parentPhone], ['Class', student.classApplyingFor],
            ['Address', `${student.city}, ${student.district} - ${student.pincode}`],
            ['Total Fee', `₹${(student.totalFee||0).toLocaleString('en-IN')}`],
            ['Amount Paid', `₹${(student.feePaid||0).toLocaleString('en-IN')}`],
            ['Fee Status', student.feeStatus],
            ['Admission Date', student.admissionDate ? new Date(student.admissionDate).toLocaleDateString('en-IN') : '-'],
          ].map(([k, v]) => (
            <div key={k} style={{ paddingBottom: 10, borderBottom: '1px solid var(--border-color)' }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 2 }}>{k}</div>
              <div style={{ fontSize: 13, fontWeight: 500 }}>{v}</div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: 22, padding: '12px 16px', background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 8, textAlign: 'center' }}>
          <p style={{ fontSize: 12, color: '#10b981' }}>Computer generated slip — no signature required.</p>
        </div>
      </div>

      <div className="no-print" style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 20 }}>
        <button className="btn btn-secondary" onClick={() => window.print()}>🖨 Print Slip</button>
        <button className="btn btn-secondary" onClick={onView}>View Full Profile</button>
        <button className="btn btn-primary" onClick={onNew}>+ New Admission</button>
      </div>
    </div>
  );
}
