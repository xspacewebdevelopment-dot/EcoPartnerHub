import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  confirmEmailOtpWithBackend,
  confirmPhoneOtpWithBackend,
  getStoredToken,
  loginWithBackend,
  logoutWithBackend,
  registerCustomerWithBackend,
  registerProviderWithBackend,
  sendEmailOtpWithBackend,
  sendPhoneOtpWithBackend,
  type BackendUser,
} from '../lib/api';
import {
  SEED_APPLICATIONS,
  SEED_AUDIT_LOGS,
  SEED_ENQUIRIES,
  SEED_USERS,
  SUBSCRIPTION_PLANS,
} from '../data/seedData';
import type {
  AgencyApplication,
  AgencyStatus,
  AppRoute,
  AuditLog,
  CustomerEnquiry,
  CustomerProfile,
  NotificationItem,
  OTPVerification,
  Payment,
  Subscription,
  User,
  UserType,
} from '../types/workflow';

const STORAGE_KEY = 'ecopartnerhub_state_v1';

interface AppState {
  users: User[];
  customerProfiles: CustomerProfile[];
  applications: AgencyApplication[];
  otps: OTPVerification[];
  subscriptions: Subscription[];
  payments: Payment[];
  auditLogs: AuditLog[];
  notifications: NotificationItem[];
  enquiries: CustomerEnquiry[];
  currentUserId: string | null;
  selectedPlanId: string | null;
}

interface AppContextValue extends AppState {
  currentUser: User | null;
  currentCustomerProfile: CustomerProfile | null;
  currentApplication: AgencyApplication | null;
  currentOtp: OTPVerification | null;
  currentSubscription: Subscription | null;
  route: AppRoute;
  selectedSignupType: UserType;
  setSelectedSignupType: (type: UserType) => void;
  navigate: (target: AppRoute) => void;
  login: (
    email: string,
    password: string,
    remember?: boolean
  ) => Promise<{ ok: boolean; error?: string }>;
  loginAsDemo: (userId: string) => void;
  logout: () => void;
  checkDuplicate: (email: string, phone: string) => string | null;
  registerCustomer: (data: {
    fullName: string;
    email: string;
    phone: string;
    password: string;
    businessName?: string;
    businessType?: string;
    sellingChannels?: string;
    aboutBusiness?: string;
    referralSource?: CustomerProfile['referral_source'];
    interest?: CustomerProfile['interest'];
    notificationsEnabled?: boolean;
  }) => Promise<{ ok: boolean; error?: string }>;
  registerAgency: (data: {
    agencyName: string;
    businessType: string;
    serviceCategory: string;
    email: string;
    phone: string;
    password: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  completeAgencyProfile: (data: {
    agencyName: string;
    businessType: string;
    officialEmail: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pinCode: string;
    about: string;
    platforms: string[];
    services: string[];
    experience: string;
    teamSize: string;
    keyClients?: string;
    regProofFile: string;
    addressProofFile: string;
    logoFile: string;
    authDocFile: string;
  }) => void;
  verifyOtp: (code: string) => Promise<{ ok: boolean; error?: string }>;
  resendOtp: () => Promise<{ ok: boolean; error?: string }>;
  reviewApplication: (
    applicationId: string,
    decision: 'Approved' | 'Rejected' | 'More Info Required',
    note: string,
    requestedFields?: string[]
  ) => { ok: boolean; error?: string };
  resubmitApplication: (
    applicationId: string,
    updates: Partial<
      Pick<
        AgencyApplication,
        | 'registration_name'
        | 'registration_number'
        | 'registration_type'
        | 'company_email'
        | 'website'
        | 'whatsapp'
      >
    > & { idDocName?: string; photoName?: string }
  ) => void;
  selectSubscriptionPlan: (planId: string) => void;
  processSubscriptionPayment: (simulateSuccess: boolean) => { ok: boolean; error?: string };
  submitCustomerEnquiry: (data: {
    agencyId: string;
    agencyName: string;
    platform: string;
    service: string;
    message: string;
  }) => void;
  markNotificationRead: (id: string) => void;
  resetDemoData: () => void;
}

const initialState: AppState = {
  users: SEED_USERS,
  customerProfiles: [
    {
      user_id: 'usr_cust_demo',
      business_name: 'FreshKart Organics',
      business_type: 'D2C Brand',
      selling_channels: 'Amazon, Blinkit',
      referral_source: 'Google Search',
      interest: 'Find a Service Provider',
      notifications_enabled: true,
    },
  ],
  applications: SEED_APPLICATIONS,
  otps: [],
  subscriptions: [],
  payments: [],
  auditLogs: SEED_AUDIT_LOGS,
  notifications: [
    {
      id: 'notif_seed_1',
      user_id: 'usr_ag_approved',
      channel: 'Email',
      title: 'Application Approved — Select Subscription Plan',
      message:
        'Your agency application APP-2026-1038 has been approved by Operations. Choose a subscription plan to activate your Provider Dashboard.',
      application_ref: 'APP-2026-1038',
      created_at: '2026-12-06T17:10:00Z',
      read: false,
    },
  ],
  enquiries: SEED_ENQUIRIES,
  currentUserId: null,
  selectedPlanId: null,
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function getRouteForUser(user: User | null): AppRoute {
  if (!user) return 'login';
  if (user.user_type === 'customer') {
    return user.account_status === 'OTP Pending' ? 'otp-verification' : 'customer-dashboard';
  }
  switch (user.account_status as AgencyStatus) {
    case 'OTP Pending':
      return 'otp-verification';
    case 'Under Review':
    case 'Rejected':
      return 'agency-status';
    case 'More Info Required':
      return 'agency-resubmit';
    case 'Approved':
      return 'agency-subscription';
    case 'Subscription Pending':
      return 'agency-checkout';
    case 'Active':
      return 'provider-dashboard';
    default:
      return 'agency-status';
  }
}

function nowIso() {
  return new Date().toISOString();
}

function uid(prefix: string) {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as AppState;
      }
    } catch {
      // ignore storage errors
    }
    return initialState;
  });

  const [selectedSignupType, setSelectedSignupType] = useState<UserType>('customer');
  const [route, setRoute] = useState<AppRoute>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AppState;
        const user = parsed.users.find((u) => u.user_id === parsed.currentUserId) || null;
        return getRouteForUser(user);
      }
    } catch {
      // ignore
    }
    return 'login';
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const currentUser = state.users.find((u) => u.user_id === state.currentUserId) || null;
  const currentCustomerProfile =
    state.customerProfiles.find((p) => p.user_id === state.currentUserId) || null;
  const currentApplication =
    state.applications.find((a) => a.user_id === state.currentUserId) || null;
  const currentOtp =
    [...state.otps].reverse().find((o) => o.user_id === state.currentUserId) || null;
  const currentSubscription =
    [...state.subscriptions].reverse().find((s) => s.agency_user_id === state.currentUserId) || null;

  const navigate = (target: AppRoute) => {
    // Enforce route guards per Acceptance Criteria
    if (target === 'operations-review') {
      setRoute('operations-review');
      return;
    }
    if (target === 'customer-dashboard') {
      if (!currentUser || currentUser.user_type !== 'customer' || currentUser.account_status !== 'Active') {
        setRoute(getRouteForUser(currentUser));
        return;
      }
    }
    if (target === 'provider-dashboard') {
      if (!currentUser || currentUser.user_type !== 'agency') {
        setRoute(getRouteForUser(currentUser));
        return;
      }
    }
    if (target === 'agency-account-created' || target === 'agency-complete-profile') {
      if (!currentUser || currentUser.user_type !== 'agency') {
        setRoute(getRouteForUser(currentUser));
        return;
      }
    }
    if (target === 'agency-subscription' || target === 'agency-checkout') {
      if (
        !currentUser ||
        currentUser.user_type !== 'agency' ||
        (currentUser.account_status !== 'Approved' &&
          currentUser.account_status !== 'Subscription Pending')
      ) {
        setRoute(getRouteForUser(currentUser));
        return;
      }
    }
    setRoute(target);
  };

  const checkDuplicate = (email: string, phone: string): string | null => {
    const normEmail = email.trim().toLowerCase();
    const normPhone = phone.replace(/\s+/g, '');
    const emailMatch = state.users.find((u) => u.email.toLowerCase() === normEmail);
    if (emailMatch) {
      return `An account with email "${email}" already exists (${emailMatch.user_type}, status: ${emailMatch.account_status}). Please log in instead.`;
    }
    const phoneMatch = state.users.find((u) => u.phone.replace(/\s+/g, '') === normPhone);
    if (phoneMatch) {
      return `An account with phone number "${phone}" already exists. Please log in to continue.`;
    }
    return null;
  };

  const mapBackendUser = (bUser: BackendUser): User => {
    const isAgency = bUser.role === 'PROVIDER';
    const mappedStatus: User['account_status'] =
      bUser.accountStatus === 'ACTIVE'
        ? 'Active'
        : bUser.accountStatus === 'PENDING_VERIFICATION'
        ? isAgency
          ? 'Under Review'
          : 'OTP Pending'
        : isAgency
        ? 'Rejected'
        : 'OTP Pending';

    const displayName =
      bUser.customerProfile?.fullName ||
      bUser.providerProfile?.businessName ||
      bUser.email.split('@')[0];

    return {
      user_id: bUser.id,
      user_type: isAgency ? 'agency' : 'customer',
      full_name: displayName,
      email: bUser.email,
      phone: bUser.phone || '',
      account_status: mappedStatus,
      created_at: bUser.createdAt,
    };
  };

  const login = async (email: string, password: string, remember = true) => {
    const backendRes = await loginWithBackend(email, password, remember);

    if (backendRes.ok && backendRes.user) {
      const mapped = mapBackendUser(backendRes.user);
      setState((prev) => {
        const exists = prev.users.some((u) => u.user_id === mapped.user_id);
        return {
          ...prev,
          users: exists
            ? prev.users.map((u) => (u.user_id === mapped.user_id ? mapped : u))
            : [...prev.users, mapped],
          currentUserId: mapped.user_id,
        };
      });

      if (backendRes.user.role === 'ADMIN' || backendRes.user.role === 'SUPER_ADMIN') {
        setRoute('operations-review');
      } else {
        setRoute(getRouteForUser(mapped));
      }
      return { ok: true };
    }

    if (!backendRes.networkError) {
      return { ok: false, error: backendRes.error || 'Invalid email or password.' };
    }

    // Fallback to local state when backend server is not running locally
    const user = state.users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (!user) {
      return {
        ok: false,
        error:
          'Backend server is offline (port 3000). Start the staging backend or sign in with demo account rohan@freshkart.in / password123.',
      };
    }
    if (user.password && user.password !== password) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }
    setState((prev) => ({ ...prev, currentUserId: user.user_id }));
    setRoute(getRouteForUser(user));
    return { ok: true };
  };

  const loginAsDemo = (userId: string) => {
    const user = state.users.find((u) => u.user_id === userId) || null;
    if (!user) return;
    setState((prev) => ({ ...prev, currentUserId: user.user_id }));
    setRoute(getRouteForUser(user));
  };

  const logout = () => {
    void logoutWithBackend(getStoredToken());
    setState((prev) => ({ ...prev, currentUserId: null, selectedPlanId: null }));
    setRoute('login');
  };

  const registerCustomer: AppContextValue['registerCustomer'] = async (data) => {
    const backendRes = await registerCustomerWithBackend({
      email: data.email.trim(),
      password: data.password,
      phone: data.phone.trim(),
      fullName: data.fullName.trim(),
      businessName: data.businessName?.trim() || undefined,
      businessType: data.businessType || undefined,
      marketplacePresence: data.sellingChannels ? [data.sellingChannels] : [],
    });

    if (!backendRes.ok && !backendRes.networkError) {
      return { ok: false, error: backendRes.error || 'Customer registration failed.' };
    }

    let backendOtpCode = '482910';
    if (backendRes.ok && backendRes.token) {
      const otpRes = await sendPhoneOtpWithBackend(data.phone.trim(), backendRes.token);
      if (otpRes.ok && otpRes.code) {
        backendOtpCode = otpRes.code;
      }
    } else {
      const dup = checkDuplicate(data.email, data.phone);
      if (dup) return { ok: false, error: dup };
    }

    const userId = backendRes.user?.id || uid('usr_cust');
    const createdAt = backendRes.user?.createdAt || nowIso();
    const newUser: User = {
      user_id: userId,
      user_type: 'customer',
      full_name: data.fullName.trim(),
      email: data.email.trim(),
      phone: data.phone.trim(),
      password: data.password,
      account_status: 'OTP Pending',
      created_at: createdAt,
    };
    const profile: CustomerProfile = {
      user_id: userId,
      business_name: data.businessName?.trim() || '',
      business_type: data.businessType || '',
      selling_channels: data.sellingChannels || '',
      about_business: data.aboutBusiness || '',
      referral_source: data.referralSource || 'Google Search',
      interest: data.interest || 'Find a Service Provider',
      notifications_enabled: data.notificationsEnabled ?? true,
    };
    const otp: OTPVerification = {
      verification_id: uid('otp'),
      user_id: userId,
      phone: data.phone.trim(),
      otp_code: backendOtpCode,
      expires_at: Date.now() + 15 * 60 * 1000,
      attempt_count: 0,
      resend_count: 0,
      cooldown_until: Date.now() + 59 * 1000,
    };
    const audit: AuditLog = {
      event_id: uid('evt'),
      actor_user_id: userId,
      actor_name: data.fullName.trim(),
      target_id: userId,
      action: 'OTP_SENT',
      old_status: 'New',
      new_status: 'OTP Pending',
      note: `6-digit verification OTP sent to ${data.phone.trim()}`,
      created_at: createdAt,
    };
    const notif: NotificationItem = {
      id: uid('notif'),
      user_id: userId,
      channel: 'SMS',
      title: 'OTP Verification Code Sent',
      message: `Your EcomPartnerHub verification code is 482910. Valid for 5 minutes.`,
      created_at: createdAt,
      read: false,
    };

    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      customerProfiles: [...prev.customerProfiles, profile],
      otps: [...prev.otps, otp],
      auditLogs: [audit, ...prev.auditLogs],
      notifications: [notif, ...prev.notifications],
      currentUserId: userId,
    }));
    setRoute('otp-verification');
    return { ok: true };
  };

  const registerAgency: AppContextValue['registerAgency'] = async (data) => {
    const backendRes = await registerProviderWithBackend({
      email: data.email.trim(),
      password: data.password,
      phone: data.phone.trim(),
      legalName: data.agencyName.trim(),
      displayName: data.agencyName.trim(),
      entityType: data.businessType.includes('Consultant') ? 'INDIVIDUAL_SPECIALIST' : 'COMPANY',
      bio: `${data.businessType} • ${data.serviceCategory}`,
    });

    if (!backendRes.ok && !backendRes.networkError) {
      return { ok: false, error: backendRes.error || 'Provider registration failed.' };
    }

    let backendOtpCode = '482910';
    if (backendRes.ok && backendRes.token) {
      const otpRes = await sendEmailOtpWithBackend(data.email.trim(), backendRes.token);
      if (otpRes.ok && otpRes.code) {
        backendOtpCode = otpRes.code;
      }
    } else {
      const dup = checkDuplicate(data.email, data.phone);
      if (dup) return { ok: false, error: dup };
    }

    const userId = backendRes.user?.id || uid('usr_ag');
    const appId = `APP-2026-${Math.floor(1050 + Math.random() * 8900)}`;
    const createdAt = backendRes.user?.createdAt || nowIso();

    const newUser: User = {
      user_id: userId,
      user_type: 'agency',
      full_name: data.agencyName.trim(),
      email: data.email.trim(),
      phone: data.phone.trim(),
      password: data.password,
      account_status: 'OTP Pending',
      created_at: createdAt,
    };

    const application: AgencyApplication = {
      application_id: appId,
      user_id: userId,
      agency_name: data.agencyName.trim(),
      registration_name: data.agencyName.trim(),
      registration_type: 'GSTIN',
      registration_number: '',
      authorised_person: data.agencyName.trim(),
      govt_id_type: 'Aadhaar Card',
      company_email: data.email.trim(),
      website: '',
      whatsapp: data.phone.trim(),
      review_status: 'OTP Pending',
      review_notes: `${data.businessType} • ${data.serviceCategory}`,
      submitted_at: createdAt,
      documents: [],
    };

    const otp: OTPVerification = {
      verification_id: uid('otp'),
      user_id: userId,
      phone: data.phone.trim(),
      otp_code: backendOtpCode,
      expires_at: Date.now() + 15 * 60 * 1000,
      attempt_count: 0,
      resend_count: 0,
      cooldown_until: Date.now() + 59 * 1000,
    };

    const audit: AuditLog = {
      event_id: uid('evt'),
      actor_user_id: userId,
      actor_name: data.agencyName.trim(),
      target_id: appId,
      action: 'AGENCY_OTP_SENT',
      old_status: 'New',
      new_status: 'OTP Pending',
      note: `Verification OTP sent to ${data.email.trim()}`,
      created_at: createdAt,
    };

    const notif: NotificationItem = {
      id: uid('notif'),
      user_id: userId,
      channel: 'Email',
      title: 'Verify Your Email to Continue',
      message: `Your EcomPartnerHub verification code is 482910 for ${data.agencyName.trim()}.`,
      application_ref: appId,
      created_at: createdAt,
      read: false,
    };

    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      applications: [...prev.applications, application],
      otps: [...prev.otps, otp],
      auditLogs: [audit, ...prev.auditLogs],
      notifications: [notif, ...prev.notifications],
      currentUserId: userId,
    }));
    setRoute('otp-verification');
    return { ok: true };
  };

  const completeAgencyProfile: AppContextValue['completeAgencyProfile'] = (data) => {
    if (!currentUser) return;
    const timestamp = nowIso();
    const appId = currentApplication?.application_id || `APP-2026-${Math.floor(1050 + Math.random() * 8900)}`;

    const audit: AuditLog = {
      event_id: uid('evt'),
      actor_user_id: currentUser.user_id,
      actor_name: data.agencyName.trim(),
      target_id: appId,
      action: 'AGENCY_PROFILE_SUBMITTED',
      old_status: currentUser.account_status,
      new_status: 'Under Review',
      note: `Submitted agency profile (${data.platforms.join(', ')}) for verification.`,
      created_at: timestamp,
    };

    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.user_id === currentUser.user_id
          ? { ...u, full_name: data.agencyName.trim(), account_status: 'Under Review' }
          : u
      ),
      applications: prev.applications.map((a) =>
        a.user_id === currentUser.user_id
          ? {
              ...a,
              agency_name: data.agencyName.trim(),
              registration_name: data.agencyName.trim(),
              company_email: data.officialEmail.trim(),
              whatsapp: data.phone.trim(),
              review_status: 'Under Review',
              review_notes: `${data.businessType} • ${data.city}, ${data.state} - ${data.pinCode}`,
              submitted_at: timestamp,
              documents: [
                {
                  document_id: uid('doc'),
                  application_id: appId,
                  document_type: 'govt_id',
                  file_name: data.regProofFile,
                  secure_file_reference: `vault://ops-only/${appId}/${data.regProofFile}`,
                  uploaded_at: timestamp,
                  review_status: 'Pending',
                },
                {
                  document_id: uid('doc'),
                  application_id: appId,
                  document_type: 'author_photo',
                  file_name: data.authDocFile,
                  secure_file_reference: `vault://ops-only/${appId}/${data.authDocFile}`,
                  uploaded_at: timestamp,
                  review_status: 'Pending',
                },
              ],
            }
          : a
      ),
      auditLogs: [audit, ...prev.auditLogs],
    }));
  };

  const verifyOtp = async (code: string) => {
    if (!currentUser || !currentOtp) {
      return { ok: false, error: 'No pending OTP verification found.' };
    }

    const token = getStoredToken();
    let verifiedViaBackend = false;

    if (token) {
      const otpRes =
        currentUser.user_type === 'customer'
          ? await confirmPhoneOtpWithBackend(code.trim(), currentUser.phone, token)
          : await confirmEmailOtpWithBackend(code.trim(), currentUser.email, token);

      if (!otpRes.ok && !otpRes.networkError) {
        return { ok: false, error: otpRes.error || 'Invalid verification code.' };
      }
      if (otpRes.ok) {
        verifiedViaBackend = true;
      }
    }

    if (!verifiedViaBackend) {
      if (currentOtp.attempt_count >= 5) {
        return {
          ok: false,
          error: 'Maximum OTP attempts (5) reached. Please resend a new OTP.',
        };
      }
      if (Date.now() > currentOtp.expires_at) {
        return { ok: false, error: 'This OTP has expired. Please request a new code.' };
      }
      if (code.trim() !== currentOtp.otp_code) {
        const nextAttempts = currentOtp.attempt_count + 1;
        setState((prev) => ({
          ...prev,
          otps: prev.otps.map((o) =>
            o.verification_id === currentOtp.verification_id
              ? { ...o, attempt_count: nextAttempts }
              : o
          ),
        }));
        return {
          ok: false,
          error: `Invalid OTP code. ${5 - nextAttempts} attempt(s) remaining.`,
        };
      }
    }

    const timestamp = nowIso();
    if (currentUser.user_type === 'customer') {
      const audit: AuditLog = {
        event_id: uid('evt'),
        actor_user_id: currentUser.user_id,
        actor_name: currentUser.full_name,
        target_id: currentUser.user_id,
        action: 'CUSTOMER_ACTIVATED',
        old_status: 'OTP Pending',
        new_status: 'Active',
        note: 'Phone OTP verified; customer account activated.',
        created_at: timestamp,
      };
      const notif: NotificationItem = {
        id: uid('notif'),
        user_id: currentUser.user_id,
        channel: 'Email',
        title: 'Welcome to EcomPartnerHub!',
        message: 'Welcome to EcomPartnerHub. Your account is activated.',
        created_at: timestamp,
        read: false,
      };
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.user_id === currentUser.user_id ? { ...u, account_status: 'Active' } : u
        ),
        otps: prev.otps.map((o) =>
          o.verification_id === currentOtp.verification_id
            ? { ...o, verified_at: timestamp }
            : o
        ),
        auditLogs: [audit, ...prev.auditLogs],
        notifications: [notif, ...prev.notifications],
      }));
      setRoute('customer-dashboard');
      return { ok: true };
    } else {
      const app = state.applications.find((a) => a.user_id === currentUser.user_id);
      const audit: AuditLog = {
        event_id: uid('evt'),
        actor_user_id: currentUser.user_id,
        actor_name: currentUser.full_name,
        target_id: app?.application_id || currentUser.user_id,
        action: 'APPLICATION_SUBMITTED',
        old_status: 'OTP Pending',
        new_status: 'Under Review',
        note: 'Phone OTP verified; agency application entered Operations review queue.',
        created_at: timestamp,
      };
      const notif: NotificationItem = {
        id: uid('notif'),
        user_id: currentUser.user_id,
        channel: 'Email',
        title: `Application Submitted (${app?.application_id})`,
        message: `Your application ${app?.application_id} is Under Review. Expected review within 24 hours.`,
        application_ref: app?.application_id,
        created_at: timestamp,
        read: false,
      };
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.user_id === currentUser.user_id ? { ...u, account_status: 'Under Review' } : u
        ),
        applications: prev.applications.map((a) =>
          a.user_id === currentUser.user_id
            ? { ...a, review_status: 'Under Review', submitted_at: timestamp }
            : a
        ),
        otps: prev.otps.map((o) =>
          o.verification_id === currentOtp.verification_id
            ? { ...o, verified_at: timestamp }
            : o
        ),
        auditLogs: [audit, ...prev.auditLogs],
        notifications: [notif, ...prev.notifications],
      }));
      setRoute('agency-account-created');
      return { ok: true };
    }
  };

  const resendOtp = async () => {
    if (!currentUser || !currentOtp) {
      return { ok: false, error: 'No OTP session active.' };
    }
    if (currentOtp.resend_count >= 3) {
      return { ok: false, error: 'Resend limit (3) reached. Please contact support.' };
    }
    if (Date.now() < currentOtp.cooldown_until) {
      return { ok: false, error: 'Please wait for the cooldown timer to finish.' };
    }

    let nextCode = currentOtp.otp_code;
    const token = getStoredToken();
    if (token) {
      const otpRes =
        currentUser.user_type === 'customer'
          ? await sendPhoneOtpWithBackend(currentUser.phone, token)
          : await sendEmailOtpWithBackend(currentUser.email, token);

      if (!otpRes.ok && !otpRes.networkError) {
        return { ok: false, error: otpRes.error || 'Failed to resend OTP.' };
      }
      if (otpRes.ok && otpRes.code) {
        nextCode = otpRes.code;
      }
    }

    const timestamp = nowIso();
    const audit: AuditLog = {
      event_id: uid('evt'),
      actor_user_id: currentUser.user_id,
      actor_name: currentUser.full_name,
      target_id: currentUser.user_id,
      action: 'OTP_RESENT',
      old_status: currentUser.account_status,
      new_status: currentUser.account_status,
      note: `OTP resent to ${currentOtp.phone} (resend #${currentOtp.resend_count + 1}).`,
      created_at: timestamp,
    };
    setState((prev) => ({
      ...prev,
      otps: prev.otps.map((o) =>
        o.verification_id === currentOtp.verification_id
          ? {
              ...o,
              otp_code: nextCode,
              attempt_count: 0,
              resend_count: o.resend_count + 1,
              expires_at: Date.now() + 15 * 60 * 1000,
              cooldown_until: Date.now() + 59 * 1000,
            }
          : o
      ),
      auditLogs: [audit, ...prev.auditLogs],
    }));
    return { ok: true };
  };

  const reviewApplication: AppContextValue['reviewApplication'] = (
    applicationId,
    decision,
    note,
    requestedFields
  ) => {
    if ((decision === 'Rejected' || decision === 'More Info Required') && !note.trim()) {
      return { ok: false, error: 'A review note is required for rejection or requesting more info.' };
    }
    const app = state.applications.find((a) => a.application_id === applicationId);
    if (!app) return { ok: false, error: 'Application not found.' };

    const timestamp = nowIso();
    const oldStatus = app.review_status;

    const audit: AuditLog = {
      event_id: uid('evt'),
      actor_user_id: 'ops_admin_01',
      actor_name: 'Operations Reviewer',
      target_id: applicationId,
      action:
        decision === 'Approved'
          ? 'APPLICATION_APPROVED'
          : decision === 'Rejected'
          ? 'APPLICATION_REJECTED'
          : 'MORE_INFO_REQUESTED',
      old_status: oldStatus,
      new_status: decision,
      note: note.trim() || 'Application approved after business & document verification.',
      created_at: timestamp,
    };

    const notif: NotificationItem = {
      id: uid('notif'),
      user_id: app.user_id,
      channel: 'Email',
      title:
        decision === 'Approved'
          ? `Application Approved (${applicationId})`
          : decision === 'Rejected'
          ? `Application Update (${applicationId})`
          : `Action Required: More Info Needed (${applicationId})`,
      message:
        decision === 'Approved'
          ? `Congratulations! ${app.agency_name} has been approved. Select a subscription plan to activate your Provider Dashboard.`
          : note.trim(),
      application_ref: applicationId,
      created_at: timestamp,
      read: false,
    };

    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.user_id === app.user_id ? { ...u, account_status: decision } : u
      ),
      applications: prev.applications.map((a) =>
        a.application_id === applicationId
          ? {
              ...a,
              review_status: decision,
              review_notes: note.trim(),
              requested_fields: requestedFields || [],
              documents: a.documents.map((d) => ({
                ...d,
                review_status:
                  decision === 'Approved'
                    ? 'Verified'
                    : decision === 'Rejected'
                    ? 'Rejected'
                    : 'Pending',
              })),
            }
          : a
      ),
      auditLogs: [audit, ...prev.auditLogs],
      notifications: [notif, ...prev.notifications],
    }));
    return { ok: true };
  };

  const resubmitApplication: AppContextValue['resubmitApplication'] = (applicationId, updates) => {
    const app = state.applications.find((a) => a.application_id === applicationId);
    if (!app) return;
    const timestamp = nowIso();

    const audit: AuditLog = {
      event_id: uid('evt'),
      actor_user_id: app.user_id,
      actor_name: app.authorised_person,
      target_id: applicationId,
      action: 'APPLICATION_RESUBMITTED',
      old_status: 'More Info Required',
      new_status: 'Under Review',
      note: 'Applicant updated requested details and resubmitted for Operations review.',
      created_at: timestamp,
    };

    const notif: NotificationItem = {
      id: uid('notif'),
      user_id: app.user_id,
      channel: 'In-App',
      title: `Application Resubmitted (${applicationId})`,
      message: 'Your updated application is now Under Review by Operations.',
      application_ref: applicationId,
      created_at: timestamp,
      read: false,
    };

    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.user_id === app.user_id ? { ...u, account_status: 'Under Review' } : u
      ),
      applications: prev.applications.map((a) =>
        a.application_id === applicationId
          ? {
              ...a,
              registration_name: updates.registration_name ?? a.registration_name,
              registration_number: updates.registration_number ?? a.registration_number,
              registration_type: updates.registration_type ?? a.registration_type,
              company_email: updates.company_email ?? a.company_email,
              website: updates.website ?? a.website,
              whatsapp: updates.whatsapp ?? a.whatsapp,
              review_status: 'Under Review',
              submitted_at: timestamp,
              documents: a.documents.map((d) => {
                if (d.document_type === 'govt_id' && updates.idDocName) {
                  return { ...d, file_name: updates.idDocName, uploaded_at: timestamp, review_status: 'Pending' };
                }
                if (d.document_type === 'author_photo' && updates.photoName) {
                  return { ...d, file_name: updates.photoName, uploaded_at: timestamp, review_status: 'Pending' };
                }
                return d;
              }),
            }
          : a
      ),
      auditLogs: [audit, ...prev.auditLogs],
      notifications: [notif, ...prev.notifications],
    }));
    setRoute('agency-status');
  };

  const selectSubscriptionPlan = (planId: string) => {
    if (!currentUser || currentUser.user_type !== 'agency') return;
    if (
      currentUser.account_status !== 'Approved' &&
      currentUser.account_status !== 'Subscription Pending'
    ) {
      return;
    }
    const timestamp = nowIso();
    const sub: Subscription = {
      subscription_id: uid('sub'),
      agency_user_id: currentUser.user_id,
      plan_id: planId,
      payment_status: 'Pending',
    };
    const audit: AuditLog = {
      event_id: uid('evt'),
      actor_user_id: currentUser.user_id,
      actor_name: currentUser.full_name,
      target_id: currentApplication?.application_id || currentUser.user_id,
      action: 'SUBSCRIPTION_PLAN_SELECTED',
      old_status: currentUser.account_status,
      new_status: 'Subscription Pending',
      note: `Selected subscription plan ${planId}; awaiting payment checkout.`,
      created_at: timestamp,
    };
    setState((prev) => ({
      ...prev,
      selectedPlanId: planId,
      users: prev.users.map((u) =>
        u.user_id === currentUser.user_id ? { ...u, account_status: 'Subscription Pending' } : u
      ),
      applications: prev.applications.map((a) =>
        a.user_id === currentUser.user_id ? { ...a, review_status: 'Subscription Pending' } : a
      ),
      subscriptions: [...prev.subscriptions, sub],
      auditLogs: [audit, ...prev.auditLogs],
    }));
    setRoute('agency-checkout');
  };

  const processSubscriptionPayment = (simulateSuccess: boolean) => {
    if (!currentUser || !currentApplication) {
      return { ok: false, error: 'No active agency session.' };
    }
    const plan =
      SUBSCRIPTION_PLANS.find((p) => p.plan_id === (state.selectedPlanId || currentSubscription?.plan_id)) ||
      SUBSCRIPTION_PLANS[1];
    const timestamp = nowIso();
    const gwRef = `GW-${Math.floor(100000 + Math.random() * 899999)}`;

    if (!simulateSuccess) {
      const payment: Payment = {
        payment_id: uid('pay'),
        user_id: currentUser.user_id,
        purpose: `Agency Subscription (${plan.name})`,
        amount: plan.price,
        currency: 'INR',
        gateway_reference: gwRef,
        payment_status: 'Failed',
        paid_at: timestamp,
      };
      const audit: AuditLog = {
        event_id: uid('evt'),
        actor_user_id: currentUser.user_id,
        actor_name: currentUser.full_name,
        target_id: currentApplication.application_id,
        action: 'PAYMENT_FAILED',
        old_status: 'Subscription Pending',
        new_status: 'Subscription Pending',
        note: `Payment failed (${gwRef}). Agency remains in Subscription Pending.`,
        created_at: timestamp,
      };
      const notif: NotificationItem = {
        id: uid('notif'),
        user_id: currentUser.user_id,
        channel: 'Email',
        title: `Subscription Payment Failed (${currentApplication.application_id})`,
        message: 'Your subscription payment did not go through. Please retry payment to activate your Provider Dashboard.',
        application_ref: currentApplication.application_id,
        created_at: timestamp,
        read: false,
      };
      setState((prev) => ({
        ...prev,
        payments: [payment, ...prev.payments],
        auditLogs: [audit, ...prev.auditLogs],
        notifications: [notif, ...prev.notifications],
      }));
      return { ok: false, error: 'Payment declined by gateway. Please retry payment.' };
    }

    const payment: Payment = {
      payment_id: uid('pay'),
      user_id: currentUser.user_id,
      purpose: `Agency Subscription (${plan.name})`,
      amount: plan.price,
      currency: 'INR',
      gateway_reference: gwRef,
      payment_status: 'Success',
      paid_at: timestamp,
    };
    const audit: AuditLog = {
      event_id: uid('evt'),
      actor_user_id: currentUser.user_id,
      actor_name: currentUser.full_name,
      target_id: currentApplication.application_id,
      action: 'PROVIDER_ACTIVATED',
      old_status: 'Subscription Pending',
      new_status: 'Active',
      note: `Payment ${gwRef} succeeded (INR ${plan.price}). Provider account activated.`,
      created_at: timestamp,
    };
    const notif: NotificationItem = {
      id: uid('notif'),
      user_id: currentUser.user_id,
      channel: 'Email',
      title: `Provider Account Activated (${currentApplication.application_id})`,
      message: `Payment received! ${currentApplication.agency_name} is now Active on EcomPartnerHub.`,
      application_ref: currentApplication.application_id,
      created_at: timestamp,
      read: false,
    };

    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.user_id === currentUser.user_id ? { ...u, account_status: 'Active' } : u
      ),
      applications: prev.applications.map((a) =>
        a.user_id === currentUser.user_id ? { ...a, review_status: 'Active' } : a
      ),
      subscriptions: prev.subscriptions.map((s) =>
        s.agency_user_id === currentUser.user_id
          ? {
              ...s,
              payment_status: 'Paid',
              start_at: timestamp,
              end_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
            }
          : s
      ),
      payments: [payment, ...prev.payments],
      auditLogs: [audit, ...prev.auditLogs],
      notifications: [notif, ...prev.notifications],
    }));
    setRoute('provider-dashboard');
    return { ok: true };
  };

  const submitCustomerEnquiry: AppContextValue['submitCustomerEnquiry'] = (data) => {
    if (!currentUser) return;
    const timestamp = nowIso();
    const enquiry: CustomerEnquiry = {
      enquiry_id: `ENQ-${Math.floor(1000 + Math.random() * 8999)}`,
      customer_user_id: currentUser.user_id,
      customer_name: currentUser.full_name,
      customer_business: currentCustomerProfile?.business_name || currentUser.full_name,
      agency_id: data.agencyId,
      agency_name: data.agencyName,
      platform: data.platform,
      service: data.service,
      message: data.message,
      status: 'New',
      created_at: timestamp,
    };
    setState((prev) => ({
      ...prev,
      enquiries: [enquiry, ...prev.enquiries],
    }));
  };

  const markNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(initialState);
    setRoute('login');
  };

  return (
    <AppContext.Provider
      value={{
        ...state,
        currentUser,
        currentCustomerProfile,
        currentApplication,
        currentOtp,
        currentSubscription,
        route,
        selectedSignupType,
        setSelectedSignupType,
        navigate,
        login,
        loginAsDemo,
        logout,
        checkDuplicate,
        registerCustomer,
        registerAgency,
        completeAgencyProfile,
        verifyOtp,
        resendOtp,
        reviewApplication,
        resubmitApplication,
        selectSubscriptionPlan,
        processSubscriptionPayment,
        submitCustomerEnquiry,
        markNotificationRead,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
