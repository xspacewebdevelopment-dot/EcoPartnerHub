import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth-guard";
import {
  resolveEligibleProviderProfile,
  SAFE_LEAD_SELECT,
  serializeLead,
  serializeProviderResponse,
  validateLeadEligibility,
} from "@/lib/provider";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

/**
 * GET /api/provider/leads/[id]
 * Returns non-sensitive details of an eligible lead for an authorized provider.
 */
export async function GET(req: NextRequest, context: RouteContext) {
  try {
    const auth = await authenticateRequest(req, [Role.PROVIDER]);
    if (auth.error) {
      return auth.error;
    }

    const { profile, error: providerError } = resolveEligibleProviderProfile(auth.user);
    if (providerError || !profile) {
      return providerError!;
    }

    const { id } = await context.params;

    const lead = await prisma.enquiry.findUnique({
      where: { id },
      select: {
        ...SAFE_LEAD_SELECT,
        ProviderResponse: {
          where: { providerId: profile.id },
          take: 1,
        },
      },
    });

    if (!lead) {
      return NextResponse.json(
        { success: false, error: "Lead not found" },
        { status: 404 }
      );
    }

    const eligibilityError = validateLeadEligibility(lead, profile);
    if (eligibilityError) {
      return eligibilityError;
    }

    const { ProviderResponse, ...safeLead } = lead;
    const myResponse = ProviderResponse[0] ?? null;

    return NextResponse.json(
      {
        success: true,
        lead: {
          ...serializeLead(safeLead),
          hasResponded: Boolean(myResponse),
          myResponse: myResponse ? serializeProviderResponse(myResponse) : null,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get provider lead detail error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
