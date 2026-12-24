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

## Phase 9 - Current Project Scope

- Private administrative CMS and dynamic public portfolio implemented.
- GitHub synchronization implemented in Phase 7.
- Media and publication management implemented in Phase 8.
- Direct contact submission through a secured PostgreSQL RPC.
- Administrative message inbox with status, notes and deletion operations.
- Site settings management with optimistic concurrency protection.
- Public maintenance mode, contact availability and dynamic SEO metadata.
- GitHub synchronization respects the site settings configuration.
- Administrator access requires active membership and MFA assurance.
- Automated regression baseline: 23 test suites and 436 passing tests.

### Current development status

Phase 9 implementation and remediation are complete.
Documentation synchronization and Git publication remain pending.

Next phase: Phase 10 - Final Verification and Deployment.

### Known limitations

- Per-email contact throttling does not prevent rotating-email spam.
- Concurrent rate limiting has not been independently tested.
- Comprehensive runtime database authorization testing remains outstanding.
- Maintenance mode is not a blanket restriction on all public APIs.
- Migration history and final deployment parity require verification.
- Production readiness is not yet established.

---

## Historical documentation - Previous checkpoints

> **Current checkpoint - Phase 7 (2026-12-22)**
>
> Phase 6 completed at commit 817ced5.
> Phase 7 implementation and verification completed.
> Final documentation commit and push pending.
> Earlier statements are historical where superseded.
> Production readiness has not yet been established.

## Phase 7 - GitHub Synchronization

- GitHub repositories can now be imported into the CMS.
- Existing CMS customizations and publication states are preserved.
- New repositories can be imported as drafts or published projects.
- Repeated synchronization avoids duplicate records.
- Synchronization respects the GitHub sync setting.
- Next phase: Media and Publication Management.

## Historical documentation

# Digital Portfolio 2.0 — Project Context

> **Current checkpoint - Phase 6 (2026-12-21):**
> Phase 5 is complete at commit 326a0d6.
> Phase 6 implementation, testing and review corrections are complete.
> Final documentation commit and push remain pending.
> Earlier statements are historical wherever superseded by this checkpoint.
> Production readiness has not yet been established.

## Current project scope - Phase 6

- Private administrative CMS implemented.
- Public portfolio dynamically reads published Supabase content.
- Profile, skills, education, training, certifications, projects and publications integrated.
- Navbar, Footer and Contact use dynamic profile information.
- Public GitHub repositories merged with published CMS projects.
- CMS changes appear after refreshing the public portfolio.
- Contact currently uses mailto; direct submission is deferred.
- Next phase: GitHub Repository Synchronization (Phase 7).
- Production deployment and comprehensive live security verification remain pending.

---

## Historical documentation


> **Current checkpoint — 2026-12-20:** Phase 5 implementation and regression review approved with conditions. Application/test baseline `11cc5ae648c4e88f5982050a7c40e558131a16ad` (developer terminal confirms push and parity). Phase 5.15 closes only after this documentation package and ESLint change are committed and pushed. Earlier checkpoint statements below are historical where superseded. Production readiness is not established.

## 0. Current project scope and handoff

Phase 5 delivers a private administrator dashboard and six content modules: profile, skills/categories, education/training, certifications, projects and publications. Supabase Auth, active-admin checks and AAL2 RLS protect administrative operations. Public rendering remains on the existing data sources. Next development area is dynamic public portfolio integration, following the existing roadmap; confirm its detailed numbering and scope before coding.

Testing stack: Vitest 5.1.2, V8 coverage, React Testing Library, jsdom and jest-dom. Use `npm run test`, `npm run test:watch`, `npm run test:coverage`, `npm run lint` and `npm run build`. Generated coverage is ignored by Git and, in the pending final checkpoint, ESLint.

### Remaining scope and conditions
- SPA Back/Forward dirty-form protection deferred; ordinary guarded links and beforeunload are supported.
- Dedicated MFA cleanup, unexpected refresh rejection, GitHub-linked project and broader service/route tests remain outstanding.
- Comprehensive live RLS authorization, recovery/multiple-factor and production deployment verification remain open. Mocked tests do not prove database security.
- GitHub-linked identity/delete restrictions are application rules, not database immutability. Public portfolio still uses existing static data/GitHub integration; CMS edits are not yet wired to public rendering. PDF download flags are not access enforcement.
- Messages/settings management, contact submission, GitHub synchronization and uploads are outside Phase 5 scope.

---

## 1. Project Information

| Attribute | Details |
|---|---|
| Project Name | Digital Portfolio 2.0 |
| Developer | Shivansh Singh |
| Project Type | Full-Stack Personal Portfolio & CMS |
| Version | 2.0 (In Development) |
| Version Control | Git & GitHub |
| Development Branch | portfolio-v2 |
| Production Branch | main (deployment mapping pending verification) |
| Development Environment | VS Code, Windows, PowerShell |
| Last Updated | 2026-12-20 |

**GitHub Repository:**\
https://github.com/shivanshsinghai/shivansh-portfolio

## 2. Project Overview

Digital Portfolio 2.0 is an upgrade of the original static personal portfolio into a dynamic, secure, database-driven portfolio with a private Content Management System (CMS).

The project is designed to showcase professional skills, projects, education, certifications, training and publications while allowing the owner to manage portfolio content through a secure administrative dashboard.

The long-term objective is to build a professional, maintainable, scalable and production-ready full-stack application.

## 3. Project Objectives

- Convert the static portfolio into a database-driven application.
- Preserve the existing public portfolio design and functionality.
- Implement secure administrator authentication.
- Build a private administrative dashboard.
- Enable dynamic content management through CRUD operations.
- Manage portfolio content without manually modifying source code.
- Implement database-level access control.
- Provide a responsive and accessible user experience.
- Maintain professional project documentation.
- Establish a reliable testing and deployment workflow.
- Minimize development and operational costs.

## 4. Technology Stack

### Frontend

- React 19
- Vite 8
- JavaScript (ES Modules)
- Tailwind CSS 4
- Motion
- Lucide React
- React Router DOM 7

### Backend

- Supabase
- PostgreSQL
- Supabase Authentication
- Supabase JavaScript SDK
- Row Level Security (RLS)
- PostgreSQL Functions and Triggers

### Development and Deployment

- Git
- GitHub
- VS Code
- Node.js
- npm
- ESLint
- Vercel

Exact dependency versions are maintained in `package.json` and `package-lock.json`.

## 5. Application Modules

### 5.1 Public Portfolio

The public-facing website showcases:

- Hero and professional introduction
- About
- Technical skills
- Projects
- Education and training
- Certifications
- Publications
- Contact
- Professional and social links

Public visitors must not have access to private administrative information or management operations.

### 5.2 Administrative System

The administrative system includes or is intended to support:

- Administrator login
- Session management
- Administrator authorization
- Protected routes
- Guest routes
- Password recovery
- TOTP multi-factor authentication (MFA)
- Unauthorized access handling
- Administrative dashboard
- Secure logout
- Portfolio content management
- Contact message management
- Website settings management

The presence of a module does not indicate that its implementation or runtime testing is complete.

### 5.3 Database System

The database is designed to store:

- Administrator authorization records
- Personal profile information
- Skills and skill categories
- Education
- Professional training
- Certifications
- Projects
- Publications
- Contact messages
- Website settings

Database structure, relationships, permissions and security policies are documented in `ARCHITECTURE.md`.

## 6. Security Requirements

- Administrative functionality must require authentication and authorization.
- Frontend route protection must not be treated as the only security boundary.
- Privileged administrator operations require verified MFA (AAL2); identity checks must remain available at AAL1.
- Database access must be controlled through RLS and appropriate permissions.
- Public users must only access explicitly permitted information.
- Private administrator information and contact messages must remain protected.
- Supabase service-role keys, database passwords and other secrets must never be exposed in frontend code.
- Environment files containing secrets must not be committed to GitHub.
- Authentication failures must be handled safely.
- Session expiration and logout must be handled reliably.
- Security-related changes must be tested before being marked complete.

## 7. Development Roadmap

The existing development roadmap must be preserved.

### Phase 1 — Project Initialization

Establish the existing portfolio baseline and development environment.

### Phase 2 — Supabase Integration

Configure Supabase connectivity and backend integration.

### Phase 3 — Database Architecture and Security

Implement PostgreSQL schema, relationships, security policies and initial portfolio data migration.

### Phase 4 — Authentication and Administrative Foundation

Implement authentication services, session management, authorization, route protection and the administrative dashboard foundation.

### Phase 5 — Administrative Dashboard and CMS

Approved scope: six management modules (profile, skills/categories, education/training, certifications, projects, publications), dynamic dashboard, reusable UI, protected routing and database services. See PROGRESS.md for approved numbered roadmap. No new paid services, dependencies or tables planned. Public dynamic integration, GitHub automation, messages management, settings and storage uploads remain separate milestones. Preserve existing public design and Phase 4 security.

### Future Development

- Complete authentication and administrative functionality.
- Implement dynamic portfolio data integration.
- Develop content management modules.
- Implement contact message management.
- Improve performance and accessibility.
- Conduct comprehensive security and functional testing.
- Prepare production deployment.

Future development items are provisional. Existing phase numbers must not be changed without developer approval.

The exact development checkpoint and remaining tasks are maintained in `PROGRESS.md`.

## 8. Single Source of Truth (SSOT)

The GitHub repository serves as the shared, version-controlled project reference for the developer and AI assistants.

### Documentation Structure

| File | Responsibility |
|---|---|
| PROJECT_CONTEXT.md | Project objectives, scope and development rules |
| ARCHITECTURE.md | Technical architecture and system design |
| PROGRESS.md | Current checkpoint, completed and pending tasks |
| CHANGELOG.md | Historical project changes |
| AI_REVIEW.md | AI review findings and their resolution |
| TEST_REPORT.md | Test execution, results and outstanding failures |

### Source of Truth Priority

When information conflicts, use the appropriate evidence:

1. Actual source code and configuration for implementation details.
2. Database migrations and verified live database state for database details.
3. Executed tests and recorded results for verified behaviour.
4. Git history for committed development changes.
5. Project documentation for objectives, decisions and development checkpoints.
6. AI conversation history for supplementary context.

Documentation must be corrected when it conflicts with verified implementation or test evidence.

Uncommitted local changes must be considered separately from the committed GitHub baseline.

## 9. AI Collaboration Strategy

### Developer — Shivansh Singh

Responsibilities:

- Own the project and make final decisions.
- Execute development commands.
- Review and approve proposed changes.
- Perform required verification tests.
- Maintain and synchronize project documentation.
- Commit and push approved changes.

### ChatGPT — Primary Development Assistant

Responsibilities:

- Guide development step by step.
- Explain technical concepts and implementation decisions.
- Generate and review application code.
- Provide debugging assistance.
- Maintain the development roadmap.
- Propose documentation updates.
- Provide verification commands and test scenarios.

### Gemini Pro — Independent Technical Reviewer

Responsibilities:

- Independently review proposed implementations.
- Identify bugs, security risks and architectural weaknesses.
- Review code quality and maintainability.
- Identify missing test cases.
- Suggest improvements with technical justification.

AI-generated recommendations must be verified before implementation.

Neither AI assistant should assume that the other assistant has access to its conversations or the latest repository state.

## 10. Standard Development Workflow

Every significant development task should follow this process:

1. Read the latest project documentation.
2. Verify the current Git branch and working tree.
3. Inspect the relevant existing implementation.
4. Identify the current development checkpoint.
5. Define the task and acceptance criteria.
6. Implement the approved changes.
7. Execute relevant verification tests.
8. Obtain independent AI review when appropriate.
9. Resolve confirmed issues.
10. Update the relevant documentation.
11. Review staged Git changes.
12. Commit and push approved changes.

## 11. Development Rules

- Do not repeat completed work without a verified reason.
- Do not modify unrelated files unnecessarily.
- Preserve existing working functionality.
- Follow the established project structure.
- Provide complete file paths when suggesting changes.
- Explain the purpose of significant code changes.
- Verify assumptions against actual source code.
- Do not mark tasks complete without appropriate evidence.
- Distinguish implemented functionality from tested functionality.
- Record unresolved bugs and technical debt.
- Do not introduce paid services without developer approval.
- Do not change the technology stack without technical justification and approval.
- Never execute destructive Git or database operations without explicit approval.
- Never expose credentials, access tokens or private user data in documentation.

## 12. Definition of Done

A development task is considered complete when:

- Its requirements have been implemented.
- Relevant existing functionality remains operational.
- Applicable lint and build checks pass.
- Required functional and security tests pass.
- Confirmed blocking review findings are resolved.
- Relevant documentation is updated.
- The developer approves the result.

Commit and push status must be recorded separately.

## 13. Current Baseline

Updated: 2026-12-20

- Documentation review date: 2026-12-20. The six SSOT files were reviewed together; the application source repository ZIP was not supplied in this review, so no new source-code, live database or Git-state claims are made.
- Development branch: `portfolio-v2`; last confirmed synchronized application commit: `e12ef0620a69937bb0c92fbb228a064be6046a67`.
- Phase 4 authentication, logout, password recovery and TOTP MFA implementation committed and pushed.
- Phase 4.17 independent review corrections committed and synchronized at e12ef06.
- Gemini static review: APPROVED WITH CONDITIONS; five findings addressed through corrections or defensive hardening.
- Latest lint and build passed; six essential runtime checks reported passed by developer.
- Brevo SMTP configured; do not store credentials in Git.
- Ten administrative policies require AAL2; AAL1 administrator identity checks remain separate.
- SSOT-01 completed. Current checkpoint: Phase 5.15 final synchronization; next dynamic public integration per existing roadmap.
- Extended recovery, multiple-factor, live database write and production checks remain outstanding. Production readiness is not established.

Refer to PROGRESS.md and TEST_REPORT.md for evidence.

## 14. Documentation Maintenance

Update this document when:

- Project objectives change.
- The technology stack changes.
- Major architectural decisions are approved.
- Development rules change.
- AI collaboration responsibilities change.
- Project scope is expanded or reduced.

Routine development progress should be recorded in `PROGRESS.md`, rather than repeatedly rewriting this document.

---

**Project Owner:** Shivansh Singh\
**Project:** Digital Portfolio 2.0\
**Documentation Version:** 1.0


---

<!-- PHASE_8_FINAL_CHECKPOINT -->

## Phase 8 - Media Management Checkpoint

Phase 8 implementation and regression verification are complete.

Current capabilities:
- Admin profile image and resume uploads.
- Project image uploads.
- Publication cover and PDF uploads.
- Supabase Storage integration.
- Private PDF delivery using temporary signed URLs.
- Media validation and upload lifecycle protection.
- Publication reading and download controls.

Next development phase:
Phase 9 - Contact and Site Settings Management.

Git commit and push pending.
