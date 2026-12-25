import { NextRequest, NextResponse } from "next/server";
import type { CustomerProfile } from "@prisma/client";
import { Prisma, ProjectOrderStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth-guard";
import { decimalToNumber } from "@/lib/enquiry";

export const MAX_PAGINATION_PAGE = 10000;

export function serializeCustomerProfile(profile: CustomerProfile | null | undefined) {
  if (!profile) {
    return null;
  }
  return {
    id: profile.id,
    userId: profile.userId,
    fullName: profile.fullName,
    businessName: profile.businessName,
    businessType: profile.businessType,
    city: profile.city,
    state: profile.state,
    country: profile.country,
    pincode: profile.pincode,
    marketplacePresence: profile.marketplacePresence,
    isBusinessVerified: profile.isBusinessVerified,
    gstin: profile.gstin,
    phone: profile.phone,
    website: profile.website,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  };
}

export function parsePaginationParams(searchParams: URLSearchParams): {
  page: number;
  limit: number;
  error: NextResponse | null;
} {
  const rawPage = searchParams.get("page");
  const rawLimit = searchParams.get("limit");

  const page = rawPage ? Number(rawPage) : 1;
  const limit = rawLimit ? Number(rawLimit) : 10;

  if (!Number.isInteger(page) || page < 1 || page > MAX_PAGINATION_PAGE) {
    return {
      page: 1,
      limit: 10,
      error: NextResponse.json(
        {
          success: false,
          error: `page must be an integer between 1 and ${MAX_PAGINATION_PAGE}`,
        },
        { status: 400 }
      ),
    };
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    return {
      page: 1,
      limit: 10,
      error: NextResponse.json(
        { success: false, error: "limit must be an integer between 1 and 100" },
        { status: 400 }
      ),
    };
  }

  return { page, limit, error: null };
}

export function serializeProjectOrder<
  T extends {
    totalAmount?: Prisma.Decimal | number | null;
  },
>(order: T) {
  return {
    ...order,
    totalAmount: decimalToNumber(order.totalAmount),
  };
}

/**
 * Shared handler for GET /api/customer/orders and GET /api/customer/projects.
 * Strictly scopes ProjectOrder history to the authenticated CUSTOMER.
 */
export async function handleGetCustomerOrders(req: NextRequest) {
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
    if (
      rawStatus &&
      !Object.values(ProjectOrderStatus).includes(rawStatus as ProjectOrderStatus)
    ) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid status filter. Allowed values: [${Object.values(
            ProjectOrderStatus
          ).join(", ")}]`,
        },
        { status: 400 }
      );
    }

    const where: Prisma.ProjectOrderWhereInput = {
      customerId: auth.user.id,
    };

    if (rawStatus) {
      where.status = rawStatus as ProjectOrderStatus;
    }

    const skip = (page - 1) * limit;

    const [total, orders] = await Promise.all([
      prisma.projectOrder.count({ where }),
      prisma.projectOrder.findMany({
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
          Quotation: {
            select: {
              id: true,
              quotationNumber: true,
              title: true,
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
        },
      }),
    ]);

    return NextResponse.json(
      {
        success: true,
        orders: orders.map(serializeProjectOrder),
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
    console.error("Get customer orders error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
