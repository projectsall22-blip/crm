import { forwardRef } from 'react';

/* ─────────────────────────────────────────────────────────────
   CARD
───────────────────────────────────────────────────────────── */
export function Card({ children, className = '', title, action }) {
  return (
    <div className={`card ${className}`}>
      {(title || action) && (
        <div className="card-header">
          {title && <p className="card-header-title">{title}</p>}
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
    gray:   'badge-gray',
    blue:   'badge-blue',
    indigo: 'badge-indigo',
    green:  'badge-green',
    yellow: 'badge-amber',
    amber:  'badge-amber',
    red:    'badge-red',
    purple: 'badge-purple',
    slate:  'badge-gray',
    navy:   'badge-navy',
    teal:   'badge-teal',
    orange: 'badge-orange',
  };
  return (
    <span className={`badge ${map[color] || 'badge-gray'}`}>
      {children}
    </span>
  );
}

/* Status → badge color */
const STATUS_COLORS = {
  New:                     'blue',
  Contacted:               'gray',
  'Follow-up':             'yellow',
  Interested:              'purple',
  'In Progress':           'yellow',
  Won:                     'green',
  Lost:                    'red',
  'On Hold':               'gray',
  Draft:                   'gray',
  'Policy Issuance Pending':'yellow',
  Active:                  'green',
  'Expiring Soon':         'orange',
  'Renewal Pending':       'yellow',
  Cancelled:               'red',
  Expired:                 'red',
  'Not Taken Up':          'red',
  Unpaid:                  'red',
  'Partially Paid':        'yellow',
  Paid:                    'green',
  Overdue:                 'red',
  'Refund Pending':        'yellow',
  Refunded:                'gray',
  Estimated:               'gray',
  Pending:                 'yellow',
  Approved:                'green',
  Payable:                 'blue',
  Reversed:                'red',
  Renewed:                 'green',
  Lapsed:                  'red',
  Inactive:                'red',
  Sent:                    'green',
  Failed:                  'red',
  Retrying:                'yellow',
  Completed:               'green',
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
    <input
      ref={ref}
      className={`input ${error ? 'input-error' : ''} ${className}`}
      {...props}
    />
    {error && <p className="field-error">{error}</p>}
  </div>
));
Input.displayName = 'Input';

export const Select = forwardRef(({ label, error, children, className = '', ...props }, ref) => (
  <div>
    {label && <label className="label">{label}</label>}
    <select ref={ref} className={`input ${className}`} {...props}>
      {children}
    </select>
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
  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
  };
  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      style={{ WebkitBackdropFilter: 'blur(3px)' }}
    >
      <div
        className={`modal-box ${sizes[size] || sizes.md}`}
        style={{ width: '100%' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 w-6 h-6 flex items-center
                       justify-center rounded hover:bg-slate-100 transition-colors text-lg leading-none"
          >
            &times;
          </button>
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
      <span className="text-xs text-slate-500">
        Page {page} of {pages || 1} · <span className="font-medium">{total.toLocaleString()}</span> records
      </span>
      <div className="flex gap-1.5">
        <button
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          className="pagination-btn"
        >
          ← Prev
        </button>
        <button
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
          className="pagination-btn"
        >
          Next →
        </button>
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
      {Icon && (
        <div className="empty-state-icon">
          <Icon className="w-5 h-5" />
        </div>
      )}
      <h3 className="text-sm font-semibold text-slate-600 mt-1">{title}</h3>
      {message && <p className="text-xs text-slate-400 mt-1 max-w-xs">{message}</p>}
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
    <div className="flex items-center justify-center h-screen" style={{ background:'#F7F8FC' }}>
      <div className="text-center">
        <div className="spinner mx-auto mb-3" style={{ width:'2rem', height:'2rem' }} />
        <p className="text-xs text-slate-400">Loading…</p>
      </div>
    </div>
  );
}
