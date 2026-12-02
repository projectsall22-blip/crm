import { forwardRef } from 'react';

/* ─────────────────────────────────────────────────────────────
   CARD
───────────────────────────────────────────────────────────── */
export function Card({ children, className = '', title, action }) {
  return (
    <div className={`card ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between px-5 py-3.5 border-b"
          style={{ borderColor: 'rgba(79,70,229,.06)' }}>
          {title && <h3 className="text-sm font-semibold text-gray-800">{title}</h3>}
          {action}
        </div>
      )}
      {children}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   BADGE
───────────────────────────────────────────────────────────── */
export function Badge({ children, color = 'gray' }) {
  const map = {
    gray:   'badge-gray',   blue:   'badge-blue',
    indigo: 'badge-indigo', green:  'badge-green',
    yellow: 'badge-amber',  amber:  'badge-amber',
    red:    'badge-red',    purple: 'badge-purple',
    slate:  'badge-gray',   navy:   'badge-navy',
    teal:   'badge-teal',   orange: 'badge-orange',
  };
  return (
    <span className={`badge ${map[color] || 'badge-gray'}`}>{children}</span>
  );
}

const STATUS_COLORS = {
  New: 'blue', Contacted: 'gray', 'Follow-up': 'amber', Interested: 'purple',
  'In Progress': 'amber', Won: 'green', Lost: 'red', 'On Hold': 'gray',
  Draft: 'gray', 'Policy Issuance Pending': 'amber', Active: 'green',
  'Expiring Soon': 'orange', 'Renewal Pending': 'amber', Cancelled: 'red',
  Expired: 'red', 'Not Taken Up': 'red',
  Unpaid: 'red', 'Partially Paid': 'amber', Paid: 'green', Overdue: 'red',
  'Refund Pending': 'amber', Refunded: 'gray',
  Estimated: 'gray', Pending: 'amber', Approved: 'green',
  Payable: 'blue', Reversed: 'red', Renewed: 'green', Lapsed: 'red',
  Inactive: 'red', Sent: 'green', Failed: 'red', Retrying: 'amber', Completed: 'green',
};
export function StatusBadge({ status }) {
  return <Badge color={STATUS_COLORS[status] || 'gray'}>{status}</Badge>;
}

/* ─────────────────────────────────────────────────────────────
   FORM CONTROLS
───────────────────────────────────────────────────────────── */
export const Input = forwardRef(({ label, error, className = '', ...props }, ref) => (
  <div>
    {label && <label className="label">{label}</label>}
    <input ref={ref} className={`input ${error ? 'input-error' : ''} ${className}`} {...props} />
    {error && <p className="field-error">{error}</p>}
  </div>
));
Input.displayName = 'Input';

export const Select = forwardRef(({ label, error, children, className = '', ...props }, ref) => (
  <div>
    {label && <label className="label">{label}</label>}
    <select ref={ref} className={`input ${className}`} {...props}>{children}</select>
    {error && <p className="field-error">{error}</p>}
  </div>
));
Select.displayName = 'Select';

export const Textarea = forwardRef(({ label, error, className = '', ...props }, ref) => (
  <div>
    {label && <label className="label">{label}</label>}
    <textarea ref={ref} className={`input ${className}`} {...props} />
    {error && <p className="field-error">{error}</p>}
  </div>
));
Textarea.displayName = 'Textarea';

/* ─────────────────────────────────────────────────────────────
   MODAL
───────────────────────────────────────────────────────────── */
export function Modal({ open, onClose, title, children, size = 'md' }) {
  if (!open) return null;
  const sizes = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' };
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className={`modal-box ${sizes[size] || sizes.md}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3 className="text-base font-semibold text-gray-800">{title}</h3>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400
                       hover:text-gray-700 hover:bg-gray-100 transition-colors text-xl leading-none"
          >×</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   PAGINATION
───────────────────────────────────────────────────────────── */
export function Pagination({ page, pages, total, onChange }) {
  if (!total) return null;
  return (
    <div className="pagination">
      <span className="text-xs">
        Page {page} of {pages || 1} · <span className="font-semibold text-gray-700">{total.toLocaleString()}</span> records
      </span>
      <div className="flex gap-1.5">
        <button disabled={page <= 1}    onClick={() => onChange(page - 1)} className="pagination-btn">← Prev</button>
        <button disabled={page >= pages} onClick={() => onChange(page + 1)} className="pagination-btn">Next →</button>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   EMPTY STATE
───────────────────────────────────────────────────────────── */
export function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="empty-state">
      {Icon && <div className="empty-state-icon"><Icon className="w-7 h-7" /></div>}
      <h3 className="text-sm font-semibold text-gray-700 mt-1">{title}</h3>
      {message && <p className="text-sm text-gray-400 mt-1 max-w-sm">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   SPINNER / LOADING
───────────────────────────────────────────────────────────── */
export function Spinner({ className = '' }) {
  return <div className={`spinner ${className}`} />;
}

export function LoadingScreen() {
  return (
    <div className="flex items-center justify-center h-screen" style={{ background: '#F0F2FA' }}>
      <div className="text-center">
        <div className="spinner mx-auto mb-3" style={{ width: '2.5rem', height: '2.5rem' }} />
        <p className="text-sm text-gray-400">Loading…</p>
      </div>
    </div>
  );
}
