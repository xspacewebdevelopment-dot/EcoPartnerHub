import crypto from "crypto";
import { NextResponse } from "next/server";
import { EnquiryStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const EDITABLE_ENQUIRY_STATUSES: ReadonlySet<EnquiryStatus> = new Set([
  EnquiryStatus.DRAFT,
  EnquiryStatus.OPEN,
  EnquiryStatus.IN_PROGRESS,
  EnquiryStatus.IN_DISCUSSION,
  EnquiryStatus.LEAD_MATCHED,
]);

export const CANCELLABLE_ENQUIRY_STATUSES: ReadonlySet<EnquiryStatus> = new Set([
  EnquiryStatus.DRAFT,
  EnquiryStatus.OPEN,
  EnquiryStatus.IN_PROGRESS,
  EnquiryStatus.IN_DISCUSSION,
  EnquiryStatus.LEAD_MATCHED,
  EnquiryStatus.QUOTED,
]);

export const CUSTOMER_CREATE_STATUSES: ReadonlySet<EnquiryStatus> = new Set([
  EnquiryStatus.DRAFT,
  EnquiryStatus.OPEN,
]);

const MAX_DECIMAL_12_2 = 9999999999.99;

export const MAX_LENGTHS = {
  TITLE: 200,
  CATEGORY: 100,
  DESCRIPTION: 5000,
  SCOPE: 10000,
  TERMS: 5000,
  PAYMENT_TERMS: 2000,
  REASON: 1000,
  DURATION: 120,
  SHORT_TEXT: 120,
  PINCODE: 20,
  GSTIN: 15,
  PHONE: 30,
  WEBSITE: 500,
  CURRENCY: 3,
  ARRAY_ITEMS: 25,
  ARRAY_ITEM_TEXT: 100,
} as const;

export function parseCurrencyCode(raw: unknown): {
  provided: boolean;
  value: string;
  error?: string;
} {
  if (raw === undefined) {
    return { provided: false, value: "INR" };
  }
  if (typeof raw !== "string" || !raw.trim()) {
    return {
      provided: true,
      value: "INR",
      error: "currency must be a non-empty 3-letter ISO code",
    };
  }
  const normalized = raw.trim().toUpperCase();
  if (!/^[A-Z]{3}$/.test(normalized)) {
    return {
      provided: true,
      value: "INR",
      error: "currency must be a valid 3-letter ISO currency code (e.g. INR, USD)",
    };
  }
  return { provided: true, value: normalized };
}

export function validateStringLength(
  value: string,
  fieldName: string,
  maxLength: number
): string | null {
  if (value.length > maxLength) {
    return `${fieldName} cannot exceed ${maxLength} characters`;
  }
  return null;
}

export function generateEnquiryNumber(): string {
  const year = new Date().getFullYear();
  const suffix = crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
  return `ENQ-${year}-${suffix}`;
}

export function decimalToNumber(value: Prisma.Decimal | number | null | undefined): number | null {
  if (value === null || value === undefined) {
    return null;
  }
  return typeof value === "number" ? value : Number(value.toString());
}

/**
 * Serializes an Enquiry record for JSON responses, converting Decimal fields to numbers.
 */
export function serializeEnquiry<
  T extends {
    budgetMin?: Prisma.Decimal | number | null;
    budgetMax?: Prisma.Decimal | number | null;
  },
>(enquiry: T) {
  return {
    ...enquiry,
    budgetMin: decimalToNumber(enquiry.budgetMin),
    budgetMax: decimalToNumber(enquiry.budgetMax),
  };
}

export function parseBudgetField(
  raw: unknown,
  fieldName: string
): { provided: boolean; value: Prisma.Decimal | null; error?: string } {
  if (raw === undefined) {
    return { provided: false, value: null };
  }
  if (raw === null || raw === "") {
    return { provided: true, value: null };
  }
  const num = typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw.trim()) : NaN;
  if (!Number.isFinite(num) || num < 0 || num > MAX_DECIMAL_12_2) {
    return {
      provided: true,
      value: null,
      error: `${fieldName} must be a valid non-negative number up to ${MAX_DECIMAL_12_2}`,
    };
  }
  return {
    provided: true,
    value: new Prisma.Decimal(num.toFixed(2)),
  };
}

export function parseStringArray(
  raw: unknown,
  fieldName: string
): { provided: boolean; value: string[]; error?: string } {
  if (raw === undefined) {
    return { provided: false, value: [] };
  }
  if (!Array.isArray(raw)) {
    return { provided: true, value: [], error: `${fieldName} must be an array of strings` };
  }
  if (raw.length > MAX_LENGTHS.ARRAY_ITEMS) {
    return {
      provided: true,
      value: [],
      error: `${fieldName} cannot exceed ${MAX_LENGTHS.ARRAY_ITEMS} entries`,
    };
  }
  const cleaned: string[] = [];
  for (const entry of raw) {
    if (typeof entry !== "string" || entry.trim().length === 0) {
      return {
        provided: true,
        value: [],
        error: `${fieldName} must contain only non-empty strings`,
      };
    }
    const trimmed = entry.trim();
    if (trimmed.length > MAX_LENGTHS.ARRAY_ITEM_TEXT) {
      return {
        provided: true,
        value: [],
        error: `${fieldName} entries cannot exceed ${MAX_LENGTHS.ARRAY_ITEM_TEXT} characters`,
      };
    }
    cleaned.push(trimmed);
  }
  return { provided: true, value: cleaned };
}

export function parseMinProviderLevel(
  raw: unknown
): { provided: boolean; value: number; error?: string } {
  if (raw === undefined) {
    return { provided: false, value: 0 };
  }
  const level = typeof raw === "number" ? raw : typeof raw === "string" ? Number(raw.trim()) : NaN;
  if (!Number.isInteger(level) || level < 0 || level > 4) {
    return {
      provided: true,
      value: 0,
      error: "minProviderLevel must be an integer between 0 and 4",
    };
  }
  return { provided: true, value: level };
}

export async function parseJsonObjectBody(
  req: Request
): Promise<{ body: Record<string, unknown> | null; error: NextResponse | null }> {
  try {
    const parsed: unknown = await req.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {
        body: null,
        error: NextResponse.json(
          { success: false, error: "Request body must be a JSON object" },
          { status: 400 }
        ),
      };
    }
    return { body: parsed as Record<string, unknown>, error: null };
  } catch {
    return {
      body: null,
      error: NextResponse.json(
        { success: false, error: "Invalid JSON request body" },
        { status: 400 }
      ),
    };
  }
}

export function ownershipForbiddenResponse(): NextResponse {
  return NextResponse.json(
    {
      success: false,
      error: "Forbidden: You do not have permission to access this enquiry",
    },
    { status: 403 }
  );
}

export function enquiryNotFoundResponse(): NextResponse {
  return NextResponse.json(
    { success: false, error: "Enquiry not found" },
    { status: 404 }
  );
}

export function statusConflictResponse(): NextResponse {
  return NextResponse.json(
    {
      success: false,
      error: "Conflict: Enquiry status was modified concurrently. Please refresh and try again.",
    },
    { status: 409 }
  );
}

export async function findOwnedEnquiry(enquiryId: string, customerId: string) {
  const enquiry = await prisma.enquiry.findUnique({
    where: { id: enquiryId },
  });

  if (!enquiry) {
    return { enquiry: null, error: enquiryNotFoundResponse() };
  }

  if (enquiry.customerId !== customerId) {
    return { enquiry: null, error: ownershipForbiddenResponse() };
  }

  return { enquiry, error: null };
}
