import crypto from "crypto";
import { NextResponse } from "next/server";
import { EnquiryStatus, Prisma, QuotationStatus } from "@prisma/client";
import { decimalToNumber, MAX_LENGTHS, validateStringLength } from "@/lib/enquiry";
import { serializeProjectOrder } from "@/lib/customer";

export const DEFAULT_TAX_RATE = 18;
const MAX_DECIMAL_12_2 = 9999999999.99;
const MAX_QUOTATION_ITEMS = 100;

export const PROVIDER_CREATE_QUOTATION_STATUSES: ReadonlySet<QuotationStatus> = new Set([
  QuotationStatus.DRAFT,
  QuotationStatus.SENT,
]);

export const EDITABLE_QUOTATION_STATUSES: ReadonlySet<QuotationStatus> = new Set([
  QuotationStatus.DRAFT,
  QuotationStatus.SENT,
]);

export const PROVIDER_UPDATE_QUOTATION_STATUSES: ReadonlySet<QuotationStatus> = new Set([
  QuotationStatus.DRAFT,
  QuotationStatus.SENT,
  QuotationStatus.WITHDRAWN,
]);

export const QUOTABLE_ENQUIRY_STATUSES: ReadonlySet<EnquiryStatus> = new Set([
  EnquiryStatus.OPEN,
  EnquiryStatus.IN_PROGRESS,
  EnquiryStatus.IN_DISCUSSION,
  EnquiryStatus.LEAD_MATCHED,
  EnquiryStatus.QUOTED,
]);

export const NON_ACCEPTABLE_ENQUIRY_STATUSES: readonly EnquiryStatus[] = [
  EnquiryStatus.ACCEPTED,
  EnquiryStatus.COMPLETED,
  EnquiryStatus.CANCELLED,
  EnquiryStatus.CLOSED,
  EnquiryStatus.RESOLVED,
];

export interface QuotationLineItem {
  title: string;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export class TransactionConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TransactionConflictError";
  }
}

export function generateQuotationNumber(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
  return `QT-${year}-${suffix}`;
}

export function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
  return `ORD-${year}-${suffix}`;
}

export function serializeQuotation<
  T extends {
    subtotal?: Prisma.Decimal | number | null;
    taxRate?: Prisma.Decimal | number | null;
    taxAmount?: Prisma.Decimal | number | null;
    discountAmount?: Prisma.Decimal | number | null;
    totalAmount?: Prisma.Decimal | number | null;
    ProjectOrder?: { totalAmount?: Prisma.Decimal | number | null } | null;
  },
>(quotation: T) {
  return {
    ...quotation,
    subtotal: decimalToNumber(quotation.subtotal),
    taxRate: decimalToNumber(quotation.taxRate),
    taxAmount: decimalToNumber(quotation.taxAmount),
    discountAmount: decimalToNumber(quotation.discountAmount),
    totalAmount: decimalToNumber(quotation.totalAmount),
    ...(quotation.ProjectOrder !== undefined
      ? {
          ProjectOrder: quotation.ProjectOrder
            ? serializeProjectOrder(quotation.ProjectOrder)
            : null,
        }
      : {}),
  };
}

export function parseQuotationItems(rawItems: unknown): {
  items: QuotationLineItem[];
  subtotal: Prisma.Decimal;
  error?: string;
} {
  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return {
      items: [],
      subtotal: new Prisma.Decimal(0),
      error: "items must be a non-empty array of quotation line items",
    };
  }

  if (rawItems.length > MAX_QUOTATION_ITEMS) {
    return {
      items: [],
      subtotal: new Prisma.Decimal(0),
      error: `items cannot exceed ${MAX_QUOTATION_ITEMS} line items`,
    };
  }

  const parsedItems: QuotationLineItem[] = [];
  let subtotal = new Prisma.Decimal(0);

  for (let i = 0; i < rawItems.length; i++) {
    const raw = rawItems[i];
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return {
        items: [],
        subtotal: new Prisma.Decimal(0),
        error: `items[${i}] must be a JSON object`,
      };
    }

    const item = raw as Record<string, unknown>;
    const title = typeof item.title === "string" ? item.title.trim() : "";
    if (!title) {
      return {
        items: [],
        subtotal: new Prisma.Decimal(0),
        error: `items[${i}].title is required`,
      };
    }
    const titleLengthError = validateStringLength(
      title,
      `items[${i}].title`,
      MAX_LENGTHS.TITLE
    );
    if (titleLengthError) {
      return {
        items: [],
        subtotal: new Prisma.Decimal(0),
        error: titleLengthError,
      };
    }

    if (item.description !== undefined && item.description !== null && typeof item.description !== "string") {
      return {
        items: [],
        subtotal: new Prisma.Decimal(0),
        error: `items[${i}].description must be a string`,
      };
    }

    const trimmedDesc = typeof item.description === "string" ? item.description.trim() : "";
    const descLengthError = validateStringLength(
      trimmedDesc,
      `items[${i}].description`,
      MAX_LENGTHS.REASON
    );
    if (descLengthError) {
      return {
        items: [],
        subtotal: new Prisma.Decimal(0),
        error: descLengthError,
      };
    }

    const quantity = typeof item.quantity === "number" ? item.quantity : Number(item.quantity);
    const unitPrice = typeof item.unitPrice === "number" ? item.unitPrice : Number(item.unitPrice);

    if (!Number.isFinite(quantity) || quantity <= 0) {
      return {
        items: [],
        subtotal: new Prisma.Decimal(0),
        error: `items[${i}].quantity must be a positive number`,
      };
    }

    if (!Number.isFinite(unitPrice) || unitPrice < 0 || unitPrice > MAX_DECIMAL_12_2) {
      return {
        items: [],
        subtotal: new Prisma.Decimal(0),
        error: `items[${i}].unitPrice must be a valid non-negative number`,
      };
    }

    const lineAmountDec = new Prisma.Decimal(quantity)
      .mul(new Prisma.Decimal(unitPrice))
      .toDecimalPlaces(2);

    if (lineAmountDec.gt(MAX_DECIMAL_12_2)) {
      return {
        items: [],
        subtotal: new Prisma.Decimal(0),
        error: `items[${i}] line total exceeds supported currency range`,
      };
    }

    const lineAmountNum = Number(lineAmountDec.toString());
    subtotal = subtotal.add(lineAmountDec).toDecimalPlaces(2);

    parsedItems.push({
      title,
      description: typeof item.description === "string" ? item.description.trim() : "",
      quantity,
      unitPrice: Number(new Prisma.Decimal(unitPrice).toDecimalPlaces(2).toString()),
      amount: lineAmountNum,
    });
  }

  if (subtotal.gt(MAX_DECIMAL_12_2)) {
    return {
      items: [],
      subtotal: new Prisma.Decimal(0),
      error: `Quotation subtotal exceeds maximum limit (${MAX_DECIMAL_12_2})`,
    };
  }

  return { items: parsedItems, subtotal };
}

export function parseTaxRate(raw: unknown): {
  provided: boolean;
  value: Prisma.Decimal;
  error?: string;
} {
  if (raw === undefined) {
    return { provided: false, value: new Prisma.Decimal(DEFAULT_TAX_RATE).toDecimalPlaces(2) };
  }
  const num = typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw.trim()) : NaN;
  if (!Number.isFinite(num) || num < 0 || num > 100) {
    return {
      provided: true,
      value: new Prisma.Decimal(0),
      error: "taxRate must be a number between 0 and 100",
    };
  }
  return { provided: true, value: new Prisma.Decimal(num).toDecimalPlaces(2) };
}

export function calculateQuotationTotals(params: {
  subtotal: Prisma.Decimal;
  taxRate: Prisma.Decimal;
  discountAmount: Prisma.Decimal;
}): {
  subtotal: Prisma.Decimal;
  taxRate: Prisma.Decimal;
  taxAmount: Prisma.Decimal;
  discountAmount: Prisma.Decimal;
  totalAmount: Prisma.Decimal;
  error?: string;
} {
  const subtotal = params.subtotal.toDecimalPlaces(2);
  const taxRate = params.taxRate.toDecimalPlaces(2);
  const discountAmount = params.discountAmount.toDecimalPlaces(2);
  const taxAmount = subtotal.mul(taxRate).div(100).toDecimalPlaces(2);
  const grossAmount = subtotal.add(taxAmount).toDecimalPlaces(2);

  if (discountAmount.lt(0)) {
    return {
      subtotal,
      taxRate,
      taxAmount,
      discountAmount,
      totalAmount: new Prisma.Decimal(0),
      error: "discountAmount cannot be negative",
    };
  }

  if (discountAmount.gt(grossAmount)) {
    return {
      subtotal,
      taxRate,
      taxAmount,
      discountAmount,
      totalAmount: new Prisma.Decimal(0),
      error: "discountAmount cannot exceed subtotal plus taxAmount",
    };
  }

  const totalAmount = grossAmount.sub(discountAmount).toDecimalPlaces(2);
  if (totalAmount.gt(MAX_DECIMAL_12_2)) {
    return {
      subtotal,
      taxRate,
      taxAmount,
      discountAmount,
      totalAmount,
      error: `totalAmount exceeds maximum Decimal(12,2) precision`,
    };
  }

  return {
    subtotal,
    taxRate,
    taxAmount,
    discountAmount,
    totalAmount,
  };
}

export function quotationStatusConflictResponse(message?: string): NextResponse {
  return NextResponse.json(
    {
      success: false,
      error:
        message ||
        "Conflict: Quotation or enquiry state was modified concurrently. Please refresh and try again.",
    },
    { status: 409 }
  );
}
