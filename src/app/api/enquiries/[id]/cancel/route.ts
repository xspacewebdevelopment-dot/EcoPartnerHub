import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { EnquiryStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth-guard";
import {
  CANCELLABLE_ENQUIRY_STATUSES,
  findOwnedEnquiry,
  MAX_LENGTHS,
  serializeEnquiry,
  statusConflictResponse,
  validateStringLength,
} from "@/lib/enquiry";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

/**
 * POST /api/enquiries/[id]/cancel
 * Cancels a customer's enquiry if its current status allows cancellation,
 * and records the transition in EnquiryStatusHistory inside a transaction.
 */
export async function POST(req: NextRequest, context: RouteContext) {
  try {
    const auth = await authenticateRequest(req, [Role.CUSTOMER]);
    if (auth.error) {
      return auth.error;
    }

    const { id } = await context.params;
    const { enquiry: existing, error: ownershipError } = await findOwnedEnquiry(id, auth.user.id);
    if (ownershipError || !existing) {
      return ownershipError!;
    }

    if (!CANCELLABLE_ENQUIRY_STATUSES.has(existing.status)) {
      return NextResponse.json(
        {
          success: false,
          error: `Enquiry cannot be cancelled while in '${existing.status}' status`,
        },
        { status: 400 }
      );
    }

    let reason = "Cancelled by customer";
    const rawBody = await req.text();
    if (rawBody.trim().length > 0) {
      let parsed: unknown;
      try {
        parsed = JSON.parse(rawBody);
      } catch {
        return NextResponse.json(
          { success: false, error: "Invalid JSON request body" },
          { status: 400 }
        );
      }

      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return NextResponse.json(
          { success: false, error: "Request body must be a JSON object" },
          { status: 400 }
        );
      }

      const bodyReason = (parsed as Record<string, unknown>).reason;
      if (bodyReason !== undefined) {
        if (typeof bodyReason !== "string") {
          return NextResponse.json(
            { success: false, error: "reason must be a string" },
            { status: 400 }
          );
        }
        if (bodyReason.trim()) {
          const trimmedReason = bodyReason.trim();
          const reasonErr = validateStringLength(trimmedReason, "reason", MAX_LENGTHS.REASON);
          if (reasonErr) {
            return NextResponse.json({ success: false, error: reasonErr }, { status: 400 });
          }
          reason = trimmedReason;
        }
      }
    }

    const now = new Date();
    const cancelledEnquiry = await prisma.$transaction(async (tx) => {
      const updateResult = await tx.enquiry.updateMany({
        where: {
          id,
          customerId: auth.user.id,
          status: existing.status,
        },
        data: {
          status: EnquiryStatus.CANCELLED,
          updatedAt: now,
        },
      });

      if (updateResult.count === 0) {
        return null;
      }

      await tx.enquiryStatusHistory.create({
        data: {
          id: crypto.randomUUID(),
          enquiryId: id,
          previousStatus: existing.status,
          newStatus: EnquiryStatus.CANCELLED,
          changedBy: auth.user.id,
          changeReason: reason,
          timestamp: now,
        },
      });

      return tx.enquiry.findUnique({ where: { id } });
    });

    if (!cancelledEnquiry) {
      return statusConflictResponse();
    }

    return NextResponse.json(
      {
        success: true,
        message: "Enquiry cancelled successfully",
        enquiry: serializeEnquiry(cancelledEnquiry),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Cancel enquiry error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
