import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { Prisma, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth-guard";
import {
  MAX_LENGTHS,
  parseJsonObjectBody,
  parseStringArray,
  validateStringLength,
} from "@/lib/enquiry";
import { serializeCustomerProfile } from "@/lib/customer";

export const dynamic = "force-dynamic";

const OPTIONAL_STRING_FIELD_LIMITS = {
  fullName: MAX_LENGTHS.SHORT_TEXT,
  businessName: MAX_LENGTHS.TITLE,
  businessType: MAX_LENGTHS.SHORT_TEXT,
  city: MAX_LENGTHS.SHORT_TEXT,
  state: MAX_LENGTHS.SHORT_TEXT,
  country: MAX_LENGTHS.SHORT_TEXT,
  pincode: MAX_LENGTHS.PINCODE,
  gstin: MAX_LENGTHS.GSTIN,
  phone: MAX_LENGTHS.PHONE,
  website: MAX_LENGTHS.WEBSITE,
} as const;

const OPTIONAL_STRING_FIELDS = Object.keys(
  OPTIONAL_STRING_FIELD_LIMITS
) as (keyof typeof OPTIONAL_STRING_FIELD_LIMITS)[];

/**
 * GET /api/customer/profile
 * Returns authenticated CUSTOMER user and CustomerProfile without sensitive credentials.
 */
export async function GET(req: NextRequest) {
  try {
    const auth = await authenticateRequest(req, [Role.CUSTOMER]);
    if (auth.error) {
      return auth.error;
    }

    const { user } = auth;

    return NextResponse.json(
      {
        success: true,
        profile: {
          userId: user.id,
          email: user.email,
          phone: user.phone,
          role: user.role,
          accountStatus: user.accountStatus,
          isEmailVerified: user.isEmailVerified,
          isPhoneVerified: user.isPhoneVerified,
          customerProfile: serializeCustomerProfile(user.customerProfile),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get customer profile error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

async function handleUpdateCustomerProfile(req: NextRequest) {
  try {
    const auth = await authenticateRequest(req, [Role.CUSTOMER]);
    if (auth.error) {
      return auth.error;
    }

    const { body, error: bodyError } = await parseJsonObjectBody(req);
    if (bodyError || !body) {
      return bodyError!;
    }

    if (
      body.userId !== undefined ||
      body.isBusinessVerified !== undefined ||
      body.role !== undefined
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "userId, role, and isBusinessVerified cannot be modified by customer",
        },
        { status: 400 }
      );
    }

    const updateFields: Prisma.CustomerProfileUpdateInput = {};
    const createFields: Omit<Prisma.CustomerProfileUncheckedCreateInput, "id" | "userId"> = {};
    let hasUpdates = false;

    for (const field of OPTIONAL_STRING_FIELDS) {
      if (body[field] !== undefined) {
        if (body[field] !== null && typeof body[field] !== "string") {
          return NextResponse.json(
            { success: false, error: `${field} must be a string or null` },
            { status: 400 }
          );
        }
        const rawValue = typeof body[field] === "string" ? body[field].trim() || null : null;
        const normalized = field === "gstin" && rawValue ? rawValue.toUpperCase() : rawValue;
        if (normalized) {
          const lengthErr = validateStringLength(
            normalized,
            field,
            OPTIONAL_STRING_FIELD_LIMITS[field]
          );
          if (lengthErr) {
            return NextResponse.json({ success: false, error: lengthErr }, { status: 400 });
          }
          if (field === "gstin" && !/^[A-Z0-9]{15}$/.test(normalized)) {
            return NextResponse.json(
              { success: false, error: "gstin must be a 15-character alphanumeric identifier" },
              { status: 400 }
            );
          }
        }
        updateFields[field] = normalized;
        createFields[field] = normalized;
        hasUpdates = true;
      }
    }

    const marketplacesResult = parseStringArray(body.marketplacePresence, "marketplacePresence");
    if (marketplacesResult.error) {
      return NextResponse.json(
        { success: false, error: marketplacesResult.error },
        { status: 400 }
      );
    }
    if (marketplacesResult.provided) {
      updateFields.marketplacePresence = marketplacesResult.value;
      createFields.marketplacePresence = marketplacesResult.value;
      hasUpdates = true;
    }

    if (!hasUpdates) {
      return NextResponse.json(
        { success: false, error: "At least one valid profile field must be provided" },
        { status: 400 }
      );
    }

    const customerProfile = await prisma.customerProfile.upsert({
      where: { userId: auth.user.id },
      update: updateFields,
      create: {
        id: crypto.randomUUID(),
        userId: auth.user.id,
        ...createFields,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Customer profile updated successfully",
        customerProfile: serializeCustomerProfile(customerProfile),
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update customer profile error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/customer/profile
 */
export async function PUT(req: NextRequest) {
  return handleUpdateCustomerProfile(req);
}

/**
 * PATCH /api/customer/profile
 */
export async function PATCH(req: NextRequest) {
  return handleUpdateCustomerProfile(req);
}
