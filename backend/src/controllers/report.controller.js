import User from '../models/User.js';
import Client from '../models/Client.js';
import Lead from '../models/Lead.js';
import Policy from '../models/Policy.js';
import Renewal from '../models/Renewal.js';
import EmailLog from '../models/EmailLog.js';
import Activity from '../models/Activity.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Fix: add commissions aggregation to overview response
export const getOverview = asyncHandler(async (req, res) => {
  const isProducer = req.user.role === 'producer';
  const uid = req.user._id;

  const clientFilter = isProducer ? { ownerProducerId: uid } : {};
  const leadFilter   = isProducer ? { $or: [{ ownerProducerId: uid }, { assignedProducer: uid }] } : {};
  const policyFilter = isProducer ? { producerId: uid } : {};

  const [
    totalClients, totalLeads, wonLeads, lostLeads, newLeads, inProgressLeads,
    totalProducers, activePolicies, pendingIssuance, cancelledPolicies,
    expiredPolicies, expiringSoon,
  ] = await Promise.all([
    Client.countDocuments({ ...clientFilter, isActive: { $ne: false } }),
    Lead.countDocuments(leadFilter),
    Lead.countDocuments({ ...leadFilter, leadStatus: 'Won' }),
    Lead.countDocuments({ ...leadFilter, leadStatus: 'Lost' }),
    Lead.countDocuments({ ...leadFilter, leadStatus: 'New' }),
    Lead.countDocuments({ ...leadFilter, leadStatus: 'In Progress' }),
    isProducer ? Promise.resolve(1) : User.countDocuments({ role: 'producer', isActive: true }),
    Policy.countDocuments({ ...policyFilter, policyStatus: 'Active' }),
    Policy.countDocuments({ ...policyFilter, policyStatus: 'Policy Issuance Pending' }),
    Policy.countDocuments({ ...policyFilter, policyStatus: 'Cancelled' }),
    Policy.countDocuments({ ...policyFilter, policyStatus: 'Expired' }),
    Policy.countDocuments({ ...policyFilter, policyStatus: 'Expiring Soon' }),
  ]);

  const conversionRate = wonLeads + lostLeads > 0
    ? ((wonLeads / (wonLeads + lostLeads)) * 100).toFixed(1)
    : '0';

  const now = new Date();
  const ninetyDaysLater = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

  const [upcomingRenewals, emailCountDocs, premiumAgg, commissionAgg, recentActivities, leadStatusDist, policyStatusDist, monthlyLeads] = await Promise.all([
    Policy.countDocuments({ ...policyFilter, expiryDate: { $gte: now, $lte: ninetyDaysLater }, policyStatus: { $in: ['Active', 'Expiring Soon'] } }),
    Promise.all(['Pending','Sent','Failed','Retrying'].map((s) => EmailLog.countDocuments({ status: s }).then((c) => ({ s, c })))),
    Policy.aggregate([{ $match: policyFilter }, { $group: { _id: null, total: { $sum: '$totalPremium' } } }]),
    Policy.aggregate([{ $match: policyFilter }, { $group: { _id: null, total: { $sum: '$commissionAmount' } } }]),
    Activity.find(isProducer ? { performedBy: uid } : {}).sort({ createdAt: -1 }).limit(10).populate('performedBy', 'firstName lastName'),
    Lead.aggregate([{ $match: leadFilter }, { $group: { _id: '$leadStatus', count: { $sum: 1 } } }]),
    Policy.aggregate([{ $match: policyFilter }, { $group: { _id: '$policyStatus', count: { $sum: 1 } } }]),
    Lead.aggregate([
      { $match: { ...leadFilter, createdAt: { $gte: new Date(now.getFullYear(), now.getMonth() - 5, 1) } } },
      { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]),
  ]);

  const emailStats = {};
  emailCountDocs.forEach(({ s, c }) => { emailStats[s] = c; });
  const totalEmails = Object.values(emailStats).reduce((a, b) => a + b, 0);

  res.json({
    clients:  { total: totalClients },
    producers:{ total: totalProducers },
    leads: {
      total: totalLeads, won: wonLeads, lost: lostLeads,
      new: newLeads, inProgress: inProgressLeads, conversionRate,
      statusDistribution: leadStatusDist, monthlyTrend: monthlyLeads,
    },
    policies: {
      active: activePolicies, pendingIssuance,
      cancelled: cancelledPolicies, expired: expiredPolicies,
      expiringSoon, upcomingRenewals,
      overduePayments: 0, // placeholder — add payment model when needed
      totalPremium: premiumAgg[0]?.total || 0,
      statusDistribution: policyStatusDist,
    },
    commissions: { total: commissionAgg[0]?.total || 0 },
    email: {
      stats: emailStats, total: totalEmails,
      deliveryRate: totalEmails > 0 ? ((emailStats.Sent / totalEmails) * 100).toFixed(1) : 0,
    },
    recentActivities,
  });
});

// GET /reports/producers
export const getProducerReports = asyncHandler(async (req, res) => {
  const producers = await User.find({ role: 'producer', isActive: true })
    .select('firstName lastName email');

  const reports = [];
  for (const producer of producers) {
    const pid = producer._id;
    const [clients, leads, wonLeads, lostLeads, activePolicies] = await Promise.all([
      Client.countDocuments({ ownerProducerId: pid }),
      Lead.countDocuments({ $or: [{ ownerProducerId: pid }, { assignedProducer: pid }] }),
      Lead.countDocuments({ $or: [{ ownerProducerId: pid }, { assignedProducer: pid }], leadStatus: 'Won' }),
      Lead.countDocuments({ $or: [{ ownerProducerId: pid }, { assignedProducer: pid }], leadStatus: 'Lost' }),
      Policy.countDocuments({ producerId: pid, policyStatus: 'Active' }),
    ]);

    const conversionRate = wonLeads + lostLeads > 0
      ? ((wonLeads / (wonLeads + lostLeads)) * 100).toFixed(1)
      : '0';

    reports.push({ producer, clients, leads, wonLeads, lostLeads, conversionRate, activePolicies });
  }

  res.json({ reports });
});
