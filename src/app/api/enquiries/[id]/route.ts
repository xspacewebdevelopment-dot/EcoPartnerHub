import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { EnquiryStatus, Prisma, QuotationStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth-guard";
import {
  CUSTOMER_CREATE_STATUSES,
  EDITABLE_ENQUIRY_STATUSES,
  enquiryNotFoundResponse,
  findOwnedEnquiry,
  MAX_LENGTHS,
  ownershipForbiddenResponse,
  parseBudgetField,
  parseCurrencyCode,
  parseJsonObjectBody,
  parseMinProviderLevel,
  parseStringArray,
  serializeEnquiry,
  statusConflictResponse,
  validateStringLength,
} from "@/lib/enquiry";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

/**
 * GET /api/enquiries/[id]
 * Retrieves full enquiry details for an enquiry owned by the authenticated customer.
 */
export async function GET(req: NextRequest, context: RouteContext) {
  try {
    const auth = await authenticateRequest(req, [Role.CUSTOMER]);
    if (auth.error) {
      return auth.error;
    }

    const { id } = await context.params;

    const enquiry = await prisma.enquiry.findUnique({
      where: { id },
      include: {
        EnquiryStatusHistory: {
          orderBy: { timestamp: "desc" },
        },
        _count: {
          select: {
            ProviderResponse: true,
            Quotation: {
              where: { status: { not: QuotationStatus.DRAFT } },
            },
            ProjectOrder: true,
          },
        },
      },
    });

    if (!enquiry) {
      return enquiryNotFoundResponse();
    }

    if (enquiry.customerId !== auth.user.id) {
      return ownershipForbiddenResponse();
    }

    return NextResponse.json(
      {
        success: true,
        enquiry: serializeEnquiry(enquiry),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get enquiry detail error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/enquiries/[id]
 * Updates editable enquiry fields when owned by the logged-in customer and status permits editing.
 */
export async function PATCH(req: NextRequest, context: RouteContext) {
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

    if (!EDITABLE_ENQUIRY_STATUSES.has(existing.status)) {
      return NextResponse.json(
        {
          success: false,
          error: `Enquiry cannot be edited while in '${existing.status}' status`,
        },
        { status: 400 }
      );
    }

    const { body, error: bodyError } = await parseJsonObjectBody(req);
    if (bodyError || !body) {
      return bodyError!;
    }

    const updateData: Prisma.EnquiryUpdateManyMutationInput = {};
    let hasUpdates = false;

    if (body.title !== undefined) {
      if (typeof body.title !== "string" || !body.title.trim()) {
        return NextResponse.json(
          { success: false, error: "title must be a non-empty string" },
          { status: 400 }
        );
      }
      const trimmedTitle = body.title.trim();
      const err = validateStringLength(trimmedTitle, "title", MAX_LENGTHS.TITLE);
      if (err) {
        return NextResponse.json({ success: false, error: err }, { status: 400 });
      }
      updateData.title = trimmedTitle;
      hasUpdates = true;
    }

    if (body.subject !== undefined) {
      if (body.subject !== null && typeof body.subject !== "string") {
        return NextResponse.json(
          { success: false, error: "subject must be a string or null" },
          { status: 400 }
        );
      }
      const trimmedSubject = typeof body.subject === "string" ? body.subject.trim() || null : null;
      if (trimmedSubject) {
        const err = validateStringLength(trimmedSubject, "subject", MAX_LENGTHS.TITLE);
        if (err) {
          return NextResponse.json({ success: false, error: err }, { status: 400 });
        }
      }
      updateData.subject = trimmedSubject;
      hasUpdates = true;
    }

    if (body.serviceCategory !== undefined) {
      if (typeof body.serviceCategory !== "string" || !body.serviceCategory.trim()) {
        return NextResponse.json(
          { success: false, error: "serviceCategory must be a non-empty string" },
          { status: 400 }
        );
      }
      const trimmedCat = body.serviceCategory.trim();
      const err = validateStringLength(trimmedCat, "serviceCategory", MAX_LENGTHS.CATEGORY);
      if (err) {
        return NextResponse.json({ success: false, error: err }, { status: 400 });
      }
      updateData.serviceCategory = trimmedCat;
      hasUpdates = true;
    }

    if (body.description !== undefined) {
      if (typeof body.description !== "string" || !body.description.trim()) {
        return NextResponse.json(
          { success: false, error: "description must be a non-empty string" },
          { status: 400 }
        );
      }
      const trimmedDesc = body.description.trim();
      const err = validateStringLength(trimmedDesc, "description", MAX_LENGTHS.DESCRIPTION);
      if (err) {
        return NextResponse.json({ success: false, error: err }, { status: 400 });
      }
      updateData.description = trimmedDesc;
      hasUpdates = true;
    }

    if (body.message !== undefined) {
      if (body.message !== null && typeof body.message !== "string") {
        return NextResponse.json(
          { success: false, error: "message must be a string or null" },
          { status: 400 }
        );
      }
      const trimmedMsg = typeof body.message === "string" ? body.message.trim() || null : null;
      if (trimmedMsg) {
        const err = validateStringLength(trimmedMsg, "message", MAX_LENGTHS.DESCRIPTION);
        if (err) {
          return NextResponse.json({ success: false, error: err }, { status: 400 });
        }
      }
      updateData.message = trimmedMsg;
      hasUpdates = true;
    }

    const marketplacesResult = parseStringArray(body.targetMarketplaces, "targetMarketplaces");
    if (marketplacesResult.error) {
      return NextResponse.json(
        { success: false, error: marketplacesResult.error },
        { status: 400 }
      );
    }
    if (marketplacesResult.provided) {
      updateData.targetMarketplaces = marketplacesResult.value;
      hasUpdates = true;
    }

    const budgetMinResult = parseBudgetField(body.budgetMin, "budgetMin");
    if (budgetMinResult.error) {
      return NextResponse.json({ success: false, error: budgetMinResult.error }, { status: 400 });
    }
    if (budgetMinResult.provided) {
      updateData.budgetMin = budgetMinResult.value;
      hasUpdates = true;
    }

    const budgetMaxResult = parseBudgetField(body.budgetMax, "budgetMax");
    if (budgetMaxResult.error) {
      return NextResponse.json({ success: false, error: budgetMaxResult.error }, { status: 400 });
    }
    if (budgetMaxResult.provided) {
      updateData.budgetMax = budgetMaxResult.value;
      hasUpdates = true;
    }

    const effectiveBudgetMin = budgetMinResult.provided ? budgetMinResult.value : existing.budgetMin;
    const effectiveBudgetMax = budgetMaxResult.provided ? budgetMaxResult.value : existing.budgetMax;
    if (effectiveBudgetMin && effectiveBudgetMax && effectiveBudgetMin.gt(effectiveBudgetMax)) {
      return NextResponse.json(
        { success: false, error: "budgetMin cannot be greater than budgetMax" },
        { status: 400 }
      );
    }

    if (body.currency !== undefined) {
      const currencyResult = parseCurrencyCode(body.currency);
      if (currencyResult.error) {
        return NextResponse.json({ success: false, error: currencyResult.error }, { status: 400 });
      }
      updateData.currency = currencyResult.value;
      hasUpdates = true;
    }

    if (body.timeline !== undefined) {
      if (body.timeline !== null && typeof body.timeline !== "string") {
        return NextResponse.json(
          { success: false, error: "timeline must be a string or null" },
          { status: 400 }
        );
      }
      updateData.timeline = typeof body.timeline === "string" ? body.timeline.trim() || null : null;
      hasUpdates = true;
    }

    if (body.location !== undefined) {
      if (body.location !== null && typeof body.location !== "string") {
        return NextResponse.json(
          { success: false, error: "location must be a string or null" },
          { status: 400 }
        );
      }
      updateData.location = typeof body.location === "string" ? body.location.trim() || null : null;
      hasUpdates = true;
    }

    const levelResult = parseMinProviderLevel(body.minProviderLevel);
    if (levelResult.error) {
      return NextResponse.json({ success: false, error: levelResult.error }, { status: 400 });
    }
    if (levelResult.provided) {
      updateData.minProviderLevel = levelResult.value;
      hasUpdates = true;
    }

    if (body.metadata !== undefined) {
      if (
        body.metadata !== null &&
        (typeof body.metadata !== "object" || Array.isArray(body.metadata))
      ) {
        return NextResponse.json(
          { success: false, error: "metadata must be a JSON object or null" },
          { status: 400 }
        );
      }
      updateData.metadata =
        body.metadata === null ? Prisma.JsonNull : (body.metadata as Prisma.InputJsonValue);
      hasUpdates = true;
    }

    let nextStatus: EnquiryStatus | undefined;
    if (body.status !== undefined) {
      if (
        typeof body.status !== "string" ||
        !CUSTOMER_CREATE_STATUSES.has(body.status as EnquiryStatus)
      ) {
        return NextResponse.json(
          {
            success: false,
            error:
              "Customers can only set enquiry status to DRAFT or OPEN via update; use /cancel to cancel",
          },
          { status: 400 }
        );
      }
      nextStatus = body.status as EnquiryStatus;
      updateData.status = nextStatus;
      hasUpdates = true;
    }

    if (!hasUpdates) {
      return NextResponse.json(
        { success: false, error: "At least one valid updatable field must be provided" },
        { status: 400 }
      );
    }

    const now = new Date();
    updateData.updatedAt = now;

    const statusChanged = nextStatus !== undefined && nextStatus !== existing.status;

    const updatedEnquiry = await prisma.$transaction(async (tx) => {
      const updateResult = await tx.enquiry.updateMany({
        where: {
          id,
          customerId: auth.user.id,
          status: existing.status,
        },
        data: updateData,
      });

      if (updateResult.count === 0) {
        return null;
      }

      if (statusChanged && nextStatus) {
        await tx.enquiryStatusHistory.create({
          data: {
            id: crypto.randomUUID(),
            enquiryId: id,
            previousStatus: existing.status,
            newStatus: nextStatus,
            changedBy: auth.user.id,
            changeReason:
              typeof body.changeReason === "string" && body.changeReason.trim()
                ? body.changeReason.trim()
                : `Enquiry status updated from ${existing.status} to ${nextStatus}`,
            timestamp: now,
          },
        });
      }

      return tx.enquiry.findUnique({ where: { id } });
    });

    if (!updatedEnquiry) {
      return statusConflictResponse();
    }

    return NextResponse.json(
      {
        success: true,
        message: "Enquiry updated successfully",
        enquiry: serializeEnquiry(updatedEnquiry),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update enquiry error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
