'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { useAuth } from '@/lib/auth';

interface Config {
  prefix: string;
  startNumber: number;
  currentNumber: number;
  year: number;
}

export default function SettingsPage() {
  const { user } = useAuth();
  const [config, setConfig] = useState<Config | null>(null);
  const [lastAdmNum, setLastAdmNum] = useState<string | null>(null);
  const [form, setForm] = useState({ prefix: 'ADM', startNumber: '1', year: String(new Date().getFullYear()) });
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/students/meta/admission-config')
      .then(res => {
        const c: Config = res.data.config;
        setConfig(c);
        setLastAdmNum(res.data.lastAdmissionNumber);
        setForm({ prefix: c.prefix, startNumber: String(c.startNumber), year: String(c.year) });
      })
      .catch(() => toast.error('Failed to load config'))
      .finally(() => setLoading(false));
  }, []);

  // Live preview
  useEffect(() => {
    const num = parseInt(form.startNumber) || 1;
    const p = (form.prefix || 'ADM').toUpperCase().trim();
    const y = form.year || new Date().getFullYear();
    setPreview(`${p}${y}${String(num).padStart(4, '0')}`);
  }, [form]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.prefix.trim()) { toast.error('Prefix is required'); return; }
    const startNum = parseInt(form.startNumber);
    if (isNaN(startNum) || startNum < 1) { toast.error('Start number must be at least 1'); return; }
    setSaving(true);
    try {
      const res = await api.post('/students/meta/admission-config', {
        prefix: form.prefix.trim().toUpperCase(),
        startNumber: startNum,
        year: parseInt(form.year) || new Date().getFullYear()
      });
      setConfig(res.data.config);
      toast.success(res.data.message || 'Configuration saved!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  const isAdmin = user?.role === 'admin';

  return (
    <div className="animate-fadeInUp" style={{ maxWidth: 680, margin: '0 auto' }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Settings</h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginTop: 4 }}>Configure admission number format and system preferences</p>
      </div>

      {/* Admission Number Config */}
      <div className="card" style={{ padding: 28, marginBottom: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 22, paddingBottom: 16, borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ width: 42, height: 42, borderRadius: 10, background: 'rgba(79,142,247,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
              <rect x="3" y="14" width="7" height="7"/><path d="M14 14h7v7"/>
            </svg>
          </div>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 600 }}>Admission Number Format</h3>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
              {isAdmin ? 'Set the starting number and prefix for admission IDs' : 'View current admission number configuration'}
            </p>
          </div>
        </div>

        {/* Current Status */}
        {config && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 24 }}>
            {[
              { label: 'Current Prefix', value: config.prefix },
              { label: 'Year', value: String(config.year) },
              { label: 'Started From', value: `#${config.startNumber}` },
              { label: 'Next Number', value: `#${config.currentNumber}` },
              { label: 'Last Issued', value: lastAdmNum || 'None yet' },
            ].map(item => (
              <div key={item.label} style={{ padding: '12px 16px', background: 'var(--bg-secondary)', borderRadius: 10, border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>{item.label}</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-primary)' }}>{item.value}</div>
              </div>
            ))}
          </div>
        )}

        {loading && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24 }}>
            {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: 64 }} />)}
          </div>
        )}

        {/* Preview */}
        <div style={{ padding: '16px 20px', background: 'rgba(79,142,247,0.06)', border: '1px dashed var(--accent-primary)', borderRadius: 10, marginBottom: 24, textAlign: 'center' }}>
          <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.06em' }}>Next Admission Number Preview</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: 'var(--accent-primary)', letterSpacing: 2 }}>{preview}</div>
        </div>

        {isAdmin ? (
          <form onSubmit={handleSave}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 20 }}>
              <div>
                <label className="label">Prefix <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>(letters only)</span></label>
                <input className="input" value={form.prefix}
                  onChange={e => setForm(f => ({ ...f, prefix: e.target.value.replace(/[^a-zA-Z]/g, '').toUpperCase() }))}
                  placeholder="ADM" maxLength={6} style={{ textTransform: 'uppercase', letterSpacing: 2, fontWeight: 700 }} />
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>e.g. ADM, STU, SCH</div>
              </div>
              <div>
                <label className="label">Year</label>
                <input className="input" value={form.year} type="number" min="2000" max="2099"
                  onChange={e => setForm(f => ({ ...f, year: e.target.value }))}
                  placeholder={String(new Date().getFullYear())} />
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Academic year</div>
              </div>
              <div>
                <label className="label">Start From Number</label>
                <input className="input" value={form.startNumber} type="number" min="1" max="9999"
                  onChange={e => setForm(f => ({ ...f, startNumber: e.target.value }))}
                  placeholder="1" />
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>e.g. 1 → 0001, 100 → 0100</div>
              </div>
            </div>

            <div style={{ padding: '12px 16px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: 8, marginBottom: 20 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" style={{ flexShrink: 0, marginTop: 1 }}>
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
                </svg>
                <div style={{ fontSize: 13, color: '#f59e0b' }}>
                  <strong>Important:</strong> Saving this resets the counter to your start number. Existing admission numbers won't change. Only do this at the beginning of a new academic year.
                </div>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Configuration'}
            </button>
          </form>
        ) : (
          <div style={{ padding: '14px 18px', background: 'var(--bg-secondary)', borderRadius: 8, border: '1px solid var(--border-color)' }}>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              Only administrators can change the admission number configuration. Contact your admin.
            </p>
          </div>
        )}
      </div>

      {/* Info card */}
      <div className="card" style={{ padding: 24 }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>How Admission Numbers Work</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[
            { title: 'Format', desc: 'PREFIX + YEAR + 4-digit number  →  ADM20240001' },
            { title: 'Staff can edit', desc: 'The suggested number appears in the admission form but staff can type any number they want.' },
            { title: 'Auto-increment', desc: 'After each successful admission, the counter increases by 1 automatically.' },
            { title: 'Unique', desc: 'If a staff member types a duplicate number, the system will reject it and show an error.' },
          ].map(item => (
            <div key={item.title} style={{ display: 'flex', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--border-color)' }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent-primary)', marginTop: 6, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 2 }}>{item.title}</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
