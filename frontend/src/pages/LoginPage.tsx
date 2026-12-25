import React, { useState } from 'react';
import { ChevronRight, Eye, EyeOff, Users } from 'lucide-react';
import { AuthLayout, type FeatureItem } from '../components/AuthLayout';
import { useApp } from '../context/AppContext';

const LOGIN_FEATURES: FeatureItem[] = [
  {
    icon: 'shield',
    title: 'Verified Agencies',
    subtitle: 'Work with trusted and experienced partners',
  },
  {
    icon: 'zap',
    title: 'Multiple Services',
    subtitle: 'From account setup to growth & ads management',
  },
  {
    icon: 'rupee',
    title: 'Zero Platform Fee',
    subtitle: 'No registration or enquiry charges for customers',
  },
];

const GoogleLogo: React.FC = () => (
  <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-8.97Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

export const LoginPage: React.FC = () => {
  const { login, navigate, setSelectedSignupType } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await login(email, password, remember);
      if (!res.ok && res.error) {
        setError(res.error);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      heroTitle="Find Verified E-commerce Service Partners"
      heroSubtitle="Get expert support for Amazon, Flipkart, Meesho, Myntra, Blinkit, Zepto and more."
      features={LOGIN_FEATURES}
    >
      <div className="mx-auto w-full max-w-[440px]">
        <div className="text-center">
          <h2 className="font-heading text-2xl font-bold text-slate-900">
            Login to your account
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            Welcome back! Enter your details to log in to your account.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#06522E] focus:ring-2 focus:ring-[#06522E]/15 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-full border border-slate-200 bg-white px-4 py-2.5 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#06522E] focus:ring-2 focus:ring-[#06522E]/15 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute top-1/2 right-3.5 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-0.5">
            <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 accent-[#06522E]"
              />
              Remember login
            </label>
            <button
              type="button"
              onClick={() =>
                setError('Password reset links are sent to your registered email in production.')
              }
              className="text-xs font-semibold text-[#06522E] underline underline-offset-2 hover:text-[#04391F]"
            >
              Forgot Password?
            </button>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-full bg-[#06522E] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#054426] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-xs text-slate-400">or continue with</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <button
          type="button"
          onClick={() =>
            setError('Google SSO is disabled in sandbox; please use Email login or Create account.')
          }
          className="flex w-full items-center justify-center gap-2.5 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <GoogleLogo />
          Continue with Google
        </button>

        {/* Agency CTA Banner */}
        <button
          type="button"
          onClick={() => {
            setSelectedSignupType('agency');
            navigate('agency-signup');
          }}
          className="mt-5 flex w-full items-center justify-between rounded-2xl bg-[#EAF6EE] px-4 py-3 text-left transition hover:bg-[#ddf0e3]"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-[#06522E] shadow-xs">
              <Users className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-bold text-slate-900">
                Are you a Service Provider / Agency?
              </div>
              <div className="text-[11px] text-slate-600">
                Register your business, get verified and start receiving enquiries.
              </div>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-[#06522E]" />
        </button>

        <p className="mt-5 text-center text-xs text-slate-500">
          New to EcomPartnerHub ?{' '}
          <button
            type="button"
            onClick={() => navigate('signup-entry')}
            className="font-bold text-[#06522E] hover:underline"
          >
            Create account
          </button>
        </p>

        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={() => navigate('operations-review')}
            className="text-[11px] font-medium text-slate-400 hover:text-[#06522E] hover:underline"
          >
            Operations Review Portal
          </button>
        </div>
      </div>
    </AuthLayout>
  );
};
