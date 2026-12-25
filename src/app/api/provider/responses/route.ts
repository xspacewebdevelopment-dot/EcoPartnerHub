import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { Prisma, ProviderResponseStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth-guard";
import { parseBudgetField, parseJsonObjectBody } from "@/lib/enquiry";
import {
  ELIGIBLE_LEAD_STATUS_SET,
  resolveEligibleProviderProfile,
  serializeProviderResponse,
  validateLeadEligibility,
} from "@/lib/provider";

export const dynamic = "force-dynamic";

/**
 * POST /api/provider/responses
 * Submits an initial response (SUBMITTED) for an eligible enquiry on behalf of the
 * authenticated provider's ProviderProfile, preventing duplicates with HTTP 409.
 */
export async function POST(req: NextRequest) {
  try {
    const auth = await authenticateRequest(req, [Role.PROVIDER]);
    if (auth.error) {
      return auth.error;
    }

    const { profile, error: providerError } = resolveEligibleProviderProfile(auth.user);
    if (providerError || !profile) {
      return providerError!;
    }

    const { body, error: bodyError } = await parseJsonObjectBody(req);
    if (bodyError || !body) {
      return bodyError!;
    }

    const enquiryId = typeof body.enquiryId === "string" ? body.enquiryId.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!enquiryId || !message) {
      return NextResponse.json(
        { success: false, error: "enquiryId and message are required" },
        { status: 400 }
      );
    }

    const budgetResult = parseBudgetField(body.proposedBudget, "proposedBudget");
    if (budgetResult.error) {
      return NextResponse.json(
        { success: false, error: budgetResult.error },
        { status: 400 }
      );
    }

    let estimatedDuration: string | null = null;
    if (body.estimatedDuration !== undefined && body.estimatedDuration !== null) {
      if (typeof body.estimatedDuration !== "string") {
        return NextResponse.json(
          { success: false, error: "estimatedDuration must be a string or null" },
          { status: 400 }
        );
      }
      estimatedDuration = body.estimatedDuration.trim() || null;
    }

    const txResult = await prisma.$transaction(async (tx) => {
      const enquiry = await tx.enquiry.findUnique({
        where: { id: enquiryId },
        select: {
          id: true,
          status: true,
          serviceCategory: true,
          minProviderLevel: true,
        },
      });

      if (!enquiry) {
        return {
          response: null,
          error: NextResponse.json(
            { success: false, error: "Enquiry not found" },
            { status: 404 }
          ),
        };
      }

      const eligibilityError = validateLeadEligibility(enquiry, profile);
      if (eligibilityError) {
        return { response: null, error: eligibilityError };
      }

      const existing = await tx.providerResponse.findUnique({
        where: {
          enquiryId_providerId: {
            enquiryId,
            providerId: profile.id,
          },
        },
      });

      if (existing) {
        return {
          response: null,
          error: NextResponse.json(
            {
              success: false,
              error: "Conflict: You have already submitted a response for this enquiry",
            },
            { status: 409 }
          ),
        };
      }

      if (!ELIGIBLE_LEAD_STATUS_SET.has(enquiry.status)) {
        return {
          response: null,
          error: NextResponse.json(
            { success: false, error: "Enquiry is no longer open for responses" },
            { status: 409 }
          ),
        };
      }

      const now = new Date();
      const created = await tx.providerResponse.create({
        data: {
          id: crypto.randomUUID(),
          enquiryId,
          providerId: profile.id,
          message,
          proposedBudget: budgetResult.value,
          estimatedDuration,
          status: ProviderResponseStatus.SUBMITTED,
          createdAt: now,
          updatedAt: now,
        },
      });

      return { response: created, error: null };
    });

    if (txResult.error || !txResult.response) {
      return txResult.error!;
    }

    return NextResponse.json(
      {
        success: true,
        message: "Provider response submitted successfully",
        response: serializeProviderResponse(txResult.response),
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json(
        {
          success: false,
          error: "Conflict: You have already submitted a response for this enquiry",
        },
        { status: 409 }
      );
    }

    console.error("Submit provider response error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
