'use client';
import { useState, useEffect, useCallback } from 'react';
import styles from './page.module.css';

const STATUS_COLORS = {
  Sent: '#6b7280',
  Replied: '#3b82f6',
  Interested: '#f59e0b',
  Converted: '#10b981',
  Dead: '#ef4444',
};

const TYPE_COLORS = {
  SMS: '#10b981',
  Email: '#3b82f6',
};

const FILTERS = ['All', 'SMS', 'Email', 'Replied', 'Interested', 'Converted'];

export default function Dashboard() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [editingNotes, setEditingNotes] = useState({});
  const [notesValues, setNotesValues] = useState({});

  const fetchRecords = useCallback(async () => {
    try {
      const res = await fetch('/api/outreach');
      const data = await res.json();
      setRecords(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  const filtered = records.filter((r) => {
    if (r.archived) return false;
    const matchSearch =
      search === '' ||
      r.businessName.toLowerCase().includes(search.toLowerCase()) ||
      r.contact.toLowerCase().includes(search.toLowerCase());
    if (!matchSearch) return false;
    if (filter === 'All') return true;
    if (filter === 'SMS') return r.contactType === 'SMS';
    if (filter === 'Email') return r.contactType === 'Email';
    return r.status === filter;
  });

  const stats = {
    total: records.filter((r) => !r.archived).length,
    replied: records.filter((r) => r.status === 'Replied' && !r.archived).length,
    interested: records.filter((r) => r.status === 'Interested' && !r.archived).length,
    converted: records.filter((r) => r.status === 'Converted' && !r.archived).length,
    revenue: records
      .filter((r) => r.status === 'Converted' && !r.archived)
      .reduce((sum, r) => sum + (Number(r.revenue) || 0), 0),
  };

  async function updateStatus(id, status) {
    await fetch(`/api/outreach/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    fetchRecords();
  }

  async function archiveRecord(id) {
    await fetch(`/api/outreach/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ archived: true }),
    });
    fetchRecords();
  }

  async function saveNotes(id) {
    const notes = notesValues[id] ?? '';
    await fetch(`/api/outreach/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notes }),
    });
    setEditingNotes((prev) => ({ ...prev, [id]: false }));
    fetchRecords();
  }

  async function deleteRecord(id) {
    if (!confirm('Delete this record?')) return;
    await fetch(`/api/outreach/${id}`, { method: 'DELETE' });
    fetchRecords();
  }

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div>
            <h1 className={styles.logo}>📡 Outreach Tracker</h1>
            <p className={styles.logoSub}>NuPeeks CRM — Track every text & email</p>
          </div>
          <button className={styles.addBtn} onClick={() => setShowModal(true)}>
            + Add Record
          </button>
        </div>
      </header>

      <main className={styles.main}>
        {/* Stats Row */}
        <div className={styles.statsRow}>
          {[
            { label: 'Total Sent', value: stats.total, color: '#6b7280' },
            { label: 'Replied', value: stats.replied, color: '#3b82f6' },
            { label: 'Interested', value: stats.interested, color: '#f59e0b' },
            { label: 'Converted', value: stats.converted, color: '#10b981' },
            {
              label: 'Revenue Earned',
              value: `$${stats.revenue.toLocaleString()}`,
              color: '#10b981',
            },
          ].map((s) => (
            <div key={s.label} className={styles.statCard}>
              <div className={styles.statValue} style={{ color: s.color }}>
                {s.value}
              </div>
              <div className={styles.statLabel}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filter + Search */}
        <div className={styles.controls}>
          <div className={styles.filterTabs}>
            {FILTERS.map((f) => (
              <button
                key={f}
                className={`${styles.filterTab} ${filter === f ? styles.filterTabActive : ''}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
          <input
            className={styles.searchInput}
            placeholder="Search business or contact..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Records */}
        {loading ? (
          <div className={styles.empty}>Loading...</div>
        ) : filtered.length === 0 ? (
          <div className={styles.empty}>
            No records yet.{' '}
            <button className={styles.emptyAdd} onClick={() => setShowModal(true)}>
              Add your first outreach →
            </button>
          </div>
        ) : (
          <div className={styles.table}>
            <div className={styles.tableHead}>
              <span>Business</span>
              <span>Contact</span>
              <span>Demo Site</span>
              <span>Message</span>
              <span>Date</span>
              <span>Status</span>
              <span>Notes</span>
              <span>Actions</span>
            </div>
            {filtered.map((r) => (
              <div key={r.id} className={styles.tableRow}>
                <div className={styles.cellBiz}>
                  <span className={styles.bizName}>{r.businessName}</span>
                  <span
                    className={styles.typeBadge}
                    style={{ background: TYPE_COLORS[r.contactType] + '22', color: TYPE_COLORS[r.contactType] }}
                  >
                    {r.contactType}
                  </span>
                </div>
                <div className={styles.cellContact}>{r.contact}</div>
                <div className={styles.cellDemo}>
                  {r.demoUrl ? (
                    <a href={r.demoUrl} target="_blank" rel="noreferrer" className={styles.demoLink}>
                      View Site ↗
                    </a>
                  ) : (
                    <span className={styles.noData}>—</span>
                  )}
                </div>
                <div className={styles.cellMsg}>
                  <span
                    className={styles.msgPreview}
                    onClick={() => setExpandedId(expandedId === r.id ? null : r.id)}
                  >
                    {expandedId === r.id ? r.message : r.message.slice(0, 60) + (r.message.length > 60 ? '…' : '')}
                  </span>
                </div>
                <div className={styles.cellDate}>
                  {new Date(r.dateSent).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>
                <div className={styles.cellStatus}>
                  <span
                    className={styles.statusBadge}
                    style={{ background: STATUS_COLORS[r.status] + '22', color: STATUS_COLORS[r.status] }}
                  >
                    {r.status}
                  </span>
                </div>
                <div className={styles.cellNotes}>
                  {editingNotes[r.id] ? (
                    <div className={styles.notesEdit}>
                      <textarea
                        className={styles.notesInput}
                        value={notesValues[r.id] ?? r.notes}
                        onChange={(e) => setNotesValues((prev) => ({ ...prev, [r.id]: e.target.value }))}
                        rows={2}
                      />
                      <div className={styles.notesBtns}>
                        <button className={styles.notesSave} onClick={() => saveNotes(r.id)}>Save</button>
                        <button className={styles.notesCancel} onClick={() => setEditingNotes((prev) => ({ ...prev, [r.id]: false }))}>✕</button>
                      </div>
                    </div>
                  ) : (
                    <span
                      className={styles.notesText}
                      onClick={() => {
                        setNotesValues((prev) => ({ ...prev, [r.id]: r.notes }));
                        setEditingNotes((prev) => ({ ...prev, [r.id]: true }));
                      }}
                    >
                      {r.notes || <span className={styles.noData}>Add note…</span>}
                    </span>
                  )}
                </div>
                <div className={styles.cellActions}>
                  {r.status !== 'Replied' && (
                    <button className={styles.actionBtn} style={{ '--c': '#3b82f6' }} onClick={() => updateStatus(r.id, 'Replied')}>
                      Replied
                    </button>
                  )}
                  {r.status !== 'Interested' && (
                    <button className={styles.actionBtn} style={{ '--c': '#f59e0b' }} onClick={() => updateStatus(r.id, 'Interested')}>
                      Interested
                    </button>
                  )}
                  {r.status !== 'Converted' && (
                    <button className={styles.actionBtn} style={{ '--c': '#10b981' }} onClick={() => updateStatus(r.id, 'Converted')}>
                      Converted
                    </button>
                  )}
                  <button className={styles.actionBtn} style={{ '--c': '#6b7280' }} onClick={() => archiveRecord(r.id)}>
                    Archive
                  </button>
                  <button className={styles.deleteBtn} onClick={() => deleteRecord(r.id)}>✕</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {showModal && <AddModal onClose={() => setShowModal(false)} onAdded={fetchRecords} />}
    </div>
  );
}

function AddModal({ onClose, onAdded }) {
  const [form, setForm] = useState({
    businessName: '',
    contactType: 'SMS',
    contact: '',
    demoUrl: '',
    message: '',
    status: 'Sent',
    notes: '',
    revenue: '',
  });
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    await fetch('/api/outreach', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setSaving(false);
    onAdded();
    onClose();
  }

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2>Add Outreach Record</h2>
          <button className={styles.modalClose} onClick={onClose}>✕</button>
        </div>
        <form onSubmit={handleSubmit} className={styles.modalForm}>
          <div className={styles.formRow}>
            <label>Business Name *</label>
            <input
              required
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              placeholder="Joe's Plumbing LLC"
            />
          </div>
          <div className={styles.formRow2}>
            <div className={styles.formRow}>
              <label>Contact Type</label>
              <select value={form.contactType} onChange={(e) => setForm({ ...form, contactType: e.target.value })}>
                <option>SMS</option>
                <option>Email</option>
              </select>
            </div>
            <div className={styles.formRow}>
              <label>Phone / Email *</label>
              <input
                required
                value={form.contact}
                onChange={(e) => setForm({ ...form, contact: e.target.value })}
                placeholder={form.contactType === 'SMS' ? '(555) 555-0100' : 'owner@business.com'}
              />
            </div>
          </div>
          <div className={styles.formRow}>
            <label>Demo Site URL</label>
            <input
              type="url"
              value={form.demoUrl}
              onChange={(e) => setForm({ ...form, demoUrl: e.target.value })}
              placeholder="https://joes-plumbing.vercel.app"
            />
          </div>
          <div className={styles.formRow}>
            <label>Message Sent *</label>
            <textarea
              required
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Hey, I built a free demo website for your business..."
            />
          </div>
          <div className={styles.formRow2}>
            <div className={styles.formRow}>
              <label>Status</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                {Object.keys(STATUS_COLORS).map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className={styles.formRow}>
              <label>Revenue ($)</label>
              <input
                type="number"
                value={form.revenue}
                onChange={(e) => setForm({ ...form, revenue: e.target.value })}
                placeholder="0"
              />
            </div>
          </div>
          <div className={styles.formRow}>
            <label>Notes</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Any additional context..."
            />
          </div>
          <div className={styles.modalActions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose}>Cancel</button>
            <button type="submit" className={styles.submitBtn} disabled={saving}>
              {saving ? 'Saving…' : 'Add Record'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
