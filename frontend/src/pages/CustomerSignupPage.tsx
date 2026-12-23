import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Eye,
  EyeOff,
  Target,
} from 'lucide-react';
import { AuthLayout, type FeatureItem } from '../components/AuthLayout';
import { useApp } from '../context/AppContext';
import type { ReferralSource } from '../types/workflow';

const CUSTOMER_FEATURES: FeatureItem[] = [
  {
    icon: 'users',
    title: 'Find Verified Partners',
    subtitle: 'Discover trusted and experienced agencies.',
  },
  {
    icon: 'zap',
    title: 'Get Expert Support',
    subtitle: 'For ecommerce and quick commerce growth.',
  },
  {
    icon: 'shield',
    title: 'Secure & Transparent',
    subtitle: 'Verified partners, clear process and safe engagements.',
  },
];

const BUSINESS_TYPES = [
  'D2C Brand',
  'Marketplace Seller',
  'Manufacturer / Wholesaler',
  'Retailer Transitioning Online',
  'Startup / New Seller',
];

const CHANNELS = [
  'Amazon',
  'Flipkart',
  'Meesho',
  'Myntra',
  'Zepto / Blinkit',
  'Multiple Marketplaces',
];

const REFERRAL_SOURCES: ReferralSource[] = [
  'Google Search',
  'Social Media',
  'LinkedIn',
  'Referral',
  'Advertisement',
  'Other',
];

export const CustomerSignupPage: React.FC = () => {
  const { navigate, registerCustomer, checkDuplicate } = useApp();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Step 1
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreedStep1, setAgreedStep1] = useState(true);

  // Step 2
  const [businessName, setBusinessName] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [sellingChannels, setSellingChannels] = useState('');
  const [referralSource, setReferralSource] = useState<ReferralSource>('Google Search');
  const [aboutBusiness, setAboutBusiness] = useState('');

  // Step 3
  const [interest, setInterest] = useState<'Find a Service Provider' | 'Explore Services'>(
    'Find a Service Provider'
  );
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [agreedStep3, setAgreedStep3] = useState(true);

  const fullPhone = `${countryCode} ${phone.trim()}`;

  const handleStep1Next = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim() || !email.trim() || !phone.trim() || !password) {
      setError('Please fill in all required fields.');
      return;
    }
    if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must be at least 8 characters and include both letters and numbers.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!agreedStep1) {
      setError('Please agree to the Terms of Service and Privacy Policy.');
      return;
    }
    const dup = checkDuplicate(email, fullPhone);
    if (dup) {
      setError(dup);
      return;
    }
    setStep(2);
  };

  const handleStep2Next = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!businessType || !sellingChannels) {
      setError('Please select your Business Type and Where do you sell.');
      return;
    }
    setStep(3);
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!agreedStep3) {
      setError('Please agree to the Terms of Service and Privacy Policy.');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await registerCustomer({
        fullName,
        email,
        phone: fullPhone,
        password,
        businessName,
        businessType,
        sellingChannels,
        aboutBusiness,
        referralSource,
        interest,
        notificationsEnabled,
      });
      if (!res.ok && res.error) {
        setError(res.error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const Stepper = () => {
    const items = [
      { num: 1, label: 'Account Details' },
      { num: 2, label: 'Business Details' },
      { num: 3, label: 'Get Started' },
    ];
    return (
      <div className="mt-5 flex items-center justify-between gap-2">
        {items.map((item, idx) => {
          const isDone = step > item.num;
          const isActive = step === item.num;
          return (
            <React.Fragment key={item.num}>
              <div className="flex items-center gap-2">
                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition ${
                    isDone || isActive
                      ? 'bg-[#06522E] text-white'
                      : 'border border-slate-300 bg-white text-slate-400'
                  }`}
                >
                  {isDone ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : item.num}
                </div>
                <span
                  className={`text-xs ${
                    isActive
                      ? 'font-bold text-slate-900'
                      : isDone
                      ? 'font-medium text-slate-700'
                      : 'font-medium text-slate-500'
                  }`}
                >
                  {item.label}
                </span>
              </div>
              {idx < items.length - 1 && (
                <div
                  className={`h-px flex-1 ${
                    step > item.num ? 'bg-[#06522E]' : 'bg-slate-200'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  return (
    <AuthLayout
      heroTitle="Create Your Customer Account"
      heroSubtitle="Join EcomPartnerHub to find verified e-commerce and quick commerce service partners."
      features={CUSTOMER_FEATURES}
    >
      <div className="mx-auto w-full max-w-[490px]">
        {/* Header Nav */}
        <div className="flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => (step === 1 ? navigate('signup-entry') : setStep((s) => (s - 1) as 1 | 2))}
            className="inline-flex items-center gap-1 font-semibold text-[#06522E] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </button>
          <span className="text-slate-500">
            Already have an account?{' '}
            <button
              type="button"
              onClick={() => navigate('login')}
              className="font-bold text-[#06522E] hover:underline"
            >
              Log In
            </button>
          </span>
        </div>

        {/* Title */}
        <div className="mt-5">
          <h2 className="font-heading text-2xl font-bold text-slate-900">
            {step === 1
              ? 'Create a Customer Account'
              : step === 2
              ? 'Business Details'
              : 'Get Started'}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {step === 1
              ? 'Tell us a few details to create your account.'
              : step === 2
              ? 'Tell us about your business so we can personalize your experience.'
              : "You're almost there! Set your preferences to personalize your experience."}
          </p>
        </div>

        <Stepper />

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {/* STEP 1 */}
        {step === 1 && (
          <form onSubmit={handleStep1Next} className="mt-5 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-800">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="w-full rounded-full border border-slate-200 px-4 py-2.5 text-sm placeholder:text-slate-400 focus:border-[#06522E] focus:ring-2 focus:ring-[#06522E]/15 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-800">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  className="w-full rounded-full border border-slate-200 px-4 py-2.5 text-sm placeholder:text-slate-400 focus:border-[#06522E] focus:ring-2 focus:ring-[#06522E]/15 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-800">
                  Phone Number <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center overflow-hidden rounded-full border border-slate-200 focus-within:border-[#06522E] focus-within:ring-2 focus-within:ring-[#06522E]/15">
                  <select
                    value={countryCode}
                    onChange={(e) => setCountryCode(e.target.value)}
                    className="border-r border-slate-200 bg-slate-50 px-2.5 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none"
                  >
                    <option value="+91">🇮🇳 +91</option>
                    <option value="+1">🇺🇸 +1</option>
                    <option value="+44">🇬🇧 +44</option>
                  </select>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter phone number"
                    className="w-full px-3 py-2.5 text-sm placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-800">
                  Create Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password"
                    className="w-full rounded-full border border-slate-200 px-4 py-2.5 pr-9 text-sm placeholder:text-slate-400 focus:border-[#06522E] focus:ring-2 focus:ring-[#06522E]/15 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((s) => !s)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400"
                  >
                    {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-800">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    className="w-full rounded-full border border-slate-200 px-4 py-2.5 pr-9 text-sm placeholder:text-slate-400 focus:border-[#06522E] focus:ring-2 focus:ring-[#06522E]/15 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((s) => !s)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400"
                  >
                    {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={agreedStep1}
                onChange={(e) => setAgreedStep1(e.target.checked)}
                className="h-4 w-4 rounded accent-[#06522E]"
              />
              <span>
                I agree to the{' '}
                <span className="font-semibold text-[#06522E] underline">Terms of Service</span>{' '}
                and{' '}
                <span className="font-semibold text-[#06522E] underline">Privacy Policy</span>
              </span>
            </label>

            <button
              type="submit"
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#06522E] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#054426]"
            >
              Continue to Business Details <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <form onSubmit={handleStep2Next} className="mt-5 space-y-3.5">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-800">
                Business / Brand Name{' '}
                <span className="font-normal text-slate-400">(Optional)</span>
              </label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Enter your business or brand name"
                className="w-full rounded-full border border-slate-200 px-4 py-2.5 text-sm placeholder:text-slate-400 focus:border-[#06522E] focus:ring-2 focus:ring-[#06522E]/15 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-800">
                  Business Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={businessType}
                  onChange={(e) => setBusinessType(e.target.value)}
                  className="w-full rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 focus:border-[#06522E] focus:ring-2 focus:ring-[#06522E]/15 focus:outline-none"
                >
                  <option value="">Select business type</option>
                  {BUSINESS_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-800">
                  Where do you sell? <span className="text-red-500">*</span>
                </label>
                <select
                  value={sellingChannels}
                  onChange={(e) => setSellingChannels(e.target.value)}
                  className="w-full rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 focus:border-[#06522E] focus:ring-2 focus:ring-[#06522E]/15 focus:outline-none"
                >
                  <option value="">Select channel</option>
                  {CHANNELS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-800">
                How did you hear about us? <span className="text-red-500">*</span>
              </label>
              <select
                value={referralSource}
                onChange={(e) => setReferralSource(e.target.value as ReferralSource)}
                className="w-full rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 focus:border-[#06522E] focus:ring-2 focus:ring-[#06522E]/15 focus:outline-none"
              >
                {REFERRAL_SOURCES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-800">
                About Your Business{' '}
                <span className="font-normal text-slate-400">(Optional)</span>
              </label>
              <textarea
                rows={2}
                maxLength={300}
                value={aboutBusiness}
                onChange={(e) => setAboutBusiness(e.target.value)}
                placeholder="Tell us about your business, products or requirements."
                className="w-full rounded-2xl border border-slate-200 px-4 py-2.5 text-sm placeholder:text-slate-400 focus:border-[#06522E] focus:ring-2 focus:ring-[#06522E]/15 focus:outline-none"
              />
              <div className="text-right text-[11px] text-slate-400">
                {aboutBusiness.length} / 300
              </div>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#06522E] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#054426]"
            >
              Continue to Get Started <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}

        {/* STEP 3 */}
        {step === 3 && (
          <form onSubmit={handleCreateAccount} className="mt-5 space-y-4">
            <div>
              <label className="mb-2 block text-xs font-semibold text-slate-800">
                Your Interest <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setInterest('Find a Service Provider')}
                  className={`relative rounded-2xl border p-4 text-left transition ${
                    interest === 'Find a Service Provider'
                      ? 'border-[#06522E] bg-[#F1F9F4] ring-1 ring-[#06522E]'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <span
                    className={`absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full border ${
                      interest === 'Find a Service Provider'
                        ? 'border-[#06522E] bg-[#06522E] text-white'
                        : 'border-slate-300'
                    }`}
                  >
                    {interest === 'Find a Service Provider' && (
                      <Check className="h-3 w-3 stroke-[3]" />
                    )}
                  </span>
                  <Target className="h-5 w-5 text-[#06522E]" />
                  <div className="mt-2.5 text-xs font-bold text-slate-900">
                    Find a Service Provider
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    Hire verified experts for your business
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setInterest('Explore Services')}
                  className={`relative rounded-2xl border p-4 text-left transition ${
                    interest === 'Explore Services'
                      ? 'border-[#06522E] bg-[#F1F9F4] ring-1 ring-[#06522E]'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <span
                    className={`absolute top-3 right-3 flex h-5 w-5 items-center justify-center rounded-full border ${
                      interest === 'Explore Services'
                        ? 'border-[#06522E] bg-[#06522E] text-white'
                        : 'border-slate-300'
                    }`}
                  >
                    {interest === 'Explore Services' && <Check className="h-3 w-3 stroke-[3]" />}
                  </span>
                  <Bookmark className="h-5 w-5 text-slate-700" />
                  <div className="mt-2.5 text-xs font-bold text-slate-900">
                    Explore Services
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    Browse and compare services
                  </div>
                </button>
              </div>
            </div>

            <div>
              <div className="mb-2 text-xs font-semibold text-slate-800">Notifications</div>
              <label className="flex cursor-pointer items-center gap-3">
                <button
                  type="button"
                  role="switch"
                  aria-checked={notificationsEnabled}
                  onClick={() => setNotificationsEnabled((v) => !v)}
                  className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${
                    notificationsEnabled ? 'bg-[#06522E]' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 translate-y-0.5 rounded-full bg-white shadow transition-transform ${
                      notificationsEnabled ? 'translate-x-4.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
                <span className="text-xs text-slate-600">
                  Get updates on new service providers, offers and platform features.
                </span>
              </label>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={agreedStep3}
                onChange={(e) => setAgreedStep3(e.target.checked)}
                className="h-4 w-4 rounded accent-[#06522E]"
              />
              <span>
                I agree to the{' '}
                <span className="font-semibold text-[#06522E] underline">Terms of Service</span>{' '}
                and{' '}
                <span className="font-semibold text-[#06522E] underline">Privacy Policy</span>
              </span>
            </label>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#06522E] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#054426] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? 'Creating Account...' : 'Create Account'}{' '}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}
      </div>
    </AuthLayout>
  );
};
