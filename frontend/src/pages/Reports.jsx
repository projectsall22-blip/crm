import { useState, useEffect, useCallback } from 'react';
import * as XLSX from 'xlsx';
import {
  BarChart, Bar, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell, Legend,
} from 'recharts';
import {
  BarChart3, Users, Target, FileText, Download,
  TrendingUp, Trophy, RefreshCw, ChevronRight,
  Calendar, Building2,
} from 'lucide-react';
import api from '../services/api.js';
import { Card, Spinner, StatusBadge } from '../components/ui.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const COLORS     = ['#4F46E5','#7C3AED','#10B981','#F59E0B','#EF4444','#3B82F6','#8B5CF6','#EC4899'];
const MONTH_NAMES= ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const TABS = [
  { key: 'overview',     label: 'Overview',              icon: BarChart3,  adminOnly: false },
  { key: 'yearly',       label: 'Yearly Leads',          icon: Calendar,   adminOnly: false },
  { key: 'producers',    label: 'Producer Performance',  icon: Users,      adminOnly: false },
  { key: 'assignments',  label: 'Client Assignments',    icon: Building2,  adminOnly: true  },
];

function fmt(val) {
  if (!val && val !== 0) return '—';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
}

/* ── Excel export helper ─────────────────────────────────────── */
function downloadXLSX(rows, sheetName, fileName) {
  if (!rows?.length) return;
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  // Auto column widths
  const cols = Object.keys(rows[0]).map((k) => ({ wch: Math.max(k.length, 14) }));
  ws['!cols'] = cols;
  XLSX.writeFile(wb, `${fileName}.xlsx`);
}

/* ── Custom tooltip ──────────────────────────────────────────── */
function ChartTip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 px-3 py-2.5 text-xs">
      {label && <p className="font-semibold text-gray-700 mb-1">{label}</p>}
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color || p.fill }} />
          <span className="text-gray-500">{p.name}:</span>
          <span className="font-semibold text-gray-800">{p.value?.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
}

export default function Reports() {
  const { user } = useAuth();
  const isAdmin   = user?.role === 'admin';
  const isManager = user?.role === 'manager';

  const [tab, setTab]           = useState('overview');
  const [overview, setOverview] = useState(null);
  const [producers, setProducers] = useState([]);
  const [yearlyData, setYearlyData] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [year, setYear]         = useState(new Date().getFullYear());
  const [loading, setLoading]   = useState({ overview: true, producers: true, yearly: false, assignments: false });
  const [exporting, setExporting] = useState('');
  const [expandedProducer, setExpandedProducer] = useState(null);

  // Available years (last 5)
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  /* ── Fetchers ────────────────────────────────────────────── */
  useEffect(() => {
    Promise.all([
      api.get('/reports/overview'),
      api.get('/reports/producers'),
    ]).then(([ov, pr]) => {
      setOverview(ov.data);
      setProducers(pr.data.reports || []);
    }).catch(() => {}).finally(() =>
      setLoading((l) => ({ ...l, overview: false, producers: false }))
    );
  }, []);

  const fetchYearly = useCallback(async (y) => {
    setLoading((l) => ({ ...l, yearly: true }));
    try {
      const res = await api.get('/reports/yearly-leads', { params: { year: y } });
      setYearlyData(res.data);
    } catch {} finally { setLoading((l) => ({ ...l, yearly: false })); }
  }, []);

  useEffect(() => { if (tab === 'yearly') fetchYearly(year); }, [tab, year, fetchYearly]);

  const fetchAssignments = useCallback(async () => {
    if (!isAdmin) return;
    setLoading((l) => ({ ...l, assignments: true }));
    try {
      const res = await api.get('/reports/client-assignments');
      setAssignments(res.data.data || []);
    } catch {} finally { setLoading((l) => ({ ...l, assignments: false })); }
  }, [isAdmin]);

  useEffect(() => { if (tab === 'assignments') fetchAssignments(); }, [tab, fetchAssignments]);

  /* ── Export handlers ─────────────────────────────────────── */
  const handleExport = async (type) => {
    setExporting(type);
    try {
      let res, rows, name;
      if (type === 'yearly') {
        res  = await api.get('/reports/export/yearly-leads', { params: { year } });
        rows = res.data.rows;
        name = `Leads_${year}`;
        downloadXLSX(rows, `Leads ${year}`, name);
      } else if (type === 'producers') {
        res  = await api.get('/reports/export/producer-performance');
        rows = res.data.rows;
        name = `Producer_Performance_${currentYear}`;
        downloadXLSX(rows, 'Producer Performance', name);
      } else if (type === 'assignments') {
        res  = await api.get('/reports/export/client-assignments');
        rows = res.data.rows;
        name = `Client_Assignments_${currentYear}`;
        downloadXLSX(rows, 'Client Assignments', name);
      }
    } catch (err) {
      console.error('Export failed:', err);
    } finally { setExporting(''); }
  };

  /* ── Chart data ──────────────────────────────────────────── */
  const overviewMonthly = (overview?.leads?.monthlyTrend || []).map((m) => ({
    name: MONTH_NAMES[m._id.month - 1],
    Leads: m.count,
  }));

  const producerBarData = producers.map((r) => ({
    name:    `${r.producer.firstName} ${r.producer.lastName.charAt(0)}.`,
    Leads:   r.leads,
    Won:     r.wonLeads,
    Clients: r.clients,
  }));

  const yearlyMonthly = (yearlyData?.monthlyTotals || []).map((m) => ({
    name:  MONTH_NAMES[m._id - 1],
    Total: m.total,
    Won:   m.won,
  }));

  const visibleTabs = TABS.filter((t) => !t.adminOnly || isAdmin);

  return (
    <div className="space-y-5 pb-8">
      {/* ── Page header ────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-sm text-gray-400 mt-0.5">Full CRM performance data with Excel export</p>
        </div>
      </div>

      {/* ── Tab nav ────────────────────────────────────────── */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl w-fit">
        {visibleTabs.map((t) => {
          const Icon = t.icon;
          return (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                tab === t.key
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ══════════════════════════════════════════════════════
          TAB: OVERVIEW
      ══════════════════════════════════════════════════════ */}
      {tab === 'overview' && (
        loading.overview ? <div className="flex justify-center py-16"><Spinner className="w-8 h-8" /></div>
        : overview && (
          <div className="space-y-6">
            {/* KPI grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Total Clients',     value: overview.clients?.total,              color: 'bg-blue-50   text-blue-700',   icon: Users       },
                { label: 'Total Leads',       value: overview.leads?.total,                color: 'bg-purple-50 text-purple-700', icon: Target      },
                { label: 'Won Leads',         value: overview.leads?.won,                  color: 'bg-emerald-50 text-emerald-700',icon: Trophy     },
                { label: 'Conversion Rate',   value: `${overview.leads?.conversionRate}%`, color: 'bg-indigo-50 text-indigo-700', icon: TrendingUp  },
                { label: 'Active Policies',   value: overview.policies?.active,            color: 'bg-indigo-50 text-indigo-700', icon: FileText    },
                { label: 'Pending Issuance',  value: overview.policies?.pendingIssuance,   color: 'bg-amber-50  text-amber-700',  icon: FileText    },
                { label: 'Upcoming Renewals', value: overview.policies?.upcomingRenewals,  color: 'bg-teal-50   text-teal-700',   icon: RefreshCw   },
                { label: 'Total Producers',   value: overview.producers?.total,            color: 'bg-gray-50   text-gray-700',   icon: Users       },
              ].map(({ label, value, color, icon: Icon }) => (
                <div key={label} className="card card-body">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs text-gray-500 font-medium">{label}</p>
                      <p className="text-2xl font-bold text-gray-900 mt-1">{value ?? '—'}</p>
                    </div>
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Premium + Commission */}
            <div className="grid grid-cols-2 gap-4">
              <div className="card card-body">
                <p className="text-sm text-gray-500">Total Premium</p>
                <p className="text-3xl font-bold text-indigo-700 mt-1">{fmt(overview.policies?.totalPremium)}</p>
              </div>
              <div className="card card-body">
                <p className="text-sm text-gray-500">Total Commission</p>
                <p className="text-3xl font-bold text-emerald-700 mt-1">{fmt(overview.commissions?.total)}</p>
              </div>
            </div>

            {/* Monthly trend */}
            <Card title="Lead Trend (Last 6 Months)">
              <div className="p-5">
                {overviewMonthly.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <AreaChart data={overviewMonthly} margin={{ top:5, right:10, left:-20, bottom:0 }}>
                      <defs>
                        <linearGradient id="lg" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor="#4F46E5" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#4F46E5" stopOpacity={0}   />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                      <XAxis dataKey="name" tick={{ fontSize:11, fill:'#94A3B8' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize:11, fill:'#94A3B8' }} axisLine={false} tickLine={false} />
                      <Tooltip content={<ChartTip />} />
                      <Area type="monotone" dataKey="Leads" stroke="#4F46E5" strokeWidth={2.5}
                        fill="url(#lg)" dot={{ r:3, fill:'#4F46E5' }} activeDot={{ r:5 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : <p className="text-gray-400 text-sm py-8 text-center">No data yet</p>}
              </div>
            </Card>
          </div>
        )
      )}

      {/* ══════════════════════════════════════════════════════
          TAB: YEARLY LEADS
      ══════════════════════════════════════════════════════ */}
      {tab === 'yearly' && (
        <div className="space-y-5">
          {/* Controls */}
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <label className="text-sm font-medium text-gray-600">Year:</label>
              <select value={year} onChange={(e) => setYear(Number(e.target.value))}
                className="input w-auto text-sm">
                {years.map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
              {yearlyData && (
                <span className="text-sm text-gray-500 ml-2">
                  {yearlyData.yearTotal} leads · {yearlyData.yearWon} won
                </span>
              )}
            </div>
            <button onClick={() => handleExport('yearly')} disabled={!!exporting || !yearlyData}
              className="btn-outline gap-2">
              {exporting === 'yearly' ? <Spinner className="w-4 h-4" /> : <Download className="w-4 h-4" />}
              Export Excel
            </button>
          </div>

          {loading.yearly ? <div className="flex justify-center py-16"><Spinner className="w-8 h-8" /></div>
          : yearlyData ? (
            <>
              {/* Monthly bar */}
              <Card title={`Monthly Lead Trend — ${year}`}>
                <div className="p-5">
                  {yearlyMonthly.length > 0 ? (
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart data={yearlyMonthly} margin={{ top:5, right:10, left:-20, bottom:0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize:11, fill:'#94A3B8' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize:11, fill:'#94A3B8' }} axisLine={false} tickLine={false} />
                        <Tooltip content={<ChartTip />} />
                        <Legend iconType="circle" iconSize={8} formatter={(v) => <span className="text-xs text-gray-600">{v}</span>} />
                        <Bar dataKey="Total" fill="#4F46E5" radius={[6,6,0,0]} maxBarSize={40} />
                        <Bar dataKey="Won"   fill="#10B981" radius={[6,6,0,0]} maxBarSize={40} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : <p className="text-gray-400 text-sm py-8 text-center">No leads in {year}</p>}
                </div>
              </Card>

              {/* Per-producer breakdown */}
              <Card title="Per-Producer Breakdown">
                <div className="overflow-x-auto">
                  <table className="table-base">
                    <thead>
                      <tr>
                        <th>Producer</th>
                        {MONTH_NAMES.map((m) => <th key={m} className="text-center">{m}</th>)}
                        <th className="text-center">Total</th>
                        <th className="text-center">Won</th>
                        <th className="text-center">Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {yearlyData.producerBreakdown.map((pb) => {
                        const monthMap = {};
                        pb.monthly.forEach((m) => { monthMap[m._id] = m; });
                        const rate = pb.totalLeads > 0
                          ? ((pb.totalWon / pb.totalLeads) * 100).toFixed(0) : '0';
                        return (
                          <tr key={pb.producer._id} className="hover:bg-indigo-50">
                            <td className="font-medium whitespace-nowrap">
                              {pb.producer.firstName} {pb.producer.lastName}
                            </td>
                            {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                              <td key={m} className="text-center text-sm">
                                {monthMap[m] ? (
                                  <span className="font-semibold text-indigo-700">{monthMap[m].total}</span>
                                ) : (
                                  <span className="text-gray-300">—</span>
                                )}
                              </td>
                            ))}
                            <td className="text-center font-bold text-indigo-700">{pb.totalLeads}</td>
                            <td className="text-center font-bold text-emerald-700">{pb.totalWon}</td>
                            <td className="text-center">
                              <span className={`font-semibold ${Number(rate) >= 50 ? 'text-emerald-600' : 'text-amber-600'}`}>
                                {rate}%
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                      {/* Totals row */}
                      <tr className="bg-indigo-50 font-bold border-t-2 border-indigo-200">
                        <td>TOTAL</td>
                        {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => {
                          const mo = yearlyData.monthlyTotals.find((x) => x._id === m);
                          return <td key={m} className="text-center">{mo ? mo.total : '—'}</td>;
                        })}
                        <td className="text-center text-indigo-800">{yearlyData.yearTotal}</td>
                        <td className="text-center text-emerald-700">{yearlyData.yearWon}</td>
                        <td className="text-center text-indigo-800">
                          {yearlyData.yearTotal > 0
                            ? ((yearlyData.yearWon / yearlyData.yearTotal) * 100).toFixed(0) : 0}%
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </Card>
            </>
          ) : null}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          TAB: PRODUCER PERFORMANCE
      ══════════════════════════════════════════════════════ */}
      {tab === 'producers' && (
        <div className="space-y-5">
          <div className="flex justify-end">
            <button onClick={() => handleExport('producers')} disabled={!!exporting || !producers.length}
              className="btn-outline gap-2">
              {exporting === 'producers' ? <Spinner className="w-4 h-4" /> : <Download className="w-4 h-4" />}
              Export Excel
            </button>
          </div>

          {loading.producers ? <div className="flex justify-center py-16"><Spinner className="w-8 h-8" /></div>
          : (
            <>
              {/* Bar chart */}
              {producerBarData.length > 0 && (
                <Card title="Comparative Performance">
                  <div className="p-5">
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={producerBarData} margin={{ top:10, right:10, left:-10, bottom:40 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                        <XAxis dataKey="name" tick={{ fontSize:11 }} angle={-20} textAnchor="end" axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize:11, fill:'#94A3B8' }} axisLine={false} tickLine={false} />
                        <Tooltip content={<ChartTip />} />
                        <Legend iconType="circle" iconSize={8} formatter={(v) => <span className="text-xs text-gray-600">{v}</span>} />
                        <Bar dataKey="Leads"   fill="#4F46E5" radius={[4,4,0,0]} maxBarSize={30} />
                        <Bar dataKey="Won"     fill="#10B981" radius={[4,4,0,0]} maxBarSize={30} />
                        <Bar dataKey="Clients" fill="#F59E0B" radius={[4,4,0,0]} maxBarSize={30} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              )}

              {/* Detailed table */}
              <Card title="Producer Details">
                <div className="overflow-x-auto">
                  <table className="table-base">
                    <thead>
                      <tr>
                        <th>Producer</th>
                        <th>Email</th>
                        <th className="text-center">Clients</th>
                        <th className="text-center">Leads</th>
                        <th className="text-center">Won</th>
                        <th className="text-center">Lost</th>
                        <th className="text-center">Rate</th>
                        <th className="text-center">Active Policies</th>
                        <th className="text-right">Total Premium</th>
                        <th className="text-right">Commission</th>
                      </tr>
                    </thead>
                    <tbody>
                      {producers.map((r) => (
                        <tr key={r.producer._id} className="hover:bg-indigo-50">
                          <td className="font-medium whitespace-nowrap">
                            {r.producer.firstName} {r.producer.lastName}
                          </td>
                          <td className="text-xs text-gray-500">{r.producer.email}</td>
                          <td className="text-center">{r.clients}</td>
                          <td className="text-center">{r.leads}</td>
                          <td className="text-center font-semibold text-emerald-700">{r.wonLeads}</td>
                          <td className="text-center text-red-500">{r.lostLeads}</td>
                          <td className="text-center">
                            <span className={`font-semibold ${Number(r.conversionRate) >= 50 ? 'text-emerald-600' : 'text-amber-600'}`}>
                              {r.conversionRate}%
                            </span>
                          </td>
                          <td className="text-center">{r.activePolicies}</td>
                          <td className="text-right font-mono text-sm">{fmt(r.totalPremium)}</td>
                          <td className="text-right font-mono text-sm text-emerald-700">{fmt(r.totalCommission)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </>
          )}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════
          TAB: CLIENT ASSIGNMENTS (admin only)
      ══════════════════════════════════════════════════════ */}
      {tab === 'assignments' && isAdmin && (
        <div className="space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <p className="text-sm text-gray-500">
              {assignments.reduce((s, d) => s + d.clientCount, 0)} total clients across {assignments.length} producers
            </p>
            <button onClick={() => handleExport('assignments')} disabled={!!exporting || !assignments.length}
              className="btn-outline gap-2">
              {exporting === 'assignments' ? <Spinner className="w-4 h-4" /> : <Download className="w-4 h-4" />}
              Export Excel
            </button>
          </div>

          {loading.assignments ? <div className="flex justify-center py-16"><Spinner className="w-8 h-8" /></div>
          : assignments.map((d) => (
            <div key={d.producer._id} className="card overflow-hidden">
              {/* Producer header */}
              <button
                onClick={() => setExpandedProducer(expandedProducer === d.producer._id ? null : d.producer._id)}
                className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm">
                    {d.producer.firstName[0]}{d.producer.lastName[0]}
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-gray-900">
                      {d.producer.firstName} {d.producer.lastName}
                    </p>
                    <p className="text-xs text-gray-400">{d.producer.email}</p>
                  </div>
                  <span className="ml-3 bg-indigo-100 text-indigo-700 text-xs font-bold px-2.5 py-0.5 rounded-full">
                    {d.clientCount} clients
                  </span>
                </div>
                <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform ${expandedProducer === d.producer._id ? 'rotate-90' : ''}`} />
              </button>

              {/* Client list */}
              {expandedProducer === d.producer._id && (
                <div className="border-t border-gray-100">
                  {d.clientCount === 0 ? (
                    <p className="text-sm text-gray-400 text-center py-6">No clients assigned.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="table-base">
                        <thead>
                          <tr>
                            <th>Client ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Lead Source</th>
                            <th>Assigned By</th>
                            <th>Reason</th>
                            <th>Added</th>
                          </tr>
                        </thead>
                        <tbody>
                          {d.clients.map((c) => {
                            const latest = c.ownershipHistory?.slice(-1)[0];
                            return (
                              <tr key={c._id} className="hover:bg-indigo-50 text-xs">
                                <td className="font-mono">{c.clientId}</td>
                                <td className="font-medium">{c.firstName} {c.lastName}</td>
                                <td className="text-gray-500">{c.email || '—'}</td>
                                <td className="text-gray-500">{c.phone || '—'}</td>
                                <td>{c.leadSource || '—'}</td>
                                <td>{latest?.assignedBy ? `${latest.assignedBy.firstName} ${latest.assignedBy.lastName}` : '—'}</td>
                                <td className="text-gray-400 max-w-[160px] truncate">{latest?.reason || '—'}</td>
                                <td className="text-gray-400">{new Date(c.createdAt).toLocaleDateString()}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
