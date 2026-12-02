import { useState, useEffect, useCallback } from 'react';
import { Plus, UserCog, Edit2, Eye, EyeOff, Settings2, CheckCircle2, XCircle } from 'lucide-react';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { Card, Spinner, EmptyState, Pagination, Modal, Input, Select } from '../components/ui.jsx';

const ROLES = ['admin','manager','producer'];

/* ── Toggle switch component ─────────────────────────────────── */
function Toggle({ checked, onChange, label, description, color = 'indigo' }) {
  const colors = {
    indigo:  checked ? 'bg-indigo-600' : 'bg-gray-300',
    emerald: checked ? 'bg-emerald-600' : 'bg-gray-300',
    red:     checked ? 'bg-red-500' : 'bg-gray-300',
  };
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div className="flex-1">
        <p className="text-sm font-semibold text-gray-800">{label}</p>
        {description && <p className="text-xs text-gray-400 mt-0.5">{description}</p>}
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors duration-200 shrink-0 mt-0.5 ${colors[color]}`}
      >
        <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
      </button>
    </div>
  );
}

/* ── Producer Settings Modal ─────────────────────────────────── */
function ProducerSettingsModal({ producer, onClose }) {
  const [settings, setSettings] = useState({
    wonQuotesRequired:    true,
    wonChecklistRequired: true,
    lostQuotesRequired:   true,
    notes: '',
  });
  const [loading, setLoading]   = useState(true);
  const [saving,  setSaving]    = useState(false);
  const [saved,   setSaved]     = useState(false);

  useEffect(() => {
    if (!producer) return;
    setLoading(true); setSaved(false);
    api.get(`/lead-settings/producer/${producer._id}`)
      .then((r) => setSettings({
        wonQuotesRequired:    r.data.settings?.wonQuotesRequired    ?? true,
        wonChecklistRequired: r.data.settings?.wonChecklistRequired ?? true,
        lostQuotesRequired:   r.data.settings?.lostQuotesRequired   ?? true,
        notes:                r.data.settings?.notes || '',
      }))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [producer]);

  const handleSave = async () => {
    setSaving(true); setSaved(false);
    try {
      await api.put(`/lead-settings/producer/${producer._id}`, settings);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save settings');
    } finally { setSaving(false); }
  };

  if (!producer) return null;

  return (
    <Modal open={!!producer} onClose={onClose} title="Lead Requirements" size="sm">
      <div className="space-y-1">
        {/* Producer info */}
        <div className="flex items-center gap-3 p-3 rounded-xl bg-indigo-50 border border-indigo-100 mb-4">
          <div className="w-9 h-9 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-sm">
            {producer.firstName[0]}{producer.lastName[0]}
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm">{producer.firstName} {producer.lastName}</p>
            <p className="text-xs text-gray-500">{producer.email}</p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-8"><Spinner className="w-6 h-6" /></div>
        ) : (
          <>
            {/* Won section */}
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 px-4 py-2 mb-2">
              <p className="text-xs font-bold text-emerald-700 uppercase tracking-widest mb-1">When Marking Won</p>
              <div className="divide-y divide-emerald-100">
                <Toggle
                  checked={settings.wonQuotesRequired}
                  onChange={(v) => setSettings((s) => ({ ...s, wonQuotesRequired: v }))}
                  label="Quotes mandatory"
                  description="Producer must add at least 2 quotes before marking Won"
                  color="emerald"
                />
                <Toggle
                  checked={settings.wonChecklistRequired}
                  onChange={(v) => setSettings((s) => ({ ...s, wonChecklistRequired: v }))}
                  label="Checklist mandatory"
                  description="All 6 Application & Risk Review items must be completed"
                  color="emerald"
                />
              </div>
            </div>

            {/* Lost section */}
            <div className="rounded-xl border border-red-200 bg-red-50/40 px-4 py-2 mb-3">
              <p className="text-xs font-bold text-red-600 uppercase tracking-widest mb-1">When Marking Lost</p>
              <Toggle
                checked={settings.lostQuotesRequired}
                onChange={(v) => setSettings((s) => ({ ...s, lostQuotesRequired: v }))}
                label="Quotes mandatory"
                description="Producer must add at least 2 quotes before marking Lost"
                color="red"
              />
            </div>

            {/* Notes */}
            <div>
              <label className="label text-xs">Internal Notes (optional)</label>
              <textarea
                value={settings.notes}
                onChange={(e) => setSettings((s) => ({ ...s, notes: e.target.value }))}
                className="input resize-none text-sm"
                rows={2}
                placeholder="e.g. New producer — relaxed requirements until Q2"
              />
            </div>

            {/* Summary */}
            <div className="rounded-xl bg-gray-50 border border-gray-200 p-3 mt-2">
              <p className="text-xs font-semibold text-gray-600 mb-2">Current Summary</p>
              <div className="space-y-1">
                {[
                  ['Won — Quotes',     settings.wonQuotesRequired],
                  ['Won — Checklist',  settings.wonChecklistRequired],
                  ['Lost — Quotes',    settings.lostQuotesRequired],
                ].map(([label, req]) => (
                  <div key={label} className="flex items-center justify-between text-xs">
                    <span className="text-gray-500">{label}</span>
                    <span className={`flex items-center gap-1 font-semibold ${req ? 'text-red-600' : 'text-emerald-600'}`}>
                      {req ? <><XCircle className="w-3.5 h-3.5" /> Mandatory</> : <><CheckCircle2 className="w-3.5 h-3.5" /> Optional</>}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-2">
              {saved && (
                <span className="text-xs text-emerald-600 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Saved!
                </span>
              )}
              <div className="flex gap-2 ml-auto">
                <button onClick={onClose} className="btn-secondary btn-sm">Cancel</button>
                <button onClick={handleSave} disabled={saving} className="btn-primary btn-sm">
                  {saving ? 'Saving…' : 'Save Settings'}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}

/* ══════════════════════════════════════════════════════════════
   MAIN USERS PAGE
══════════════════════════════════════════════════════════════ */
export default function Users() {
  const [users, setUsers]           = useState([]);
  const [pagination, setPagination] = useState({ page:1,pages:1,total:0 });
  const [loading, setLoading]       = useState(true);
  const [page, setPage]             = useState(1);
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch]         = useState('');
  const [showModal, setShowModal]   = useState(false);
  const [editing, setEditing]       = useState(null);
  const [saving, setSaving]         = useState(false);
  const [showPass, setShowPass]     = useState(false);
  const [settingsProducer, setSettingsProducer] = useState(null);
  const [form, setForm] = useState({ firstName:'',lastName:'',email:'',password:'',role:'producer',phone:'',country:'',isActive:true });

  // Get current logged-in user to hide self-deactivate
  const { user: currentUser } = useAuth();

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/users', { params: { page, limit:20, role:roleFilter||undefined, search:search||undefined } });
      setUsers(res.data.data); setPagination(res.data.pagination);
    } catch {} finally { setLoading(false); }
  }, [page, roleFilter, search]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const openCreate = () => { setEditing(null); setForm({ firstName:'',lastName:'',email:'',password:'',role:'producer',phone:'',country:'',isActive:true }); setShowModal(true); };
  const openEdit   = (u) => { setEditing(u); setForm({ firstName:u.firstName,lastName:u.lastName,email:u.email,password:'',role:u.role,phone:u.phone||'',country:u.country||'',isActive:u.isActive }); setShowModal(true); };

  const handleSave = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const payload = { ...form };
      if (!payload.password) delete payload.password;
      editing ? await api.put(`/users/${editing._id}`, payload) : await api.post('/users', payload);
      setShowModal(false); fetchUsers();
    } catch (err) { alert(err.response?.data?.message||'Error'); } finally { setSaving(false); }
  };

  const handleDeactivate = async (u) => {
    if (!window.confirm(`Deactivate ${u.firstName} ${u.lastName}?`)) return;
    try { await api.delete(`/users/${u._id}`); fetchUsers(); } catch (err) { alert(err.response?.data?.message); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-800">Users</h1>
        <button onClick={openCreate} className="btn-primary"><Plus className="w-4 h-4" /> New User</button>
      </div>

      <Card>
        <div className="p-4 flex gap-3 flex-wrap">
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search users…" className="input flex-1 min-w-[180px]" />
          <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }} className="input w-auto">
            <option value="">All Roles</option>
            {ROLES.map((r) => <option key={r} className="capitalize">{r}</option>)}
          </select>
        </div>

        {loading ? <div className="flex justify-center py-12"><Spinner className="w-7 h-7" /></div>
        : users.length === 0 ? (
          <EmptyState icon={UserCog} title="No users found" action={<button onClick={openCreate} className="btn-primary">New User</button>} />
        ) : (
          <div className="overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr><th>Name</th><th>Email</th><th>Role</th><th>Phone</th><th>Status</th><th>Last Login</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50">
                    <td className="font-medium">{u.firstName} {u.lastName}</td>
                    <td>{u.email}</td>
                    <td>
                      <span className={`text-xs font-semibold capitalize px-2 py-0.5 rounded-full ${
                        u.role==='admin'   ? 'bg-indigo-100 text-indigo-700' :
                        u.role==='manager' ? 'bg-purple-100 text-purple-700' :
                                             'bg-blue-100 text-blue-700'
                      }`}>{u.role}</span>
                    </td>
                    <td>{u.phone||'—'}</td>
                    <td><span className={`text-xs font-medium ${u.isActive?'text-emerald-600':'text-red-500'}`}>{u.isActive?'Active':'Inactive'}</span></td>
                    <td className="text-xs">{u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleDateString() : '—'}</td>
                    <td>
                      <div className="flex gap-1">
                        <button onClick={() => openEdit(u)} className="btn-outline py-1 px-2 text-xs" title="Edit">
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        {/* Lead Requirements settings — only for producers */}
                        {u.role === 'producer' && (
                          <button
                            onClick={() => setSettingsProducer(u)}
                            className="btn-indigo-soft py-1 px-2 text-xs"
                            title="Lead Requirements"
                          >
                            <Settings2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {/* Deactivate — hide for self and for other admins */}
                        {u.isActive && u._id !== currentUser?._id && u.role !== 'admin' && (
                          <button onClick={() => handleDeactivate(u)} className="btn-danger py-1 px-2 text-xs">
                            Deactivate
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <Pagination page={pagination.page} pages={pagination.pages} total={pagination.total} onChange={setPage} />
          </div>
        )}
      </Card>

      {/* Create / Edit User Modal */}
      <Modal open={showModal} onClose={() => setShowModal(false)} title={`${editing?'Edit':'New'} User`}>
        <form onSubmit={handleSave} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Input label="First Name *" required value={form.firstName} onChange={(e) => setForm({ ...form, firstName:e.target.value })} />
            <Input label="Last Name *"  required value={form.lastName}  onChange={(e) => setForm({ ...form, lastName:e.target.value })} />
          </div>
          <Input label="Email *" type="email" required={!editing} value={form.email} onChange={(e) => setForm({ ...form, email:e.target.value })} />
          <div className="relative">
            <Input label={editing?'New Password (leave blank to keep)':'Password *'} type={showPass?'text':'password'} required={!editing} value={form.password} onChange={(e) => setForm({ ...form, password:e.target.value })} />
            <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-7 text-slate-400">
              {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select label="Role *" value={form.role} onChange={(e) => setForm({ ...form, role:e.target.value })}>
              {ROLES.map((r) => <option key={r} className="capitalize">{r}</option>)}
            </Select>
            <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone:e.target.value })} />
          </div>
          <Input label="Country" value={form.country} onChange={(e) => setForm({ ...form, country:e.target.value })} />
          {editing && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive:e.target.checked })} className="rounded" />
              Active
            </label>
          )}
          <div className="flex gap-3 justify-end">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary">{saving?'Saving…':'Save'}</button>
          </div>
        </form>
      </Modal>

      {/* Producer Lead Requirements Settings */}
      <ProducerSettingsModal
        producer={settingsProducer}
        onClose={() => setSettingsProducer(null)}
      />
    </div>
  );
}
