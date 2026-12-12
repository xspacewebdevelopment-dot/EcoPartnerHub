import assert from "node:assert/strict";
import fs from "node:fs";
import Module, { registerHooks } from "node:module";
import path from "node:path";
import test, { beforeEach, describe } from "node:test";
import { pathToFileURL } from "node:url";
import {
  AccountStatus,
  EnquiryStatus,
  MembershipStatus,
  Prisma,
  ProjectOrderStatus,
  ProviderResponseStatus,
  QuotationStatus,
  Role,
  VerificationStatus,
} from "@prisma/client";

const ROOT = process.cwd();

// ---------------------------------------------------------------------------
// In-memory store & controllable auth state (zero database calls)
// ---------------------------------------------------------------------------
let currentActor = null;
let authOverrideError = null;
let conflictHooks = {
  forceEnquiryUpdateCountZero: false,
  forceProviderResponseUpdateCountZero: false,
  forceQuotationUpdateCountZero: false,
  forceAcceptEnquiryUpdateCountZero: false,
};

const store = {
  customerProfiles: new Map(),
  enquiries: new Map(),
  enquiryHistory: [],
  providerResponses: new Map(),
  quotations: new Map(),
  projectOrders: new Map(),
};

function resetState() {
  currentActor = null;
  authOverrideError = null;
  conflictHooks = {
    forceEnquiryUpdateCountZero: false,
    forceProviderResponseUpdateCountZero: false,
    forceQuotationUpdateCountZero: false,
    forceAcceptEnquiryUpdateCountZero: false,
  };
  store.customerProfiles.clear();
  store.enquiries.clear();
  store.enquiryHistory = [];
  store.providerResponses.clear();
  store.quotations.clear();
  store.projectOrders.clear();
}

const USERS = {
  customer1: {
    id: "cust-1",
    email: "customer1@example.com",
    phone: "+919000000001",
    role: Role.CUSTOMER,
    accountStatus: AccountStatus.ACTIVE,
    isEmailVerified: true,
    isPhoneVerified: false,
    customerProfile: {
      id: "cp-1",
      userId: "cust-1",
      fullName: "Customer One",
      businessName: "Green D2C",
      businessType: "D2C",
      city: "Bengaluru",
      state: "Karnataka",
      country: "India",
      pincode: "560001",
      marketplacePresence: ["Amazon"],
      isBusinessVerified: true,
      gstin: null,
      phone: null,
      website: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    providerProfile: null,
  },
  customer2: {
    id: "cust-2",
    email: "customer2@example.com",
    phone: "+919000000002",
    role: Role.CUSTOMER,
    accountStatus: AccountStatus.ACTIVE,
    isEmailVerified: true,
    isPhoneVerified: false,
    customerProfile: null,
    providerProfile: null,
  },
  eligibleProvider: {
    id: "prov-user-1",
    email: "provider1@example.com",
    phone: "+919000000003",
    role: Role.PROVIDER,
    accountStatus: AccountStatus.ACTIVE,
    isEmailVerified: true,
    isPhoneVerified: false,
    customerProfile: null,
    providerProfile: {
      id: "prov-prof-1",
      userId: "prov-user-1",
      legalName: "Apex Agency LLP",
      displayName: "Apex Growth",
      verificationStatus: VerificationStatus.APPROVED,
      membershipStatus: MembershipStatus.ACTIVE,
      verificationLevel: 2,
      serviceCategories: ["ACCOUNT_MANAGEMENT", "CATALOGING"],
    },
  },
  otherProvider: {
    id: "prov-user-2",
    email: "provider2@example.com",
    phone: "+919000000004",
    role: Role.PROVIDER,
    accountStatus: AccountStatus.ACTIVE,
    isEmailVerified: true,
    isPhoneVerified: false,
    customerProfile: null,
    providerProfile: {
      id: "prov-prof-2",
      userId: "prov-user-2",
      legalName: "Other Agency Pvt Ltd",
      displayName: "Other Growth",
      verificationStatus: VerificationStatus.APPROVED,
      membershipStatus: MembershipStatus.ACTIVE,
      verificationLevel: 3,
      serviceCategories: ["ACCOUNT_MANAGEMENT", "LOGISTICS"],
    },
  },
  unverifiedProvider: {
    id: "prov-user-3",
    email: "unverified@example.com",
    phone: "+919000000005",
    role: Role.PROVIDER,
    accountStatus: AccountStatus.ACTIVE,
    isEmailVerified: true,
    isPhoneVerified: false,
    customerProfile: null,
    providerProfile: {
      id: "prov-prof-3",
      userId: "prov-user-3",
      legalName: "Pending Agency",
      displayName: "Pending Agency",
      verificationStatus: VerificationStatus.PENDING,
      membershipStatus: MembershipStatus.PENDING,
      verificationLevel: 0,
      serviceCategories: ["ACCOUNT_MANAGEMENT"],
    },
  },
  lowLevelProvider: {
    id: "prov-user-4",
    email: "lowlevel@example.com",
    phone: "+919000000006",
    role: Role.PROVIDER,
    accountStatus: AccountStatus.ACTIVE,
    isEmailVerified: true,
    isPhoneVerified: false,
    customerProfile: null,
    providerProfile: {
      id: "prov-prof-4",
      userId: "prov-user-4",
      legalName: "Level 0 Agency",
      displayName: "Level 0 Agency",
      verificationStatus: VerificationStatus.APPROVED,
      membershipStatus: MembershipStatus.ACTIVE,
      verificationLevel: 0,
      serviceCategories: ["ACCOUNT_MANAGEMENT"],
    },
  },
};

function jsonResponse(body, init = {}) {
  const status = init.status ?? 200;
  return {
    status,
    async json() {
      return body;
    },
  };
}

function makeMockRequest(url, options = {}) {
  const parsed = new URL(url, "http://localhost:3000");
  const rawBody = options.body !== undefined ? options.body : "";
  return {
    nextUrl: { searchParams: parsed.searchParams },
    headers: new Headers(options.headers || {}),
    async json() {
      if (typeof rawBody === "string") {
        return JSON.parse(rawBody);
      }
      return rawBody;
    },
    async text() {
      if (typeof rawBody === "string") return rawBody;
      return JSON.stringify(rawBody);
    },
  };
}

function matchesEnquiryWhere(enq, where = {}) {
  if (where.id && enq.id !== where.id) return false;
  if (where.customerId && enq.customerId !== where.customerId) return false;
  if (where.serviceCategory) {
    if (typeof where.serviceCategory === "string" && enq.serviceCategory !== where.serviceCategory) {
      return false;
    }
    if (where.serviceCategory.in && !where.serviceCategory.in.includes(enq.serviceCategory)) {
      return false;
    }
  }
  if (where.minProviderLevel?.lte !== undefined && enq.minProviderLevel > where.minProviderLevel.lte) {
    return false;
  }
  if (where.status) {
    if (typeof where.status === "string" && enq.status !== where.status) return false;
    if (where.status.in && !where.status.in.includes(enq.status)) return false;
    if (where.status.notIn && where.status.notIn.includes(enq.status)) return false;
  }
  if (where.ProviderResponse?.none?.providerId) {
    const pid = where.ProviderResponse.none.providerId;
    for (const r of store.providerResponses.values()) {
      if (r.enquiryId === enq.id && r.providerId === pid) return false;
    }
  }
  if (where.OR) {
    const anyMatch = where.OR.some((clause) => {
      if (clause.title?.contains) {
        return enq.title.toLowerCase().includes(clause.title.contains.toLowerCase());
      }
      if (clause.enquiryNumber?.contains) {
        return (enq.enquiryNumber || "").toLowerCase().includes(clause.enquiryNumber.contains.toLowerCase());
      }
      if (clause.description?.contains) {
        return enq.description.toLowerCase().includes(clause.description.contains.toLowerCase());
      }
      return false;
    });
    if (!anyMatch) return false;
  }
  return true;
}

function computeEnquiryCounts(enqId, countSelect = {}) {
  const quoteNotStatus = countSelect?.Quotation?.where?.status?.not;
  return {
    ProviderResponse: [...store.providerResponses.values()].filter((r) => r.enquiryId === enqId).length,
    Quotation: [...store.quotations.values()].filter(
      (q) => q.enquiryId === enqId && (!quoteNotStatus || q.status !== quoteNotStatus)
    ).length,
    ProjectOrder: [...store.projectOrders.values()].filter((o) => o.enquiryId === enqId).length,
  };
}

function hydrateEnquiry(enq, include = {}, select = null) {
  if (select) {
    const out = {};
    for (const [k, v] of Object.entries(select)) {
      if (!v) continue;
      if (k === "_count") {
        out._count = computeEnquiryCounts(enq.id, v.select);
      } else if (k === "ProviderResponse") {
        const pid = v.where?.providerId;
        out.ProviderResponse = [...store.providerResponses.values()].filter(
          (r) => r.enquiryId === enq.id && (!pid || r.providerId === pid)
        );
      } else {
        out[k] = enq[k];
      }
    }
    return out;
  }
  const copy = { ...enq };
  if (include.EnquiryStatusHistory) {
    copy.EnquiryStatusHistory = store.enquiryHistory.filter((h) => h.enquiryId === enq.id);
  }
  if (include._count) {
    copy._count = computeEnquiryCounts(enq.id, include._count.select);
  }
  return copy;
}

function createPrismaMock() {
  const prismaMock = {
    customerProfile: {
      async upsert({ where, update, create }) {
        const existing = store.customerProfiles.get(where.userId);
        const now = new Date();
        const saved = existing
          ? { ...existing, ...update, updatedAt: now }
          : { ...create, createdAt: now, updatedAt: now };
        store.customerProfiles.set(where.userId, saved);
        return saved;
      },
    },
    enquiry: {
      async create({ data }) {
        const record = { ...data };
        store.enquiries.set(record.id, record);
        return record;
      },
      async count({ where = {} }) {
        return [...store.enquiries.values()].filter((e) => matchesEnquiryWhere(e, where)).length;
      },
      async findMany({ where = {}, skip = 0, take = 10, include, select }) {
        const rows = [...store.enquiries.values()]
          .filter((e) => matchesEnquiryWhere(e, where))
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
          .slice(skip, skip + take);
        return rows.map((e) => hydrateEnquiry(e, include, select));
      },
      async findUnique({ where, include, select }) {
        const enq = store.enquiries.get(where.id);
        return enq ? hydrateEnquiry(enq, include, select) : null;
      },
      async updateMany({ where = {}, data }) {
        if (conflictHooks.forceEnquiryUpdateCountZero || conflictHooks.forceAcceptEnquiryUpdateCountZero) {
          return { count: 0 };
        }
        let count = 0;
        for (const [id, enq] of store.enquiries.entries()) {
          if (matchesEnquiryWhere(enq, where)) {
            store.enquiries.set(id, { ...enq, ...data });
            count++;
          }
        }
        return { count };
      },
      async groupBy({ where = {} }) {
        const map = new Map();
        for (const enq of store.enquiries.values()) {
          if (matchesEnquiryWhere(enq, where)) {
            map.set(enq.status, (map.get(enq.status) || 0) + 1);
          }
        }
        return [...map.entries()].map(([status, c]) => ({ status, _count: { status: c } }));
      },
    },
    enquiryStatusHistory: {
      async create({ data }) {
        const record = { ...data };
        store.enquiryHistory.push(record);
        return record;
      },
      async findMany({ where = {}, take }) {
        let rows = store.enquiryHistory.filter((h) => {
          if (where.enquiryId && h.enquiryId !== where.enquiryId) return false;
          if (where.Enquiry?.customerId) {
            const enq = store.enquiries.get(h.enquiryId);
            if (!enq || enq.customerId !== where.Enquiry.customerId) return false;
          }
          return true;
        });
        if (take) rows = rows.slice(0, take);
        return rows.map((h) => ({
          ...h,
          changedByUser: Object.values(USERS).find((u) => u.id === h.changedBy) || null,
          Enquiry: store.enquiries.get(h.enquiryId) || null,
        }));
      },
    },
    providerResponse: {
      async findUnique({ where }) {
        if (where.id) return store.providerResponses.get(where.id) || null;
        if (where.enquiryId_providerId) {
          const { enquiryId, providerId } = where.enquiryId_providerId;
          for (const r of store.providerResponses.values()) {
            if (r.enquiryId === enquiryId && r.providerId === providerId) return r;
          }
        }
        return null;
      },
      async create({ data }) {
        for (const r of store.providerResponses.values()) {
          if (r.enquiryId === data.enquiryId && r.providerId === data.providerId) {
            throw new Prisma.PrismaClientKnownRequestError("Unique constraint", {
              code: "P2002",
              clientVersion: "6.19.3",
            });
          }
        }
        const record = { ...data };
        store.providerResponses.set(record.id, record);
        return record;
      },
      async updateMany({ where = {}, data }) {
        if (conflictHooks.forceProviderResponseUpdateCountZero) {
          return { count: 0 };
        }
        let count = 0;
        for (const [id, r] of store.providerResponses.entries()) {
          if (where.id && r.id !== where.id) continue;
          if (where.enquiryId && r.enquiryId !== where.enquiryId) continue;
          if (where.providerId && r.providerId !== where.providerId) continue;
          if (where.status) {
            if (typeof where.status === "string" && r.status !== where.status) continue;
            if (where.status.in && !where.status.in.includes(r.status)) continue;
          }
          store.providerResponses.set(id, { ...r, ...data });
          count++;
        }
        return { count };
      },
    },
    quotation: {
      async findFirst({ where = {} }) {
        for (const q of store.quotations.values()) {
          if (where.id?.not && q.id === where.id.not) continue;
          if (where.enquiryId && q.enquiryId !== where.enquiryId) continue;
          if (where.providerId && q.providerId !== where.providerId) continue;
          if (where.status?.in && !where.status.in.includes(q.status)) continue;
          return q;
        }
        return null;
      },
      async create({ data }) {
        const record = { ...data };
        store.quotations.set(record.id, record);
        return record;
      },
      async findUnique({ where, include = {} }) {
        const q = store.quotations.get(where.id);
        if (!q) return null;
        const out = { ...q };
        if (include.Enquiry) out.Enquiry = store.enquiries.get(q.enquiryId) || null;
        if (include.ProviderProfile) {
          out.ProviderProfile =
            Object.values(USERS).find((u) => u.providerProfile?.id === q.providerId)
              ?.providerProfile || null;
        }
        if (include.ProjectOrder) {
          out.ProjectOrder =
            [...store.projectOrders.values()].find((o) => o.quotationId === q.id) || null;
        }
        return out;
      },
      async count({ where = {} }) {
        return [...store.quotations.values()].filter((q) => {
          if (where.customerId && q.customerId !== where.customerId) return false;
          if (where.providerId && q.providerId !== where.providerId) return false;
          if (where.enquiryId && q.enquiryId !== where.enquiryId) return false;
          if (where.status) {
            if (typeof where.status === "string" && q.status !== where.status) return false;
            if (where.status.not && q.status === where.status.not) return false;
          }
          return true;
        }).length;
      },
      async findMany({ where = {}, skip = 0, take = 10, include = {} }) {
        const rows = [...store.quotations.values()]
          .filter((q) => {
            if (where.customerId && q.customerId !== where.customerId) return false;
            if (where.providerId && q.providerId !== where.providerId) return false;
            if (where.enquiryId && q.enquiryId !== where.enquiryId) return false;
            if (where.status) {
              if (typeof where.status === "string" && q.status !== where.status) return false;
              if (where.status.not && q.status === where.status.not) return false;
            }
            return true;
          })
          .slice(skip, skip + take);
        return rows.map((q) => ({
          ...q,
          ...(include.Enquiry ? { Enquiry: store.enquiries.get(q.enquiryId) || null } : {}),
          ...(include.ProviderProfile
            ? {
                ProviderProfile:
                  Object.values(USERS).find((u) => u.providerProfile?.id === q.providerId)
                    ?.providerProfile || null,
              }
            : {}),
          ...(include.ProjectOrder
            ? {
                ProjectOrder:
                  [...store.projectOrders.values()].find((o) => o.quotationId === q.id) || null,
              }
            : {}),
        }));
      },
      async updateMany({ where = {}, data }) {
        if (conflictHooks.forceQuotationUpdateCountZero) {
          return { count: 0 };
        }
        let count = 0;
        for (const [id, q] of store.quotations.entries()) {
          if (where.id && q.id !== where.id) continue;
          if (where.providerId && q.providerId !== where.providerId) continue;
          if (where.customerId && q.customerId !== where.customerId) continue;
          if (where.status && q.status !== where.status) continue;
          store.quotations.set(id, { ...q, ...data });
          count++;
        }
        return { count };
      },
      async groupBy({ where = {} }) {
        const map = new Map();
        for (const q of store.quotations.values()) {
          if (where.customerId && q.customerId !== where.customerId) continue;
          if (where.status?.not && q.status === where.status.not) continue;
          map.set(q.status, (map.get(q.status) || 0) + 1);
        }
        return [...map.entries()].map(([status, c]) => ({ status, _count: { status: c } }));
      },
      async aggregate({ where = {} }) {
        let sum = new Prisma.Decimal(0);
        let found = false;
        for (const q of store.quotations.values()) {
          if (where.customerId && q.customerId !== where.customerId) continue;
          if (where.status && q.status !== where.status) continue;
          sum = sum.add(q.totalAmount);
          found = true;
        }
        return { _sum: { totalAmount: found ? sum : null } };
      },
    },
    projectOrder: {
      async create({ data }) {
        if (data.quotationId) {
          for (const existingOrder of store.projectOrders.values()) {
            if (existingOrder.quotationId === data.quotationId) {
              throw new Prisma.PrismaClientKnownRequestError("Unique constraint failed", {
                code: "P2002",
                clientVersion: "6.19.3",
              });
            }
          }
        }
        const record = { ...data };
        store.projectOrders.set(record.id, record);
        return record;
      },
      async count({ where = {} }) {
        return [...store.projectOrders.values()].filter((o) => {
          if (where.customerId && o.customerId !== where.customerId) return false;
          if (where.status && o.status !== where.status) return false;
          return true;
        }).length;
      },
      async findMany({ where = {}, skip = 0, take = 10 }) {
        return [...store.projectOrders.values()]
          .filter((o) => {
            if (where.customerId && o.customerId !== where.customerId) return false;
            if (where.status && o.status !== where.status) return false;
            return true;
          })
          .slice(skip, skip + take)
          .map((o) => ({
            ...o,
            Enquiry: store.enquiries.get(o.enquiryId) || null,
            Quotation: o.quotationId ? store.quotations.get(o.quotationId) || null : null,
            ProviderProfile:
              Object.values(USERS).find((u) => u.providerProfile?.id === o.providerId)
                ?.providerProfile || null,
          }));
      },
      async groupBy({ by = ["status"], where = {} }) {
        const filtered = [...store.projectOrders.values()].filter((o) => {
          if (where.customerId && o.customerId !== where.customerId) return false;
          if (where.status) {
            if (typeof where.status === "string" && o.status !== where.status) return false;
            if (where.status.not && o.status === where.status.not) return false;
          }
          return true;
        });

        if (by.includes("currency")) {
          const map = new Map();
          for (const o of filtered) {
            const prev = map.get(o.currency) || new Prisma.Decimal(0);
            map.set(o.currency, prev.add(o.totalAmount));
          }
          return [...map.entries()].map(([currency, sum]) => ({
            currency,
            _sum: { totalAmount: sum },
          }));
        }

        const map = new Map();
        for (const o of filtered) {
          map.set(o.status, (map.get(o.status) || 0) + 1);
        }
        return [...map.entries()].map(([status, c]) => ({ status, _count: { status: c } }));
      },
    },
    async $transaction(fn) {
      const snapshot = {
        enquiries: new Map([...store.enquiries.entries()].map(([k, v]) => [k, { ...v }])),
        enquiryHistory: store.enquiryHistory.map((h) => ({ ...h })),
        providerResponses: new Map([...store.providerResponses.entries()].map(([k, v]) => [k, { ...v }])),
        quotations: new Map([...store.quotations.entries()].map(([k, v]) => [k, { ...v }])),
        projectOrders: new Map([...store.projectOrders.entries()].map(([k, v]) => [k, { ...v }])),
      };
      try {
        return await fn(prismaMock);
      } catch (err) {
        store.enquiries = snapshot.enquiries;
        store.enquiryHistory = snapshot.enquiryHistory;
        store.providerResponses = snapshot.providerResponses;
        store.quotations = snapshot.quotations;
        store.projectOrders = snapshot.projectOrders;
        throw err;
      }
    },
  };
  return prismaMock;
}

const prismaMock = createPrismaMock();

async function authenticateMock(req, allowedRoles) {
  if (authOverrideError) {
    return { user: null, payload: null, error: authOverrideError };
  }
  const authHeader = req.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return {
      user: null,
      payload: null,
      error: jsonResponse({ success: false, error: "Unauthorized: Missing token" }, { status: 401 }),
    };
  }
  if (!currentActor) {
    return {
      user: null,
      payload: null,
      error: jsonResponse({ success: false, error: "Unauthorized: Invalid token" }, { status: 401 }),
    };
  }
  if (allowedRoles && allowedRoles.length > 0 && !allowedRoles.includes(currentActor.role)) {
    return {
      user: null,
      payload: null,
      error: jsonResponse({ success: false, error: "Forbidden: Role mismatch" }, { status: 403 }),
    };
  }
  return { user: currentActor, payload: { userId: currentActor.id }, error: null };
}

globalThis.__TASK1_TEST_MOCKS__ = {
  prismaMock,
  authenticateMock,
  jsonResponse,
};

// Register ESM resolver & loader hooks to bind real TS routes to our mocks
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "next/server") {
      return { url: "mock:next-server", shortCircuit: true };
    }
    if (specifier === "@/lib/prisma") {
      return { url: "mock:prisma", shortCircuit: true };
    }
    if (specifier === "@/lib/auth-guard") {
      return { url: "mock:auth-guard", shortCircuit: true };
    }
    if (specifier.startsWith("@/")) {
      const target = path.join(ROOT, "src", specifier.slice(2) + ".ts");
      if (fs.existsSync(target)) {
        return { url: pathToFileURL(target).href, shortCircuit: true };
      }
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url === "mock:next-server") {
      return {
        format: "module",
        shortCircuit: true,
        source: `
          export class NextRequest {}
          export const NextResponse = {
            json(body, init) { return globalThis.__TASK1_TEST_MOCKS__.jsonResponse(body, init); }
          };
        `,
      };
    }
    if (url === "mock:prisma") {
      return {
        format: "module",
        shortCircuit: true,
        source: `export const prisma = globalThis.__TASK1_TEST_MOCKS__.prismaMock; export default prisma;`,
      };
    }
    if (url === "mock:auth-guard") {
      return {
        format: "module",
        shortCircuit: true,
        source: `export const authenticateRequest = globalThis.__TASK1_TEST_MOCKS__.authenticateMock; export const AuthenticatedUser = undefined;`,
      };
    }
    return nextLoad(url, context);
  },
});

const customerProfileRoute = await import(
  pathToFileURL(path.join(ROOT, "src/app/api/customer/profile/route.ts")).href
);
const customerDashboardRoute = await import(
  pathToFileURL(path.join(ROOT, "src/app/api/customer/dashboard/route.ts")).href
);
const customerEnquiryHistoryRoute = await import(
  pathToFileURL(path.join(ROOT, "src/app/api/customer/enquiries/history/route.ts")).href
);
const customerOrdersRoute = await import(
  pathToFileURL(path.join(ROOT, "src/app/api/customer/orders/route.ts")).href
);
const customerProjectsRoute = await import(
  pathToFileURL(path.join(ROOT, "src/app/api/customer/projects/route.ts")).href
);
const enquiriesRoute = await import(
  pathToFileURL(path.join(ROOT, "src/app/api/enquiries/route.ts")).href
);
const enquiryDetailRoute = await import(
  pathToFileURL(path.join(ROOT, "src/app/api/enquiries/[id]/route.ts")).href
);
const enquiryCancelRoute = await import(
  pathToFileURL(path.join(ROOT, "src/app/api/enquiries/[id]/cancel/route.ts")).href
);
const enquiryHistoryRoute = await import(
  pathToFileURL(path.join(ROOT, "src/app/api/enquiries/[id]/history/route.ts")).href
);
const providerLeadsRoute = await import(
  pathToFileURL(path.join(ROOT, "src/app/api/provider/leads/route.ts")).href
);
const providerLeadDetailRoute = await import(
  pathToFileURL(path.join(ROOT, "src/app/api/provider/leads/[id]/route.ts")).href
);
const providerResponsesRoute = await import(
  pathToFileURL(path.join(ROOT, "src/app/api/provider/responses/route.ts")).href
);
const providerResponseDetailRoute = await import(
  pathToFileURL(path.join(ROOT, "src/app/api/provider/responses/[id]/route.ts")).href
);
const quotationsRoute = await import(
  pathToFileURL(path.join(ROOT, "src/app/api/quotations/route.ts")).href
);
const quotationDetailRoute = await import(
  pathToFileURL(path.join(ROOT, "src/app/api/quotations/[id]/route.ts")).href
);
const quotationAcceptRoute = await import(
  pathToFileURL(path.join(ROOT, "src/app/api/quotations/[id]/accept/route.ts")).href
);
const quotationRejectRoute = await import(
  pathToFileURL(path.join(ROOT, "src/app/api/quotations/[id]/reject/route.ts")).href
);

function authHeaders() {
  return { authorization: "Bearer test-token" };
}

beforeEach(() => {
  resetState();
});

describe("Customer Profile, Dashboard & History APIs (mocked DB)", () => {
  test("rejects unauthenticated and wrong-role access", async () => {
    const res401 = await customerProfileRoute.GET(makeMockRequest("/api/customer/profile"));
    assert.equal(res401.status, 401);

    currentActor = USERS.eligibleProvider;
    const res403 = await customerProfileRoute.GET(
      makeMockRequest("/api/customer/profile", { headers: authHeaders() })
    );
    assert.equal(res403.status, 403);
  });

  test("gets and updates customer profile while blocking privileged fields", async () => {
    currentActor = USERS.customer1;
    const getRes = await customerProfileRoute.GET(
      makeMockRequest("/api/customer/profile", { headers: authHeaders() })
    );
    assert.equal(getRes.status, 200);
    const getBody = await getRes.json();
    assert.equal(getBody.profile.email, "customer1@example.com");

    const blockedRes = await customerProfileRoute.PATCH(
      makeMockRequest("/api/customer/profile", {
        method: "PATCH",
        headers: authHeaders(),
        body: { isBusinessVerified: true },
      })
    );
    assert.equal(blockedRes.status, 400);

    const patchRes = await customerProfileRoute.PATCH(
      makeMockRequest("/api/customer/profile", {
        method: "PATCH",
        headers: authHeaders(),
        body: { city: "Pune", gstin: "27abcde1234f1z5", marketplacePresence: ["Amazon", "Nykaa"] },
      })
    );
    assert.equal(patchRes.status, 200);
    const patchBody = await patchRes.json();
    assert.equal(patchBody.customerProfile.city, "Pune");
    assert.equal(patchBody.customerProfile.gstin, "27ABCDE1234F1Z5");
  });

  test("aggregates customer dashboard metrics, enquiry history, and order history", async () => {
    currentActor = USERS.customer1;
    await enquiriesRoute.POST(
      makeMockRequest("/api/enquiries", {
        method: "POST",
        headers: authHeaders(),
        body: {
          title: "Scale Amazon Ads",
          serviceCategory: "ACCOUNT_MANAGEMENT",
          description: "Need PPC specialist",
          budgetMin: 20000,
          budgetMax: 50000,
        },
      })
    );

    const dashRes = await customerDashboardRoute.GET(
      makeMockRequest("/api/customer/dashboard", { headers: authHeaders() })
    );
    assert.equal(dashRes.status, 200);
    const dashBody = await dashRes.json();
    assert.equal(dashBody.dashboard.metrics.enquiries.total, 1);
    assert.equal(dashBody.dashboard.metrics.enquiries.open, 1);

    const histRes = await customerEnquiryHistoryRoute.GET(
      makeMockRequest("/api/customer/enquiries/history?page=1&limit=5", {
        headers: authHeaders(),
      })
    );
    assert.equal(histRes.status, 200);
    assert.equal((await histRes.json()).pagination.total, 1);

    const ordRes = await customerOrdersRoute.GET(
      makeMockRequest("/api/customer/orders?page=1&limit=5", { headers: authHeaders() })
    );
    assert.equal(ordRes.status, 200);
    assert.equal((await ordRes.json()).orders.length, 0);
  });
});

describe("Customer Enquiry APIs (mocked DB)", () => {
  test("creates enquiry with initial history, handles metadata: null, and enforces customer isolation", async () => {
    currentActor = USERS.customer1;
    const missingRes = await enquiriesRoute.POST(
      makeMockRequest("/api/enquiries", {
        method: "POST",
        headers: authHeaders(),
        body: { serviceCategory: "ACCOUNT_MANAGEMENT" },
      })
    );
    assert.equal(missingRes.status, 400);

    const createRes = await enquiriesRoute.POST(
      makeMockRequest("/api/enquiries", {
        method: "POST",
        headers: authHeaders(),
        body: {
          title: "Flipkart Growth",
          serviceCategory: "ACCOUNT_MANAGEMENT",
          description: "Catalog & Ads",
          budgetMin: 10000,
          budgetMax: 25000,
          metadata: null,
        },
      })
    );
    assert.equal(createRes.status, 201);
    const created = (await createRes.json()).enquiry;
    assert.equal(created.metadata, Prisma.JsonNull);
    assert.equal(store.enquiryHistory.length, 1);

    currentActor = USERS.customer2;
    const forbiddenDetail = await enquiryDetailRoute.GET(
      makeMockRequest(`/api/enquiries/${created.id}`, { headers: authHeaders() }),
      { params: Promise.resolve({ id: created.id }) }
    );
    assert.equal(forbiddenDetail.status, 403);

    const listC2 = await enquiriesRoute.GET(
      makeMockRequest("/api/enquiries?page=1&limit=10", { headers: authHeaders() })
    );
    assert.equal((await listC2.json()).enquiries.length, 0);
  });

  test("handles concurrent status conflict (409) on PATCH and POST /cancel", async () => {
    currentActor = USERS.customer1;
    const createRes = await enquiriesRoute.POST(
      makeMockRequest("/api/enquiries", {
        method: "POST",
        headers: authHeaders(),
        body: {
          title: "Draft Enquiry",
          serviceCategory: "ACCOUNT_MANAGEMENT",
          description: "Test concurrency",
          status: "DRAFT",
        },
      })
    );
    const enquiryId = (await createRes.json()).enquiry.id;

    conflictHooks.forceEnquiryUpdateCountZero = true;
    const conflictPatch = await enquiryDetailRoute.PATCH(
      makeMockRequest(`/api/enquiries/${enquiryId}`, {
        method: "PATCH",
        headers: authHeaders(),
        body: { status: "OPEN" },
      }),
      { params: Promise.resolve({ id: enquiryId }) }
    );
    assert.equal(conflictPatch.status, 409);

    const conflictCancel = await enquiryCancelRoute.POST(
      makeMockRequest(`/api/enquiries/${enquiryId}/cancel`, {
        method: "POST",
        headers: authHeaders(),
        body: { reason: "No longer needed" },
      }),
      { params: Promise.resolve({ id: enquiryId }) }
    );
    assert.equal(conflictCancel.status, 409);
    assert.equal(store.enquiryHistory.length, 1);

    conflictHooks.forceEnquiryUpdateCountZero = false;
    const cancelRes = await enquiryCancelRoute.POST(
      makeMockRequest(`/api/enquiries/${enquiryId}/cancel`, {
        method: "POST",
        headers: authHeaders(),
        body: { reason: "Cancelled cleanly" },
      }),
      { params: Promise.resolve({ id: enquiryId }) }
    );
    assert.equal(cancelRes.status, 200);
    assert.equal((await cancelRes.json()).enquiry.status, EnquiryStatus.CANCELLED);

    const histRes = await enquiryHistoryRoute.GET(
      makeMockRequest(`/api/enquiries/${enquiryId}/history`, { headers: authHeaders() }),
      { params: Promise.resolve({ id: enquiryId }) }
    );
    assert.equal(histRes.status, 200);
    assert.equal((await histRes.json()).history.length, 2);
  });
});

describe("Provider Leads & Responses APIs (mocked DB)", () => {
  async function createCustomerEnquiry(overrides = {}) {
    currentActor = USERS.customer1;
    const res = await enquiriesRoute.POST(
      makeMockRequest("/api/enquiries", {
        method: "POST",
        headers: authHeaders(),
        body: {
          title: "Marketplace Operations",
          serviceCategory: "ACCOUNT_MANAGEMENT",
          description: "Scale marketplace revenue",
          budgetMin: 25000,
          budgetMax: 50000,
          minProviderLevel: 1,
          ...overrides,
        },
      })
    );
    return (await res.json()).enquiry;
  }

  test("enforces provider verification/membership/level eligibility and hides customerId", async () => {
    const enq = await createCustomerEnquiry({ minProviderLevel: 1 });

    currentActor = USERS.unverifiedProvider;
    const unverifiedRes = await providerLeadsRoute.GET(
      makeMockRequest("/api/provider/leads", { headers: authHeaders() })
    );
    assert.equal(unverifiedRes.status, 403);

    currentActor = USERS.lowLevelProvider;
    const lowLevelDetail = await providerLeadDetailRoute.GET(
      makeMockRequest(`/api/provider/leads/${enq.id}`, { headers: authHeaders() }),
      { params: Promise.resolve({ id: enq.id }) }
    );
    assert.equal(lowLevelDetail.status, 403);

    currentActor = USERS.eligibleProvider;
    const leadsRes = await providerLeadsRoute.GET(
      makeMockRequest("/api/provider/leads?page=1&limit=10", { headers: authHeaders() })
    );
    assert.equal(leadsRes.status, 200);
    const leadsBody = await leadsRes.json();
    assert.equal(leadsBody.leads.length, 1);
    assert.equal("customerId" in leadsBody.leads[0], false);
  });

  test("prevents duplicate responses (409), excludes responded leads, and protects response updates", async () => {
    const enq = await createCustomerEnquiry();
    currentActor = USERS.eligibleProvider;

    const createResp = await providerResponsesRoute.POST(
      makeMockRequest("/api/provider/responses", {
        method: "POST",
        headers: authHeaders(),
        body: {
          enquiryId: enq.id,
          providerId: "tampered-id",
          message: "Ready to execute",
          proposedBudget: 40000,
          estimatedDuration: "30 days",
        },
      })
    );
    assert.equal(createResp.status, 201);
    const resp = (await createResp.json()).response;
    assert.equal(resp.providerId, USERS.eligibleProvider.providerProfile.id);
    assert.equal(resp.status, ProviderResponseStatus.SUBMITTED);

    // Excluded from GET /api/provider/leads after responding
    const leadsAfter = await providerLeadsRoute.GET(
      makeMockRequest("/api/provider/leads", { headers: authHeaders() })
    );
    assert.equal((await leadsAfter.json()).leads.length, 0);

    // Duplicate response -> 409
    const dupResp = await providerResponsesRoute.POST(
      makeMockRequest("/api/provider/responses", {
        method: "POST",
        headers: authHeaders(),
        body: { enquiryId: enq.id, message: "Second pitch" },
      })
    );
    assert.equal(dupResp.status, 409);

    // Other provider cannot update
    currentActor = USERS.otherProvider;
    const forbiddenUpdate = await providerResponseDetailRoute.PATCH(
      makeMockRequest(`/api/provider/responses/${resp.id}`, {
        method: "PATCH",
        headers: authHeaders(),
        body: { message: "Hijack" },
      }),
      { params: Promise.resolve({ id: resp.id }) }
    );
    assert.equal(forbiddenUpdate.status, 403);

    // Cannot modify enquiryId or providerId
    currentActor = USERS.eligibleProvider;
    const immutableUpdate = await providerResponseDetailRoute.PATCH(
      makeMockRequest(`/api/provider/responses/${resp.id}`, {
        method: "PATCH",
        headers: authHeaders(),
        body: { enquiryId: "other-enq" },
      }),
      { params: Promise.resolve({ id: resp.id }) }
    );
    assert.equal(immutableUpdate.status, 400);

    // Withdraw and verify subsequent edit fails (400)
    const withdrawRes = await providerResponseDetailRoute.PATCH(
      makeMockRequest(`/api/provider/responses/${resp.id}`, {
        method: "PATCH",
        headers: authHeaders(),
        body: { status: ProviderResponseStatus.WITHDRAWN },
      }),
      { params: Promise.resolve({ id: resp.id }) }
    );
    assert.equal(withdrawRes.status, 200);

    const postWithdrawEdit = await providerResponseDetailRoute.PATCH(
      makeMockRequest(`/api/provider/responses/${resp.id}`, {
        method: "PATCH",
        headers: authHeaders(),
        body: { message: "Edit after withdraw" },
      }),
      { params: Promise.resolve({ id: resp.id }) }
    );
    assert.equal(postWithdrawEdit.status, 400);
  });
});

describe("Quotation Lifecycle APIs (mocked DB)", () => {
  async function setupEnquiryAndQuote() {
    currentActor = USERS.customer1;
    const enqRes = await enquiriesRoute.POST(
      makeMockRequest("/api/enquiries", {
        method: "POST",
        headers: authHeaders(),
        body: {
          title: "Quotation Test Enquiry",
          serviceCategory: "ACCOUNT_MANAGEMENT",
          description: "Full growth retainer",
          minProviderLevel: 1,
        },
      })
    );
    const enq = (await enqRes.json()).enquiry;

    currentActor = USERS.eligibleProvider;
    const quoteRes = await quotationsRoute.POST(
      makeMockRequest("/api/quotations", {
        method: "POST",
        headers: authHeaders(),
        body: {
          enquiryId: enq.id,
          providerId: "tampered-provider",
          title: "Monthly Growth Quote",
          items: [
            { title: "PPC", quantity: 1, unitPrice: 30000 },
            { title: "Catalog", quantity: 2, unitPrice: 10000 },
          ],
          taxRate: 18,
          discountAmount: 0,
        },
      })
    );
    assert.equal(quoteRes.status, 201);
    const quote = (await quoteRes.json()).quotation;
    return { enq, quote };
  }

  test("calculates Decimal totals accurately, blocks duplicate active quote, enforces ownership & acceptance flow", async () => {
    const { enq, quote } = await setupEnquiryAndQuote();
    assert.equal(quote.providerId, USERS.eligibleProvider.providerProfile.id);
    assert.equal(quote.subtotal, 50000);
    assert.equal(quote.taxAmount, 9000);
    assert.equal(quote.totalAmount, 59000);

    // Duplicate active quote from same provider -> 409
    const dupQuote = await quotationsRoute.POST(
      makeMockRequest("/api/quotations", {
        method: "POST",
        headers: authHeaders(),
        body: {
          enquiryId: enq.id,
          title: "Duplicate Quote",
          items: [{ title: "Fee", quantity: 1, unitPrice: 1000 }],
        },
      })
    );
    assert.equal(dupQuote.status, 409);

    // Update quote before acceptance
    const updateRes = await quotationDetailRoute.PATCH(
      makeMockRequest(`/api/quotations/${quote.id}`, {
        method: "PATCH",
        headers: authHeaders(),
        body: { discountAmount: 5000 },
      }),
      { params: Promise.resolve({ id: quote.id }) }
    );
    assert.equal(updateRes.status, 200);
    assert.equal((await updateRes.json()).quotation.totalAmount, 54000);

    // Customer 2 cannot view or accept Customer 1's quotation
    currentActor = USERS.customer2;
    const c2View = await quotationDetailRoute.GET(
      makeMockRequest(`/api/quotations/${quote.id}`, { headers: authHeaders() }),
      { params: Promise.resolve({ id: quote.id }) }
    );
    assert.equal(c2View.status, 403);

    const c2Accept = await quotationAcceptRoute.POST(
      makeMockRequest(`/api/quotations/${quote.id}/accept`, {
        method: "POST",
        headers: authHeaders(),
      }),
      { params: Promise.resolve({ id: quote.id }) }
    );
    assert.equal(c2Accept.status, 403);

    // Customer 1 accepts quotation -> Quotation ACCEPTED, Enquiry ACCEPTED, ProjectOrder INITIATED
    currentActor = USERS.customer1;
    const acceptRes = await quotationAcceptRoute.POST(
      makeMockRequest(`/api/quotations/${quote.id}/accept`, {
        method: "POST",
        headers: authHeaders(),
      }),
      { params: Promise.resolve({ id: quote.id }) }
    );
    assert.equal(acceptRes.status, 200);
    const acceptBody = await acceptRes.json();
    assert.equal(acceptBody.quotation.status, QuotationStatus.ACCEPTED);
    assert.equal(acceptBody.projectOrder.status, ProjectOrderStatus.INITIATED);
    assert.equal(acceptBody.projectOrder.totalAmount, 54000);

    // Cannot update quotation after acceptance (400)
    currentActor = USERS.eligibleProvider;
    const postAcceptEdit = await quotationDetailRoute.PATCH(
      makeMockRequest(`/api/quotations/${quote.id}`, {
        method: "PATCH",
        headers: authHeaders(),
        body: { title: "Edit after accept" },
      }),
      { params: Promise.resolve({ id: quote.id }) }
    );
    assert.equal(postAcceptEdit.status, 400);
  });

  test("rejects separate quotation cleanly and rolls back concurrent accept race (409)", async () => {
    const { quote } = await setupEnquiryAndQuote();

    // Concurrent accept rollback test
    currentActor = USERS.customer1;
    conflictHooks.forceAcceptEnquiryUpdateCountZero = true;
    const raceRes = await quotationAcceptRoute.POST(
      makeMockRequest(`/api/quotations/${quote.id}/accept`, {
        method: "POST",
        headers: authHeaders(),
      }),
      { params: Promise.resolve({ id: quote.id }) }
    );
    assert.equal(raceRes.status, 409);
    // Quotation status must remain SENT after transaction rollback
    assert.equal(store.quotations.get(quote.id).status, QuotationStatus.SENT);

    // Separate rejection flow -> REJECTED
    conflictHooks.forceAcceptEnquiryUpdateCountZero = false;
    const rejectRes = await quotationRejectRoute.POST(
      makeMockRequest(`/api/quotations/${quote.id}/reject`, {
        method: "POST",
        headers: authHeaders(),
        body: { reason: "Exceeds budget" },
      }),
      { params: Promise.resolve({ id: quote.id }) }
    );
    assert.equal(rejectRes.status, 200);
    const rejectBody = await rejectRes.json();
    assert.equal(rejectBody.quotation.status, QuotationStatus.REJECTED);
    assert.equal(rejectBody.quotation.rejectionReason, "Exceeds budget");

    // Re-rejecting already REJECTED quotation -> 400
    const reRejectRes = await quotationRejectRoute.POST(
      makeMockRequest(`/api/quotations/${quote.id}/reject`, {
        method: "POST",
        headers: authHeaders(),
      }),
      { params: Promise.resolve({ id: quote.id }) }
    );
    assert.equal(reRejectRes.status, 400);
  });

  test("hides DRAFT quotations from customers, enforces provider ownership & pagination filters, and blocks expired acceptance", async () => {
    currentActor = USERS.customer1;
    const enqRes = await enquiriesRoute.POST(
      makeMockRequest("/api/enquiries", {
        method: "POST",
        headers: authHeaders(),
        body: {
          title: "Pagination & Draft Test",
          serviceCategory: "ACCOUNT_MANAGEMENT",
          description: "Testing filters and draft visibility",
          minProviderLevel: 1,
        },
      })
    );
    const enq = (await enqRes.json()).enquiry;

    // Invalid pagination & filter params -> 400
    const badPage = await quotationsRoute.GET(
      makeMockRequest("/api/quotations?page=0", { headers: authHeaders() })
    );
    assert.equal(badPage.status, 400);

    const badStatus = await quotationsRoute.GET(
      makeMockRequest("/api/quotations?status=NOT_REAL", { headers: authHeaders() })
    );
    assert.equal(badStatus.status, 400);

    // Provider creates a DRAFT quotation
    currentActor = USERS.eligibleProvider;
    const draftQuoteRes = await quotationsRoute.POST(
      makeMockRequest("/api/quotations", {
        method: "POST",
        headers: authHeaders(),
        body: {
          enquiryId: enq.id,
          title: "Internal Draft Quote",
          items: [{ title: "Audit", quantity: 1, unitPrice: 10000 }],
          status: QuotationStatus.DRAFT,
        },
      })
    );
    assert.equal(draftQuoteRes.status, 201);
    const draftQuote = (await draftQuoteRes.json()).quotation;

    // Customer cannot see DRAFT quotation in list or detail
    currentActor = USERS.customer1;
    const custList = await quotationsRoute.GET(
      makeMockRequest("/api/quotations?page=1&limit=10", { headers: authHeaders() })
    );
    assert.equal((await custList.json()).quotations.length, 0);

    const custDraftDetail = await quotationDetailRoute.GET(
      makeMockRequest(`/api/quotations/${draftQuote.id}`, { headers: authHeaders() }),
      { params: Promise.resolve({ id: draftQuote.id }) }
    );
    assert.equal(custDraftDetail.status, 404);

    // Another provider cannot view or update the quotation (403)
    currentActor = USERS.otherProvider;
    const otherProvView = await quotationDetailRoute.GET(
      makeMockRequest(`/api/quotations/${draftQuote.id}`, { headers: authHeaders() }),
      { params: Promise.resolve({ id: draftQuote.id }) }
    );
    assert.equal(otherProvView.status, 403);

    const otherProvPatch = await quotationDetailRoute.PATCH(
      makeMockRequest(`/api/quotations/${draftQuote.id}`, {
        method: "PATCH",
        headers: authHeaders(),
        body: { title: "Unauthorized Edit" },
      }),
      { params: Promise.resolve({ id: draftQuote.id }) }
    );
    assert.equal(otherProvPatch.status, 403);

    // Publish DRAFT -> SENT with validUntil in future, then simulate expiry
    currentActor = USERS.eligibleProvider;
    const publishRes = await quotationDetailRoute.PATCH(
      makeMockRequest(`/api/quotations/${draftQuote.id}`, {
        method: "PATCH",
        headers: authHeaders(),
        body: { status: QuotationStatus.SENT },
      }),
      { params: Promise.resolve({ id: draftQuote.id }) }
    );
    assert.equal(publishRes.status, 200);
    assert.equal(store.enquiries.get(enq.id).status, EnquiryStatus.QUOTED);

    // Force validUntil in the past to test expiry guard
    store.quotations.get(draftQuote.id).validUntil = new Date(Date.now() - 60000);
    currentActor = USERS.customer1;
    const acceptExpired = await quotationAcceptRoute.POST(
      makeMockRequest(`/api/quotations/${draftQuote.id}/accept`, {
        method: "POST",
        headers: authHeaders(),
      }),
      { params: Promise.resolve({ id: draftQuote.id }) }
    );
    assert.equal(acceptExpired.status, 400);
  });

  test("verifies P0/P1 fixes: DRAFT counts excluded, multi-currency order budget, DRAFT->SENT guards, validation & P2002", async () => {
    currentActor = USERS.customer1;

    // Customer profile validation (PUT alias + GSTIN format)
    const badGstin = await customerProfileRoute.PUT(
      makeMockRequest("/api/customer/profile", {
        method: "PUT",
        headers: authHeaders(),
        body: { gstin: "INVALID" },
      })
    );
    assert.equal(badGstin.status, 400);

    // Page upper-bound validation
    const hugePage = await enquiriesRoute.GET(
      makeMockRequest("/api/enquiries?page=10001", { headers: authHeaders() })
    );
    assert.equal(hugePage.status, 400);

    // Create enquiry with invalid ISO currency -> 400
    const badCurrencyEnq = await enquiriesRoute.POST(
      makeMockRequest("/api/enquiries", {
        method: "POST",
        headers: authHeaders(),
        body: {
          title: "Invalid currency test",
          serviceCategory: "ACCOUNT_MANAGEMENT",
          description: "Testing currency regex",
          currency: "RUPEES",
        },
      })
    );
    assert.equal(badCurrencyEnq.status, 400);

    const enqRes = await enquiriesRoute.POST(
      makeMockRequest("/api/enquiries", {
        method: "POST",
        headers: authHeaders(),
        body: {
          title: "Dashboard & Publishing Guard Test",
          serviceCategory: "ACCOUNT_MANAGEMENT",
          description: "Valid enquiry",
          minProviderLevel: 1,
        },
      })
    );
    const enq = (await enqRes.json()).enquiry;

    // Provider creates DRAFT quotation -> must NOT be counted on customer dashboard or enquiry detail
    currentActor = USERS.eligibleProvider;
    const draftRes = await quotationsRoute.POST(
      makeMockRequest("/api/quotations", {
        method: "POST",
        headers: authHeaders(),
        body: {
          enquiryId: enq.id,
          title: "Draft Quote Excluded From Customer Count",
          items: [{ title: "Work", quantity: 1, unitPrice: 12000 }],
          status: QuotationStatus.DRAFT,
        },
      })
    );
    assert.equal(draftRes.status, 201);
    const draftQuote = (await draftRes.json()).quotation;

    currentActor = USERS.customer1;
    const dashWhileDraft = await (
      await customerDashboardRoute.GET(
        makeMockRequest("/api/customer/dashboard", { headers: authHeaders() })
      )
    ).json();
    assert.equal(dashWhileDraft.dashboard.recentEnquiries[0].quotationsCount, 0);

    const detailWhileDraft = await (
      await enquiryDetailRoute.GET(
        makeMockRequest(`/api/enquiries/${enq.id}`, { headers: authHeaders() }),
        { params: Promise.resolve({ id: enq.id }) }
      )
    ).json();
    assert.equal(detailWhileDraft.enquiry._count.Quotation, 0);

    // Other provider already has SENT quote; eligibleProvider's DRAFT->SENT succeeds, but duplicate SENT from same provider -> 409
    store.quotations.set("existing-sent-same-prov", {
      id: "existing-sent-same-prov",
      quotationNumber: "QT-2026-DUPTEST1",
      enquiryId: enq.id,
      providerId: USERS.eligibleProvider.providerProfile.id,
      customerId: USERS.customer1.id,
      title: "Already Sent",
      scopeOfWork: "Scope",
      items: [],
      subtotal: new Prisma.Decimal(10000),
      taxRate: new Prisma.Decimal(18),
      taxAmount: new Prisma.Decimal(1800),
      discountAmount: new Prisma.Decimal(0),
      totalAmount: new Prisma.Decimal(11800),
      currency: "INR",
      status: QuotationStatus.SENT,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    currentActor = USERS.eligibleProvider;
    const dupPublishRes = await quotationDetailRoute.PUT(
      makeMockRequest(`/api/quotations/${draftQuote.id}`, {
        method: "PUT",
        headers: authHeaders(),
        body: { status: QuotationStatus.SENT },
      }),
      { params: Promise.resolve({ id: draftQuote.id }) }
    );
    assert.equal(dupPublishRes.status, 409);

    // Remove synthetic duplicate, then accept quotation, and test multi-currency ProjectOrder aggregation
    store.quotations.delete("existing-sent-same-prov");
    const publishOk = await quotationDetailRoute.PUT(
      makeMockRequest(`/api/quotations/${draftQuote.id}`, {
        method: "PUT",
        headers: authHeaders(),
        body: { status: QuotationStatus.SENT },
      }),
      { params: Promise.resolve({ id: draftQuote.id }) }
    );
    assert.equal(publishOk.status, 200);

    // Max-length check on rejection reason
    currentActor = USERS.customer1;
    const tooLongReason = await quotationRejectRoute.POST(
      makeMockRequest(`/api/quotations/${draftQuote.id}/reject`, {
        method: "POST",
        headers: authHeaders(),
        body: { reason: "x".repeat(1001) },
      }),
      { params: Promise.resolve({ id: draftQuote.id }) }
    );
    assert.equal(tooLongReason.status, 400);

    const acceptOk = await quotationAcceptRoute.POST(
      makeMockRequest(`/api/quotations/${draftQuote.id}/accept`, {
        method: "POST",
        headers: authHeaders(),
      }),
      { params: Promise.resolve({ id: draftQuote.id }) }
    );
    assert.equal(acceptOk.status, 200);

    // Add a non-INR active ProjectOrder and a CANCELLED ProjectOrder to test dashboard aggregation
    store.projectOrders.set("ord-usd", {
      id: "ord-usd",
      orderNumber: "ORD-2026-USD1",
      enquiryId: enq.id,
      quotationId: null,
      customerId: USERS.customer1.id,
      providerId: USERS.otherProvider.providerProfile.id,
      title: "USD Retainer",
      totalAmount: new Prisma.Decimal(500),
      currency: "USD",
      status: ProjectOrderStatus.IN_PROGRESS,
      startDate: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    store.projectOrders.set("ord-cancelled", {
      id: "ord-cancelled",
      orderNumber: "ORD-2026-CAN1",
      enquiryId: enq.id,
      quotationId: null,
      customerId: USERS.customer1.id,
      providerId: USERS.otherProvider.providerProfile.id,
      title: "Cancelled Order",
      totalAmount: new Prisma.Decimal(99999),
      currency: "INR",
      status: ProjectOrderStatus.CANCELLED,
      startDate: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const dashMulti = await (
      await customerDashboardRoute.GET(
        makeMockRequest("/api/customer/dashboard", { headers: authHeaders() })
      )
    ).json();
    assert.equal(dashMulti.dashboard.metrics.orders.currency, "MULTI");
    assert.equal(dashMulti.dashboard.metrics.orders.totalCommittedBudget, null);
    assert.equal(dashMulti.dashboard.metrics.orders.committedBudgetByCurrency.length, 2);

    // Customer projects alias route returns the orders cleanly
    const projRes = await customerProjectsRoute.GET(
      makeMockRequest("/api/customer/projects?page=1&limit=10", { headers: authHeaders() })
    );
    assert.equal(projRes.status, 200);
    assert.equal((await projRes.json()).orders.length, 3);
  });
});
