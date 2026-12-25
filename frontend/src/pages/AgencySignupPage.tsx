import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { AuthLayout, type FeatureItem } from '../components/AuthLayout';
import { useApp } from '../context/AppContext';

const PROVIDER_FEATURES: FeatureItem[] = [
  {
    icon: 'users',
    title: 'Get Verified',
    subtitle: 'Build trust and attract quality leads',
  },
  {
    icon: 'chart',
    title: 'Find Real Opportunities',
    subtitle: 'Receive service enquiries from active brands',
  },
  {
    icon: 'zap',
    title: 'Grow Your Business',
    subtitle: 'Showcase services, win clients and scale faster',
  },
];

const BUSINESS_TYPES = [
  'Digital Marketing Agency',
  'E-commerce Management Agency',
  'Catalog & Creative Studio',
  'Marketplace Onboarding Partner',
  'Individual Consultant',
];

const SERVICE_CATEGORIES = [
  'Account Management',
  'Product Listing & Catalog',
  'Performance Marketing (Ads)',
  'A+ Content & Brand Store',
  'SEO & Ranking',
  'Full-Service Growth',
];

export const AgencySignupPage: React.FC = () => {
  const { navigate, registerAgency } = useApp();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [agencyName, setAgencyName] = useState('');
  const [businessType, setBusinessType] = useState('');
  const [serviceCategory, setServiceCategory] = useState('');
  const [email, setEmail] = useState('');
  const [countryCode, setCountryCode] = useState('+91');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (
      !agencyName.trim() ||
      !businessType ||
      !serviceCategory ||
      !email.trim() ||
      !phone.trim() ||
      !password
    ) {
      setError('Please fill in all required fields.');
      return;
    }
    if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      setError('Password must be at least 8 characters and include both letters and numbers.');
      return;
    }
    if (!agreed) {
      setError('Please agree to the Terms of Service and Privacy Policy.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await registerAgency({
        agencyName,
        businessType,
        serviceCategory,
        email,
        phone: `${countryCode} ${phone.trim()}`,
        password,
      });
      if (!res.ok && res.error) {
        setError(res.error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      heroBadge="Service Provider Onboarding"
      heroTitle="List Your Services & Grow Your Agency"
      heroSubtitle="Join a verified network of e-commerce and quick commerce brands."
      features={PROVIDER_FEATURES}
    >
      <div className="mx-auto w-full max-w-[500px]">
        <div className="flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={() => navigate('signup-entry')}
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

        <div className="mt-5">
          <h2 className="font-heading text-2xl font-bold text-slate-900">
            Create Service Provider Account
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Set up your agency profile and start receiving business enquiries.
          </p>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-800">
              Agency / Company Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={agencyName}
              onChange={(e) => setAgencyName(e.target.value)}
              placeholder="Enter your agency or company name"
              className="w-full rounded-full border border-slate-200 px-4 py-2.5 text-sm placeholder:text-slate-400 focus:border-[#06522E] focus:ring-2 focus:ring-[#06522E]/15 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-800">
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
              <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                Service Category <span className="text-red-500">*</span>
              </label>
              <select
                value={serviceCategory}
                onChange={(e) => setServiceCategory(e.target.value)}
                className="w-full rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-800 focus:border-[#06522E] focus:ring-2 focus:ring-[#06522E]/15 focus:outline-none"
              >
                <option value="">Select services you provide</option>
                {SERVICE_CATEGORIES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                Email <span className="text-red-500">*</span>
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
              <label className="mb-1.5 block text-xs font-semibold text-slate-800">
                Phone Number <span className="text-red-500">*</span>
              </label>
              <div className="flex items-center overflow-hidden rounded-full border border-slate-200 focus-within:border-[#06522E] focus-within:ring-2 focus-within:ring-[#06522E]/15">
                <select
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="border-r border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 focus:outline-none"
                >
                  <option value="+91">+91</option>
                  <option value="+1">+1</option>
                  <option value="+44">+44</option>
                </select>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Enter mobile number"
                  className="w-full px-3 py-2.5 text-sm placeholder:text-slate-400 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-800">
              Create Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                className="w-full rounded-full border border-slate-200 px-4 py-2.5 pr-10 text-sm placeholder:text-slate-400 focus:border-[#06522E] focus:ring-2 focus:ring-[#06522E]/15 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                className="absolute top-1/2 right-3.5 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="h-4 w-4 rounded accent-[#06522E]"
            />
            <span>
              I agree to the{' '}
              <span className="font-semibold text-[#06522E] underline">Terms of Service</span> and{' '}
              <span className="font-semibold text-[#06522E] underline">Privacy Policy</span>
            </span>
          </label>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-[#06522E] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#054426] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? 'Creating Account...' : 'Create Account'}{' '}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </AuthLayout>
  );
};
