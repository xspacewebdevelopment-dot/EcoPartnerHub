import { NextRequest, NextResponse } from "next/server";
import { Prisma, ProviderResponseStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth-guard";
import { parseBudgetField, parseJsonObjectBody } from "@/lib/enquiry";
import {
  NON_EDITABLE_RESPONSE_STATUSES,
  resolveEligibleProviderProfile,
  serializeProviderResponse,
} from "@/lib/provider";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

/**
 * PATCH /api/provider/responses/[id]
 * Updates editable fields or withdraws a provider's own response when status permits.
 */
export async function PATCH(req: NextRequest, context: RouteContext) {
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

    const existing = await prisma.providerResponse.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Provider response not found" },
        { status: 404 }
      );
    }

    if (existing.providerId !== profile.id) {
      return NextResponse.json(
        {
          success: false,
          error: "Forbidden: You can only update your own provider response",
        },
        { status: 403 }
      );
    }

    if (NON_EDITABLE_RESPONSE_STATUSES.has(existing.status)) {
      return NextResponse.json(
        {
          success: false,
          error: `Provider response cannot be updated while in '${existing.status}' status`,
        },
        { status: 400 }
      );
    }

    const { body, error: bodyError } = await parseJsonObjectBody(req);
    if (bodyError || !body) {
      return bodyError!;
    }

    if (body.enquiryId !== undefined || body.providerId !== undefined) {
      return NextResponse.json(
        {
          success: false,
          error: "enquiryId and providerId cannot be modified",
        },
        { status: 400 }
      );
    }

    const updateData: Prisma.ProviderResponseUpdateManyMutationInput = {};
    let hasUpdates = false;

    if (body.message !== undefined) {
      if (typeof body.message !== "string" || !body.message.trim()) {
        return NextResponse.json(
          { success: false, error: "message must be a non-empty string" },
          { status: 400 }
        );
      }
      updateData.message = body.message.trim();
      hasUpdates = true;
    }

    const budgetResult = parseBudgetField(body.proposedBudget, "proposedBudget");
    if (budgetResult.error) {
      return NextResponse.json(
        { success: false, error: budgetResult.error },
        { status: 400 }
      );
    }
    if (budgetResult.provided) {
      updateData.proposedBudget = budgetResult.value;
      hasUpdates = true;
    }

    if (body.estimatedDuration !== undefined) {
      if (body.estimatedDuration !== null && typeof body.estimatedDuration !== "string") {
        return NextResponse.json(
          { success: false, error: "estimatedDuration must be a string or null" },
          { status: 400 }
        );
      }
      updateData.estimatedDuration =
        typeof body.estimatedDuration === "string"
          ? body.estimatedDuration.trim() || null
          : null;
      hasUpdates = true;
    }

    if (body.status !== undefined) {
      if (
        typeof body.status !== "string" ||
        !Object.values(ProviderResponseStatus).includes(body.status as ProviderResponseStatus)
      ) {
        return NextResponse.json(
          {
            success: false,
            error: `Invalid status. Allowed enum values: [${Object.values(
              ProviderResponseStatus
            ).join(", ")}]`,
          },
          { status: 400 }
        );
      }

      const requestedStatus = body.status as ProviderResponseStatus;
      const isAllowedProviderStatus =
        requestedStatus === ProviderResponseStatus.WITHDRAWN ||
        requestedStatus === existing.status;

      if (!isAllowedProviderStatus) {
        return NextResponse.json(
          {
            success: false,
            error: `Providers can only transition response status to WITHDRAWN (or keep '${existing.status}')`,
          },
          { status: 400 }
        );
      }

      updateData.status = requestedStatus;
      hasUpdates = true;
    }

    if (!hasUpdates) {
      return NextResponse.json(
        { success: false, error: "At least one valid updatable field must be provided" },
        { status: 400 }
      );
    }

    updateData.updatedAt = new Date();

    const updatedResponse = await prisma.$transaction(async (tx) => {
      const updateResult = await tx.providerResponse.updateMany({
        where: {
          id,
          providerId: profile.id,
          status: existing.status,
        },
        data: updateData,
      });

      if (updateResult.count === 0) {
        return null;
      }

      return tx.providerResponse.findUnique({
        where: { id },
      });
    });

    if (!updatedResponse) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Conflict: Provider response status was modified concurrently. Please refresh and try again.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Provider response updated successfully",
        response: serializeProviderResponse(updatedResponse),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update provider response error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
