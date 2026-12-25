import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  CheckCircle2,
  ChevronRight,
  Mail,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { AuthLayout, type FeatureItem } from '../components/AuthLayout';
import { useApp } from '../context/AppContext';

const CUSTOMER_OTP_FEATURES: FeatureItem[] = [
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

const PROVIDER_OTP_FEATURES: FeatureItem[] = [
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

function maskPhone(phone: string) {
  const clean = phone.trim();
  if (clean.length <= 6) return clean;
  return `${clean.slice(0, 6)}****${clean.slice(-2)}`;
}

export const OtpVerificationPage: React.FC = () => {
  const { currentUser, currentOtp, verifyOtp, resendOtp, logout, navigate, route } = useApp();
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(59);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    const updateTimer = () => {
      if (!currentOtp) return;
      const diff = Math.max(0, Math.ceil((currentOtp.cooldown_until - Date.now()) / 1000));
      setSecondsLeft(diff);
    };
    updateTimer();
    const id = setInterval(updateTimer, 1000);
    return () => clearInterval(id);
  }, [currentOtp]);

  // Image 4: Account Created Successfully! (Agency post-OTP screen)
  if (route === 'agency-account-created') {
    return (
      <AuthLayout
        heroBadge="Service Provider Onboarding"
        heroTitle="List Your Services & Grow Your Agency"
        heroSubtitle="Join a verified network of e-commerce and quick commerce brands."
        features={PROVIDER_OTP_FEATURES}
      >
        <div className="mx-auto w-full max-w-[490px] py-4">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF6EE] text-[#06522E]">
              <Check className="h-7 w-7 stroke-[2.5]" />
            </div>
            <h2 className="font-heading mt-4 text-2xl font-bold text-slate-900">
              Account Created Successfully!
            </h2>
            <p className="mt-1.5 text-xs text-slate-500">
              Your Service Provider account has been created.
            </p>
          </div>

          <div className="mt-6 rounded-2xl bg-[#F2F9F5] p-4 sm:p-5">
            <div className="text-xs font-bold text-slate-900">Next Steps to Get Started</div>

            <div className="mt-3 space-y-2.5">
              <button
                type="button"
                onClick={() => navigate('agency-complete-profile')}
                className="flex w-full items-center justify-between rounded-xl bg-white p-3.5 text-left shadow-2xs transition hover:ring-1 hover:ring-[#06522E]/30"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EAF6EE] text-[#06522E]">
                    <CheckCircle2 className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">
                      Complete your agency profile
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Add details, logo, about and business information
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() => navigate('agency-complete-profile')}
                className="flex w-full items-center justify-between rounded-xl bg-white p-3.5 text-left shadow-2xs transition hover:ring-1 hover:ring-[#06522E]/30"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EAF6EE] text-[#06522E]">
                    <Briefcase className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">Add your services</div>
                    <div className="text-[11px] text-slate-500">
                      List the services you offer (e.g., Account Management, Ads, Catalog, etc.)
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
              </button>

              <button
                type="button"
                onClick={() => navigate('agency-complete-profile')}
                className="flex w-full items-center justify-between rounded-xl bg-white p-3.5 text-left shadow-2xs transition hover:ring-1 hover:ring-[#06522E]/30"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#EAF6EE] text-[#06522E]">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">Get verified</div>
                    <div className="text-[11px] text-slate-500">
                      Submit basic documents to build trust and unlock more leads
                    </div>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" />
              </button>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => navigate('provider-dashboard')}
              className="rounded-full border border-slate-200 bg-white py-2.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-50"
            >
              Go to Dashboard
            </button>
            <button
              type="button"
              onClick={() => navigate('agency-complete-profile')}
              className="flex items-center justify-center gap-1.5 rounded-full bg-[#06522E] py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#054426]"
            >
              Complete Profile <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </AuthLayout>
    );
  }

  if (route === 'customer-activated') {
    return (
      <AuthLayout
        heroTitle="Welcome to EcomPartnerHub"
        heroSubtitle="Your customer account is verified and ready to connect with top e-commerce agencies."
        features={CUSTOMER_OTP_FEATURES}
      >
        <div className="mx-auto w-full max-w-[420px] py-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-[#06522E]">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h2 className="font-heading mt-5 text-2xl font-bold text-slate-900">
            Welcome to EcomPartnerHub.
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Your account is activated. Customer registration, service discovery, and enquiry
            submission are completely free.
          </p>
          <button
            type="button"
            onClick={() => navigate('customer-dashboard')}
            className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#06522E] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#054426]"
          >
            Go to Customer Dashboard <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </AuthLayout>
    );
  }

  const handleChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, '');
    if (!clean) {
      const next = [...digits];
      next[index] = '';
      setDigits(next);
      return;
    }
    if (clean.length > 1) {
      const pasted = clean.slice(0, 6).split('');
      const next = [...digits];
      pasted.forEach((char, idx) => {
        if (index + idx < 6) next[index + idx] = char;
      });
      setDigits(next);
      const focusIdx = Math.min(5, index + pasted.length);
      inputRefs.current[focusIdx]?.focus();
      return;
    }
    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');
    const code = digits.join('');
    if (code.length < 6) {
      setError('Please enter all 6 digits of your verification code.');
      return;
    }
    setIsVerifying(true);
    try {
      const res = await verifyOtp(code);
      if (!res.ok && res.error) {
        setError(res.error);
      }
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setInfoMsg('');
    const res = await resendOtp();
    if (!res.ok && res.error) {
      setError(res.error);
    } else {
      setInfoMsg('A new 6-digit OTP has been sent.');
      setDigits(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    }
  };

  const isAgency = currentUser?.user_type === 'agency';

  return (
    <AuthLayout
      heroBadge={isAgency ? 'Service Provider Onboarding' : undefined}
      heroTitle={
        isAgency ? 'List Your Services & Grow Your Agency' : 'Create Your Customer Account'
      }
      heroSubtitle={
        isAgency
          ? 'Join a verified network of e-commerce and quick commerce brands.'
          : 'Join EcomPartnerHub to find verified e-commerce and quick commerce service partners.'
      }
      features={isAgency ? PROVIDER_OTP_FEATURES : CUSTOMER_OTP_FEATURES}
    >
      <div className="mx-auto w-full max-w-[440px]">
        <div className="flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1 font-semibold text-[#06522E] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back
          </button>
          <span className="text-slate-500">
            Already have an account?{' '}
            <button
              type="button"
              onClick={logout}
              className="font-bold text-[#06522E] hover:underline"
            >
              Log In
            </button>
          </span>
        </div>

        <div className="mt-10 text-center">
          <h2 className="font-heading text-2xl font-bold text-slate-900">
            {isAgency ? 'Verify Your Email' : 'Verify Your Phone Number'}
          </h2>
          <p className="mt-1.5 text-sm text-slate-500">
            {isAgency
              ? "We've sent a 6-digit verification code to"
              : "We've sent a 6-digit verification code to your phone"}
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#EAF6EE] px-4 py-2 text-xs font-semibold text-slate-900">
            {isAgency ? (
              <>
                <Mail className="h-4 w-4 text-[#06522E]" />
                <span>{currentUser?.email || 'agency@example.com'}</span>
              </>
            ) : (
              <>
                <Phone className="h-4 w-4 text-[#06522E]" />
                <span>{maskPhone(currentUser?.phone || '+91 98XXXXXX10')}</span>
              </>
            )}
          </div>

          <div className="mt-2.5 text-[11px] font-medium text-emerald-700">
            OTP Code:{' '}
            <code className="rounded bg-emerald-50 px-1.5 py-0.5 font-bold">
              {currentOtp?.otp_code || '482910'}
            </code>
            <button
              type="button"
              onClick={() =>
                setDigits((currentOtp?.otp_code || '482910').split('').slice(0, 6))
              }
              className="ml-2 underline hover:text-emerald-900"
            >
              Auto-fill
            </button>
          </div>
        </div>

        <form onSubmit={handleVerify} className="mt-7">
          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-center text-xs font-medium text-red-700">
              {error}
            </div>
          )}
          {infoMsg && (
            <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-center text-xs font-medium text-emerald-800">
              {infoMsg}
            </div>
          )}

          <div className="flex justify-center gap-2.5 sm:gap-3">
            {digits.map((digit, idx) => (
              <input
                key={idx}
                ref={(el) => {
                  inputRefs.current[idx] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={digit}
                onChange={(e) => handleChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                className={`h-13 w-11 rounded-xl border text-center text-lg font-bold transition focus:outline-none sm:h-14 sm:w-12 ${
                  digit
                    ? 'border-[#06522E] bg-[#F1F9F4] text-slate-900'
                    : 'border-slate-200 bg-white text-slate-900 focus:border-[#06522E] focus:ring-2 focus:ring-[#06522E]/20'
                }`}
              />
            ))}
          </div>

          <div className="mt-5 text-center text-xs text-slate-500">
            Didn&apos;t receive the code?{' '}
            {secondsLeft > 0 ? (
              <span className="font-semibold text-[#06522E]">
                Resend OTP in 00:{secondsLeft.toString().padStart(2, '0')}
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                className="font-bold text-[#06522E] hover:underline"
              >
                Resend OTP ({3 - (currentOtp?.resend_count || 0)} left)
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={isVerifying}
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-[#06522E] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#054426] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isVerifying ? 'Verifying...' : 'Verify & Continue'} <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </AuthLayout>
  );
};
