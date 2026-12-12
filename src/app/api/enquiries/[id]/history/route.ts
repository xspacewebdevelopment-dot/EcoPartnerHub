import { NextRequest, NextResponse } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth-guard";
import { findOwnedEnquiry } from "@/lib/enquiry";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

/**
 * GET /api/enquiries/[id]/history
 * Returns chronological status transition history for an enquiry owned by the authenticated customer.
 */
export async function GET(req: NextRequest, context: RouteContext) {
  try {
    const auth = await authenticateRequest(req, [Role.CUSTOMER]);
    if (auth.error) {
      return auth.error;
    }

    const { id } = await context.params;
    const { enquiry, error: ownershipError } = await findOwnedEnquiry(id, auth.user.id);
    if (ownershipError || !enquiry) {
      return ownershipError!;
    }

    const history = await prisma.enquiryStatusHistory.findMany({
      where: { enquiryId: id },
      orderBy: { timestamp: "asc" },
      include: {
        changedByUser: {
          select: {
            id: true,
            email: true,
            role: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        success: true,
        enquiry: {
          id: enquiry.id,
          enquiryNumber: enquiry.enquiryNumber,
          title: enquiry.title,
          currentStatus: enquiry.status,
        },
        history,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get enquiry history error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
