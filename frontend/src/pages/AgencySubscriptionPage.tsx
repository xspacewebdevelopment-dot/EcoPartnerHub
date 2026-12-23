import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUBSCRIPTION_PLANS } from '../data/seedData';

export const AgencySubscriptionPage: React.FC = () => {
  const {
    currentUser,
    currentApplication,
    currentSubscription,
    selectedPlanId,
    route,
    selectSubscriptionPlan,
    processSubscriptionPayment,
    navigate,
  } = useApp();

  const [paymentError, setPaymentError] = useState('');

  if (!currentUser || !currentApplication) return null;

  const activePlan =
    SUBSCRIPTION_PLANS.find(
      (p) => p.plan_id === (selectedPlanId || currentSubscription?.plan_id)
    ) || SUBSCRIPTION_PLANS[1];

  if (route === 'agency-checkout' || currentUser.account_status === 'Subscription Pending') {
    const handlePay = (success: boolean) => {
      setPaymentError('');
      const res = processSubscriptionPayment(success);
      if (!res.ok && res.error) {
        setPaymentError(res.error);
      }
    };

    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
                Subscription Pending
              </span>
              <h1 className="font-heading mt-2 text-2xl font-bold text-slate-900">
                Complete Subscription Payment
              </h1>
              <p className="mt-1 text-xs text-slate-500">
                Application {currentApplication.application_id} is approved. Activate your Provider
                Dashboard below.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('agency-subscription')}
              className="text-xs font-semibold text-[#06522E] hover:underline"
            >
              Change Plan
            </button>
          </div>

          <div className="mt-6 rounded-2xl bg-[#F1F9F4] p-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-[#06522E]">Selected Plan</div>
                <div className="font-heading text-lg font-bold text-slate-900">
                  {activePlan.name} ({activePlan.billing_cycle})
                </div>
              </div>
              <div className="text-right">
                <div className="font-heading text-2xl font-extrabold text-slate-900">
                  ₹{activePlan.price.toLocaleString('en-IN')}
                </div>
                <div className="text-[11px] text-slate-500">Inclusive of taxes</div>
              </div>
            </div>
          </div>

          {paymentError && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs font-medium text-red-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
              <div>{paymentError}</div>
            </div>
          )}

          <div className="mt-6 rounded-2xl border border-slate-200 p-4 text-xs text-slate-600">
            <div className="flex items-center gap-2 font-semibold text-slate-900">
              <CreditCard className="h-4 w-4 text-[#06522E]" />
              Sandbox Payment Gateway Simulation
            </div>
            <p className="mt-1">
              Test both outcomes: successful payment activates your Provider Dashboard immediately;
              failed payment keeps your status at <strong>Subscription Pending</strong> for retry.
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => handlePay(true)}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#06522E] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#054426]"
            >
              <CheckCircle2 className="h-4 w-4" /> Pay ₹{activePlan.price.toLocaleString('en-IN')}{' '}
              & Activate Provider Dashboard
            </button>
            <button
              type="button"
              onClick={() => handlePay(false)}
              className="rounded-full border border-red-200 bg-red-50 px-5 py-3 text-xs font-semibold text-red-700 transition hover:bg-red-100"
            >
              Simulate Payment Failure
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Subscription Plan Selection (Approved)
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-2xl text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-bold text-[#06522E]">
          <ShieldCheck className="h-4 w-4" />
          Operations Approved • {currentApplication.application_id}
        </div>
        <h1 className="font-heading mt-3 text-3xl font-bold text-slate-900">
          Choose Your Partner Subscription Plan
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Your agency <strong>{currentApplication.agency_name}</strong> is approved! Select a plan
          to activate your Provider Dashboard and start receiving customer enquiries.
        </p>
      </div>

      <div className="mt-9 grid grid-cols-1 gap-6 md:grid-cols-3">
        {SUBSCRIPTION_PLANS.map((plan) => (
          <div
            key={plan.plan_id}
            className={`relative flex flex-col justify-between rounded-[24px] border bg-white p-6 shadow-sm transition ${
              plan.popular
                ? 'border-[#06522E] ring-2 ring-[#06522E]/20'
                : 'border-slate-200 hover:border-slate-300'
            }`}
          >
            {plan.popular && (
              <div className="absolute -top-3 right-6 inline-flex items-center gap-1 rounded-full bg-[#06522E] px-3 py-1 text-[11px] font-bold text-white">
                <Sparkles className="h-3 w-3" /> Most Popular
              </div>
            )}

            <div>
              <div className="text-xs font-bold tracking-wide text-[#06522E] uppercase">
                {plan.billing_cycle}
              </div>
              <h2 className="font-heading mt-1 text-xl font-bold text-slate-900">{plan.name}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">{plan.description}</p>

              <div className="mt-5 flex items-baseline gap-1">
                <span className="font-heading text-3xl font-extrabold text-slate-900">
                  ₹{plan.price.toLocaleString('en-IN')}
                </span>
                <span className="text-xs text-slate-500">/ {plan.billing_cycle.toLowerCase()}</span>
              </div>

              <ul className="mt-6 space-y-2.5">
                {plan.features.map((feat, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-700">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#06522E]" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => selectSubscriptionPlan(plan.plan_id)}
              className={`mt-7 flex w-full items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold transition ${
                plan.popular
                  ? 'bg-[#06522E] text-white hover:bg-[#054426]'
                  : 'border border-[#06522E] bg-white text-[#06522E] hover:bg-[#EAF6EE]'
              }`}
            >
              Select {plan.name} <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
