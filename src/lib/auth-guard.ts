import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken, JWTPayload } from "@/lib/jwt";
import {
  Role,
  User,
  CustomerProfile,
  ProviderProfile,
} from "@prisma/client";

export type AuthenticatedUser = User & {
  customerProfile: CustomerProfile | null;
  providerProfile: ProviderProfile | null;
};

interface AuthSuccess {
  success: true;
  user: AuthenticatedUser;
  payload: JWTPayload;
  error: null;
  response: null;
}

interface AuthFailure {
  success: false;
  user: null;
  payload: null;
  error: NextResponse;
  response: NextResponse;
}

export type AuthResult = AuthSuccess | AuthFailure;

type AuthOptions = {
  allowedRoles: string[];
};

function authFailure(message: string, status: number): AuthFailure {
  const response = NextResponse.json(
    {
      success: false,
      error: message,
      message,
      statusCode: status,
    },
    { status }
  );

  return {
    success: false,
    user: null,
    payload: null,
    error: response,
    response,
  };
}

export async function authenticateRequest(
  req: Request,
  allowedRoles?: Role[] | AuthOptions
): Promise<AuthResult> {
  const authHeader = req.headers.get("authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return authFailure(
      "Unauthorized: Access token is missing or malformed",
      401
    );
  }

  const token = authHeader.substring(7).trim();

  if (!token || token === "null" || token === "undefined") {
    return authFailure(
      "Unauthorized: Access token is missing or malformed",
      401
    );
  }

  const payload = verifyToken(token);

  if (!payload) {
    return authFailure("Unauthorized: Invalid or expired token", 401);
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    include: {
      customerProfile: true,
      providerProfile: true,
    },
  });

  if (!user) {
    return authFailure("Unauthorized: User not found", 401);
  }

  if (user.tokenVersion !== payload.tokenVersion) {
    return authFailure(
      "Unauthorized: Session has expired or been revoked. Please log in again.",
      401
    );
  }

  if (user.accountStatus === "SUSPENDED") {
    return authFailure(
      "Forbidden: Account is suspended. Please contact platform operations.",
      403
    );
  }

  const requiredRoles: string[] | undefined = Array.isArray(allowedRoles)
    ? allowedRoles
    : allowedRoles?.allowedRoles;

  if (
    requiredRoles &&
    requiredRoles.length > 0 &&
    !requiredRoles.includes(user.role)
  ) {
    return authFailure(
      `Forbidden: Access denied. Required role: [${requiredRoles.join(
        ", "
      )}], your role: ${user.role}`,
      403
    );
  }

  return {
    success: true,
    user,
    payload,
    error: null,
    response: null,
  };
}
