import { NextRequest, NextResponse } from "next/server";
import { EnquiryStatus, Prisma, QuotationStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth-guard";
import { serializeEnquiry } from "@/lib/enquiry";
import { parsePaginationParams } from "@/lib/customer";

export const dynamic = "force-dynamic";

/**
 * GET /api/customer/enquiries/history
 * Returns paginated customer enquiry history with status transitions and counts.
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

    const skip = (page - 1) * limit;

    const [total, enquiries] = await Promise.all([
      prisma.enquiry.count({ where }),
      prisma.enquiry.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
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
      }),
    ]);

    return NextResponse.json(
      {
        success: true,
        enquiries: enquiries.map((item) => ({
          ...serializeEnquiry(item),
          responsesCount: item._count.ProviderResponse,
          quotationsCount: item._count.Quotation,
          ordersCount: item._count.ProjectOrder,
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
    console.error("Get customer enquiry history error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
