import React from 'react';
import {
  BadgeCheck,
  Briefcase,
  CheckCircle2,
  CreditCard,
  Inbox,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUBSCRIPTION_PLANS } from '../data/seedData';

export const ProviderDashboardPage: React.FC = () => {
  const { currentUser, currentApplication, currentSubscription, enquiries, auditLogs } = useApp();

  if (!currentUser || currentUser.account_status !== 'Active' || !currentApplication) {
    return null;
  }

  const plan =
    SUBSCRIPTION_PLANS.find((p) => p.plan_id === currentSubscription?.plan_id) ||
    SUBSCRIPTION_PLANS[1];

  const relevantLogs = auditLogs.filter(
    (l) => l.target_id === currentApplication.application_id
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="rounded-[24px] bg-gradient-to-r from-[#06522E] to-[#04391F] p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-emerald-100">
              <BadgeCheck className="h-3.5 w-3.5" />
              Active Verified Provider • {currentApplication.application_id}
            </div>
            <h1 className="font-heading mt-3 text-2xl font-bold sm:text-3xl">
              {currentApplication.agency_name}
            </h1>
            <p className="mt-1 text-sm text-emerald-100/85">
              Authorised Partner: {currentApplication.authorised_person} •{' '}
              {currentApplication.registration_type}: {currentApplication.registration_number}
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 px-4 py-3 text-right">
            <div className="text-xs text-emerald-100">Active Subscription</div>
            <div className="font-heading text-lg font-bold">{plan.name}</div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <ShieldCheck className="h-4 w-4 text-[#06522E]" /> Verification Status
          </div>
          <div className="font-heading mt-2 text-xl font-bold text-slate-900">
            Operations Verified
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Verified via business &amp; KYC document review
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <CreditCard className="h-4 w-4 text-[#06522E]" /> Subscription
          </div>
          <div className="font-heading mt-2 text-xl font-bold text-slate-900">
            ₹{plan.price.toLocaleString('en-IN')} / {plan.billing_cycle}
          </div>
          <p className="mt-1 text-xs text-emerald-700 font-medium">Payment Active</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Inbox className="h-4 w-4 text-[#06522E]" /> Marketplace Enquiries
          </div>
          <div className="font-heading mt-2 text-xl font-bold text-slate-900">
            {enquiries.length} Active Leads
          </div>
          <p className="mt-1 text-xs text-slate-500">Ready for agency follow-up</p>
        </div>
      </div>

      {/* Leads + Audit */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-[22px] border border-slate-200 bg-white p-5 lg:col-span-7">
          <h2 className="font-heading flex items-center gap-2 text-base font-bold text-slate-900">
            <Briefcase className="h-4 w-4 text-[#06522E]" /> Incoming Customer Enquiries
          </h2>
          <div className="mt-4 space-y-3">
            {enquiries.map((enq) => (
              <div
                key={enq.enquiry_id}
                className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">
                    {enq.customer_business} ({enq.customer_name})
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-[#06522E]">
                    {enq.platform} • {enq.service}
                  </span>
                </div>
                <p className="mt-1.5 text-slate-600">{enq.message}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[22px] border border-slate-200 bg-white p-5 lg:col-span-5">
          <h2 className="font-heading flex items-center gap-2 text-base font-bold text-slate-900">
            <CheckCircle2 className="h-4 w-4 text-[#06522E]" /> Application Audit Trail
          </h2>
          <div className="mt-4 space-y-3">
            {relevantLogs.map((log) => (
              <div key={log.event_id} className="border-l-2 border-[#06522E] pl-3 text-xs">
                <div className="font-bold text-slate-900">{log.action}</div>
                <div className="text-slate-600">{log.note}</div>
                <div className="mt-0.5 text-[10px] text-slate-400">
                  {new Date(log.created_at).toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
