import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { EnquiryStatus, Prisma, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth-guard";
import {
  CUSTOMER_CREATE_STATUSES,
  generateEnquiryNumber,
  MAX_LENGTHS,
  parseBudgetField,
  parseCurrencyCode,
  parseJsonObjectBody,
  parseMinProviderLevel,
  parseStringArray,
  serializeEnquiry,
  validateStringLength,
} from "@/lib/enquiry";
import { parsePaginationParams } from "@/lib/customer";

export const dynamic = "force-dynamic";

/**
 * POST /api/enquiries
 * Creates a new customer enquiry and records its initial EnquiryStatusHistory entry.
 */
export async function POST(req: NextRequest) {
  try {
    const auth = await authenticateRequest(req, [Role.CUSTOMER]);
    if (auth.error) {
      return auth.error;
    }

    const { body, error: bodyError } = await parseJsonObjectBody(req);
    if (bodyError || !body) {
      return bodyError!;
    }

    const rawTitle = typeof body.title === "string" ? body.title.trim() : "";
    const rawSubject = typeof body.subject === "string" ? body.subject.trim() : "";
    const title = rawTitle || rawSubject;
    const serviceCategory =
      typeof body.serviceCategory === "string" ? body.serviceCategory.trim() : "";
    const rawDescription = typeof body.description === "string" ? body.description.trim() : "";
    const rawMessage = typeof body.message === "string" ? body.message.trim() : "";
    const description = rawDescription || rawMessage;

    if (!title || !serviceCategory || !description) {
      return NextResponse.json(
        {
          success: false,
          error: "title, serviceCategory, and description are required",
        },
        { status: 400 }
      );
    }

    const titleErr = validateStringLength(title, "title", MAX_LENGTHS.TITLE);
    if (titleErr) {
      return NextResponse.json({ success: false, error: titleErr }, { status: 400 });
    }
    const catErr = validateStringLength(serviceCategory, "serviceCategory", MAX_LENGTHS.CATEGORY);
    if (catErr) {
      return NextResponse.json({ success: false, error: catErr }, { status: 400 });
    }
    const descErr = validateStringLength(description, "description", MAX_LENGTHS.DESCRIPTION);
    if (descErr) {
      return NextResponse.json({ success: false, error: descErr }, { status: 400 });
    }

    let initialStatus: EnquiryStatus = EnquiryStatus.OPEN;
    if (body.status !== undefined) {
      if (
        typeof body.status !== "string" ||
        !CUSTOMER_CREATE_STATUSES.has(body.status as EnquiryStatus)
      ) {
        return NextResponse.json(
          {
            success: false,
            error: "Initial enquiry status must be either DRAFT or OPEN",
          },
          { status: 400 }
        );
      }
      initialStatus = body.status as EnquiryStatus;
    }

    const budgetMinResult = parseBudgetField(body.budgetMin, "budgetMin");
    if (budgetMinResult.error) {
      return NextResponse.json({ success: false, error: budgetMinResult.error }, { status: 400 });
    }

    const budgetMaxResult = parseBudgetField(body.budgetMax, "budgetMax");
    if (budgetMaxResult.error) {
      return NextResponse.json({ success: false, error: budgetMaxResult.error }, { status: 400 });
    }

    if (
      budgetMinResult.value &&
      budgetMaxResult.value &&
      budgetMinResult.value.gt(budgetMaxResult.value)
    ) {
      return NextResponse.json(
        { success: false, error: "budgetMin cannot be greater than budgetMax" },
        { status: 400 }
      );
    }

    const marketplacesResult = parseStringArray(body.targetMarketplaces, "targetMarketplaces");
    if (marketplacesResult.error) {
      return NextResponse.json(
        { success: false, error: marketplacesResult.error },
        { status: 400 }
      );
    }

    const levelResult = parseMinProviderLevel(body.minProviderLevel);
    if (levelResult.error) {
      return NextResponse.json({ success: false, error: levelResult.error }, { status: 400 });
    }

    const currencyResult = parseCurrencyCode(body.currency);
    if (currencyResult.error) {
      return NextResponse.json({ success: false, error: currencyResult.error }, { status: 400 });
    }

    if (
      body.metadata !== undefined &&
      body.metadata !== null &&
      (typeof body.metadata !== "object" || Array.isArray(body.metadata))
    ) {
      return NextResponse.json(
        { success: false, error: "metadata must be a JSON object or null" },
        { status: 400 }
      );
    }

    const now = new Date();
    const enquiryId = crypto.randomUUID();
    const enquiryNumber = generateEnquiryNumber();

    const createdEnquiry = await prisma.$transaction(async (tx) => {
      const enquiry = await tx.enquiry.create({
        data: {
          id: enquiryId,
          enquiryNumber,
          customerId: auth.user.id,
          title,
          subject: rawSubject || title,
          serviceCategory,
          description,
          message: rawMessage || description,
          targetMarketplaces: marketplacesResult.provided ? marketplacesResult.value : [],
          budgetMin: budgetMinResult.value,
          budgetMax: budgetMaxResult.value,
          currency: currencyResult.value,
          timeline: typeof body.timeline === "string" ? body.timeline.trim() || null : null,
          location: typeof body.location === "string" ? body.location.trim() || null : null,
          minProviderLevel: levelResult.value,
          status: initialStatus,
          metadata:
            body.metadata === undefined
              ? undefined
              : body.metadata === null
                ? Prisma.JsonNull
                : (body.metadata as Prisma.InputJsonValue),
          createdAt: now,
          updatedAt: now,
        },
      });

      await tx.enquiryStatusHistory.create({
        data: {
          id: crypto.randomUUID(),
          enquiryId: enquiry.id,
          previousStatus: null,
          newStatus: initialStatus,
          changedBy: auth.user.id,
          changeReason:
            initialStatus === EnquiryStatus.DRAFT
              ? "Enquiry saved as draft"
              : "Enquiry created by customer",
          timestamp: now,
        },
      });

      return enquiry;
    });

    return NextResponse.json(
      {
        success: true,
        message: "Enquiry created successfully",
        enquiry: serializeEnquiry(createdEnquiry),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create enquiry error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * GET /api/enquiries
 * Lists enquiries belonging strictly to the authenticated customer with pagination.
 */
export async function GET(req: NextRequest) {
  try {
    const auth = await authenticateRequest(req, [Role.CUSTOMER]);
    if (auth.error) {
      return auth.error;
    }

    const searchParams = req.nextUrl.searchParams;
    const { page, limit, error: pageError } = parsePaginationParams(searchParams);
    if (pageError) {
      return pageError;
    }

    const rawStatus = searchParams.get("status");
    const rawCategory = searchParams.get("serviceCategory");
    const rawSearch = searchParams.get("search");

    if (rawStatus && !Object.values(EnquiryStatus).includes(rawStatus as EnquiryStatus)) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid status filter. Allowed values: [${Object.values(EnquiryStatus).join(", ")}]`,
        },
        { status: 400 }
      );
    }

    const where: Prisma.EnquiryWhereInput = {
      customerId: auth.user.id,
    };

    if (rawStatus) {
      where.status = rawStatus as EnquiryStatus;
    }

    if (rawCategory && rawCategory.trim()) {
      where.serviceCategory = rawCategory.trim();
    }

    if (rawSearch && rawSearch.trim()) {
      const term = rawSearch.trim();
      where.OR = [
        { title: { contains: term, mode: "insensitive" } },
        { enquiryNumber: { contains: term, mode: "insensitive" } },
        { description: { contains: term, mode: "insensitive" } },
      ];
    }

    const skip = (page - 1) * limit;

    const [total, enquiries] = await Promise.all([
      prisma.enquiry.count({ where }),
      prisma.enquiry.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: {
          _count: {
            select: {
              ProviderResponse: true,
              Quotation: true,
            },
          },
        },
      }),
    ]);

    return NextResponse.json(
      {
        success: true,
        enquiries: enquiries.map((item) => ({
          ...serializeEnquiry(item),
          responsesCount: item._count.ProviderResponse,
          quotationsCount: item._count.Quotation,
        })),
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
    console.error("List customer enquiries error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
