import { NextRequest, NextResponse } from "next/server";
import { Prisma, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth-guard";
import { parsePaginationParams } from "@/lib/customer";
import {
  ELIGIBLE_LEAD_STATUSES,
  resolveEligibleProviderProfile,
  SAFE_LEAD_SELECT,
  serializeLead,
} from "@/lib/provider";

export const dynamic = "force-dynamic";

/**
 * GET /api/provider/leads
 * Lists eligible OPEN/IN_PROGRESS enquiries matching the provider's serviceCategories
 * and verification level, excluding enquiries already responded to by this provider.
 */
export async function GET(req: NextRequest) {
  try {
    const auth = await authenticateRequest(req, [Role.PROVIDER]);
    if (auth.error) {
      return auth.error;
    }

    const { profile, error: providerError } = resolveEligibleProviderProfile(auth.user);
    if (providerError || !profile) {
      return providerError!;
    }

    const searchParams = req.nextUrl.searchParams;
    const { page, limit, error: pageError } = parsePaginationParams(searchParams);
    if (pageError) {
      return pageError;
    }

    const rawCategory = searchParams.get("serviceCategory");
    const rawSearch = searchParams.get("search");

    if (profile.serviceCategories.length === 0) {
      return NextResponse.json(
        {
          success: true,
          leads: [],
          pagination: {
            page,
            limit,
            total: 0,
            totalPages: 0,
          },
        },
        { status: 200 }
      );
    }

    let allowedCategories = profile.serviceCategories;
    if (rawCategory && rawCategory.trim()) {
      const requestedCategory = rawCategory.trim();
      allowedCategories = profile.serviceCategories.includes(requestedCategory)
        ? [requestedCategory]
        : [];
    }

    if (allowedCategories.length === 0) {
      return NextResponse.json(
        {
          success: true,
          leads: [],
          pagination: {
            page,
            limit,
            total: 0,
            totalPages: 0,
          },
        },
        { status: 200 }
      );
    }

    const where: Prisma.EnquiryWhereInput = {
      status: { in: [...ELIGIBLE_LEAD_STATUSES] },
      serviceCategory: { in: allowedCategories },
      minProviderLevel: { lte: profile.verificationLevel },
      ProviderResponse: {
        none: {
          providerId: profile.id,
        },
      },
    };

    if (rawSearch && rawSearch.trim()) {
      const term = rawSearch.trim();
      where.OR = [
        { title: { contains: term, mode: "insensitive" } },
        { enquiryNumber: { contains: term, mode: "insensitive" } },
        { description: { contains: term, mode: "insensitive" } },
      ];
    }

    const skip = (page - 1) * limit;

    const [total, leads] = await Promise.all([
      prisma.enquiry.count({ where }),
      prisma.enquiry.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        select: SAFE_LEAD_SELECT,
      }),
    ]);

    return NextResponse.json(
      {
        success: true,
        leads: leads.map(serializeLead),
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
    console.error("List provider leads error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
