export type UserType = 'customer' | 'agency';

export type CustomerStatus = 'OTP Pending' | 'Active';

export type AgencyStatus =
  | 'OTP Pending'
  | 'Under Review'
  | 'More Info Required'
  | 'Rejected'
  | 'Approved'
  | 'Subscription Pending'
  | 'Active';

export type AccountStatus = CustomerStatus | AgencyStatus;

export type RegistrationType = 'GSTIN' | 'CIN' | 'MSME / Udyam Number' | 'Other';

export type GovtIdType = 'Aadhaar Card' | 'PAN Card' | 'Voter ID' | 'Driving Licence';

export type ReferralSource =
  | 'Google Search'
  | 'Social Media'
  | 'LinkedIn'
  | 'Referral'
  | 'Advertisement'
  | 'Other';

export interface User {
  user_id: string;
  user_type: UserType;
  full_name: string;
  email: string;
  phone: string;
  password?: string;
  account_status: AccountStatus;
  created_at: string;
}

export interface CustomerProfile {
  user_id: string;
  business_name?: string;
  business_type?: string;
  selling_channels?: string;
  about_business?: string;
  referral_source?: ReferralSource;
  interest?: 'Find a Service Provider' | 'Explore Services';
  notifications_enabled?: boolean;
}

export interface AgencyDocument {
  document_id: string;
  application_id: string;
  document_type: 'govt_id' | 'author_photo';
  file_name: string;
  secure_file_reference: string;
  uploaded_at: string;
  review_status: 'Pending' | 'Verified' | 'Rejected';
}

export interface AgencyApplication {
  application_id: string;
  user_id: string;
  agency_name: string;
  registration_name: string;
  registration_type: RegistrationType;
  registration_number: string;
  authorised_person: string;
  govt_id_type: GovtIdType;
  company_email: string;
  website: string;
  whatsapp: string;
  review_status: AgencyStatus;
  review_notes: string;
  requested_fields?: string[];
  submitted_at: string;
  documents: AgencyDocument[];
}

export interface OTPVerification {
  verification_id: string;
  user_id: string;
  phone: string;
  otp_code: string;
  expires_at: number;
  verified_at?: string;
  attempt_count: number;
  resend_count: number;
  cooldown_until: number;
}

export interface SubscriptionPlan {
  plan_id: string;
  name: string;
  price: number;
  billing_cycle: 'Monthly' | 'Quarterly' | 'Annual';
  description: string;
  features: string[];
  popular?: boolean;
}

export interface Subscription {
  subscription_id: string;
  agency_user_id: string;
  plan_id: string;
  payment_status: 'Pending' | 'Paid' | 'Failed';
  start_at?: string;
  end_at?: string;
}

export interface Payment {
  payment_id: string;
  user_id: string;
  purpose: string;
  amount: number;
  currency: 'INR';
  gateway_reference: string;
  payment_status: 'Pending' | 'Success' | 'Failed';
  paid_at: string;
}

export interface AuditLog {
  event_id: string;
  actor_user_id: string;
  actor_name: string;
  target_id: string;
  action: string;
  old_status: string;
  new_status: string;
  note: string;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  user_id: string;
  channel: 'Email' | 'SMS' | 'In-App';
  title: string;
  message: string;
  application_ref?: string;
  created_at: string;
  read: boolean;
}

export interface MarketplaceAgency {
  id: string;
  name: string;
  tagline: string;
  platforms: string[];
  services: string[];
  rating: number;
  reviews_count: number;
  location: string;
  verified: boolean;
  response_time: string;
}

export interface CustomerEnquiry {
  enquiry_id: string;
  customer_user_id: string;
  customer_name: string;
  customer_business: string;
  agency_id: string;
  agency_name: string;
  platform: string;
  service: string;
  message: string;
  status: 'New' | 'Contacted' | 'In Progress';
  created_at: string;
}

export type AppRoute =
  | 'login'
  | 'signup-entry'
  | 'customer-signup'
  | 'agency-signup'
  | 'otp-verification'
  | 'customer-activated'
  | 'customer-dashboard'
  | 'agency-account-created'
  | 'agency-complete-profile'
  | 'agency-status'
  | 'agency-resubmit'
  | 'agency-subscription'
  | 'agency-checkout'
  | 'provider-dashboard'
  | 'operations-review';
