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
import { parsePaginationParams } from "@/lib/customer";
import { resolveEligibleProviderProfile, validateLeadEligibility } from "@/lib/provider";
import {
  calculateQuotationTotals,
  generateQuotationNumber,
  parseQuotationItems,
  parseTaxRate,
  PROVIDER_CREATE_QUOTATION_STATUSES,
  QUOTABLE_ENQUIRY_STATUSES,
  serializeQuotation,
} from "@/lib/quotation";

export const dynamic = "force-dynamic";

/**
 * POST /api/quotations
 * Provider creates a commercial quotation for an eligible enquiry.
 * Derives providerId strictly from auth.user.providerProfile.id and customerId from the enquiry.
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
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const scopeOfWork =
      typeof body.scopeOfWork === "string" && body.scopeOfWork.trim()
        ? body.scopeOfWork.trim()
        : body.scopeOfWork === undefined
          ? "Standard scope of services as discussed."
          : "";

    if (!enquiryId || !title) {
      return NextResponse.json(
        { success: false, error: "enquiryId and title are required" },
        { status: 400 }
      );
    }

    if (!scopeOfWork) {
      return NextResponse.json(
        { success: false, error: "scopeOfWork must be a non-empty string" },
        { status: 400 }
      );
    }

    const titleErr = validateStringLength(title, "title", MAX_LENGTHS.TITLE);
    if (titleErr) {
      return NextResponse.json({ success: false, error: titleErr }, { status: 400 });
    }

    const scopeErr = validateStringLength(scopeOfWork, "scopeOfWork", MAX_LENGTHS.SCOPE);
    if (scopeErr) {
      return NextResponse.json({ success: false, error: scopeErr }, { status: 400 });
    }

    const itemsResult = parseQuotationItems(body.items);
    if (itemsResult.error) {
      return NextResponse.json({ success: false, error: itemsResult.error }, { status: 400 });
    }

    const taxRateResult = parseTaxRate(body.taxRate);
    if (taxRateResult.error) {
      return NextResponse.json({ success: false, error: taxRateResult.error }, { status: 400 });
    }

    const discountResult = parseBudgetField(body.discountAmount, "discountAmount");
    if (discountResult.error) {
      return NextResponse.json({ success: false, error: discountResult.error }, { status: 400 });
    }

    const totals = calculateQuotationTotals({
      subtotal: itemsResult.subtotal,
      taxRate: taxRateResult.value,
      discountAmount: discountResult.value ?? new Prisma.Decimal(0),
    });

    if (totals.error) {
      return NextResponse.json({ success: false, error: totals.error }, { status: 400 });
    }

    let initialStatus: QuotationStatus = QuotationStatus.SENT;
    if (body.status !== undefined) {
      if (
        typeof body.status !== "string" ||
        !PROVIDER_CREATE_QUOTATION_STATUSES.has(body.status as QuotationStatus)
      ) {
        return NextResponse.json(
          { success: false, error: "Initial quotation status must be DRAFT or SENT" },
          { status: 400 }
        );
      }
      initialStatus = body.status as QuotationStatus;
    }

    let validUntil: Date | null = null;
    if (body.validUntil !== undefined && body.validUntil !== null && body.validUntil !== "") {
      if (typeof body.validUntil !== "string") {
        return NextResponse.json(
          { success: false, error: "validUntil must be an ISO date string or null" },
          { status: 400 }
        );
      }
      const parsedDate = new Date(body.validUntil);
      if (Number.isNaN(parsedDate.getTime())) {
        return NextResponse.json(
          { success: false, error: "validUntil must be a valid ISO date string" },
          { status: 400 }
        );
      }
      if (parsedDate <= new Date()) {
        return NextResponse.json(
          { success: false, error: "validUntil must be in the future" },
          { status: 400 }
        );
      }
      validUntil = parsedDate;
    }

    const currencyResult = parseCurrencyCode(body.currency);
    if (currencyResult.error) {
      return NextResponse.json({ success: false, error: currencyResult.error }, { status: 400 });
    }

    if (
      body.paymentTerms !== undefined &&
      body.paymentTerms !== null &&
      typeof body.paymentTerms !== "string"
    ) {
      return NextResponse.json(
        { success: false, error: "paymentTerms must be a string or null" },
        { status: 400 }
      );
    }
    if (typeof body.paymentTerms === "string") {
      const paymentTermsErr = validateStringLength(
        body.paymentTerms.trim(),
        "paymentTerms",
        MAX_LENGTHS.PAYMENT_TERMS
      );
      if (paymentTermsErr) {
        return NextResponse.json({ success: false, error: paymentTermsErr }, { status: 400 });
      }
    }

    if (
      body.termsAndConditions !== undefined &&
      body.termsAndConditions !== null &&
      typeof body.termsAndConditions !== "string"
    ) {
      return NextResponse.json(
        { success: false, error: "termsAndConditions must be a string or null" },
        { status: 400 }
      );
    }
    if (typeof body.termsAndConditions === "string") {
      const termsErr = validateStringLength(
        body.termsAndConditions.trim(),
        "termsAndConditions",
        MAX_LENGTHS.TERMS
      );
      if (termsErr) {
        return NextResponse.json({ success: false, error: termsErr }, { status: 400 });
      }
    }

    const txResult = await prisma.$transaction(async (tx) => {
      const enquiry = await tx.enquiry.findUnique({
        where: { id: enquiryId },
        select: {
          id: true,
          customerId: true,
          status: true,
          serviceCategory: true,
          minProviderLevel: true,
        },
      });

      if (!enquiry) {
        return {
          quotation: null,
          error: NextResponse.json(
            { success: false, error: "Enquiry not found" },
            { status: 404 }
          ),
        };
      }

      if (enquiry.status === EnquiryStatus.DRAFT) {
        return {
          quotation: null,
          error: NextResponse.json(
            { success: false, error: "Enquiry not found" },
            { status: 404 }
          ),
        };
      }

      if (!QUOTABLE_ENQUIRY_STATUSES.has(enquiry.status)) {
        return {
          quotation: null,
          error: NextResponse.json(
            {
              success: false,
              error: `Cannot issue quotation: enquiry is in '${enquiry.status}' status`,
            },
            { status: 400 }
          ),
        };
      }

      // Enforce provider category & level eligibility
      const eligibilityError = validateLeadEligibility(
        {
          status: EnquiryStatus.OPEN,
          serviceCategory: enquiry.serviceCategory,
          minProviderLevel: enquiry.minProviderLevel,
        },
        profile
      );
      if (eligibilityError) {
        return { quotation: null, error: eligibilityError };
      }

      const duplicateActiveQuote = await tx.quotation.findFirst({
        where: {
          enquiryId,
          providerId: profile.id,
          status: {
            in: [QuotationStatus.DRAFT, QuotationStatus.SENT, QuotationStatus.ACCEPTED],
          },
        },
        select: { id: true, status: true },
      });

      if (duplicateActiveQuote) {
        return {
          quotation: null,
          error: NextResponse.json(
            {
              success: false,
              error: `Conflict: You already have an active quotation (${duplicateActiveQuote.status}) for this enquiry`,
            },
            { status: 409 }
          ),
        };
      }

      const now = new Date();
      const quotation = await tx.quotation.create({
        data: {
          id: crypto.randomUUID(),
          quotationNumber: generateQuotationNumber(),
          enquiryId,
          providerId: profile.id,
          customerId: enquiry.customerId,
          title,
          scopeOfWork,
          items: itemsResult.items as unknown as Prisma.InputJsonValue,
          subtotal: totals.subtotal,
          taxRate: totals.taxRate,
          taxAmount: totals.taxAmount,
          discountAmount: totals.discountAmount,
          totalAmount: totals.totalAmount,
          currency: currencyResult.value,
          validUntil,
          paymentTerms:
            typeof body.paymentTerms === "string" ? body.paymentTerms.trim() || null : null,
          termsAndConditions:
            typeof body.termsAndConditions === "string"
              ? body.termsAndConditions.trim() || null
              : null,
          status: initialStatus,
          createdAt: now,
          updatedAt: now,
        },
      });

      if (initialStatus === QuotationStatus.SENT) {
        if (enquiry.status !== EnquiryStatus.QUOTED) {
          const enqUpdate = await tx.enquiry.updateMany({
            where: {
              id: enquiryId,
              status: enquiry.status,
            },
            data: {
              status: EnquiryStatus.QUOTED,
              updatedAt: now,
            },
          });

          if (enqUpdate.count === 0) {
            return {
              quotation: null,
              error: NextResponse.json(
                {
                  success: false,
                  error:
                    "Conflict: Enquiry status changed concurrently while issuing quotation. Please retry.",
                },
                { status: 409 }
              ),
            };
          }

          await tx.enquiryStatusHistory.create({
            data: {
              id: crypto.randomUUID(),
              enquiryId,
              previousStatus: enquiry.status,
              newStatus: EnquiryStatus.QUOTED,
              changedBy: auth.user.id,
              changeReason: `Quotation ${quotation.quotationNumber} sent to customer`,
              timestamp: now,
            },
          });
        }

        await tx.providerResponse.updateMany({
          where: {
            enquiryId,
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
      }

      return { quotation, error: null };
    });

    if (txResult.error || !txResult.quotation) {
      return txResult.error!;
    }

    return NextResponse.json(
      {
        success: true,
        message: "Quotation created successfully",
        quotation: serializeQuotation(txResult.quotation),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create quotation error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * GET /api/quotations
 * Lists quotations strictly scoped to the authenticated CUSTOMER (excluding DRAFTs)
 * or PROVIDER (their own quotations), with pagination and filters.
 */
export async function GET(req: NextRequest) {
  try {
    const auth = await authenticateRequest(req, [Role.CUSTOMER, Role.PROVIDER]);
    if (auth.error) {
      return auth.error;
    }

    const searchParams = req.nextUrl.searchParams;
    const { page, limit, error: pageError } = parsePaginationParams(searchParams);
    if (pageError) {
      return pageError;
    }

    const rawStatus = searchParams.get("status");
    const rawEnquiryId = searchParams.get("enquiryId");

    if (rawStatus && !Object.values(QuotationStatus).includes(rawStatus as QuotationStatus)) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid status filter. Allowed values: [${Object.values(QuotationStatus).join(", ")}]`,
        },
        { status: 400 }
      );
    }

    const where: Prisma.QuotationWhereInput = {};

    if (auth.user.role === Role.CUSTOMER) {
      where.customerId = auth.user.id;
      if (rawStatus === QuotationStatus.DRAFT) {
        return NextResponse.json(
          {
            success: true,
            quotations: [],
            pagination: { page, limit, total: 0, totalPages: 0 },
          },
          { status: 200 }
        );
      }
      where.status = rawStatus ? (rawStatus as QuotationStatus) : { not: QuotationStatus.DRAFT };
    } else {
      const profile = auth.user.providerProfile;
      if (!profile) {
        return NextResponse.json(
          {
            success: false,
            error: "Forbidden: Provider profile not found",
          },
          { status: 403 }
        );
      }
      where.providerId = profile.id;
      if (rawStatus) {
        where.status = rawStatus as QuotationStatus;
      }
    }

    if (rawEnquiryId && rawEnquiryId.trim()) {
      where.enquiryId = rawEnquiryId.trim();
    }

    const skip = (page - 1) * limit;

    const [total, quotations] = await Promise.all([
      prisma.quotation.count({ where }),
      prisma.quotation.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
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
      }),
    ]);

    return NextResponse.json(
      {
        success: true,
        quotations: quotations.map(serializeQuotation),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("List quotations error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
