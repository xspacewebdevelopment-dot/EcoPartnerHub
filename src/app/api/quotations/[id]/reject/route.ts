import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { QuotationStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth-guard";
import { MAX_LENGTHS, validateStringLength } from "@/lib/enquiry";
import { quotationStatusConflictResponse, serializeQuotation } from "@/lib/quotation";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

/**
 * POST /api/quotations/[id]/reject
 * Customer rejects a SENT quotation with an optional rejection reason and records
 * the rejection in EnquiryStatusHistory inside a Prisma transaction.
 */
export async function POST(req: NextRequest, context: RouteContext) {
  try {
    const auth = await authenticateRequest(req, [Role.CUSTOMER]);
    if (auth.error) {
      return auth.error;
    }

    const { id } = await context.params;

    let reason = "Rejected by customer";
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

    const existing = await prisma.quotation.findUnique({
      where: { id },
      include: {
        Enquiry: {
          select: {
            id: true,
            status: true,
          },
        },
      },
    });

    if (!existing) {
      return NextResponse.json(
        { success: false, error: "Quotation not found" },
        { status: 404 }
      );
    }

    if (existing.customerId !== auth.user.id) {
      return NextResponse.json(
        {
          success: false,
          error: "Forbidden: You are not authorized to reject another customer's quotation",
        },
        { status: 403 }
      );
    }

    if (existing.status === QuotationStatus.DRAFT) {
      return NextResponse.json(
        { success: false, error: "Quotation not found" },
        { status: 404 }
      );
    }

    if (existing.status !== QuotationStatus.SENT) {
      return NextResponse.json(
        {
          success: false,
          error: `Quotation cannot be rejected while in '${existing.status}' status`,
        },
        { status: 400 }
      );
    }

    const now = new Date();

    const updatedQuotation = await prisma.$transaction(async (tx) => {
      const updateResult = await tx.quotation.updateMany({
        where: {
          id,
          customerId: auth.user.id,
          status: QuotationStatus.SENT,
        },
        data: {
          status: QuotationStatus.REJECTED,
          rejectedAt: now,
          rejectionReason: reason,
          updatedAt: now,
        },
      });

      if (updateResult.count === 0) {
        return null;
      }

      await tx.enquiryStatusHistory.create({
        data: {
          id: crypto.randomUUID(),
          enquiryId: existing.enquiryId,
          previousStatus: existing.Enquiry.status,
          newStatus: existing.Enquiry.status,
          changedBy: auth.user.id,
          changeReason: `Customer rejected quotation ${existing.quotationNumber}: ${reason}`,
          timestamp: now,
        },
      });

      return tx.quotation.findUnique({ where: { id } });
    });

    if (!updatedQuotation) {
      return quotationStatusConflictResponse();
    }

    return NextResponse.json(
      {
        success: true,
        message: "Quotation rejected successfully",
        quotation: serializeQuotation(updatedQuotation),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Reject quotation error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
