import { NextRequest } from "next/server";
import { handleGetCustomerOrders } from "@/lib/customer";

export const dynamic = "force-dynamic";

/**
 * GET /api/customer/orders
 * Returns paginated ProjectOrder history for the authenticated CUSTOMER.
 */
export async function GET(req: NextRequest) {
  return handleGetCustomerOrders(req);
}
