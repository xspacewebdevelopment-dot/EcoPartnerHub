import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  EnquiryStatus,
  Prisma,
  ProviderResponseStatus,
  QuotationStatus,
  Role,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth-guard";
import {
  MAX_LENGTHS,
  parseBudgetField,
  parseCurrencyCode,
  parseJsonObjectBody,
  validateStringLength,
} from "@/lib/enquiry";
import { resolveEligibleProviderProfile } from "@/lib/provider";
import {
  calculateQuotationTotals,
  EDITABLE_QUOTATION_STATUSES,
  parseQuotationItems,
  parseTaxRate,
  PROVIDER_UPDATE_QUOTATION_STATUSES,
  QUOTABLE_ENQUIRY_STATUSES,
  quotationStatusConflictResponse,
  serializeQuotation,
  TransactionConflictError,
} from "@/lib/quotation";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

/**
 * GET /api/quotations/[id]
 * Retrieves quotation details if owned by the requesting CUSTOMER (published only) or PROVIDER.
 */
export async function GET(req: NextRequest, context: RouteContext) {
  try {
    const auth = await authenticateRequest(req, [Role.CUSTOMER, Role.PROVIDER]);
    if (auth.error) {
      return auth.error;
    }

    const { id } = await context.params;

    const quotation = await prisma.quotation.findUnique({
      where: { id },
      include: {
        Enquiry: {
          select: {
            id: true,
            enquiryNumber: true,
            title: true,
            serviceCategory: true,
            status: true,
          },
        },
        ProviderProfile: {
          select: {
            id: true,
            displayName: true,
            legalName: true,
            verificationLevel: true,
            verificationStatus: true,
          },
        },
        ProjectOrder: true,
      },
    });

    if (!quotation) {
      return NextResponse.json(
        { success: false, error: "Quotation not found" },
        { status: 404 }
      );
    }

    if (auth.user.role === Role.CUSTOMER) {
      if (quotation.customerId !== auth.user.id) {
        return NextResponse.json(
          {
            success: false,
            error: "Forbidden: You are not authorized to view this quotation",
          },
          { status: 403 }
        );
      }
      if (quotation.status === QuotationStatus.DRAFT) {
        return NextResponse.json(
          { success: false, error: "Quotation not found" },
          { status: 404 }
        );
      }
    } else {
      const profile = auth.user.providerProfile;
      if (!profile || quotation.providerId !== profile.id) {
        return NextResponse.json(
          {
            success: false,
            error: "Forbidden: You are not authorized to view another provider's quotation",
          },
          { status: 403 }
        );
      }
    }

    return NextResponse.json(
      {
        success: true,
        quotation: serializeQuotation(quotation),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get quotation details error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

async function handleUpdateQuotation(req: NextRequest, context: RouteContext) {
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

    if (existing.providerId !== profile.id) {
      return NextResponse.json(
        {
          success: false,
          error: "Forbidden: You can only update your own quotation",
        },
        { status: 403 }
      );
    }

    if (!EDITABLE_QUOTATION_STATUSES.has(existing.status)) {
      return NextResponse.json(
        {
          success: false,
          error: `Quotation cannot be updated while in '${existing.status}' status`,
        },
        { status: 400 }
      );
    }

    const { body, error: bodyError } = await parseJsonObjectBody(req);
    if (bodyError || !body) {
      return bodyError!;
    }

    if (
      body.enquiryId !== undefined ||
      body.providerId !== undefined ||
      body.customerId !== undefined ||
      body.quotationNumber !== undefined
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "enquiryId, providerId, customerId, and quotationNumber cannot be modified",
        },
        { status: 400 }
      );
    }

    const updateData: Prisma.QuotationUpdateManyMutationInput = {};
    let hasUpdates = false;
    let recalculateTotals = false;

    if (body.title !== undefined) {
      if (typeof body.title !== "string" || !body.title.trim()) {
        return NextResponse.json(
          { success: false, error: "title must be a non-empty string" },
          { status: 400 }
        );
      }
      const trimmedTitle = body.title.trim();
      const titleErr = validateStringLength(trimmedTitle, "title", MAX_LENGTHS.TITLE);
      if (titleErr) {
        return NextResponse.json({ success: false, error: titleErr }, { status: 400 });
      }
      updateData.title = trimmedTitle;
      hasUpdates = true;
    }

    if (body.scopeOfWork !== undefined) {
      if (typeof body.scopeOfWork !== "string" || !body.scopeOfWork.trim()) {
        return NextResponse.json(
          { success: false, error: "scopeOfWork must be a non-empty string" },
          { status: 400 }
        );
      }
      const trimmedScope = body.scopeOfWork.trim();
      const scopeErr = validateStringLength(trimmedScope, "scopeOfWork", MAX_LENGTHS.SCOPE);
      if (scopeErr) {
        return NextResponse.json({ success: false, error: scopeErr }, { status: 400 });
      }
      updateData.scopeOfWork = trimmedScope;
      hasUpdates = true;
    }

    let nextSubtotal = existing.subtotal;
    if (body.items !== undefined) {
      const itemsResult = parseQuotationItems(body.items);
      if (itemsResult.error) {
        return NextResponse.json({ success: false, error: itemsResult.error }, { status: 400 });
      }
      updateData.items = itemsResult.items as unknown as Prisma.InputJsonValue;
      nextSubtotal = itemsResult.subtotal;
      hasUpdates = true;
      recalculateTotals = true;
    }

    let nextTaxRate = existing.taxRate;
    if (body.taxRate !== undefined) {
      const taxRateResult = parseTaxRate(body.taxRate);
      if (taxRateResult.error) {
        return NextResponse.json({ success: false, error: taxRateResult.error }, { status: 400 });
      }
      nextTaxRate = taxRateResult.value;
      hasUpdates = true;
      recalculateTotals = true;
    }

    let nextDiscount = existing.discountAmount;
    if (body.discountAmount !== undefined) {
      const discountResult = parseBudgetField(body.discountAmount, "discountAmount");
      if (discountResult.error) {
        return NextResponse.json(
          { success: false, error: discountResult.error },
          { status: 400 }
        );
      }
      nextDiscount = discountResult.value ?? new Prisma.Decimal(0);
      hasUpdates = true;
      recalculateTotals = true;
    }

    if (recalculateTotals) {
      const totals = calculateQuotationTotals({
        subtotal: nextSubtotal,
        taxRate: nextTaxRate,
        discountAmount: nextDiscount,
      });
      if (totals.error) {
        return NextResponse.json({ success: false, error: totals.error }, { status: 400 });
      }
      updateData.subtotal = totals.subtotal;
      updateData.taxRate = totals.taxRate;
      updateData.taxAmount = totals.taxAmount;
      updateData.discountAmount = totals.discountAmount;
      updateData.totalAmount = totals.totalAmount;
    }

    if (body.currency !== undefined) {
      const currencyResult = parseCurrencyCode(body.currency);
      if (currencyResult.error) {
        return NextResponse.json({ success: false, error: currencyResult.error }, { status: 400 });
      }
      updateData.currency = currencyResult.value;
      hasUpdates = true;
    }

    if (body.validUntil !== undefined) {
      if (body.validUntil === null || body.validUntil === "") {
        updateData.validUntil = null;
      } else if (typeof body.validUntil === "string") {
        const parsedDate = new Date(body.validUntil);
        if (Number.isNaN(parsedDate.getTime()) || parsedDate <= new Date()) {
          return NextResponse.json(
            { success: false, error: "validUntil must be a valid future ISO date string" },
            { status: 400 }
          );
        }
        updateData.validUntil = parsedDate;
      } else {
        return NextResponse.json(
          { success: false, error: "validUntil must be an ISO date string or null" },
          { status: 400 }
        );
      }
      hasUpdates = true;
    }

    if (body.paymentTerms !== undefined) {
      if (body.paymentTerms !== null && typeof body.paymentTerms !== "string") {
        return NextResponse.json(
          { success: false, error: "paymentTerms must be a string or null" },
          { status: 400 }
        );
      }
      const trimmedPaymentTerms =
        typeof body.paymentTerms === "string" ? body.paymentTerms.trim() || null : null;
      if (trimmedPaymentTerms) {
        const err = validateStringLength(
          trimmedPaymentTerms,
          "paymentTerms",
          MAX_LENGTHS.PAYMENT_TERMS
        );
        if (err) {
          return NextResponse.json({ success: false, error: err }, { status: 400 });
        }
      }
      updateData.paymentTerms = trimmedPaymentTerms;
      hasUpdates = true;
    }

    if (body.termsAndConditions !== undefined) {
      if (body.termsAndConditions !== null && typeof body.termsAndConditions !== "string") {
        return NextResponse.json(
          { success: false, error: "termsAndConditions must be a string or null" },
          { status: 400 }
        );
      }
      const trimmedTerms =
        typeof body.termsAndConditions === "string"
          ? body.termsAndConditions.trim() || null
          : null;
      if (trimmedTerms) {
        const err = validateStringLength(trimmedTerms, "termsAndConditions", MAX_LENGTHS.TERMS);
        if (err) {
          return NextResponse.json({ success: false, error: err }, { status: 400 });
        }
      }
      updateData.termsAndConditions = trimmedTerms;
      hasUpdates = true;
    }

    let nextStatus: QuotationStatus | undefined;
    if (body.status !== undefined) {
      if (
        typeof body.status !== "string" ||
        !PROVIDER_UPDATE_QUOTATION_STATUSES.has(body.status as QuotationStatus)
      ) {
        return NextResponse.json(
          {
            success: false,
            error: "Providers can only set quotation status to DRAFT, SENT, or WITHDRAWN",
          },
          { status: 400 }
        );
      }
      const requestedStatus = body.status as QuotationStatus;
      if (existing.status === QuotationStatus.SENT && requestedStatus === QuotationStatus.DRAFT) {
        return NextResponse.json(
          {
            success: false,
            error: "Cannot revert a SENT quotation back to DRAFT",
          },
          { status: 400 }
        );
      }
      nextStatus = requestedStatus;
      updateData.status = requestedStatus;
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

    const publishingDraft =
      existing.status === QuotationStatus.DRAFT && nextStatus === QuotationStatus.SENT;

    if (publishingDraft && !QUOTABLE_ENQUIRY_STATUSES.has(existing.Enquiry.status)) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot publish quotation while enquiry is in '${existing.Enquiry.status}' status`,
        },
        { status: 400 }
      );
    }

    const updatedQuotation = await prisma.$transaction(async (tx) => {
      if (publishingDraft) {
        const freshEnquiry = await tx.enquiry.findUnique({
          where: { id: existing.enquiryId },
          select: { id: true, status: true },
        });

        if (!freshEnquiry || !QUOTABLE_ENQUIRY_STATUSES.has(freshEnquiry.status)) {
          throw new TransactionConflictError(
            "Conflict: Enquiry is no longer open for quotation publishing"
          );
        }

        const duplicateSentOrAccepted = await tx.quotation.findFirst({
          where: {
            id: { not: id },
            enquiryId: existing.enquiryId,
            providerId: profile.id,
            status: { in: [QuotationStatus.SENT, QuotationStatus.ACCEPTED] },
          },
          select: { id: true, status: true },
        });

        if (duplicateSentOrAccepted) {
          throw new TransactionConflictError(
            `Conflict: You already have an active ${duplicateSentOrAccepted.status} quotation for this enquiry`
          );
        }

        const updateResult = await tx.quotation.updateMany({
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

        if (freshEnquiry.status !== EnquiryStatus.QUOTED) {
          const enqUpdate = await tx.enquiry.updateMany({
            where: {
              id: existing.enquiryId,
              status: freshEnquiry.status,
            },
            data: {
              status: EnquiryStatus.QUOTED,
              updatedAt: now,
            },
          });

          if (enqUpdate.count === 0) {
            throw new TransactionConflictError(
              "Conflict: Enquiry status changed concurrently while sending quotation"
            );
          }

          await tx.enquiryStatusHistory.create({
            data: {
              id: crypto.randomUUID(),
              enquiryId: existing.enquiryId,
              previousStatus: freshEnquiry.status,
              newStatus: EnquiryStatus.QUOTED,
              changedBy: auth.user.id,
              changeReason: `Quotation ${existing.quotationNumber} sent to customer`,
              timestamp: now,
            },
          });
        }

        await tx.providerResponse.updateMany({
          where: {
            enquiryId: existing.enquiryId,
            providerId: profile.id,
            status: {
              in: [
                ProviderResponseStatus.SUBMITTED,
                ProviderResponseStatus.UNDER_REVIEW,
                ProviderResponseStatus.SHORTLISTED,
              ],
            },
          },
          data: {
            status: ProviderResponseStatus.QUOTED,
            updatedAt: now,
          },
        });
      } else {
        const updateResult = await tx.quotation.updateMany({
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
      }

      return tx.quotation.findUnique({ where: { id } });
    });

    if (!updatedQuotation) {
      return quotationStatusConflictResponse();
    }

    return NextResponse.json(
      {
        success: true,
        message: "Quotation updated successfully",
        quotation: serializeQuotation(updatedQuotation),
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof TransactionConflictError) {
      return quotationStatusConflictResponse(error.message);
    }
    console.error("Update quotation error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest, context: RouteContext) {
  return handleUpdateQuotation(req, context);
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  return handleUpdateQuotation(req, context);
}
