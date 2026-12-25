import { NextRequest, NextResponse } from "next/server";
import { EnquiryStatus, ProjectOrderStatus, QuotationStatus, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth-guard";
import { decimalToNumber, serializeEnquiry } from "@/lib/enquiry";

export const dynamic = "force-dynamic";

/**
 * GET /api/customer/dashboard
 * Protected Customer Dashboard endpoint.
 * Aggregates customer enquiry, quotation, and order metrics strictly scoped to auth.user.id.
 */
export async function GET(req: NextRequest) {
  try {
    const auth = await authenticateRequest(req, [Role.CUSTOMER]);
    if (auth.error) {
      return auth.error;
    }

    const { user } = auth;
    const customerId = user.id;

    const [
      enquiryStatusGroups,
      quotationStatusGroups,
      orderStatusGroups,
      orderCurrencyGroups,
      recentEnquiries,
      recentQuotations,
      recentActivities,
    ] = await Promise.all([
      prisma.enquiry.groupBy({
        by: ["status"],
        where: { customerId },
        _count: { status: true },
      }),
      prisma.quotation.groupBy({
        by: ["status"],
        where: {
          customerId,
          status: { not: QuotationStatus.DRAFT },
        },
        _count: { status: true },
      }),
      prisma.projectOrder.groupBy({
        by: ["status"],
        where: { customerId },
        _count: { status: true },
      }),
      prisma.projectOrder.groupBy({
        by: ["currency"],
        where: {
          customerId,
          status: { not: ProjectOrderStatus.CANCELLED },
        },
        _sum: { totalAmount: true },
      }),
      prisma.enquiry.findMany({
        where: { customerId },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          _count: {
            select: {
              ProviderResponse: true,
              Quotation: {
                where: { status: { not: QuotationStatus.DRAFT } },
              },
            },
          },
        },
      }),
      prisma.quotation.findMany({
        where: {
          customerId,
          status: { not: QuotationStatus.DRAFT },
        },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          ProviderProfile: {
            select: {
              id: true,
              displayName: true,
              verificationLevel: true,
            },
          },
        },
      }),
      prisma.enquiryStatusHistory.findMany({
        where: {
          Enquiry: { customerId },
        },
        orderBy: { timestamp: "desc" },
        take: 5,
        include: {
          Enquiry: {
            select: {
              id: true,
              enquiryNumber: true,
              title: true,
            },
          },
        },
      }),
    ]);

    const enquiryCountMap = new Map(
      enquiryStatusGroups.map((row) => [row.status, row._count.status])
    );
    const totalEnquiries = enquiryStatusGroups.reduce((acc, row) => acc + row._count.status, 0);
    const activeEnquiriesCount =
      (enquiryCountMap.get(EnquiryStatus.OPEN) ?? 0) +
      (enquiryCountMap.get(EnquiryStatus.IN_PROGRESS) ?? 0) +
      (enquiryCountMap.get(EnquiryStatus.IN_DISCUSSION) ?? 0) +
      (enquiryCountMap.get(EnquiryStatus.LEAD_MATCHED) ?? 0) +
      (enquiryCountMap.get(EnquiryStatus.QUOTED) ?? 0);

    const quotationCountMap = new Map(
      quotationStatusGroups.map((row) => [row.status, row._count.status])
    );
    const totalQuotations = quotationStatusGroups.reduce((acc, row) => acc + row._count.status, 0);

    const orderCountMap = new Map(
      orderStatusGroups.map((row) => [row.status, row._count.status])
    );
    const totalOrders = orderStatusGroups.reduce((acc, row) => acc + row._count.status, 0);
    const activeOrdersCount =
      (orderCountMap.get(ProjectOrderStatus.INITIATED) ?? 0) +
      (orderCountMap.get(ProjectOrderStatus.IN_PROGRESS) ?? 0) +
      (orderCountMap.get(ProjectOrderStatus.MILESTONE_DELIVERED) ?? 0);

    const committedBudgetByCurrency = orderCurrencyGroups.map((row) => ({
      currency: row.currency,
      totalAmount: decimalToNumber(row._sum.totalAmount) ?? 0,
    }));
    const singleOrderCurrency =
      committedBudgetByCurrency.length === 1 ? committedBudgetByCurrency[0].currency : null;
    const totalCommittedBudget =
      committedBudgetByCurrency.length === 0
        ? 0
        : committedBudgetByCurrency.length === 1
          ? committedBudgetByCurrency[0].totalAmount
          : null;

    return NextResponse.json(
      {
        success: true,
        message: "Customer dashboard retrieved successfully",
        dashboard: {
          customerId: user.id,
          customer: {
            id: user.id,
            email: user.email,
            fullName: user.customerProfile?.fullName ?? null,
            businessName: user.customerProfile?.businessName || "Not Set",
            businessType: user.customerProfile?.businessType ?? null,
            city: user.customerProfile?.city ?? null,
            isBusinessVerified: user.customerProfile?.isBusinessVerified ?? false,
          },
          activeEnquiriesCount,
          metrics: {
            enquiries: {
              total: totalEnquiries,
              active: activeEnquiriesCount,
              draft: enquiryCountMap.get(EnquiryStatus.DRAFT) ?? 0,
              open: enquiryCountMap.get(EnquiryStatus.OPEN) ?? 0,
              inProgress: enquiryCountMap.get(EnquiryStatus.IN_PROGRESS) ?? 0,
              quoted: enquiryCountMap.get(EnquiryStatus.QUOTED) ?? 0,
              accepted: enquiryCountMap.get(EnquiryStatus.ACCEPTED) ?? 0,
              completed: enquiryCountMap.get(EnquiryStatus.COMPLETED) ?? 0,
              cancelled: enquiryCountMap.get(EnquiryStatus.CANCELLED) ?? 0,
            },
            quotations: {
              total: totalQuotations,
              pendingReview: quotationCountMap.get(QuotationStatus.SENT) ?? 0,
              accepted: quotationCountMap.get(QuotationStatus.ACCEPTED) ?? 0,
              rejected: quotationCountMap.get(QuotationStatus.REJECTED) ?? 0,
              expired: quotationCountMap.get(QuotationStatus.EXPIRED) ?? 0,
              withdrawn: quotationCountMap.get(QuotationStatus.WITHDRAWN) ?? 0,
            },
            orders: {
              total: totalOrders,
              active: activeOrdersCount,
              completed: orderCountMap.get(ProjectOrderStatus.COMPLETED) ?? 0,
              cancelled: orderCountMap.get(ProjectOrderStatus.CANCELLED) ?? 0,
              totalCommittedBudget,
              currency:
                committedBudgetByCurrency.length === 0
                  ? "INR"
                  : (singleOrderCurrency ?? "MULTI"),
              committedBudgetByCurrency,
            },
          },
          recentEnquiries: recentEnquiries.map((enq) => ({
            ...serializeEnquiry(enq),
            responsesCount: enq._count.ProviderResponse,
            quotationsCount: enq._count.Quotation,
          })),
          recentQuotations: recentQuotations.map((q) => ({
            id: q.id,
            quotationNumber: q.quotationNumber,
            enquiryId: q.enquiryId,
            title: q.title,
            subtotal: decimalToNumber(q.subtotal),
            taxRate: decimalToNumber(q.taxRate),
            taxAmount: decimalToNumber(q.taxAmount),
            discountAmount: decimalToNumber(q.discountAmount),
            totalAmount: decimalToNumber(q.totalAmount),
            currency: q.currency,
            status: q.status,
            validUntil: q.validUntil,
            createdAt: q.createdAt,
            provider: q.ProviderProfile,
          })),
          recentActivities,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Customer dashboard error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
