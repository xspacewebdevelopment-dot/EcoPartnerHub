import React from 'react';
import { ArrowRight, Building2, Check, Info, Users } from 'lucide-react';
import { AuthLayout, type FeatureItem } from '../components/AuthLayout';
import { useApp } from '../context/AppContext';

const ENTRY_FEATURES: FeatureItem[] = [
  {
    icon: 'users',
    title: 'Find the Right Partners',
    subtitle: 'Connect with verified and experienced agencies',
  },
  {
    icon: 'zap',
    title: 'Grow Your Business',
    subtitle: 'From setup to marketing and account management',
  },
  {
    icon: 'shield',
    title: 'Safe & Transparent',
    subtitle: 'Verified partners, clear process and secure payments',
  },
];

export const SignupEntryPage: React.FC = () => {
  const { selectedSignupType, setSelectedSignupType, navigate } = useApp();

  const handleContinue = () => {
    if (selectedSignupType === 'customer') {
      navigate('customer-signup');
    } else {
      navigate('agency-signup');
    }
  };

  return (
    <AuthLayout
      heroTitle="Join EcomPartnerHub"
      heroSubtitle="Get started as a Customer or Service Provider and grow your e-commerce business."
      features={ENTRY_FEATURES}
    >
      <div className="mx-auto flex h-full w-full max-w-[480px] flex-col justify-between">
        <div className="flex justify-end text-xs text-slate-500">
          <span>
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

        <div className="my-auto py-6">
          <h2 className="font-heading text-2xl font-bold text-slate-900">
            Create an Account
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Choose your account type to get started.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Customer Card */}
            <button
              type="button"
              onClick={() => setSelectedSignupType('customer')}
              className={`relative flex flex-col items-center rounded-2xl border p-5 text-center transition ${
                selectedSignupType === 'customer'
                  ? 'border-[#06522E] bg-[#F1F9F4] ring-1 ring-[#06522E]'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <span
                className={`absolute top-3.5 right-3.5 flex h-5 w-5 items-center justify-center rounded-full border ${
                  selectedSignupType === 'customer'
                    ? 'border-[#06522E] bg-[#06522E] text-white'
                    : 'border-slate-300 bg-white'
                }`}
              >
                {selectedSignupType === 'customer' && <Check className="h-3 w-3 stroke-[3]" />}
              </span>

              <div
                className={`mt-2 flex h-11 w-11 items-center justify-center rounded-xl ${
                  selectedSignupType === 'customer'
                    ? 'text-[#06522E]'
                    : 'text-slate-700'
                }`}
              >
                <Users className="h-7 w-7" />
              </div>
              <div className="mt-3 text-sm font-bold text-slate-900">Customer</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                I want to find and hire verified agencies for my business.
              </p>
            </button>

            {/* Agency Card */}
            <button
              type="button"
              onClick={() => setSelectedSignupType('agency')}
              className={`relative flex flex-col items-center rounded-2xl border p-5 text-center transition ${
                selectedSignupType === 'agency'
                  ? 'border-[#06522E] bg-[#F1F9F4] ring-1 ring-[#06522E]'
                  : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <span
                className={`absolute top-3.5 right-3.5 flex h-5 w-5 items-center justify-center rounded-full border ${
                  selectedSignupType === 'agency'
                    ? 'border-[#06522E] bg-[#06522E] text-white'
                    : 'border-slate-300 bg-white'
                }`}
              >
                {selectedSignupType === 'agency' && <Check className="h-3 w-3 stroke-[3]" />}
              </span>

              <div
                className={`mt-2 flex h-11 w-11 items-center justify-center rounded-xl ${
                  selectedSignupType === 'agency' ? 'text-[#06522E]' : 'text-slate-800'
                }`}
              >
                <Building2 className="h-7 w-7" />
              </div>
              <div className="mt-3 text-sm font-bold text-slate-900">
                Service Provider / Agency
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                I want to list my services, receive leads and grow my agency.
              </p>
            </button>
          </div>

          <div className="mt-5 flex items-start gap-3 rounded-2xl bg-[#EAF6EE] px-4 py-3 text-xs text-slate-700">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#06522E]" />
            <p className="leading-relaxed">
              You can choose the option that best matches your need. You can&apos;t change
              the account type later.
            </p>
          </div>

          <button
            type="button"
            onClick={handleContinue}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#06522E] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#054426] active:scale-[0.99]"
          >
            Continue <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div />
      </div>
    </AuthLayout>
  );
};
