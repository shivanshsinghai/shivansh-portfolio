> **Current checkpoint - Phase 9 (2026-12-24)**
>
> Phase 7 committed at d0ec8f2.
> Phase 8 committed at 39d6055.
> Phase 9 implementation, remediation and regression verification completed.
> Independent review: 86/100 - APPROVED WITH CONDITIONS.
> Subsequent verification evidence addresses the two explicit review conditions.
> Phase 9 documentation, commit and push remain pending.
> Earlier statements are historical wherever superseded.
> Production readiness has not yet been established.

## Phase 8 - Media and Publication Management

Implementation checkpoint: 39d6055.

Detailed Phase 8 review and test evidence are not reconstructed
in this checkpoint. Consult the implementation commit for details.

## Phase 9 - Contact and Site Settings Architecture

### Public contact submission

Contact.jsx
  -> contactService.js
  -> Supabase submit_contact_message RPC
  -> Input validation and settings enforcement
  -> Per-email transaction advisory lock
  -> Rate-limit check
  -> messages table

The RPC validates input, normalizes email addresses and permits
three submissions per normalized email within fifteen minutes.

Anonymous direct table access is denied.
The RPC uses SECURITY DEFINER and an empty search_path.

### Administrative messages

MessagesManagement.jsx
  -> messagesService.js
  -> CMS read and mutation utilities
  -> Supabase messages table
  -> MFA-protected RLS policies

Message mutations use expected updated_at values.
Conflict and uncertain-outcome errors preserve unsaved notes.
Successful or committed mutations trigger resource refresh.

### Administrative settings

SettingsManagement.jsx
  -> settingsService.js
  -> Supabase site_settings table
  -> MFA-protected RLS policies

The settings editor is keyed by administrator identity.
Authorization loss unmounts the editor.
Dirty-state comparison uses explicit fields and flags.

### Public settings

PublicSettingsProvider
  -> siteSettingsService.js
  -> get_public_site_settings RPC
  -> Public settings context
  -> Maintenance gating, contact availability and SEO

The public settings RPC returns selected configuration fields.
Contact submission independently enforces contact availability
and maintenance mode at the database layer.

### Database authorization

private.is_admin() checks auth.uid() against an active
administrator membership in public.admin_users.

private.is_mfa_admin() requires administrator membership
and JWT assurance level aal2.

Messages and site settings management policies reference
the MFA administrator helper.

### Security limitations

Per-email throttling is not comprehensive abuse prevention.
Client maintenance gating does not disable every public API.
Function inspection and mocked tests do not replace full
runtime authorization and concurrent transaction testing.

---

## Historical documentation - Previous checkpoints

> **Current checkpoint - Phase 7 (2026-12-22)**
>
> Phase 6 completed at commit 817ced5.
> Phase 7 implementation and verification completed.
> Final documentation commit and push pending.
> Earlier statements are historical where superseded.
> Production readiness has not yet been established.

## Phase 7 - Synchronization Architecture

Admin Projects Management
    -> GitHub Synchronization Service
    -> GitHub Public API
    -> Repository Validation and Import Planning
    -> CMS Projects Service
    -> Supabase PostgreSQL

Architecture decisions:

- Repository ID is the stable synchronization identity.
- Existing CMS records remain authoritative.
- Imports are sequential and non-atomic.
- Database uniqueness prevents duplicate repository records.
- Concurrent duplicate conflicts are reconciled.
- Session and MFA access are reverified.
- Malformed repositories are isolated.
- GitHub pagination is bounded to 100 pages.
- Settings enforcement is application-level.
- Synchronization locking is process-local.
- No additional database migration or dependency introduced.

## Historical documentation

# Digital Portfolio 2.0 — System Architecture

> **Current checkpoint - Phase 6 (2026-12-21):**
> Phase 5 is complete at commit 326a0d6.
> Phase 6 implementation, testing and review corrections are complete.
> Final documentation commit and push remain pending.
> Earlier statements are historical wherever superseded by this checkpoint.
> Production readiness has not yet been established.

## Phase 6 - Dynamic public architecture

Public data flow:

    Supabase anonymous client
        -> Public portfolio services
        -> PublicPortfolioProvider
        -> Public hooks
        -> Portfolio sections

GitHub data flow:

    GitHub public API
        -> GitHub service
        -> Project normalization and merging
        -> usePublicProjects
        -> Projects section

Architecture decisions:

- Separate anonymous Supabase client for public reads.
- Explicit published-record filtering.
- Centralized context and resource-specific errors.
- Request cancellation and stale-response protection.
- Loading, empty, error and retry states.
- Hidden GitHub repository IDs obtained through the database RPC.
- Unmanaged GitHub repositories suppressed when visibility cannot be verified.
- Published CMS projects take precedence over matching GitHub repositories.
- Shared URL validation, including permitted local project images.
- Public and administrative route bundles remain separated.
- No static personal-data fallback that resurrects unpublished content.
- GitHub database synchronization is reserved for Phase 7.

---

## Historical documentation


> **Current checkpoint — 2026-12-20:** Phase 5 implementation and regression review approved with conditions. Application/test baseline `11cc5ae648c4e88f5982050a7c40e558131a16ad` (developer terminal confirms push and parity). Phase 5.15 closes only after this documentation package and ESLint change are committed and pushed. Earlier checkpoint statements below are historical where superseded. Production readiness is not established.

## 0. Implemented Phase 5 architecture (supersedes planned CMS descriptions)

```mermaid
flowchart TD
  Router[React Router] --> Public[Lazy PublicPortfolioRoute]
  Router --> Admin[Lazy AdminScope]
  Admin --> Auth[AuthProvider and session guards]
  Auth --> Layout[AdminLayout and lazy CMS pages]
  Layout --> Hooks[useCMSResource and unsaved changes]
  Hooks --> Services[CMS services and validation]
  Services --> API[Supabase Data API]
  API --> RLS[Active admin and AAL2 policies]
  RLS --> DB[(PostgreSQL)]
```

- CMS services centralize validation, safe error mapping, pre/post authorization checks and versioned mutations. Updates/deletes require explicit `expectedUpdatedAt` and constrain the query by ID and `updated_at`; conflicts require refresh. Profile uses singleton-specific handling.
- `useCMSResource` gates exposed data by owner/resource key, aborts stale requests, clears on auth failure and retains prior data on ordinary refresh failure. Skills/education reload handlers catch unexpected rejection and release submission locks.
- Category deletion is protected by validated FK RESTRICT (`202612200005_restrict_skill_category_deletion.sql`) and child-count precheck; FK race errors receive friendly feedback. This supersedes any historical CASCADE description for skills/category.
- Eleven tables, nineteen RLS policies, ten AAL2 administrative policies; 48 initial seeded content/settings rows. Public skills require published parent and child. Existing administrator identity and MFA enforcement remain separate.
- `getSafeUrl` centralizes display-link validation; local asset paths allowed only where intended. MFA cancellation logs a sanitized cleanup warning and still attempts logout.
- Public and admin routes are lazy split; entry JS 278.75 kB / gzip 89.06 kB versus prior 749.91 / 215.01 kB (entry only, not total initial transfer). No chunk exceeds 500 kB in reported build.
- Vitest configuration is separate from production Vite configuration; coverage includes selected hooks, CMS utilities/services and routes.

### Architectural limitations
- SPA Back/Forward dirty-form protection deferred; ordinary guarded links and beforeunload are supported.
- Dedicated MFA cleanup, unexpected refresh rejection, GitHub-linked project and broader service/route tests remain outstanding.
- Comprehensive live RLS authorization, recovery/multiple-factor and production deployment verification remain open. Mocked tests do not prove database security.
- GitHub-linked identity/delete restrictions are application rules, not database immutability. Public portfolio still uses existing static data/GitHub integration; CMS edits are not yet wired to public rendering. PDF download flags are not access enforcement.
- Messages/settings management, contact submission, GitHub synchronization and uploads are outside Phase 5 scope.

---

## 1. Architecture Overview

Digital Portfolio 2.0 follows a client-server architecture using a React frontend and Supabase as a Backend-as-a-Service (BaaS).

The application consists of three primary layers:

- Presentation Layer — React frontend.
- Application Layer — Routing, authentication, state management and service functions.
- Backend Layer — Supabase Authentication, PostgreSQL, database functions and Row Level Security.

The architecture is designed to support a public portfolio and a private administrative Content Management System (CMS).

| Attribute | Details |
|---|---|
| Architecture | Client-Server |
| Frontend | React Single Page Application |
| Backend | Supabase BaaS |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| Authorization | Administrator verification and RLS |
| Deployment Platform | Vercel |
| Architecture Version | 1.0 |
| Baseline Date | 2026-12-18 |

## 2. High-Level System Architecture

```mermaid
flowchart TD
    Visitor[Public Visitor] --> Frontend[React Application]
    Admin[Administrator] --> Frontend
    Frontend --> Router[React Router]
    Router --> Public[Public Portfolio]
    Router --> AdminArea[Admin Area]
    AdminArea --> AuthProvider[Authentication Provider]
    AuthProvider --> AuthService[Authentication Service]
    AuthService --> Client[Supabase Client]
    Client --> Auth[Supabase Authentication]
    Client --> API[Supabase Data API]
    API --> Security[Permissions and RLS]
    Security --> DB[(PostgreSQL Database)]
    Public -. Planned dynamic data integration .-> Client
    AdminArea -. Planned CMS operations .-> Client
```

Solid connections represent the implemented architectural foundation. Dotted connections represent planned data integration and CMS functionality.

Runtime behaviour must be verified separately.

## 3. Technology Architecture

| Technology | Responsibility |
|---|---|
| React | Component-based user interface |
| Vite | Development server and production build |
| Tailwind CSS | Styling and responsive layouts |
| Motion | Animations and transitions |
| Lucide React | Interface icons |
| React Router DOM | Client-side navigation |
| React Context | Shared authentication state |
| Supabase SDK | Backend communication |
| Supabase Auth | Authentication and session management |
| PostgreSQL | Relational data storage |
| RLS | Database-level access control |
| Vercel | Frontend hosting and routing |
| ESLint | Static code quality checks |
| Git and GitHub | Version control and documentation |

Exact package versions are maintained in the project package files.

## 4. Project Directory Structure

```text
shivansh-portfolio/
├── docs/
│   ├── PROJECT_CONTEXT.md
│   ├── ARCHITECTURE.md
│   ├── PROGRESS.md
│   ├── CHANGELOG.md
│   ├── AI_REVIEW.md
│   └── TEST_REPORT.md
├── public/
├── src/
│   ├── admin/
│   │   ├── components/
│   │   │   ├── LogoutDialog.jsx
│   │   │   └── LogoutPendingScreen.jsx
│   │   ├── layouts/
│   │   │   └── AdminLayout.jsx
│   │   └── pages/
│   │       ├── AdminDashboard.jsx
│   │       ├── AdminLogin.jsx
│   │       ├── MFASetup.jsx
│   │       ├── MFAVerify.jsx
│   │       ├── ResetPassword.jsx
│   │       └── Unauthorized.jsx
│   ├── assets/
│   ├── components/
│   │   ├── BackToTop.jsx
│   │   ├── Footer.jsx
│   │   ├── Navbar.jsx
│   │   └── ScrollProgress.jsx
│   ├── context/
│   │   ├── AuthContext.js
│   │   └── AuthProvider.jsx
│   ├── data/
│   │   ├── certifications.js
│   │   └── portfolio.js
│   ├── hooks/
│   │   └── useAuth.js
│   ├── lib/
│   │   └── supabaseClient.js
│   ├── routes/
│   │   ├── AppRoutes.jsx
│   │   ├── GuestRoute.jsx
│   │   ├── MFARoute.jsx
│   │   └── ProtectedRoute.jsx
│   ├── sections/
│   │   ├── About.jsx
│   │   ├── Certifications.jsx
│   │   ├── Contact.jsx
│   │   ├── Education.jsx
│   │   ├── Hero.jsx
│   │   ├── Projects.jsx
│   │   ├── Publications.jsx
│   │   └── Skills.jsx
│   ├── services/
│   │   ├── authService.js
│   │   └── mfaService.js
│   ├── App.jsx
│   ├── App.css
│   ├── PublicPortfolio.jsx
│   ├── index.css
│   ├── main.jsx
│   └── refinements.css
├── supabase/
│   └── migrations/
│       ├── 202612150001_initial_schema.sql
│       ├── 202612150002_security_policies.sql
│       ├── 202612150003_seed_data.sql
│       └── 202612190004_mfa_enforcement.sql
├── .env.local
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── README.md
├── vercel.json
└── vite.config.js
```

Generated directories such as `node_modules` and `dist` are excluded from this architectural representation.

The local environment file must not be committed.

## 5. Frontend Architecture

### 5.1 Application Entry Point

`src/main.jsx` initializes the React application using `createRoot`, enables React StrictMode and wraps the application inside BrowserRouter.

`src/App.jsx` delegates application routing to `AppRoutes.jsx`.

```mermaid
flowchart TD
    HTML[index.html] --> Main[main.jsx]
    Main --> Strict[StrictMode]
    Strict --> Browser[BrowserRouter]
    Browser --> App[App.jsx]
    App --> Routes[AppRoutes.jsx]
    Routes --> Public[Public Portfolio]
    Routes --> Admin[Admin Area]
```

### 5.2 Public Portfolio

`PublicPortfolio.jsx` assembles the existing portfolio components and sections.

It uses MotionConfig with user-preference-based reduced motion support.

The public portfolio contains:

- Navigation bar
- Scroll progress indicator
- Hero section
- About section
- Skills section
- Projects section
- Education section
- Certifications section
- Publications section
- Contact section
- Footer
- Back-to-top functionality

The existing static data modules remain in the source tree.

Complete database-driven integration is not yet established as verified functionality.

### 5.3 Administrative Interface

The administrative interface is separated from the public portfolio.

| Component | Responsibility |
|---|---|
| AdminLayout.jsx | Administrative layout and logout interaction |
| AdminLogin.jsx | Login and password recovery request interface |
| AdminDashboard.jsx | Administrative dashboard foundation |
| ResetPassword.jsx | Password recovery page |
| Unauthorized.jsx | Unauthorized access handling |
| LogoutDialog.jsx | Logout confirmation interface |
| LogoutPendingScreen.jsx | Pending logout and retry interface |

The dashboard foundation exists, but full content management functionality remains future development.

## 6. Routing Architecture

Application routing is centralized in `src/routes/AppRoutes.jsx`.

| Route | Purpose |
|---|---|
| `/` | Public portfolio |
| `/admin` | Administrative entry point |
| `/admin/login` | Administrator login |
| `/admin/mfa/setup` | TOTP enrollment |
| `/admin/mfa/verify` | TOTP challenge |
| `/admin/dashboard` | Protected dashboard |
| `/admin/unauthorized` | Unauthorized access page |
| `/admin/reset-password` | Password recovery page |
| Wildcard routes | Fallback handling |

### Route Guards

`ProtectedRoute.jsx` controls access to protected administrative routes.

`GuestRoute.jsx` controls access to guest-only administrative routes, including the login page.

Route guards are responsible for navigation decisions based on authentication and authorization state.

MFARoute directs AAL1 administrators to enrollment or verification; AAL2 is required for dashboard access. Recovery and pending logout take precedence. Unknown assurance fails closed.

They are not a substitute for backend security.

The administrative route tree uses AuthProvider to manage authentication-related state.

## 7. Authentication Architecture

### 7.1 Authentication Components

| File | Responsibility |
|---|---|
| AuthContext.js | Defines the authentication context |
| AuthProvider.jsx | Manages authentication state and lifecycle |
| useAuth.js | Provides access to authentication context |
| authService.js | Encapsulates Supabase authentication operations |
| supabaseClient.js | Initializes the Supabase client |
| ProtectedRoute.jsx | Protects administrative routes |
| GuestRoute.jsx | Controls guest-route access |

### 7.2 Authentication Service

The authentication service contains the following operations:

| Function | Purpose |
|---|---|
| signIn | Authenticate using email and password |
| signOut | Terminate authentication sessions according to scope |
| getSession | Retrieve the current session |
| getCurrentUser | Retrieve the authenticated user |
| refreshSession | Refresh the authentication session |
| getSessionInfo | Retrieve session-related information |
| checkAdminAccess | Verify administrator authorization through RPC |
| verifyAdminSession | Verify the administrative session |
| resetPassword | Request password recovery |
| updatePassword | Update user password through Supabase Auth |
| onAuthStateChange | Subscribe to authentication events |

The service separates backend authentication operations from interface components.

### 7.3 Administrator Authentication Flow

```mermaid
sequenceDiagram
    actor Admin
    participant Login as AdminLogin
    participant Provider as AuthProvider
    participant Service as authService
    participant Supabase as Supabase Auth
    participant DB as Database Authorization

    Admin->>Login: Enter credentials
    Login->>Provider: Request sign-in
    Provider->>Service: Execute authentication
    Service->>Supabase: Authenticate credentials
    Supabase-->>Service: Authentication result

    alt Authentication successful
        Service->>DB: Verify administrator access
        DB-->>Service: Authorization result
        Service-->>Provider: Return authentication state
        alt Authorized administrator
            Provider-->>Login: Route according to MFA assurance
        else Unauthorized user
            Provider-->>Login: Deny administrative access
        end
    else Authentication failed
        Service-->>Provider: Return error
        Provider-->>Login: Display failure
    end
```

This diagram represents the logical authentication flow rather than every internal function call or error branch.

### 7.4 Authentication State Management

AuthProvider manages authentication-related concerns, including:

- Authentication initialization.
- Current user and session information.
- Administrator authorization.
- Authentication loading and error states.
- Session refresh.
- Authentication event handling.
- Password recovery mode.
- Logout intent and retry handling.

Components consume shared authentication state through `useAuth()`.

### 7.5 Session and Logout Architecture

The current source includes logout confirmation, scoped sign-out operations, pending logout handling and retry functionality.

```mermaid
flowchart TD
    A[Administrator requests logout] --> B[Logout confirmation]
    B --> C{Confirm?}
    C -->|No| D[Remain in dashboard]
    C -->|Yes| E[AuthProvider signOut]
    E --> P[Restrict admin access and persist logout intent]
    P --> F[Authentication service]
    F --> G[Supabase Auth]
    G --> H{Logout resolved?}
    H -->|Yes| I[Finalize logout and clear pending intent]
    I --> J[Login navigation]
    H -->|Pending or failure| K[Pending logout interface]
    K --> L[Retry logout]
    L --> E
```

This is a simplified representation of the logout design.

The existence of these components confirms that logout implementation has progressed beyond the initial dashboard foundation.

Core logout runtime checks are recorded in TEST_REPORT.md; extended verification is deferred.

### 7.6 Password Recovery

Recovery requests and password updates are integrated through AuthProvider and ResetPassword. Supabase sends recovery emails through Brevo SMTP; configuration and secrets remain outside source control. Recovery mode restricts dashboard access. Email delivery, expired-link rejection and valid reset form were observed; final new-password login evidence remains to be reconciled.

### 7.7 TOTP MFA

`mfaService.js` handles factor enrollment, challenge, verification and assurance checks. AuthProvider tracks current and next assurance levels. MFASetup and MFAVerify handle enrollment and challenge respectively.

```mermaid
flowchart TD
    A[Password authentication] --> B{Active administrator?}
    B -->|No| C[Unauthorized]
    B -->|Yes| D{Assurance level}
    D -->|AAL1 no verified factor| E[TOTP setup]
    D -->|AAL1 verified factor| F[TOTP challenge]
    E --> G[Verify code]
    F --> G
    G --> D
    D -->|AAL2| H[Dashboard]
    D -->|Unknown| C
    H --> I[Data API and MFA RLS]
```

First enrollment must occur under trusted account control. Factor-loss recovery procedures require review before production.

## 8. Supabase Backend Architecture

### 8.1 Supabase Client

The Supabase client is initialized in:

`src/lib/supabaseClient.js`

It uses the following environment variables:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

The client initialization checks whether both variables are available.

Vite environment variables prefixed with `VITE_` are exposed to the frontend bundle.

Only credentials intended for public client usage may be included in these variables.

Service-role credentials and database passwords must never be included in frontend environment variables.

### 8.2 Backend Responsibilities

Supabase provides:

- User authentication.
- Session management.
- PostgreSQL database hosting.
- Database API access.
- Remote Procedure Calls (RPC).
- Database-level authorization.
- Row Level Security enforcement.

A separate custom application server is not part of the current architecture.

## 9. Database Architecture

### 9.1 Database Tables

The initial schema migration defines 11 application tables.

| Table | Responsibility |
|---|---|
| admin_users | Administrator authorization records |
| profile | Professional profile information |
| skill_categories | Technical skill categories |
| skills | Individual technical skills |
| education | Academic qualifications |
| training | Professional training records |
| certifications | Certification records |
| projects | Portfolio project records |
| publications | Publication records |
| messages | Contact messages |
| site_settings | Website configuration |

### 9.2 Entity Relationships

```mermaid
erDiagram
    AUTH_USERS ||--o| ADMIN_USERS : authorization
    SKILL_CATEGORIES ||--o{ SKILLS : categorizes
```

`AUTH_USERS` represents the Supabase-managed `auth.users` table and is not counted among the 11 application tables.

The diagram highlights the principal identity and skill-category relationships.

The SQL migrations remain the authoritative source for exact foreign keys, constraints, column types and deletion behaviour.

### 9.3 Database Functions

| Function | Responsibility |
|---|---|
| public.set_updated_at() | Maintain record update timestamps |
| private.is_admin() | Determine administrator identity |
| private.is_mfa_admin() | Require administrator identity and AAL2 for privileged operations |
| public.check_admin_access() | Expose an administrator access check |
| public.get_hidden_github_repo_ids() | Retrieve configured hidden repository identifiers |
| public.get_public_site_settings() | Retrieve permitted public website settings |

The schema contains one timestamp-maintenance function and four original security or controlled-access-related functions; Phase 4 adds the MFA authorization helper.

### 9.4 Database Migrations

| Migration | Responsibility |
|---|---|
| 202612150001_initial_schema.sql | Initial tables, constraints, functions, triggers and RLS activation |
| 202612150002_security_policies.sql | Permissions, RLS policies and controlled-access functions |
| 202612150003_seed_data.sql | Initial portfolio data |
| 202612190004_mfa_enforcement.sql | MFA enforcement for ten administrator management policies |

Migration files provide version-controlled database definitions.

Their existence does not independently prove that the live database matches the definitions.

## 10. Database Security Architecture

### 10.1 Security Layers

```mermaid
flowchart TD
    Request[Client request] --> Auth[Authentication state]
    Auth --> API[Supabase Data API or RPC]
    API --> Grants[Database permissions]
    Grants --> RLS[Applicable RLS policies]
    RLS --> Decision{Access permitted?}
    Decision -->|Yes| DB[(Database operation)]
    Decision -->|No| Denied[Access denied]
```

This diagram represents the conceptual security boundaries. RPC functions may execute under different privilege contexts according to their SQL definitions.

### 10.2 Row Level Security

The migration definitions enable RLS on all 11 application tables.

The original security migration defines 19 RLS policies. Live inspection showed ten administrator management policies updated to use `private.is_mfa_admin()` in both USING and WITH CHECK. Public published reads and the administrator identity check are intended to remain unchanged; full regression remains pending.

The policy structure includes:

- Administrator access to permitted authorization records.
- Public read access to published portfolio content.
- Administrator management of portfolio content.
- Administrator management of contact messages.
- Administrator management of website settings.

Public access must be explicitly permitted through database permissions, applicable policies or controlled functions.

### 10.3 Access Control Principles

| Operation | Intended Access |
|---|---|
| Read published portfolio content | Public visitors |
| Manage portfolio content | MFA-verified administrators |
| Read private administrator information | Restricted |
| Manage contact messages | MFA-verified administrators |
| Manage website settings | MFA-verified administrators |
| Read permitted public settings | Controlled public access |

Public contact message submission is intentionally disabled in the current security migration and must be implemented and verified during the appropriate development phase.

Frontend route protection provides user-interface access control.

Database permissions and RLS provide backend enforcement.

### 10.4 Security Requirements

- Never rely solely on frontend route guards.
- Verify administrator privileges independently of successful authentication.
- Never expose service-role keys.
- Protect environment files from version control.
- Verify unauthorized access scenarios.
- Review database functions and execution permissions.
- Prevent unauthorized access to private contact messages.
- Verify session termination and password recovery.
- Do not claim production security based only on static source inspection.

## 11. Data Flow Architecture

### 11.1 Current Public Portfolio

The public portfolio renders existing React sections and local portfolio content.

The database schema and Supabase client foundation are available, but full public-content migration to live database queries remains unverified.

### 11.2 Planned Dynamic Public Data Flow

```mermaid
flowchart TD
    A[Public portfolio component] --> B[Data service]
    B --> C[Supabase client]
    C --> D[Database API]
    D --> E[Public read policies]
    E --> F[(Published portfolio content)]
    F --> G[Application state]
    G --> H[Rendered portfolio section]
```

### 11.3 Planned CMS Data Flow

```mermaid
flowchart TD
    A[Authorized administrator] --> B[CMS form]
    B --> C[Input validation]
    C --> D[Content management service]
    D --> E[Supabase client]
    E --> F[Database permissions and RLS]
    F --> G[(PostgreSQL)]
    G --> H[Operation result]
    H --> I[Updated dashboard state]
```

The dynamic data services and CMS operations shown above represent intended future architecture, not completed implementation.

## 12. Deployment Architecture

```mermaid
flowchart LR
    Developer[Local development] --> GitHub[GitHub repository]
    GitHub --> Vercel[Vercel deployment]
    Vercel --> Browser[Visitor browser]
    Browser --> Supabase[Supabase backend]
    Supabase --> DB[(PostgreSQL)]
```

### Vercel Configuration

The existing `vercel.json` includes:

- Rewrite rules for `/admin` and `/admin/:path*` to `index.html`.
- `X-Robots-Tag: noindex, nofollow` headers for administrative routes.

The rewrite rules support direct navigation to administrative SPA routes.

The robots headers discourage search engine indexing but do not provide access control.

Actual production deployment configuration and deployment branch mapping must be verified separately.

## 13. Performance Architecture

Existing frontend performance considerations include:

- Vite production bundling.
- Responsive React components.
- Reduced motion support.
- Static asset hosting.

The latest production build completed successfully but reported a main JavaScript bundle of approximately 750.27 kB before gzip compression.

Potential future improvements include:

- Route-based code splitting.
- Lazy loading administrative components.
- Reviewing large dependencies.
- Optimizing images and static assets.
- Efficient database queries.
- Appropriate caching strategies.

These are optimization candidates, not approved implementation changes.

## 14. Architecture Status

| Architectural Area | Current Status |
|---|---|
| Public portfolio | Existing implementation |
| React Router integration | Implemented in committed Phase 4 baseline |
| Supabase client | Implemented |
| Database schema | Migration definitions available |
| Database RLS | Migration definitions available |
| Authentication service | Implemented in committed Phase 4 baseline |
| Authentication provider | Implemented in committed Phase 4 baseline |
| Protected and guest routes | Implemented in committed Phase 4 baseline |
| Admin dashboard foundation | Implemented in committed Phase 4 baseline |
| Logout architecture | Implemented; core runtime checks recorded, extended checks deferred |
| Password recovery interface | Implemented; partial runtime evidence |
| TOTP MFA | Implemented; seven lifecycle checks reported passed |
| MFA database enforcement | Ten policy definitions observed; AAL2 read observed |
| Dynamic public data integration | Pending verification and development |
| Full CMS operations | Planned |
| Vercel administrative routing | Configuration available |
| Production security verification | Not established by this audit |

Implementation status does not imply that functional tests have passed.

Refer to `PROGRESS.md` and `TEST_REPORT.md` for current verification status.

### 14.1 Phase 4.17 Architecture Refinements — 2026-12-19

Historical baseline: 128329c; corrections subsequently synchronized at e12ef06.

- `AuthProvider.signIn`: after session/user validation, recheck administrator authorization and request validity before obtaining MFA assurance. Store the revalidated administrator result. This is defense in depth, not evidence of a prior bypass.
- `AuthProvider.updatePassword`: use `recoveryModeRef.current`, synchronized by `changeRecoveryMode`, rather than captured render state; retain identity checks and global logout after successful password update.
- `MFAVerify`: load verified TOTP factors; automatically select a sole factor, require selection for multiple factors, revalidate selected factor before challenge, and handle unsuccessful session refresh.
- `AdminDashboard`: display live MFA verification and assurance level; privileged database operations require AAL2.
- `Unauthorized` and failed provider sign-in cleanup explicitly use local logout. Existing global logout semantics remain unchanged.
- Database schema, policies and route architecture unchanged in this correction set. AAL1 identity lookup remains intentional; AAL2 governs privileged management.

Latest build: 2,751 modules; 752.40 kB main JS (214.75 kB gzip), 941 ms; warning threshold still exceeded. Earlier build metrics remain historical. Full multi-factor, recovery and live write-enforcement verification is pending.

## 14.2 Approved Phase 5 CMS design — 2026-12-19

Planning only; the existing directory tree above remains the implemented baseline. Create files progressively, not empty scaffolds. Proposed additions (36 files, estimate):

```text
src/
  admin/
    components/common/
      PageHeader.jsx, StatCard.jsx, DataTable.jsx, SearchBar.jsx
      StatusBadge.jsx, LoadingState.jsx, EmptyState.jsx, ErrorState.jsx
      ConfirmDialog.jsx, FormField.jsx, FormActions.jsx, OperationFeedback.jsx
    pages/cms/
      ProfileManagement.jsx, SkillsManagement.jsx, EducationManagement.jsx
      CertificationsManagement.jsx, ProjectsManagement.jsx, PublicationsManagement.jsx
    forms/
      ProfileForm.jsx, SkillCategoryForm.jsx, SkillForm.jsx, EducationForm.jsx
      TrainingForm.jsx, CertificationForm.jsx, ProjectForm.jsx, PublicationForm.jsx
  services/cms/
    dashboardService.js, profileService.js, skillsService.js
    educationService.js, certificationsService.js, projectsService.js
    publicationsService.js
  hooks/useCMSResource.js
  utils/cmsValidation.js
  utils/cmsErrors.js
```

Modify existing AdminLayout.jsx, AdminDashboard.jsx and AppRoutes.jsx; preserve authentication, MFA, logout, Supabase client and public static modules. No new schema or dependency planned.

### Dashboard and reusable UI

Dark responsive dashboard consistent with existing styling; sidebar Dashboard, Profile, Skills, Education, Certifications, Projects, Publications, Messages, Settings. Real counts for projects, skills, certificates, education, training, publications, published projects and unread messages (verify message schema/access; management deferred). No hardcoded counts; unavailable counts must not masquerade as zero. Quick actions only enabled when corresponding modules exist. Retain live authentication, session and AAL2 overview. No new charts, notification system or activity history required.

| Component | Responsibility |
|---|---|
| PageHeader | Title, description and optional action |
| StatCard | Statistic, label, icon and loading/error presentation |
| DataTable | Columns, rows, stable identifiers and row actions |
| SearchBar | Controlled search input |
| StatusBadge | Publication or applicable record status |
| LoadingState / EmptyState / ErrorState | Distinct loading, empty and failure states; retry where appropriate |
| ConfirmDialog | Explicit destructive-action confirmation, busy state, cancellation |
| FormField | Label, input, help and field error |
| FormActions | Save/cancel and pending state |
| OperationFeedback | Accessible success/error feedback |

Pages own resource state and coordinate forms, services and shared hook. Forms own draft values and validation feedback; presentational components do not query the database. Use accessible labels, keyboard operation, focus management, responsive tables and status text rather than color alone. Exact prop signatures to be finalized against implementation.

### Services and security

| Service | Tables / operations |
|---|---|
| dashboardService | Read aggregate counts only |
| profileService | profile singleton read/update |
| skillsService | skill_categories and skills CRUD |
| educationService | education and training CRUD |
| certificationsService | certifications CRUD |
| projectsService | projects CRUD; preserve manual/GitHub distinctions |
| publicationsService | publications CRUD |

Use existing Supabase client and explicit schema-aware payloads, deterministic ordering, record identifiers and returned mutation results. Do not assume successful mutation merely from absence of an error: verify affected records. Handle missing singleton/record explicitly. Use count queries without downloading all records where appropriate. Category deletion cascades to skills; disclose impact before confirmation. No service-role key or RLS bypass. Existing protected route and database AAL2 enforcement remain authoritative; AAL1 identity lookup remains separate.

```mermaid
flowchart TD
    Admin[Administrator] --> Guard[Existing protected route and MFA]
    Guard --> Page[AdminLayout and CMS page]
    Page --> UI[Reusable UI and forms]
    Page --> Hook[Resource state hook]
    Hook --> Service[CMS service]
    Service --> Validate[Validation and error utilities]
    Service --> Client[Existing Supabase client]
    Client --> RLS[Data API permissions and RLS]
    RLS --> DB[(PostgreSQL)]
```

### Routing, validation and errors

Planned protected routes under /admin: dashboard, profile, skills, education, certifications, projects, publications. Preserve login, recovery, MFA, unauthorized and logout precedence. Register CMS routes inside existing protected layout; lazy-load where appropriate and enable navigation only when corresponding page is implemented. Messages and settings remain disabled until their milestones. No broken placeholder imports.

Native JavaScript validation at form and service boundaries; actual SQL constraints are authoritative. Normalize strings, validate required fields, lengths, numbers, dates, URLs, enums, booleans and identifiers as applicable to each table; whitelist writable fields, preserve nullable values and avoid unsafe coercion. Reject invalid inputs before network requests. Do not assume identical fields across tables. Database constraints and RLS enforce integrity and authorization independently. Map errors to safe actionable feedback, retain draft on failure, distinguish empty results from errors, prevent duplicate submissions, confirm deletion, refresh data after successful mutation and guard stale asynchronous responses. Do not expose credentials or raw sensitive backend details. Exact per-field constraints and service signatures must be checked against migration definitions before coding.

CMS writes do not automatically change the current static public portfolio. Dynamic public integration, GitHub automation, storage uploads, message management and settings remain separate milestones. Consolidated verification and independent review precede Phase 5 closeout.

## 14.3 Documentation review boundary — 2026-12-20

The six SSOT documents were cross-reviewed as a documentation package. No application source files, package manifests, SQL migrations, live Supabase configuration or deployed application were supplied for this review. Accordingly, this update makes no claim that the architecture was re-audited against current source code or live infrastructure. The architecture and implementation status above remain the previously recorded baseline until verified against the repository.

## 15. Architectural Maintenance Rules

- Update this document whenever major system architecture changes.
- Maintain consistency between architecture diagrams and source code.
- Record significant database changes through migration files.
- Distinguish implemented architecture from planned architecture.
- Do not introduce new dependencies or services without justification.
- Maintain clear separation between UI, authentication services and backend security.
- Record architecture-related technical debt.
- Preserve existing functionality during architectural changes.
- Review security implications before approving changes.
- Treat source code and verified runtime evidence as authoritative.

---

**Project:** Digital Portfolio 2.0\
**Architectural Baseline:** 2026-12-18\
**Documentation Version:** 1.0\
**Maintainer:** Shivansh Singh


---

<!-- PHASE_8_FINAL_CHECKPOINT -->

## Phase 8 - Media Storage Architecture

### Storage buckets

- portfolio-images: Public image storage.
- portfolio-documents: Private PDF storage.

### Media validation

- MIME type and extension validation.
- File size restrictions.
- File signature validation.
- UUID-based storage paths.
- Strict storage path validation.

### Security

- Admin media mutations require verified MFA access.
- Storage RLS controls object access.
- Published profile resumes and published free publications
  are eligible for anonymous signed URL generation.
- Signed URL lifetime: 300 seconds.
- Upload and database persistence are separate operations.

### Database migrations

- 202612220006_media_storage.sql
- 202612220007_private_document_delivery.sql

### Media references

- profile.profile_image_url
- profile.resume_storage_path
- projects.image_url
- publications.cover_image_url
- publications.pdf_storage_path

### Architectural limitations

- Public images are not confidential.
- Download controls are application-level controls, not DRM.
- Previously issued signed URLs may remain valid until expiry.
- Automatic orphaned object cleanup is deferred.
- Client-side file signatures are not malware scanning.
