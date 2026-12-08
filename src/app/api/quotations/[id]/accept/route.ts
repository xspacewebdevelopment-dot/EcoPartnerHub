import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  EnquiryStatus,
  Prisma,
  ProjectOrderStatus,
  QuotationStatus,
  Role,
} from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth-guard";
import { serializeProjectOrder } from "@/lib/customer";
import {
  generateOrderNumber,
  NON_ACCEPTABLE_ENQUIRY_STATUSES,
  quotationStatusConflictResponse,
  serializeQuotation,
  TransactionConflictError,
} from "@/lib/quotation";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

/**
 * POST /api/quotations/[id]/accept
 * Customer accepts a SENT quotation, atomically transitions Quotation & Enquiry to ACCEPTED,
 * creates the ProjectOrder, and records EnquiryStatusHistory.
 */
export async function POST(req: NextRequest, context: RouteContext) {
  try {
    const auth = await authenticateRequest(req, [Role.CUSTOMER]);
    if (auth.error) {
      return auth.error;
    }

    const { id } = await context.params;

    const existing = await prisma.quotation.findUnique({
      where: { id },
      include: {
        Enquiry: {
          select: {
            id: true,
            customerId: true,
            status: true,
          },
        },
        ProjectOrder: {
          select: { id: true },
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
          error: "Forbidden: You are not authorized to accept another customer's quotation",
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
          error: `Quotation cannot be accepted while in '${existing.status}' status`,
        },
        { status: 400 }
      );
    }

    if (existing.validUntil && new Date() > existing.validUntil) {
      return NextResponse.json(
        {
          success: false,
          error: "Quotation has expired and can no longer be accepted",
        },
        { status: 400 }
      );
    }

    if (
      NON_ACCEPTABLE_ENQUIRY_STATUSES.includes(existing.Enquiry.status) ||
      existing.ProjectOrder
    ) {
      return NextResponse.json(
        {
          success: false,
          error: `Enquiry is already in '${existing.Enquiry.status}' status and cannot accept another quotation`,
        },
        { status: 409 }
      );
    }

    const now = new Date();

    const txResult = await prisma.$transaction(async (tx) => {
      const quoteUpdate = await tx.quotation.updateMany({
        where: {
          id,
          customerId: auth.user.id,
          status: QuotationStatus.SENT,
        },
        data: {
          status: QuotationStatus.ACCEPTED,
          acceptedAt: now,
          updatedAt: now,
        },
      });

      if (quoteUpdate.count === 0) {
        return null;
      }

      const enquiryUpdate = await tx.enquiry.updateMany({
        where: {
          id: existing.enquiryId,
          customerId: auth.user.id,
          status: { notIn: [...NON_ACCEPTABLE_ENQUIRY_STATUSES] },
        },
        data: {
          status: EnquiryStatus.ACCEPTED,
          updatedAt: now,
        },
      });

      if (enquiryUpdate.count === 0) {
        throw new TransactionConflictError(
          "Conflict: Enquiry has already been accepted or closed concurrently"
        );
      }

      const projectOrder = await tx.projectOrder.create({
        data: {
          id: crypto.randomUUID(),
          orderNumber: generateOrderNumber(),
          enquiryId: existing.enquiryId,
          quotationId: existing.id,
          customerId: auth.user.id,
          providerId: existing.providerId,
          title: existing.title,
          totalAmount: existing.totalAmount,
          currency: existing.currency,
          status: ProjectOrderStatus.INITIATED,
          startDate: now,
          createdAt: now,
          updatedAt: now,
        },
      });

      await tx.enquiryStatusHistory.create({
        data: {
          id: crypto.randomUUID(),
          enquiryId: existing.enquiryId,
          previousStatus: existing.Enquiry.status,
          newStatus: EnquiryStatus.ACCEPTED,
          changedBy: auth.user.id,
          changeReason: `Customer accepted quotation ${existing.quotationNumber}`,
          timestamp: now,
        },
      });

      const updatedQuotation = await tx.quotation.findUnique({ where: { id } });

      return { updatedQuotation, projectOrder };
    });

    if (!txResult || !txResult.updatedQuotation) {
      return quotationStatusConflictResponse();
    }

    return NextResponse.json(
      {
        success: true,
        message: "Quotation accepted and project order initiated",
        quotation: serializeQuotation(txResult.updatedQuotation),
        projectOrder: serializeProjectOrder(txResult.projectOrder),
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof TransactionConflictError) {
      return quotationStatusConflictResponse(error.message);
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return quotationStatusConflictResponse(
        "Conflict: A project order already exists for this quotation"
      );
    }
    console.error("Accept quotation error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
