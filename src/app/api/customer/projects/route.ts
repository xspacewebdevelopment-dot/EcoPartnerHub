import { NextRequest } from "next/server";
import { handleGetCustomerOrders } from "@/lib/customer";

export const dynamic = "force-dynamic";

/**
 * GET /api/customer/projects
 * Alias for GET /api/customer/orders returning ProjectOrder history for the authenticated CUSTOMER.
 */
export async function GET(req: NextRequest) {
  return handleGetCustomerOrders(req);
}
