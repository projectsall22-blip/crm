/**
 * IntakeFormModal — Producer fills questionnaire themselves inside CRM
 * Opens from Lead Profile → "Fill Myself" button
 */
import { useState, useEffect } from 'react';
import { X, Send, CheckCircle2, Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../services/api.js';
import { useToast } from './Toast.jsx';

function QuestionField({ q, value, onChange }) {
  const base = 'w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all';

  if (q.type === 'select') return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">{q.label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={base}>
        <option value="">— Select —</option>
        {q.options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
  if (q.type === 'textarea') return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">{q.label}</label>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} className={`${base} resize-none`} rows={3} />
    </div>
  );
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">{q.label}</label>
      <input type={q.type} value={value} onChange={(e) => onChange(e.target.value)} className={base} />
    </div>
  );
}

export default function IntakeFormModal({ open, onClose, lead }) {
  const toast = useToast();

  const [policyType, setPolicyType]       = useState(null);
  const [loadingQs, setLoadingQs]         = useState(false);
  const [subType, setSubType]             = useState('');
  const [questionnaire, setQuestionnaire] = useState({});
  const [submitting, setSubmitting]       = useState(false);
  const [submitted, setSubmitted]         = useState(false);
  const [expandedSections, setExpandedSections] = useState({});

  useEffect(() => {
    if (!open || !lead?.insuranceType) return;
    setLoadingQs(true);
    setQuestionnaire({});
    setSubType('');
    setSubmitted(false);
    api.get('/public/lead/questions', { params: { policyType: lead.insuranceType } })
      .then((r) => {
        setPolicyType(r.data);
        // Expand all sections by default
        const sections = {};
        (r.data.questions || []).forEach((q) => { sections[q.section] = true; });
        setExpandedSections(sections);
      })
      .catch(() => setPolicyType(null))
      .finally(() => setLoadingQs(false));
  }, [open, lead?.insuranceType]);

  const setQ = (key, val) => setQuestionnaire((prev) => ({ ...prev, [key]: val }));

  const toggleSection = (s) => setExpandedSections((prev) => ({ ...prev, [s]: !prev[s] }));

  const handleSubmit = async () => {
    if (!Object.values(questionnaire).some(Boolean)) {
      toast.warning('Please fill at least some fields before submitting.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post(`/leads/${lead._id}/intake/self-submit`, { questionnaire, subType });
      toast.success(`Questionnaire sent to ${(res.data.sentTo || []).join(', ')}`);
      setSubmitted(true);
      setTimeout(() => { onClose(); setSubmitted(false); }, 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit questionnaire.');
    } finally { setSubmitting(false); }
  };

  if (!open) return null;

  // Group questions by section
  const grouped = {};
  (policyType?.questions || []).forEach((q) => {
    if (!grouped[q.section]) grouped[q.section] = [];
    grouped[q.section].push(q);
  });

  const filledCount = Object.values(questionnaire).filter(Boolean).length;
  const totalQs     = policyType?.questions?.length || 0;

  return (
    <div className="crm-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="crm-modal max-w-2xl" onClick={(e) => e.stopPropagation()}>

        {/* Header */}
        <div className="flex items-start justify-between px-6 py-4 border-b border-gray-100 sticky top-0 bg-white z-10">
          <div>
            <h3 className="font-semibold text-gray-900 text-base">
              {lead?.insuranceType} — Questionnaire
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              {lead?.clientName} · Fill and submit to send to your inbox
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-gray-100 transition-colors ml-4">
            <X className="w-5 h-5" />
          </button>
        </div>

        {submitted ? (
          <div className="flex flex-col items-center justify-center py-12 gap-3 text-center">
            <CheckCircle2 className="w-12 h-12 text-emerald-500" />
            <p className="font-bold text-gray-800">Submitted!</p>
            <p className="text-sm text-gray-500">Email sent to your inbox.</p>
          </div>
        ) : loadingQs ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-7 h-7 animate-spin text-indigo-400" />
          </div>
        ) : !policyType ? (
          <div className="p-6 text-center text-sm text-gray-400">
            No questionnaire available for "{lead?.insuranceType}".
          </div>
        ) : (
          <>
            {/* Subtype selector */}
            {policyType.subtypes?.length > 0 && (
              <div className="px-6 pt-4 pb-2">
                <p className="text-xs font-semibold text-gray-600 mb-2 uppercase tracking-wide">Select Subtype</p>
                <div className="flex flex-wrap gap-2">
                  {policyType.subtypes.map((s) => (
                    <button key={s} onClick={() => setSubType(s)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                        subType === s ? 'border-indigo-500 bg-indigo-50 text-indigo-700' : 'border-gray-200 text-gray-600 hover:border-indigo-200'
                      }`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Progress */}
            <div className="px-6 py-3 bg-gray-50 border-y border-gray-100">
              <div className="flex items-center justify-between text-xs text-gray-500 mb-1.5">
                <span>{filledCount} of {totalQs} fields answered</span>
                <span>{totalQs > 0 ? Math.round((filledCount / totalQs) * 100) : 0}%</span>
              </div>
              <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                  style={{ width: `${totalQs > 0 ? (filledCount / totalQs) * 100 : 0}%` }} />
              </div>
            </div>

            {/* Questions */}
            <div className="overflow-y-auto" style={{ maxHeight: 'calc(100vh - 18rem)' }}>
              {Object.entries(grouped).map(([section, qs]) => (
                <div key={section} className="border-b border-gray-100 last:border-0">
                  <button onClick={() => toggleSection(section)}
                    className="w-full flex items-center justify-between px-6 py-3 bg-gray-50 hover:bg-indigo-50 transition-colors text-left">
                    <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">{section}</span>
                    {expandedSections[section]
                      ? <ChevronUp className="w-4 h-4 text-gray-400" />
                      : <ChevronDown className="w-4 h-4 text-gray-400" />}
                  </button>
                  {expandedSections[section] && (
                    <div className="px-6 py-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {qs.map((q) => (
                        <div key={q.key} className={q.type === 'textarea' ? 'sm:col-span-2' : ''}>
                          <QuestionField q={q} value={questionnaire[q.key] || ''} onChange={(v) => setQ(q.key, v)} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between bg-white sticky bottom-0">
              <p className="text-xs text-gray-400">Email will go to your inbox + dedicated application inbox</p>
              <div className="flex gap-3">
                <button onClick={onClose} className="btn-secondary btn-sm">Cancel</button>
                <button onClick={handleSubmit} disabled={submitting}
                  className="btn-primary btn-sm gap-2">
                  {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  {submitting ? 'Sending…' : 'Submit & Send'}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
