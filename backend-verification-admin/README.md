# EcoHub Backend — Provider Verification, Operations Admin & Super Admin

Backend service implementing **Provider Verification**, **Private Document Storage**, **Operations Admin APIs**, **Super Admin Role & Permission Management**, and **Audit Logging**, aligned with **EcoPartnerHub** (`CUSTOMER`, `PROVIDER`, `ADMIN`, `SUPER_ADMIN` roles, `AdminPermissionType`, `DocumentType`, `VerificationStatus`, `AccountStatus`, and `tokenVersion` session checks).

## Quick Start

```bash
npm install
npm start
```

The server starts on `http://localhost:3000` (configurable via `PORT`), initializes SQLite (`data/ecohub.db`), and seeds initial test accounts.

### Seeded Accounts (Password: `Password123!`)

| Role | Email | Notes |
| --- | --- | --- |
| `SUPER_ADMIN` | `superadmin@ecohub.local` | Full platform & admin management permissions |
| `ADMIN` | `admin@ecohub.local` | Operations Admin (verification, dashboard, customer/provider/enquiry management) |
| `PROVIDER` | `provider1@ecohub.local` | Ready to submit a new verification application |
| `PROVIDER` | `provider2@ecohub.local` | Has a seeded `PENDING` application (`app-seed-1`) |
| `CUSTOMER` | `customer1@ecohub.local` | Standard customer account |

## Running Automated Tests

```bash
npm test
```

## Postman Collection

Import `postman/EcoHub_Verification_Admin_Collection.json` into Postman. Run the **1. Auth (Get Tokens)** folder first to automatically populate collection variables (`providerToken`, `adminToken`, `superAdminToken`, `customerToken`), then run folders 2–5.

## Workflow Diagram

See [docs/verification-workflow.md](docs/verification-workflow.md) for the Mermaid state machine and sequence diagram.
