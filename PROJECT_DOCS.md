# Ticket System Implementation Docs

## Project Structure

```
src/
├── app/
│   ├── actions/        # Server Actions (Business Logic)
│   │   └── tickets.ts  # Ticket CRUD, Assignment, Status logic
│   ├── api/
│   │   └── auth/       # Better-Auth API Route
│   ├── auth/           # Auth Pages (Sign In)
│   ├── tickets/        # Ticket Management Pages (Staff)
│   ├── page.tsx        # Public Landing Page (Create Ticket)
│   └── layout.tsx      # Root Layout
├── components/
│   ├── ui/             # Shadcn UI Components
│   ├── ticket-form.tsx # Public Ticket Creation Form
│   └── ticket-actions.tsx # Client components for status/assignment
├── lib/
│   ├── auth.ts         # Better-Auth Server Config
│   ├── auth-client.ts  # Better-Auth Client Config
│   ├── email.ts        # Nodemailer Config
│   ├── prisma.ts       # Prisma Client Singleton
│   └── validations.ts  # Zod Schemas
└── prisma/
    └── schema.prisma   # Database Model
```

## Database Schema (Prisma)

The schema supports internal users, external contacts, and detailed ticket tracking.

- **User**: Authentication, Roles (admin, tech, user).
- **Ticket**: Core entity with status, priority, resolution time metrics.
- **ExternalContact**: For users without accounts (guest ticket creation).
- **TicketStatusHistory**: Audit trail of status changes.
- **TicketAssignment**: Audit trail of assignments.

## Key Flows

### 1. Public Ticket Creation
- **File**: `src/app/actions/tickets.ts` -> `createTicket`
- **Logic**:
    - Validates input using Zod.
    - Checks if user is logged in.
    - If guest: Checks/Creates `ExternalContact` by email.
    - Creates `Ticket` with status `NEW`.
    - Sends confirmation email to requester.

### 2. Staff Authentication
- **Stack**: Better-Auth + Prisma Adapter.
- **Role Control**:
    - `admin`: Can assign tickets, view all metrics.
    - `tech`: Can view assigned tickets, update status.
- **Implementation**: `src/lib/auth.ts` defines the config. `src/middleware.ts` (optional) or Page-level checks protect routes.

### 3. Ticket Assignment
- **Action**: `assignTicket`
- **Logic**:
    - Verifies requester is Admin.
    - Updates `Ticket.assignedToId`.
    - Logs to `TicketAssignment`.
    - Updates Status to `ASSIGNED`.
    - Emails the technician.

### 4. Status Update & Resolution
- **Action**: `updateTicketStatus`
- **Logic**:
    - Verifies requester is Assigned Tech or Admin.
    - Updates Status.
    - If `CLOSED`, calculates `resolutionTime` (Current Time - Created Time).
    - Logs to `TicketStatusHistory`.
    - Emails the requester if Resolved/Closed.

## Next Steps

1. **Environment Setup**: Configure `.env` with DB URL and Email credentials.
2. **Database**: Run `npx prisma db push` to create tables.
3. **Deployment**: Vercel recommended.
4. **Email**: Configure SMTP (Resend, SendGrid, etc.) in `.env`.

