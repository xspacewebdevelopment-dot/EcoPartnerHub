import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { Role, VerificationStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { authenticateRequest } from "@/lib/auth-guard";

function isObject(value: unknown): value is Record<string, unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

export async function POST(req: Request) {
  try {
    // 1. Authenticate provider
    const auth = await authenticateRequest(req, [Role.PROVIDER]);

    if (auth.error) {
      return auth.error;
    }

    const profile = auth.user.providerProfile;

    if (!profile || profile.deletedAt !== null) {
      return NextResponse.json(
        { success: false, message: "Provider profile not found" },
        { status: 404 }
      );
    }

    // 2. Parse optional submission notes
    let submissionNotes: string | null = null;
    const rawBody = await req.text();

    if (rawBody.trim()) {
      let body: unknown;

      try {
        body = JSON.parse(rawBody);
      } catch {
        return NextResponse.json(
          { success: false, message: "Invalid JSON body" },
          { status: 400 }
        );
      }

      if (!isObject(body)) {
        return NextResponse.json(
          { success: false, message: "Invalid request body" },
          { status: 400 }
        );
      }

      const notes = body.submissionNotes;

      if (notes !== undefined && typeof notes !== "string") {
        return NextResponse.json(
          { success: false, message: "submissionNotes must be a string" },
          { status: 400 }
        );
      }

      submissionNotes =
        typeof notes === "string" ? notes.trim() || null : null;
    }

    // 3. Validate required business information
    if (
      !profile.businessName?.trim() ||
      !profile.description?.trim() ||
      !profile.taxId?.trim() ||
      !profile.registrationNumber?.trim()
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Complete business name, description, tax ID and registration number before submitting.",
        },
        { status: 400 }
      );
    }

    // 4. Require at least one provider service
    const serviceCount = await prisma.providerService.count({
      where: { providerId: profile.id },
    });

    if (serviceCount < 1) {
      return NextResponse.json(
        {
          success: false,
          message: "Add at least one service before submitting verification.",
        },
        { status: 400 }
      );
    }

    // 5. Create or resubmit the verification application
    const now = new Date();

    const result = await prisma.$transaction(async (tx) => {
      const existingApplication =
        await tx.verificationApplication.findUnique({
          where: { providerId: profile.id },
        });

      if (
        existingApplication?.status === VerificationStatus.PENDING ||
        existingApplication?.status === VerificationStatus.APPROVED ||
        (!existingApplication &&
          profile.verificationStatus === VerificationStatus.APPROVED)
      ) {
        throw new Error("VERIFICATION_ALREADY_SUBMITTED");
      }

      const application = existingApplication
        ? await tx.verificationApplication.update({
            where: { id: existingApplication.id },
            data: {
              status: VerificationStatus.PENDING,
              submittedAt: now,
              reviewerId: null,
              rejectionReason: null,
              reviewedAt: null,
              updatedAt: now,
            },
          })
        : await tx.verificationApplication.create({
            data: {
              id: randomUUID(),
              providerId: profile.id,
              status: VerificationStatus.PENDING,
              submittedAt: now,
              createdAt: now,
              updatedAt: now,
            },
          });

      // Keep the provider profile status in sync with the application.
      await tx.providerProfile.update({
        where: { id: profile.id },
        data: {
          verificationStatus: VerificationStatus.PENDING,
          isPubliclyVisible: false,
          verifiedAt: null,
        },
      });

      // Record the submission in the shared verification history.
      await tx.verificationHistory.create({
        data: {
          id: randomUUID(),
          applicationId: application.id,
          providerId: profile.id,
          actorId: auth.user.id,
          previousStatus: existingApplication?.status ?? null,
          newStatus: VerificationStatus.PENDING,
          reasonOrNote: submissionNotes,
          createdAt: now,
        },
      });

      return application;
    });

    return NextResponse.json(
      {
        success: true,
        message: "Verification submitted successfully.",
        data: {
          providerId: profile.id,
          applicationId: result.id,
          status: result.status,
          submittedAt: result.submittedAt,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "VERIFICATION_ALREADY_SUBMITTED"
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Your verification is already pending or has been approved.",
        },
        { status: 409 }
      );
    }

    console.error("Provider verification submission error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to submit verification.",
      },
      { status: 500 }
    );
  }
}
