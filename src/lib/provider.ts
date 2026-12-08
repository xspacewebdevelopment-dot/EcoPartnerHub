import { NextResponse } from "next/server";
import {
  AccountStatus,
  EnquiryStatus,
  MembershipStatus,
  Prisma,
  ProviderResponseStatus,
  VerificationStatus,
} from "@prisma/client";
import type { ProviderProfile } from "@prisma/client";
import type { AuthenticatedUser } from "@/lib/auth-guard";
import { decimalToNumber } from "@/lib/enquiry";

export const ELIGIBLE_LEAD_STATUSES: readonly EnquiryStatus[] = [
  EnquiryStatus.OPEN,
  EnquiryStatus.IN_PROGRESS,
];

export const ELIGIBLE_LEAD_STATUS_SET: ReadonlySet<EnquiryStatus> = new Set(
  ELIGIBLE_LEAD_STATUSES
);

export const NON_EDITABLE_RESPONSE_STATUSES: ReadonlySet<ProviderResponseStatus> = new Set([
  ProviderResponseStatus.WITHDRAWN,
  ProviderResponseStatus.DECLINED,
]);

/**
 * Selects only non-sensitive Enquiry fields for provider lead views.
 * Excludes customerId and any customer PII or internal metadata.
 */
export const SAFE_LEAD_SELECT = {
  id: true,
  enquiryNumber: true,
  title: true,
  subject: true,
  serviceCategory: true,
  description: true,
  message: true,
  targetMarketplaces: true,
  budgetMin: true,
  budgetMax: true,
  currency: true,
  timeline: true,
  location: true,
  minProviderLevel: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      ProviderResponse: true,
    },
  },
} satisfies Prisma.EnquirySelect;

export type SafeLeadPayload = Prisma.EnquiryGetPayload<{
  select: typeof SAFE_LEAD_SELECT;
}>;

export function serializeLead(lead: SafeLeadPayload) {
  const { _count, budgetMin, budgetMax, ...rest } = lead;
  return {
    ...rest,
    budgetMin: decimalToNumber(budgetMin),
    budgetMax: decimalToNumber(budgetMax),
    responsesCount: _count.ProviderResponse,
  };
}

export function serializeProviderResponse<
  T extends {
    proposedBudget?: Prisma.Decimal | number | null;
  },
>(response: T) {
  return {
    ...response,
    proposedBudget: decimalToNumber(response.proposedBudget),
  };
}

/**
 * Validates that the authenticated PROVIDER user has an active account,
 * an onboarded ProviderProfile, APPROVED verification, and ACTIVE membership.
 */
export function resolveEligibleProviderProfile(user: AuthenticatedUser): {
  profile: ProviderProfile | null;
  error: NextResponse | null;
} {
  if (user.accountStatus !== AccountStatus.ACTIVE) {
    return {
      profile: null,
      error: NextResponse.json(
        {
          success: false,
          error: `Forbidden: Account status '${user.accountStatus}' cannot access provider leads or responses`,
        },
        { status: 403 }
      ),
    };
  }

  const profile = user.providerProfile;
  if (!profile) {
    return {
      profile: null,
      error: NextResponse.json(
        {
          success: false,
          error: "Forbidden: Provider profile not found. Complete provider onboarding first.",
        },
        { status: 403 }
      ),
    };
  }

  if (profile.verificationStatus !== VerificationStatus.APPROVED) {
    return {
      profile: null,
      error: NextResponse.json(
        {
          success: false,
          error: `Forbidden: Provider verification must be APPROVED (current: ${profile.verificationStatus})`,
        },
        { status: 403 }
      ),
    };
  }

  if (profile.membershipStatus !== MembershipStatus.ACTIVE) {
    return {
      profile: null,
      error: NextResponse.json(
        {
          success: false,
          error: `Forbidden: Provider membership must be ACTIVE (current: ${profile.membershipStatus})`,
        },
        { status: 403 }
      ),
    };
  }

  return { profile, error: null };
}

/**
 * Checks whether a provider profile is eligible to view or respond to a given enquiry.
 */
export function validateLeadEligibility(
  enquiry: {
    status: EnquiryStatus;
    serviceCategory: string;
    minProviderLevel: number;
  },
  profile: ProviderProfile
): NextResponse | null {
  if (enquiry.status === EnquiryStatus.DRAFT) {
    return NextResponse.json(
      { success: false, error: "Lead not found" },
      { status: 404 }
    );
  }

  if (!ELIGIBLE_LEAD_STATUS_SET.has(enquiry.status)) {
    return NextResponse.json(
      {
        success: false,
        error: `Enquiry is not open for provider leads (current status: ${enquiry.status})`,
      },
      { status: 400 }
    );
  }

  if (!profile.serviceCategories.includes(enquiry.serviceCategory)) {
    return NextResponse.json(
      {
        success: false,
        error: `Forbidden: Lead category '${enquiry.serviceCategory}' does not match your serviceCategories`,
      },
      { status: 403 }
    );
  }

  if (profile.verificationLevel < enquiry.minProviderLevel) {
    return NextResponse.json(
      {
        success: false,
        error: `Forbidden: Minimum provider verification level ${enquiry.minProviderLevel} is required (your level: ${profile.verificationLevel})`,
      },
      { status: 403 }
    );
  }

  return null;
}
