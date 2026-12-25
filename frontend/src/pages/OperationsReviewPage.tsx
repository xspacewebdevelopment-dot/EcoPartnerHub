import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  History,
  Lock,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const REQUESTABLE_FIELDS = [
  'Business Registration Number',
  'Government ID Document',
  'Company Website',
  'Company Email',
  'Authorised Person Photo',
];

export const OperationsReviewPage: React.FC = () => {
  const { applications, auditLogs, reviewApplication, loginAsDemo } = useApp();
  const [selectedId, setSelectedId] = useState<string>(
    applications[0]?.application_id || ''
  );
  const [tab, setTab] = useState<'queue' | 'audit'>('queue');
  const [reviewNote, setReviewNote] = useState('');
  const [requestedFields, setRequestedFields] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const selectedApp =
    applications.find((a) => a.application_id === selectedId) || applications[0];

  const handleDecision = (decision: 'Approved' | 'Rejected' | 'More Info Required') => {
    if (!selectedApp) return;
    setFeedback(null);
    const res = reviewApplication(
      selectedApp.application_id,
      decision,
      reviewNote,
      decision === 'More Info Required' ? requestedFields : []
    );
    if (!res.ok && res.error) {
      setFeedback({ type: 'err', text: res.error });
    } else {
      setFeedback({
        type: 'ok',
        text: `Application ${selectedApp.application_id} marked as "${decision}". Audit log & notification recorded.`,
      });
      setReviewNote('');
      setRequestedFields([]);
    }
  };

  const toggleField = (field: string) => {
    setRequestedFields((prev) =>
      prev.includes(field) ? prev.filter((f) => f !== field) : [...prev, field]
    );
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'Approved':
      case 'Active':
        return 'bg-emerald-100 text-emerald-800';
      case 'Rejected':
        return 'bg-red-100 text-red-800';
      case 'More Info Required':
      case 'Subscription Pending':
        return 'bg-amber-100 text-amber-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF6EE] px-3 py-1 text-xs font-bold text-[#06522E]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Authorised Operations Portal
          </div>
          <h1 className="font-heading mt-2 text-2xl font-bold text-slate-900">
            Agency Verification &amp; Audit Console
          </h1>
        </div>

        <div className="flex rounded-full border border-slate-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setTab('queue')}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              tab === 'queue'
                ? 'bg-[#06522E] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Applications ({applications.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('audit')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              tab === 'audit'
                ? 'bg-[#06522E] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <History className="h-3.5 w-3.5" />
            Audit Log ({auditLogs.length})
          </button>
        </div>
      </div>

      {tab === 'audit' ? (
        <div className="mt-6 overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Transition</th>
                  <th className="px-4 py-3">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {auditLogs.map((log) => (
                  <tr key={log.event_id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 whitespace-nowrap text-slate-500">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">{log.actor_name}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-700">
                      {log.target_id}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#06522E]">{log.action}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="text-slate-500">{log.old_status}</span> →{' '}
                      <span className="font-semibold text-slate-900">{log.new_status}</span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{log.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Queue List */}
          <div className="space-y-3 lg:col-span-4">
            {applications.map((app) => (
              <button
                key={app.application_id}
                type="button"
                onClick={() => {
                  setSelectedId(app.application_id);
                  setFeedback(null);
                }}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  selectedApp?.application_id === app.application_id
                    ? 'border-[#06522E] bg-[#F1F9F4] ring-1 ring-[#06522E]'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold text-slate-500">
                    {app.application_id}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${statusBadge(
                      app.review_status
                    )}`}
                  >
                    {app.review_status}
                  </span>
                </div>
                <div className="mt-1.5 text-sm font-bold text-slate-900">{app.agency_name}</div>
                <div className="mt-0.5 text-xs text-slate-500">
                  {app.authorised_person} • {app.registration_type}
                </div>
              </button>
            ))}
          </div>

          {/* Right Application Inspector */}
          <div className="lg:col-span-8">
            {selectedApp ? (
              <div className="rounded-[24px] border border-slate-200 bg-white p-6 shadow-xs">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-heading text-xl font-bold text-slate-900">
                        {selectedApp.agency_name}
                      </h2>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${statusBadge(
                          selectedApp.review_status
                        )}`}
                      >
                        {selectedApp.review_status}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Ref: <span className="font-mono font-semibold">{selectedApp.application_id}</span>{' '}
                      • Submitted {new Date(selectedApp.submitted_at).toLocaleString()}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => loginAsDemo(selectedApp.user_id)}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-[#06522E] hover:text-[#06522E]"
                  >
                    Impersonate Applicant <ExternalLink className="h-3 w-3" />
                  </button>
                </div>

                {/* Business & Authorised Person Details */}
                <div className="mt-5 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-3.5">
                    <div className="text-[11px] font-bold text-slate-400 uppercase">
                      Legal &amp; Registration
                    </div>
                    <div className="mt-2 space-y-1.5">
                      <div>
                        <span className="text-slate-500">Legal Name:</span>{' '}
                        <span className="font-semibold text-slate-900">
                          {selectedApp.registration_name}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">{selectedApp.registration_type}:</span>{' '}
                        <span className="font-mono font-semibold text-slate-900">
                          {selectedApp.registration_number}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">Website:</span>{' '}
                        <span className="font-semibold text-[#06522E]">{selectedApp.website}</span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3.5">
                    <div className="text-[11px] font-bold text-slate-400 uppercase">
                      Authorised Person &amp; Contact
                    </div>
                    <div className="mt-2 space-y-1.5">
                      <div>
                        <span className="text-slate-500">Name:</span>{' '}
                        <span className="font-semibold text-slate-900">
                          {selectedApp.authorised_person}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">Govt ID:</span>{' '}
                        <span className="font-semibold text-slate-900">
                          {selectedApp.govt_id_type}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">Company Email / WhatsApp:</span>{' '}
                        <span className="font-semibold text-slate-900">
                          {selectedApp.company_email} • {selectedApp.whatsapp}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Restricted Documents */}
                <div className="mt-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold text-slate-800 uppercase">
                      Uploaded Verification Documents
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600">
                      <Lock className="h-3 w-3 text-[#06522E]" /> Restricted: Ops Only
                    </span>
                  </div>
                  <div className="mt-2.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {selectedApp.documents.map((doc) => (
                      <div
                        key={doc.document_id}
                        className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-xs"
                      >
                        <div className="flex items-center gap-2.5 overflow-hidden">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-[#06522E]">
                            <FileText className="h-4 w-4" />
                          </div>
                          <div className="truncate">
                            <div className="truncate font-semibold text-slate-900">
                              {doc.file_name}
                            </div>
                            <div className="truncate font-mono text-[10px] text-slate-400">
                              {doc.document_type === 'govt_id'
                                ? 'Government ID Document'
                                : 'Authorised Person Photo'}
                            </div>
                          </div>
                        </div>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                          {doc.review_status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Review Action Form */}
                <div className="mt-6 border-t border-slate-100 pt-5">
                  <h3 className="text-xs font-bold text-slate-900 uppercase">
                    Operations Review Decision
                  </h3>

                  {feedback && (
                    <div
                      className={`mt-3 rounded-xl px-3.5 py-2.5 text-xs font-medium ${
                        feedback.type === 'ok'
                          ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border border-red-200 bg-red-50 text-red-700'
                      }`}
                    >
                      {feedback.text}
                    </div>
                  )}

                  <div className="mt-3">
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      Review Note (Required for Rejection or More Info Required)
                    </label>
                    <textarea
                      rows={2}
                      value={reviewNote}
                      onChange={(e) => setReviewNote(e.target.value)}
                      placeholder="Enter verification notes, rejection reason, or requested updates..."
                      className="w-full rounded-2xl border border-slate-200 px-3.5 py-2 text-xs focus:border-[#06522E] focus:outline-none"
                    />
                  </div>

                  <div className="mt-3">
                    <div className="mb-1.5 text-[11px] font-medium text-slate-500">
                      Fields to highlight if requesting more info:
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {REQUESTABLE_FIELDS.map((field) => {
                        const active = requestedFields.includes(field);
                        return (
                          <button
                            key={field}
                            type="button"
                            onClick={() => toggleField(field)}
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                              active
                                ? 'border-amber-400 bg-amber-50 text-amber-800'
                                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                            }`}
                          >
                            {field}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleDecision('Approved')}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#06522E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#054426]"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve Application
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDecision('More Info Required')}
                      className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                    >
                      <AlertCircle className="h-3.5 w-3.5" /> Request More Information
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDecision('Rejected')}
                      className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Reject Application
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-slate-300 text-xs text-slate-500">
                <Clock className="mr-2 h-4 w-4" /> No applications in queue.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
