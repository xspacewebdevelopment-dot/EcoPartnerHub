import React from 'react';
import { TopBar } from './components/TopBar';
import { AppProvider, useApp } from './context/AppContext';
import { AgencyProfileWizardPage } from './pages/AgencyProfileWizardPage';
import { AgencySignupPage } from './pages/AgencySignupPage';
import { AgencyStatusPage } from './pages/AgencyStatusPage';
import { AgencySubscriptionPage } from './pages/AgencySubscriptionPage';
import { CustomerDashboardPage } from './pages/CustomerDashboardPage';
import { CustomerSignupPage } from './pages/CustomerSignupPage';
import { LoginPage } from './pages/LoginPage';
import { OperationsReviewPage } from './pages/OperationsReviewPage';
import { OtpVerificationPage } from './pages/OtpVerificationPage';
import { ProviderDashboardPage } from './pages/ProviderDashboardPage';
import { SignupEntryPage } from './pages/SignupEntryPage';

const AppRouter: React.FC = () => {
  const { route } = useApp();

  const renderPage = () => {
    switch (route) {
      case 'login':
        return <LoginPage />;
      case 'signup-entry':
        return <SignupEntryPage />;
      case 'customer-signup':
        return <CustomerSignupPage />;
      case 'agency-signup':
        return <AgencySignupPage />;
      case 'otp-verification':
      case 'customer-activated':
      case 'agency-account-created':
        return <OtpVerificationPage />;
      case 'agency-complete-profile':
        return <AgencyProfileWizardPage />;
      case 'customer-dashboard':
        return <CustomerDashboardPage />;
      case 'agency-status':
      case 'agency-resubmit':
        return <AgencyStatusPage />;
      case 'agency-subscription':
      case 'agency-checkout':
        return <AgencySubscriptionPage />;
      case 'provider-dashboard':
        return <ProviderDashboardPage />;
      case 'operations-review':
        return <OperationsReviewPage />;
      default:
        return <LoginPage />;
    }
  };

  const hideTopBar =
    route === 'login' ||
    route === 'signup-entry' ||
    route === 'customer-signup' ||
    route === 'agency-signup' ||
    route === 'otp-verification' ||
    route === 'customer-activated' ||
    route === 'agency-account-created' ||
    route === 'agency-complete-profile' ||
    route === 'customer-dashboard' ||
    route === 'agency-status' ||
    route === 'agency-resubmit';

  const isAuthPage = hideTopBar && route !== 'customer-dashboard';

  return (
    <div className={isAuthPage ? 'min-h-screen bg-white' : 'min-h-screen bg-[#EDF1F5]'}>
      {!hideTopBar && <TopBar />}
      <main>{renderPage()}</main>
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}

export default App;
