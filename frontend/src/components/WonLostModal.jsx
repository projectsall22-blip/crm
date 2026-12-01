/**
 * WonLostModal — Opens when Mark Won or Mark Lost is clicked on any lead.
 *
 * Section 1 — QUOTES (mandatory, min 2)
 *   Each quote: Insurer, Premium, Remarks (optional)
 *   User can add more quotes (optional extras)
 *
 * Section 2 — APPLICATION & RISK REVIEW CHECKLIST
 *   6 items — each can be: Done | N/A | Exception
 *   N/A and Exception require a reason text field
 *
 * On submit → calls the parent-supplied onConfirm(payload) handler.
 */
import { useState, useEffect } from 'react';
import {
  Trophy, ThumbsDown, Plus, Trash2, CheckCircle2,
  AlertTriangle, X, ChevronDown, ChevronUp, Building2, Loader2,
} from 'lucide-react';
import api from '../services/api.js';

/* ── Checklist items ─────────────────────────────────────────── */
const CHECKLIST_ITEMS = [
  {
    id: 'app_risk',
    title: 'APPLICATION & RISK REVIEW',
    desc: "I have thoroughly reviewed the application and verified the accuracy and completeness of the client's legal name, business operations, locations, exposures, claims history, and other relevant underwriting information. Discrepancies and material changes have been resolved or appropriately disclosed.",
  },
  {
    id: 'client_sig',
    title: 'CLIENT SIGNATURE & DOCUMENTATION',
    desc: 'The client has reviewed and signed the correct application using the agency-provided or expressly authorized electronic signing tool. Required supporting documents and signed records are retained in the client file.',
  },
  {
    id: 'coverage',
    title: 'COVERAGE & UNDERWRITING',
    desc: 'I have reviewed the quotation, limits, deductibles, exclusions, restrictions, effective dates, underwriting conditions, warranties, and subjectivities. Client acceptance is documented, and outstanding requirements have been addressed or appropriately tracked in accordance with underwriting instructions.',
  },
  {
    id: 'premium',
    title: 'PREMIUM & PAYMENT ARRANGEMENTS',
    desc: "The client's payment arrangement has been established and documented. For direct-bill policies, the payment plan or annual full-payment preference has been confirmed. For agency-billed policies, applicable premium collection or financing requirements have been satisfied in Section C.",
  },
  {
    id: 'binding',
    title: 'BINDING AUTHORIZATION',
    desc: 'The binding request accurately reflects the client, coverage, premium, and effective date. It has been submitted to the authorized insurer, underwriter, or MGA, and explicit binding confirmation has been received before representing coverage as bound.',
  },
  {
    id: 'file_docs',
    title: 'FILE DOCUMENTATION & FOLLOW-UP',
    desc: 'The quotation, client acceptance, signed application, payment records, binding confirmation, and relevant communications are retained as applicable. Outstanding subjectivities and deadlines have been recorded for follow-up. The file is complete and available for compliance review.',
  },
];

const EMPTY_QUOTE = () => ({ insurer: '', premium: '', currency: 'CAD', remarks: '' });
const EMPTY_CHECK = () => ({ status: '', reason: '' });

export default function WonLostModal({ open, type, leadName, producerId, onClose, onConfirm, loading }) {
  const isWon = type === 'won';

  /* ── Fetch producer settings ──────────────────────────────── */
  const [settings, setSettings] = useState({
    wonQuotesRequired:    true,
    wonChecklistRequired: true,
    lostQuotesRequired:   true,
  });
  const [settingsLoading, setSettingsLoading] = useState(false);

  useEffect(() => {
    if (!open || !producerId) return;
    setSettingsLoading(true);
    api.get(`/lead-settings/producer/${producerId}`)
      .then((r) => setSettings(r.data.settings || {}))
      .catch(() => {}) // silently use defaults on error
      .finally(() => setSettingsLoading(false));
  }, [open, producerId]);

  // Derived: is a section required for this producer+type?
  const quotesRequired    = isWon ? settings.wonQuotesRequired    : settings.lostQuotesRequired;
  const checklistRequired = isWon ? settings.wonChecklistRequired : false; // checklist only for Won

  /* ── Quotes state ─────────────────────────────────────────── */
  const [quotes, setQuotes]       = useState([EMPTY_QUOTE(), EMPTY_QUOTE()]);
  const [checkItems, setCheckItems] = useState(() =>
    Object.fromEntries(CHECKLIST_ITEMS.map((c) => [c.id, EMPTY_CHECK()]))
  );
  const [lossReason, setLossReason] = useState('');
  const [errors, setErrors]       = useState({});
  const [expandedCheck, setExpandedCheck] = useState(null);

  /* ── Reset on open ────────────────────────────────────────── */
  const reset = () => {
    setQuotes([EMPTY_QUOTE(), EMPTY_QUOTE()]);
    setCheckItems(Object.fromEntries(CHECKLIST_ITEMS.map((c) => [c.id, EMPTY_CHECK()])));
    setLossReason('');
    setErrors({});
    setExpandedCheck(null);
  };

  /* ── Quote helpers ────────────────────────────────────────── */
  const updateQuote = (idx, field, val) =>
    setQuotes((q) => q.map((item, i) => i === idx ? { ...item, [field]: val } : item));

  const addQuote = () => setQuotes((q) => [...q, EMPTY_QUOTE()]);

  const removeQuote = (idx) => {
    if (quotes.length <= 2) return; // min 2
    setQuotes((q) => q.filter((_, i) => i !== idx));
  };

  /* ── Checklist helpers ────────────────────────────────────── */
  const setCheck = (id, field, val) =>
    setCheckItems((c) => ({ ...c, [id]: { ...c[id], [field]: val } }));

  /* ── Validation ───────────────────────────────────────────── */
  const validate = () => {
    const errs = {};

    // Quotes — only validate mandatory fields if quotes are required
    if (quotesRequired) {
      quotes.slice(0, 2).forEach((q, i) => {
        if (!q.insurer.trim()) errs[`q${i}_insurer`] = 'Insurer required';
        if (!q.premium.toString().trim()) errs[`q${i}_premium`] = 'Premium required';
      });
    }

    // Checklist — only validate for Won + if checklistRequired
    if (isWon && checklistRequired) {
      CHECKLIST_ITEMS.forEach((c) => {
        const item = checkItems[c.id];
        if (!item.status) {
          errs[`check_${c.id}`] = 'Please select Done, N/A, or Exception';
        } else if ((item.status === 'N/A' || item.status === 'Exception') && !item.reason.trim()) {
          errs[`reason_${c.id}`] = 'Reason required for N/A / Exception';
        }
      });
    }

    // Lost reason mandatory
    if (!isWon && !lossReason.trim()) errs.lossReason = 'Please provide a reason for marking this lead as lost';

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onConfirm({
      quotes: quotes.filter((q) => q.insurer.trim() && q.premium.toString().trim()),
      checklist: checkItems,
      lossReason: isWon ? undefined : lossReason,
    });
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-4 overflow-y-auto"
      style={{ background: 'rgba(15,12,51,.5)', backdropFilter: 'blur(3px)' }}>
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl my-6 overflow-hidden">

        {/* Header */}
        <div className={`px-6 py-5 flex items-start justify-between ${isWon ? 'bg-gradient-to-r from-emerald-600 to-emerald-500' : 'bg-gradient-to-r from-red-600 to-red-500'}`}>
          <div className="flex items-center gap-3 text-white">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              {isWon ? <Trophy className="w-5 h-5" /> : <ThumbsDown className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-lg font-bold">Mark Lead as {isWon ? 'Won' : 'Lost'}</h2>
              <p className="text-white/70 text-sm mt-0.5">{leadName}</p>
            </div>
          </div>
          <button onClick={() => { reset(); onClose(); }}
            className="text-white/70 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-7 max-h-[75vh] overflow-y-auto">

          {/* Settings loading indicator */}
          {settingsLoading && (
            <div className="flex items-center gap-2 text-sm text-indigo-600 bg-indigo-50 rounded-xl px-4 py-2.5">
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              Loading requirements for this producer…
            </div>
          )}

          {/* ══ SECTION 1: QUOTES ══════════════════════════════════ */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-xs font-bold">1</div>
              <h3 className="font-bold text-gray-900">Quotes</h3>
              {quotesRequired
                ? <span className="text-xs text-red-500 font-medium">* First 2 mandatory</span>
                : <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full font-medium">Optional</span>
              }
            </div>

            <div className="space-y-4">
              {quotes.map((q, i) => (
                <div key={i} className={`rounded-xl border-2 p-4 relative ${i < 2 ? 'border-indigo-200 bg-indigo-50/40' : 'border-gray-200 bg-gray-50/40'}`}>
                  <div className="flex items-center justify-between mb-3">
                    <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${i < 2 ? 'bg-indigo-100 text-indigo-700' : 'bg-gray-200 text-gray-600'}`}>
                      Quote {i + 1} {i < 2 ? (quotesRequired ? '(Required)' : '(Optional)') : '(Optional)'}
                    </span>
                    {i >= 2 && (
                      <button onClick={() => removeQuote(i)}
                        className="text-red-400 hover:text-red-600 p-1 rounded transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {/* Insurer */}
                    <div>
                      <label className="label">
                        <Building2 className="w-3.5 h-3.5 inline mr-1 text-gray-400" />
                        Insurance Company *
                      </label>
                      <input
                        value={q.insurer}
                        onChange={(e) => updateQuote(i, 'insurer', e.target.value)}
                        className={`input ${errors[`q${i}_insurer`] ? 'input-error' : ''}`}
                        placeholder="e.g. Intact, Aviva…"
                      />
                      {errors[`q${i}_insurer`] && <p className="field-error">{errors[`q${i}_insurer`]}</p>}
                    </div>

                    {/* Premium + Currency */}
                    <div>
                      <label className="label">Premium *</label>
                      <div className="flex gap-2">
                        <select
                          value={q.currency}
                          onChange={(e) => updateQuote(i, 'currency', e.target.value)}
                          className="input w-20 shrink-0"
                        >
                          {['CAD','USD','GBP','EUR','AED'].map((c) => <option key={c}>{c}</option>)}
                        </select>
                        <div className="flex-1">
                          <input
                            type="number"
                            min="0"
                            value={q.premium}
                            onChange={(e) => updateQuote(i, 'premium', e.target.value)}
                            className={`input w-full ${errors[`q${i}_premium`] ? 'input-error' : ''}`}
                            placeholder="0.00"
                          />
                        </div>
                      </div>
                      {errors[`q${i}_premium`] && <p className="field-error">{errors[`q${i}_premium`]}</p>}
                    </div>
                  </div>

                  {/* Remarks */}
                  <div className="mt-3">
                    <label className="label">Remarks <span className="text-gray-400 font-normal">(optional)</span></label>
                    <textarea
                      value={q.remarks}
                      onChange={(e) => updateQuote(i, 'remarks', e.target.value)}
                      className="input resize-none"
                      rows={2}
                      placeholder="Coverage notes, conditions, exclusions…"
                    />
                  </div>
                </div>
              ))}

              {/* Add more */}
              <button onClick={addQuote}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed border-gray-300 text-gray-500 hover:border-indigo-400 hover:text-indigo-600 transition-colors text-sm font-medium">
                <Plus className="w-4 h-4" /> Add Another Quote
              </button>
            </div>
          </div>

          {/* ══ SECTION 2: CHECKLIST — Only for Won ════════════════ */}
          {isWon && (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-lg bg-purple-600 text-white flex items-center justify-center text-xs font-bold">2</div>
              <h3 className="font-bold text-gray-900">Application & Risk Review Checklist</h3>
              {checklistRequired
                ? <span className="text-xs text-red-500 font-medium">* All required</span>
                : <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full font-medium">Optional</span>
              }
            </div>

            <div className="space-y-3">
              {CHECKLIST_ITEMS.map((item, idx) => {
                const val   = checkItems[item.id];
                const isErr = !!errors[`check_${item.id}`];
                const needsReason = val.status === 'N/A' || val.status === 'Exception';
                const isOpen = expandedCheck === item.id;

                return (
                  <div key={item.id}
                    className={`rounded-xl border-2 overflow-hidden transition-all ${
                      val.status === 'Done'      ? 'border-emerald-200 bg-emerald-50/40' :
                      val.status === 'N/A'       ? 'border-amber-200 bg-amber-50/40'    :
                      val.status === 'Exception' ? 'border-red-200 bg-red-50/40'        :
                      isErr                      ? 'border-red-300 bg-red-50/20'        :
                                                   'border-gray-200'
                    }`}
                  >
                    {/* Header row */}
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        {/* Number + title */}
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-700 text-xs font-bold flex items-center justify-center shrink-0">
                              {idx + 1}
                            </span>
                            <p className="text-sm font-bold text-gray-800">{item.title}</p>
                            {/* Status pill */}
                            {val.status && (
                              <span className={`ml-1 text-xs font-semibold px-2 py-0.5 rounded-full ${
                                val.status === 'Done'      ? 'bg-emerald-100 text-emerald-700' :
                                val.status === 'N/A'       ? 'bg-amber-100 text-amber-700'     :
                                                              'bg-red-100 text-red-700'
                              }`}>{val.status}</span>
                            )}
                          </div>
                          {/* Toggle description */}
                          <button onClick={() => setExpandedCheck(isOpen ? null : item.id)}
                            className="flex items-center gap-1 text-xs text-gray-400 hover:text-indigo-600 mt-1 transition-colors">
                            {isOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                            {isOpen ? 'Hide' : 'View'} description
                          </button>
                        </div>

                        {/* Done / N/A / Exception buttons */}
                        <div className="flex gap-1.5 shrink-0">
                          {['Done', 'N/A', 'Exception'].map((opt) => (
                            <button key={opt}
                              onClick={() => setCheck(item.id, 'status', opt)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                                val.status === opt
                                  ? opt === 'Done'      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                                  : opt === 'N/A'       ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                                  :                       'bg-red-500 text-white border-red-500 shadow-sm'
                                  : 'bg-white text-gray-600 border-gray-300 hover:border-gray-400'
                              }`}
                            >
                              {opt === 'Done'      && <CheckCircle2 className="w-3 h-3 inline mr-1" />}
                              {opt === 'Exception' && <AlertTriangle className="w-3 h-3 inline mr-1" />}
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Expandable description */}
                      {isOpen && (
                        <p className="text-xs text-gray-500 leading-relaxed mt-3 pl-7 border-l-2 border-purple-200">
                          {item.desc}
                        </p>
                      )}

                      {/* Validation error */}
                      {isErr && <p className="field-error mt-1">{errors[`check_${item.id}`]}</p>}
                    </div>

                    {/* Reason box — only for N/A or Exception */}
                    {needsReason && (
                      <div className={`px-4 pb-4 ${val.status === 'N/A' ? 'bg-amber-50/60' : 'bg-red-50/60'}`}>
                        <label className="label text-xs">
                          Reason for <strong>{val.status}</strong> *
                        </label>
                        <textarea
                          value={val.reason}
                          onChange={(e) => setCheck(item.id, 'reason', e.target.value)}
                          className={`input resize-none text-sm ${errors[`reason_${item.id}`] ? 'input-error' : ''}`}
                          rows={2}
                          placeholder={`Explain why this item is marked ${val.status}…`}
                          autoFocus
                        />
                        {errors[`reason_${item.id}`] && <p className="field-error">{errors[`reason_${item.id}`]}</p>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          )} {/* end isWon checklist */}

          {/* ══ LOSS REASON (Lost only) ══════════════════════════════ */}
          {!isWon && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg bg-red-600 text-white flex items-center justify-center text-xs font-bold">2</div>
                <h3 className="font-bold text-gray-900">Reason for Loss</h3>
                <span className="text-xs text-red-500 font-medium">* Required</span>
              </div>
              <textarea
                value={lossReason}
                onChange={(e) => setLossReason(e.target.value)}
                className={`input resize-none ${errors.lossReason ? 'input-error' : ''}`}
                rows={3}
                placeholder="e.g. Client went with competitor, budget constraints, couldn't match price…"
              />
              {errors.lossReason && <p className="field-error">{errors.lossReason}</p>}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50 flex items-center justify-between gap-3">
          <div className="text-xs text-gray-400">
            {isWon && checklistRequired
              ? `${Object.values(checkItems).filter((c) => c.status === 'Done').length}/${CHECKLIST_ITEMS.length} checklist items done`
              : `${quotes.filter((q) => q.insurer && q.premium).length} quote(s) added`
            }
          </div>
          <div className="flex gap-3">
            <button onClick={() => { reset(); onClose(); }} className="btn-secondary">Cancel</button>
            <button onClick={handleSubmit} disabled={loading}
              className={`btn flex items-center gap-2 font-semibold ${isWon ? 'btn-success' : 'btn-danger'} disabled:opacity-60`}>
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : isWon ? <Trophy className="w-4 h-4" /> : <ThumbsDown className="w-4 h-4" />}
              {loading ? 'Saving…' : `Confirm Mark ${isWon ? 'Won' : 'Lost'}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
