# Provider Verification Workflow & Architecture

## Verification State Machine

```mermaid
stateDiagram-v2
    [*] --> PENDING: Provider submits application
    PENDING --> INFO_REQUESTED: Admin requests additional info
    INFO_REQUESTED --> PENDING: Provider resubmits application
    PENDING --> APPROVED: Authorized Admin approves
    PENDING --> REJECTED: Authorized Admin rejects with reason
    INFO_REQUESTED --> APPROVED: Authorized Admin approves
    INFO_REQUESTED --> REJECTED: Authorized Admin rejects with reason
    APPROVED --> [*]
    REJECTED --> [*]
```

## End-to-End Verification & Security Flow

```mermaid
sequenceDiagram
    actor Provider
    actor Admin as Operations Admin (ADMIN)
    actor SuperAdmin as Super Admin (SUPER_ADMIN)
    participant API as Express API + RBAC
    participant Storage as Private Storage (storage/private)
    participant DB as SQLite (Verification, History, Audit)

    Provider->>API: POST /api/verification/applications
    API->>DB: Insert application (PENDING) + history (SUBMITTED)
    API-->>Provider: 201 Created

    Provider->>API: POST /api/verification/applications/:id/documents
    API->>Storage: Save file with UUID key (no public static route)
    API->>DB: Insert document metadata + history (DOCUMENT_UPLOADED)
    API-->>Provider: 201 Created

    Admin->>API: GET /api/verification/pending
    API-->>Admin: 200 OK (pending applications)

    Admin->>API: GET /api/verification/documents/:docId
    API->>DB: Record DOCUMENT_ACCESSED in audit_logs
    API-->>Admin: 200 OK (streams private file)

    Admin->>API: POST /api/verification/applications/:id/request-info
    API->>DB: Update status INFO_REQUESTED + history + audit_log
    API-->>Admin: 200 OK

    Provider->>API: POST /api/verification/applications/:id/resubmit
    API->>DB: Update status PENDING + history (RESUBMITTED)
    API-->>Provider: 200 OK

    Admin->>API: POST /api/verification/applications/:id/approve
    API->>DB: Update status APPROVED + history + audit_log
    API-->>Admin: 200 OK

    SuperAdmin->>API: POST /api/super-admin/admins/invite
    API->>DB: Create admin user + invitation + audit_log
    API-->>SuperAdmin: 201 Created
```
