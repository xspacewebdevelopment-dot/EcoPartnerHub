import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  FileText,
  Home,
  Info,
  Layers,
  LogOut,
  Mail,
  Pencil,
  Send,
  ShieldCheck,
  ShoppingBag,
  Store,
  Upload,
  UserCheck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const WIZARD_STEPS = [
  { num: 1, title: 'Agency Details', subtitle: 'Basic information about your agency' },
  { num: 2, title: 'Service Details', subtitle: 'Add the services you offer' },
  { num: 3, title: 'Business Verification', subtitle: 'Upload required documents' },
  { num: 4, title: 'Review & Submit', subtitle: 'Verify and complete your profile' },
];

const PLATFORMS = [
  { id: 'Amazon', label: 'Amazon', badge: 'a', bg: 'bg-white text-slate-900 border-b-2 border-amber-500' },
  { id: 'Flipkart', label: 'Flipkart', badge: 'f', bg: 'bg-[#F7D02C] text-[#1E63B5]' },
  { id: 'Meesho', label: 'Meesho', badge: 'm', bg: 'bg-white text-[#F43397]' },
  { id: 'Myntra', label: 'Myntra', badge: 'M', bg: 'bg-white text-[#FF3F6C]' },
  { id: 'Blinkit', label: 'Blinkit', badge: 'blinkit', bg: 'bg-[#F8CB46] text-slate-900 text-[9px]' },
  { id: 'Zepto', label: 'Zepto', badge: 'zepto', bg: 'bg-[#3C006B] text-white text-[9px]' },
  { id: 'Swiggy Instamart', label: 'Swiggy Instamart', badge: 'S', bg: 'bg-[#FC8019] text-white' },
  { id: 'Other', label: 'Other', badge: '•••', bg: 'bg-slate-100 text-slate-700' },
];

const AVAILABLE_SERVICES = [
  'Account Management',
  'Product Listing & Catalog',
  'Performance Marketing (Ads)',
  'A+ Content & Brand Store',
  'SEO & Ranking',
  'Account Health & Support',
  'Product Photography',
];

const STATES = [
  'Maharashtra',
  'Karnataka',
  'Delhi',
  'Jharkhand',
  'Gujarat',
  'Tamil Nadu',
  'Telangana',
  'Uttar Pradesh',
  'West Bengal',
  'Other',
];

export const AgencyProfileWizardPage: React.FC = () => {
  const { currentUser, currentApplication, completeAgencyProfile, navigate, logout } = useApp();
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);

  // Step 1: Agency Details
  const [agencyName, setAgencyName] = useState(
    currentApplication?.agency_name || currentUser?.full_name || ''
  );
  const [businessType, setBusinessType] = useState('Digital Marketing Agency');
  const [officialEmail, setOfficialEmail] = useState(
    currentUser?.email || 'agency@example.com'
  );
  const [countryCode, setCountryCode] = useState('+91');
  const [phone, setPhone] = useState(
    currentUser?.phone?.replace(/^\+\d+\s*/, '') || ''
  );
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [about, setAbout] = useState('');

  // Step 2: Service Details
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(['Amazon', 'Flipkart']);
  const [selectedServices, setSelectedServices] = useState<string[]>([
    'Account Management',
    'Product Listing & Catalog',
    'Performance Marketing (Ads)',
  ]);
  const [experience, setExperience] = useState('2 - 5 Years');
  const [teamSize, setTeamSize] = useState('11 - 50 Members');
  const [keyClients, setKeyClients] = useState('');

  // Step 3: Business Verification
  const [regProofFile, setRegProofFile] = useState('');
  const [addressProofFile, setAddressProofFile] = useState('');
  const [logoFile, setLogoFile] = useState('');
  const [authDocFile, setAuthDocFile] = useState('');

  // Step 4: Confirmation
  const [confirmed, setConfirmed] = useState(true);

  const userInitial = (agencyName || currentUser?.full_name || 'A').charAt(0).toUpperCase();
  const progressPct = submitted ? 100 : step * 25;

  const togglePlatform = (id: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const removeService = (svc: string) => {
    setSelectedServices((prev) => prev.filter((s) => s !== svc));
  };

  const addService = (svc: string) => {
    if (svc && !selectedServices.includes(svc)) {
      setSelectedServices((prev) => [...prev, svc]);
    }
  };

  const handleStep1Next = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (
      !agencyName.trim() ||
      !businessType ||
      !officialEmail.trim() ||
      !phone.trim() ||
      !address.trim() ||
      !city.trim() ||
      !stateName ||
      !pinCode.trim() ||
      !about.trim()
    ) {
      setError('Please fill in all required Agency Details fields.');
      return;
    }
    setStep(2);
  };

  const handleStep2Next = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (selectedPlatforms.length === 0 || selectedServices.length === 0) {
      setError('Please select at least one platform and one service.');
      return;
    }
    setStep(3);
  };

  const handleStep3Next = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!regProofFile || !addressProofFile || !logoFile || !authDocFile) {
      setError('Please upload all 4 required verification documents.');
      return;
    }
    setStep(4);
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!confirmed) {
      setError('Please confirm that your information is accurate and agree to the Terms.');
      return;
    }
    completeAgencyProfile({
      agencyName,
      businessType,
      officialEmail,
      phone: `${countryCode} ${phone.trim()}`,
      address,
      city,
      state: stateName,
      pinCode,
      about,
      platforms: selectedPlatforms,
      services: selectedServices,
      experience,
      teamSize,
      keyClients,
      regProofFile,
      addressProofFile,
      logoFile,
      authDocFile,
    });
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen w-full bg-white">
      {/* Top Header */}
      <header className="flex h-15 items-center justify-between border-b border-slate-100 bg-white px-5 sm:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#06522E]/25 bg-[#EAF6EE] text-[#06522E]">
            <ShoppingBag className="h-4 w-4" />
          </div>
          <span className="font-heading text-base font-bold text-slate-900">
            EcomPartnerHub
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
            title="Notifications"
          >
            <Bell className="h-4 w-4" />
          </button>
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="flex items-center gap-1.5 rounded-full p-1 hover:bg-slate-100"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#06522E] text-xs font-bold text-white">
                {userInitial}
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 mt-2 w-40 rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg">
                <button
                  type="button"
                  onClick={logout}
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Split Container */}
      <div className="mx-auto grid min-h-[calc(100vh-60px)] w-full max-w-[1340px] grid-cols-1 gap-8 p-4 sm:p-6 lg:grid-cols-12 lg:p-8">
        {/* Left Deep Forest Green Stepper Sidebar */}
        <aside className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-[#06522E] via-[#054426] to-[#032D19] p-7 text-white lg:col-span-3">
          <svg
            className="pointer-events-none absolute -bottom-10 -left-10 h-56 w-[140%] opacity-20"
            viewBox="0 0 400 180"
            fill="none"
          >
            <path
              d="M0 120C90 60 180 150 280 90C340 55 380 80 400 70V180H0V120Z"
              fill="#10B981"
            />
          </svg>

          <div className="relative z-10">
            <h1 className="font-heading text-2xl leading-tight font-bold">
              Complete Your Agency Profile
            </h1>
            <p className="mt-3 text-xs leading-relaxed text-emerald-100/80">
              Add your agency details, services and verification documents to get listed and start
              receiving enquiries.
            </p>

            {/* Vertical Stepper */}
            <div className="mt-8 space-y-6">
              {WIZARD_STEPS.map((item, idx) => {
                const isDone = submitted || step > item.num;
                const isActive = !submitted && step === item.num;
                return (
                  <div key={item.num} className="relative flex items-start gap-3.5">
                    {idx < WIZARD_STEPS.length - 1 && (
                      <div
                        className={`absolute top-7 left-3.5 h-8 w-px ${
                          isDone ? 'bg-emerald-300' : 'bg-white/20'
                        }`}
                      />
                    )}

                    <div
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition ${
                        isDone
                          ? 'border-white bg-white text-[#06522E]'
                          : isActive
                          ? 'border-white bg-white text-[#06522E]'
                          : 'border-white/40 bg-transparent text-white/70'
                      }`}
                    >
                      {isDone ? (
                        <Check className="h-4 w-4 stroke-[3]" />
                      ) : isActive ? (
                        <span className="h-2.5 w-2.5 rounded-full bg-[#06522E]" />
                      ) : null}
                    </div>

                    <div>
                      <div
                        className={`text-xs font-bold ${
                          isActive || isDone ? 'text-white' : 'text-emerald-100/70'
                        }`}
                      >
                        {item.title}
                      </div>
                      <div className="mt-0.5 text-[11px] text-emerald-100/65">
                        {item.subtitle}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Right Form Content */}
        <section className="flex flex-col justify-start py-2 lg:col-span-9 lg:px-4">
          {/* Progress Bar */}
          <div className="flex items-center gap-4">
            <span className="shrink-0 text-xs font-semibold text-slate-600">
              Step {step} of 4
            </span>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-[#06522E] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <span className="shrink-0 text-xs font-semibold text-slate-600">
              {progressPct}%
            </span>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {/* SUBMISSION SUCCESSFUL SCREEN (Image 9) */}
          {submitted ? (
            <div className="mx-auto mt-8 w-full max-w-[680px] text-center">
              <h2 className="font-heading text-2xl font-bold text-slate-900">
                Submission Successful!
              </h2>
              <p className="mt-1.5 text-xs text-slate-500">
                Your agency profile has been submitted for verification. You will be notified once
                it is reviewed.
              </p>

              <div className="mt-6 flex items-center justify-center gap-4">
                <span className="h-1.5 w-4 rotate-[-20deg] rounded-full bg-emerald-600" />
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EAF6EE] text-[#06522E] shadow-xs">
                  <Check className="h-8 w-8 stroke-[2.5]" />
                </div>
                <span className="h-2 w-2 rounded-full bg-amber-400" />
                <span className="h-1.5 w-4 rotate-[20deg] rounded-full bg-emerald-600" />
              </div>

              <div className="mt-6 rounded-2xl bg-[#EAF6EE] px-6 py-4">
                <div className="font-heading text-base font-bold text-slate-900">
                  Your Profile is Under Review
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Our team will verify your documents and details within 1–3 business days.
                  <br />
                  You will receive an email notification once the verification is complete.
                </p>
              </div>

              <div className="mt-6 rounded-2xl border border-slate-200 p-5 text-left">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                  <Clock className="h-4 w-4 text-[#06522E]" /> What&apos;s Next?
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="flex flex-col items-center text-center">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EAF6EE] text-[#06522E]">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div className="mt-2 text-xs font-bold text-slate-900">
                      1. Check Your Email
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Get notified about the verification status
                    </p>
                  </div>

                  <div className="flex flex-col items-center text-center">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EAF6EE] text-[#06522E]">
                      <CheckCircle2 className="h-4 w-4" />
                    </div>
                    <div className="mt-2 text-xs font-bold text-slate-900">
                      2. Complete Any Pending Info
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      If required, we&apos;ll ask for additional details
                    </p>
                  </div>

                  <div className="flex flex-col items-center text-center">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EAF6EE] text-[#06522E]">
                      <Store className="h-4 w-4" />
                    </div>
                    <div className="mt-2 text-xs font-bold text-slate-900">
                      3. Start Receiving Enquiries
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Once verified, your agency will be live on EcomPartnerHub
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => navigate('provider-dashboard')}
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-[#06522E] px-8 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-[#054426]"
              >
                <Home className="h-4 w-4" /> Go to Dashboard <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : step === 1 ? (
            /* STEP 1: AGENCY DETAILS (Image 5) */
            <form onSubmit={handleStep1Next} className="mt-6 space-y-4">
              <div>
                <h2 className="font-heading text-2xl font-bold text-slate-900">
                  Agency Details
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Tell us about your agency or company.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                    Agency / Company Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={agencyName}
                    onChange={(e) => setAgencyName(e.target.value)}
                    placeholder="Enter your agency or company name"
                    className="w-full rounded-full border border-slate-200 px-4 py-2.5 text-xs focus:border-[#06522E] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                    Business Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={businessType}
                    onChange={(e) => setBusinessType(e.target.value)}
                    className="w-full rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs focus:border-[#06522E] focus:outline-none"
                  >
                    <option value="">Select business type</option>
                    <option value="Digital Marketing Agency">Digital Marketing Agency</option>
                    <option value="E-commerce Management Agency">E-commerce Management Agency</option>
                    <option value="Catalog & Creative Studio">Catalog & Creative Studio</option>
                    <option value="Individual Consultant">Individual Consultant</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                    Official Email <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    value={officialEmail}
                    onChange={(e) => setOfficialEmail(e.target.value)}
                    className="w-full rounded-full border border-slate-200 bg-slate-100/80 px-4 py-2.5 text-xs text-slate-700 focus:border-[#06522E] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <div className="flex items-center overflow-hidden rounded-full border border-slate-200">
                    <select
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="border-r border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none"
                    >
                      <option value="+91">+91</option>
                      <option value="+1">+1</option>
                    </select>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Enter mobile number"
                      className="w-full px-3 py-2.5 text-xs focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                  Registered Address <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Enter your complete business address"
                  className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-xs focus:border-[#06522E] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                    City <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Enter city"
                    className="w-full rounded-full border border-slate-200 px-4 py-2.5 text-xs focus:border-[#06522E] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                    State <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs focus:border-[#06522E] focus:outline-none"
                  >
                    <option value="">Select state</option>
                    {STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                    PIN Code <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value)}
                    placeholder="Enter PIN code"
                    className="w-full rounded-full border border-slate-200 px-4 py-2.5 text-xs focus:border-[#06522E] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                  About Your Agency <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={about}
                  onChange={(e) => setAbout(e.target.value)}
                  placeholder="Write a short description about your agency, experience and expertise (max 500 characters)"
                  className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-xs focus:border-[#06522E] focus:outline-none"
                />
                <div className="text-right text-[11px] text-slate-400">{about.length} / 500</div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-[#06522E] px-7 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#054426]"
                >
                  Save &amp; Continue <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          ) : step === 2 ? (
            /* STEP 2: SERVICE DETAILS (Image 6) */
            <form onSubmit={handleStep2Next} className="mt-6 space-y-5">
              <div>
                <h2 className="font-heading text-2xl font-bold text-slate-900">
                  Service Details
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Add the services you provide for e-commerce and quick commerce brands.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-800">
                  Platform Expertise <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
                  {PLATFORMS.map((p) => {
                    const checked = selectedPlatforms.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => togglePlatform(p.id)}
                        className={`relative flex flex-col items-center justify-center rounded-xl border p-3 text-center transition ${
                          checked
                            ? 'border-[#06522E] bg-[#F1F9F4] ring-1 ring-[#06522E]/20'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <span
                          className={`absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded border ${
                            checked
                              ? 'border-[#06522E] bg-[#06522E] text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {checked && <Check className="h-2.5 w-2.5 stroke-[3]" />}
                        </span>
                        <div
                          className={`mt-2 flex h-8 w-8 items-center justify-center rounded-lg font-heading text-sm font-extrabold shadow-2xs ${p.bg}`}
                        >
                          {p.badge}
                        </div>
                        <span className="mt-2 text-[11px] font-medium text-slate-700">
                          {p.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                  Services You Offer <span className="text-red-500">*</span>
                </label>
                <div className="flex flex-wrap items-center gap-2 rounded-full border border-slate-200 px-3 py-2">
                  {selectedServices.map((svc) => (
                    <span
                      key={svc}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF6EE] px-3 py-1 text-xs font-medium text-[#06522E]"
                    >
                      {svc}
                      <button
                        type="button"
                        onClick={() => removeService(svc)}
                        className="hover:text-slate-900"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                  <select
                    value=""
                    onChange={(e) => addService(e.target.value)}
                    className="ml-auto bg-transparent text-xs text-slate-500 focus:outline-none"
                  >
                    <option value="">+ Add service</option>
                    {AVAILABLE_SERVICES.filter((s) => !selectedServices.includes(s)).map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                    Experience <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className="w-full rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs focus:border-[#06522E] focus:outline-none"
                  >
                    <option value="0 - 2 Years">0 - 2 Years</option>
                    <option value="2 - 5 Years">2 - 5 Years</option>
                    <option value="5 - 10 Years">5 - 10 Years</option>
                    <option value="10+ Years">10+ Years</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                    Team Size <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={teamSize}
                    onChange={(e) => setTeamSize(e.target.value)}
                    className="w-full rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs focus:border-[#06522E] focus:outline-none"
                  >
                    <option value="1 - 10 Members">1 - 10 Members</option>
                    <option value="11 - 50 Members">11 - 50 Members</option>
                    <option value="51 - 200 Members">51 - 200 Members</option>
                    <option value="200+ Members">200+ Members</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                  Key Clients / Work <span className="font-normal text-slate-400">(Optional)</span>
                </label>
                <textarea
                  rows={3}
                  maxLength={300}
                  value={keyClients}
                  onChange={(e) => setKeyClients(e.target.value)}
                  placeholder="Mention a few brands or clients you've worked with"
                  className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-xs focus:border-[#06522E] focus:outline-none"
                />
                <div className="text-right text-[11px] text-slate-400">
                  {keyClients.length} / 300
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-6 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-[#06522E] px-7 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#054426]"
                >
                  Save &amp; Continue <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          ) : step === 3 ? (
            /* STEP 3: BUSINESS VERIFICATION (Image 7) */
            <form onSubmit={handleStep3Next} className="mt-6 space-y-4">
              <div>
                <h2 className="font-heading text-2xl font-bold text-slate-900">
                  Business Verification
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Upload the required documents to verify your agency or company.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  {
                    title: 'Business Registration Proof',
                    desc: 'GST Certificate, Incorporation Certificate, or UDYAM (MSME) Certificate',
                    hint: 'PDF, JPG, PNG (Max 5 MB)',
                    icon: FileText,
                    file: regProofFile,
                    setFile: setRegProofFile,
                  },
                  {
                    title: 'Address Proof',
                    desc: 'Utility Bill, Rent Agreement, or Bank Statement (with business address)',
                    hint: 'PDF, JPG, PNG (Max 5 MB)',
                    icon: Building2,
                    file: addressProofFile,
                    setFile: setAddressProofFile,
                  },
                  {
                    title: 'Company Logo',
                    desc: 'Your agency or company logo (square or rectangular)',
                    hint: 'JPG, PNG, (Max 5 MB)',
                    icon: ShieldCheck,
                    file: logoFile,
                    setFile: setLogoFile,
                  },
                  {
                    title: 'Authorised Person Document',
                    desc: 'ID proof of the authorised signatory (Aadhaar, PAN, Voter ID, or Passport)',
                    hint: 'PDF, JPG, PNG (Max 5 MB)',
                    icon: UserCheck,
                    file: authDocFile,
                    setFile: setAuthDocFile,
                  },
                ].map((doc) => {
                  const Icon = doc.icon;
                  return (
                    <div
                      key={doc.title}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 p-4"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF6EE] text-[#06522E]">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-slate-900">
                            {doc.title} <span className="text-red-500">*</span>
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-500">{doc.desc}</div>
                        </div>
                      </div>

                      <div className="text-center">
                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-white px-5 py-2 text-xs font-semibold text-slate-800 transition hover:border-[#06522E] hover:text-[#06522E]">
                          <Upload className="h-3.5 w-3.5" />
                          <span>{doc.file ? doc.file : 'Upload File'}</span>
                          <input
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (f) doc.setFile(f.name);
                            }}
                          />
                        </label>
                        <div className="mt-1 text-[10px] text-slate-400">{doc.hint}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-start gap-3 rounded-2xl bg-[#EAF6EE] px-4 py-3 text-xs text-slate-700">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#06522E]" />
                <div>
                  <span className="font-bold text-slate-900">Why Verification?</span>
                  <div className="text-[11px] text-slate-600">
                    A verified profile builds trust, improves visibility and helps you receive more
                    genuine enquiries.
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-6 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-[#06522E] px-7 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#054426]"
                >
                  Save &amp; Continue <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          ) : (
            /* STEP 4: REVIEW & SUBMIT (Image 8) */
            <form onSubmit={handleFinalSubmit} className="mt-6 space-y-5">
              <div>
                <h2 className="font-heading text-2xl font-bold text-slate-900">
                  Review &amp; Submit
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Please review your details and submit your profile for verification.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {/* Agency Details Card */}
                <div className="overflow-hidden rounded-2xl border border-slate-200">
                  <div className="flex items-center justify-between bg-[#EAF6EE] px-4 py-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                      <Building2 className="h-4 w-4 text-[#06522E]" /> Agency Details
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#06522E] hover:underline"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                  </div>
                  <div className="space-y-1.5 p-4 text-xs">
                    <div className="flex gap-2">
                      <span className="w-28 shrink-0 font-semibold text-slate-700">
                        Agency Name:
                      </span>
                      <span className="text-slate-600">{agencyName}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="w-28 shrink-0 font-semibold text-slate-700">
                        Business Type:
                      </span>
                      <span className="text-slate-600">{businessType}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="w-28 shrink-0 font-semibold text-slate-700">Email:</span>
                      <span className="text-slate-600">{officialEmail}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="w-28 shrink-0 font-semibold text-slate-700">Phone:</span>
                      <span className="text-slate-600">
                        {countryCode} {phone}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <span className="w-28 shrink-0 font-semibold text-slate-700">Location:</span>
                      <span className="text-slate-600">
                        {city}, {stateName} - {pinCode}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Service Details Card */}
                <div className="overflow-hidden rounded-2xl border border-slate-200">
                  <div className="flex items-center justify-between bg-[#EAF6EE] px-4 py-2.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                      <Layers className="h-4 w-4 text-[#06522E]" /> Service Details
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#06522E] hover:underline"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                  </div>
                  <div className="space-y-1.5 p-4 text-xs">
                    <div className="flex gap-2">
                      <span className="w-24 shrink-0 font-semibold text-slate-700">
                        Platforms:
                      </span>
                      <span className="text-slate-600">{selectedPlatforms.join(', ')}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="w-24 shrink-0 font-semibold text-slate-700">Services:</span>
                      <span className="text-slate-600">{selectedServices.join(', ')}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="w-24 shrink-0 font-semibold text-slate-700">
                        Experience:
                      </span>
                      <span className="text-slate-600">{experience}</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="w-24 shrink-0 font-semibold text-slate-700">
                        Team Size:
                      </span>
                      <span className="text-slate-600">{teamSize}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Business Verification Card */}
              <div className="overflow-hidden rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between bg-[#EAF6EE] px-4 py-2.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                    <ShieldCheck className="h-4 w-4 text-[#06522E]" /> Business Verification
                  </div>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#06522E] hover:underline"
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </button>
                </div>
                <div className="space-y-2 p-4 text-xs">
                  <div className="flex items-center gap-3">
                    <span className="w-48 shrink-0 font-semibold text-slate-700">
                      Business Registration Proof:
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#06522E] underline">
                      <FileText className="h-3.5 w-3.5" /> {regProofFile}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="w-48 shrink-0 font-semibold text-slate-700">
                      Address Proof:
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#06522E] underline">
                      <FileText className="h-3.5 w-3.5" /> {addressProofFile}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="w-48 shrink-0 font-semibold text-slate-700">
                      Company Logo:
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#06522E] underline">
                      <FileText className="h-3.5 w-3.5" /> {logoFile}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="w-48 shrink-0 font-semibold text-slate-700">
                      Authorised Person Document:
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-[#06522E] underline">
                      <FileText className="h-3.5 w-3.5" /> {authDocFile}
                    </span>
                  </div>
                </div>
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#06522E]"
                />
                <span>
                  I confirm that the information provided is accurate and I agree to the{' '}
                  <span className="font-semibold text-[#06522E] underline">Terms of Service</span>{' '}
                  and{' '}
                  <span className="font-semibold text-[#06522E] underline">Privacy Policy</span>.
                </span>
              </label>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-6 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-[#06522E] px-7 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-[#054426]"
                >
                  <Send className="h-3.5 w-3.5" /> Submit for Verification
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};
