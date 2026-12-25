import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  FileUp,
  RefreshCw,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { AuthLayout, type FeatureItem } from '../components/AuthLayout';
import { useApp } from '../context/AppContext';
import type { RegistrationType } from '../types/workflow';

const STATUS_FEATURES: FeatureItem[] = [
  {
    icon: 'shield',
    title: 'Thorough Verification',
    subtitle: 'Operations verifies business registration, ID and company website.',
  },
  {
    icon: 'zap',
    title: 'Within 24 Hours',
    subtitle: 'Expected review turnaround for complete applications.',
  },
  {
    icon: 'rupee',
    title: 'Pay Only After Approval',
    subtitle: 'Subscription plans are unlocked only once Operations approves.',
  },
];

export const AgencyStatusPage: React.FC = () => {
  const { currentApplication, navigate, resubmitApplication } = useApp();

  const [regName, setRegName] = useState(currentApplication?.registration_name || '');
  const [regType, setRegType] = useState<RegistrationType>(
    currentApplication?.registration_type || 'GSTIN'
  );
  const [regNum, setRegNum] = useState(currentApplication?.registration_number || '');
  const [companyEmail, setCompanyEmail] = useState(currentApplication?.company_email || '');
  const [website, setWebsite] = useState(currentApplication?.website || '');
  const [whatsapp, setWhatsapp] = useState(currentApplication?.whatsapp || '');
  const [idDocName, setIdDocName] = useState('');

  if (!currentApplication) {
    return (
      <div className="p-10 text-center text-sm text-slate-500">
        No agency application found.
      </div>
    );
  }

  const status = currentApplication.review_status;

  if (status === 'More Info Required') {
    const handleResubmit = (e: React.FormEvent) => {
      e.preventDefault();
      resubmitApplication(currentApplication.application_id, {
        registration_name: regName,
        registration_type: regType,
        registration_number: regNum,
        company_email: companyEmail,
        website,
        whatsapp,
        ...(idDocName ? { idDocName } : {}),
      });
    };

    return (
      <AuthLayout
        heroTitle="Action Required"
        heroSubtitle="Operations requested additional details before approving your agency application."
        features={STATUS_FEATURES}
      >
        <div className="mx-auto w-full max-w-[500px]">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
            <AlertCircle className="h-3.5 w-3.5" />
            More Info Required • {currentApplication.application_id}
          </div>

          <h2 className="font-heading mt-3 text-2xl font-bold text-slate-900">
            Update Requested Details
          </h2>

          <div className="mt-3 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
            <div className="font-bold">Operations Review Note:</div>
            <p className="mt-1 leading-relaxed">{currentApplication.review_notes}</p>
            {currentApplication.requested_fields &&
              currentApplication.requested_fields.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {currentApplication.requested_fields.map((f) => (
                    <span
                      key={f}
                      className="rounded-md bg-white px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-300"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              )}
          </div>

          <form onSubmit={handleResubmit} className="mt-4 space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Registration Name
                </label>
                <input
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full rounded-full border border-slate-200 px-3.5 py-2 text-xs focus:border-[#06522E] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Registration Type
                </label>
                <select
                  value={regType}
                  onChange={(e) => setRegType(e.target.value as RegistrationType)}
                  className="w-full rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs focus:border-[#06522E] focus:outline-none"
                >
                  <option value="GSTIN">GSTIN</option>
                  <option value="CIN">CIN</option>
                  <option value="MSME / Udyam Number">MSME / Udyam Number</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Registration Number
                </label>
                <input
                  type="text"
                  value={regNum}
                  onChange={(e) => setRegNum(e.target.value)}
                  className="w-full rounded-full border border-slate-200 px-3.5 py-2 text-xs focus:border-[#06522E] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Company Website
                </label>
                <input
                  type="text"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="w-full rounded-full border border-slate-200 px-3.5 py-2 text-xs focus:border-[#06522E] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Company Email
                </label>
                <input
                  type="email"
                  value={companyEmail}
                  onChange={(e) => setCompanyEmail(e.target.value)}
                  className="w-full rounded-full border border-slate-200 px-3.5 py-2 text-xs focus:border-[#06522E] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  WhatsApp Number
                </label>
                <input
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full rounded-full border border-slate-200 px-3.5 py-2 text-xs focus:border-[#06522E] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Re-upload ID Document (Optional)
              </label>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-full border border-dashed border-slate-300 bg-slate-50 px-4 py-2 text-xs font-medium text-slate-700 hover:border-[#06522E]">
                <FileUp className="h-4 w-4 text-[#06522E]" />
                <span>{idDocName || 'Choose updated document'}</span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setIdDocName(f.name);
                  }}
                />
              </label>
            </div>

            <button
              type="submit"
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#06522E] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#054426]"
            >
              <RefreshCw className="h-4 w-4" /> Resubmit for Operations Review
            </button>
          </form>
        </div>
      </AuthLayout>
    );
  }

  if (status === 'Rejected') {
    return (
      <AuthLayout
        heroTitle="Application Status"
        heroSubtitle="Review the decision details and next steps from our Operations team."
        features={STATUS_FEATURES}
      >
        <div className="mx-auto w-full max-w-[460px] py-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-600">
            <XCircle className="h-8 w-8" />
          </div>
          <div className="mt-4 inline-flex items-center rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
            Application Rejected • {currentApplication.application_id}
          </div>
          <h2 className="font-heading mt-3 text-2xl font-bold text-slate-900">
            Your Application Was Not Approved
          </h2>

          <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-900">
            <div className="font-bold">Reason for Rejection:</div>
            <p className="mt-1 leading-relaxed">
              {currentApplication.review_notes ||
                'Submitted business registration or identity details could not be verified.'}
            </p>
          </div>

          <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
            <div className="font-bold text-slate-900">Next Steps</div>
            <ul className="mt-2 list-disc space-y-1 pl-4">
              <li>Ensure your GSTIN / CIN / MSME registration number matches your legal entity.</li>
              <li>Verify that the authorised person&apos;s government ID is clear and valid.</li>
              <li>Contact partner-support@ecopartnerhub.com with reference {currentApplication.application_id} to appeal.</li>
            </ul>
          </div>
        </div>
      </AuthLayout>
    );
  }

  // Default: Under Review
  return (
    <AuthLayout
      heroTitle="Application Submitted"
      heroSubtitle="Our Operations team is reviewing your business and verification documents."
      features={STATUS_FEATURES}
    >
      <div className="mx-auto w-full max-w-[460px] py-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-[#06522E]">
          <Clock className="h-8 w-8" />
        </div>

        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#EAF6EE] px-3 py-1 text-xs font-bold text-[#06522E]">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Under Review • {currentApplication.application_id}
        </div>

        <h2 className="font-heading mt-3 text-2xl font-bold text-slate-900">
          Your Application is Under Review
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Expected review time: <strong className="text-slate-900">Within 24 Hours</strong>.
          Please check your registered email and phone number for application updates.
        </p>

        <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs">
          <div className="flex justify-between py-1">
            <span className="text-slate-500">Agency Name</span>
            <span className="font-semibold text-slate-900">{currentApplication.agency_name}</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-slate-500">Registration</span>
            <span className="font-semibold text-slate-900">
              {currentApplication.registration_type} • {currentApplication.registration_number}
            </span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-slate-500">Reference ID</span>
            <span className="font-mono font-bold text-[#06522E]">
              {currentApplication.application_id}
            </span>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-950">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 shrink-0 text-[#06522E]" />
            <span>Want to test Operations approval right now?</span>
          </div>
          <button
            type="button"
            onClick={() => navigate('operations-review')}
            className="shrink-0 rounded-full bg-[#06522E] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#054426]"
          >
            Open Ops Portal
          </button>
        </div>
      </div>
    </AuthLayout>
  );
};
