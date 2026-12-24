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

## Phase 9 - Contact and Site Settings

### Added

- Direct contact submission RPC and validation.
- Contact submission rate limiting.
- Administrative message inbox.
- Administrative site settings management.
- Public settings context and provider.
- Maintenance mode and contact availability controls.
- Dynamic SEO settings.
- Eight automated test suites containing 177 new tests.

### Changed

- Enabled messages and settings administrative routes.
- Integrated public settings into public portfolio rendering.
- Enforced GitHub synchronization settings.
- Expanded automated coverage measurement.
- Updated environment-file ignore rules.

### Fixed

- Settings editor identity and authorization boundaries.
- Field-level dirty-state comparison.
- Message notes preservation on recoverable mutation failures.
- Navbar accessibility label encoding.
- Contact clipboard feedback timeout cleanup.
- Contact submit button accessibility state.
- Removed unused empty Contacts.jsx duplicate.

### Security

- Restricted anonymous direct access to messages.
- Contact RPC validates input and public availability settings.
- Transaction advisory locking and per-email rate limiting.
- Verified MFA-related RLS policy definitions.

### Verification

- 23 test suites and 436 tests passed.
- ESLint, production build and Git diff checks exited zero.
- Independent review improved from 78/100 to 86/100.
- Production readiness remains pending.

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

### Added

- GitHub repository normalization and import planning.
- GitHub synchronization service.
- Admin synchronization interface.
- Draft and published import options.
- Duplicate reconciliation.
- Synchronization summaries and partial failure feedback.
- 40 synchronization tests.

### Improved

- Settings enforcement.
- Session consistency checks.
- Malformed repository handling.
- GitHub pagination safety.
- Mutation outcome reporting.

### Verification

- 249 automated tests passed.
- ESLint passed.
- Production build passed.
- Git diff check passed.
- Final runtime checklist passed as reported by the owner.

## Historical documentation

# Digital Portfolio 2.0 — Changelog

> **Current checkpoint - Phase 6 (2026-12-21):**
> Phase 5 is complete at commit 326a0d6.
> Phase 6 implementation, testing and review corrections are complete.
> Final documentation commit and push remain pending.
> Earlier statements are historical wherever superseded by this checkpoint.
> Production readiness has not yet been established.

## Phase 6 - Dynamic public portfolio

Date: 2026-12-21

### Added

- Anonymous public Supabase client.
- Public portfolio and GitHub services.
- Public portfolio context, provider and hooks.
- Reusable public section state component.
- Dynamic CMS-driven portfolio sections.
- GitHub repository filtering and CMS project merging.
- 137 additional automated tests.

### Changed

- Replaced static personal content with published CMS data.
- Updated administrative CMS guidance.
- Integrated dynamic navigation, footer and contact details.
- Expanded automated coverage configuration.

### Fixed following independent review

- Local project image URL normalization.
- Defensive skill-array handling in Hero and About.
- Missing certification issuer handling.
- Empty navigation hash handling.
- Education retry callback validation.
- Added two project-image regression tests.

### Verification

- 209 automated tests passed.
- ESLint and production build passed.
- Documentation synchronization pending.

---

## Historical documentation


> **Current checkpoint — 2026-12-20:** Phase 5 implementation and regression review approved with conditions. Application/test baseline `11cc5ae648c4e88f5982050a7c40e558131a16ad` (developer terminal confirms push and parity). Phase 5.15 closes only after this documentation package and ESLint change are committed and pushed. Earlier checkpoint statements below are historical where superseded. Production readiness is not established.

## 0. 2026-12-20 — Phase 5 CMS implementation and closeout

Status: implementation and regression review approved with conditions; final documentation/configuration commit pending.

| Milestone | Commit | Result |
|---|---|---|
| 5.3–5.5 | 3ceb5de | Validation/errors, CMS services, reusable components and dashboard |
| 5.6 | 18f9259 | Navigation and lazy CMS routes |
| 5.7 | 752a498 | Profile management |
| 5.8 | 236c7e9 | Skills/categories, RESTRICT migration, unsaved changes |
| 5.9 | da0ff46 | Education/training |
| 5.10 | 7622eeb | Certifications |
| 5.11 | f0c5d54 | Projects |
| 5.12–5.13 | c497a6a | Publications and consolidated review baseline |
| 5.14.4.1 | 2b76cd5 | Resource ownership, clear and cancellation |
| 5.14.4.2 | e876eb9 | Explicit record versions |
| 5.14.4.3 | 7fc814a | Shared URL validation and FK feedback |
| 5.14.4.4 | bbf9c51 | MFA cleanup diagnostics and logout feedback |
| 5.14.4.5 | 7523817 | Unexpected refresh failure handling |
| 5.14.4.6 | Deferred | SPA history blocker migration |
| 5.14.4.7 | b6afde8 | Public/admin route bundle split |
| 5.14.4.8 | 11cc5ae | Vitest regression suite |

Added: private CMS modules, reusable forms/tables/feedback, dashboard statistics, service validation and 72 automated tests. Security: explicit mutation versions, owner-scoped resource state, category FK RESTRICT, sanitized MFA cleanup diagnostics. Performance: lazy public/admin route split. Documentation: six SSOT files refreshed; ESLint ignores generated coverage reports (pending commit). No new production feature or migration in final documentation checkpoint.

Known limitations:
- SPA Back/Forward dirty-form protection deferred; ordinary guarded links and beforeunload are supported.
- Dedicated MFA cleanup, unexpected refresh rejection, GitHub-linked project and broader service/route tests remain outstanding.
- Comprehensive live RLS authorization, recovery/multiple-factor and production deployment verification remain open. Mocked tests do not prove database security.
- GitHub-linked identity/delete restrictions are application rules, not database immutability. Public portfolio still uses existing static data/GitHub integration; CMS edits are not yet wired to public rendering. PDF download flags are not access enforcement.
- Messages/settings management, contact submission, GitHub synchronization and uploads are outside Phase 5 scope.

---

All significant development changes to this project are documented in this file.

This changelog follows an adapted Keep a Changelog structure.

## 1. Changelog Conventions

Changes are classified using the following categories:

| Category | Purpose |
|---|---|
| Added | New features or functionality |
| Changed | Changes to existing functionality |
| Fixed | Bug fixes |
| Removed | Removed functionality |
| Security | Security-related improvements |
| Documentation | Documentation changes |
| Performance | Performance improvements |

Development status and release status are tracked separately.

Historical entries are reconstructed from available Git history and project records.

Exact historical dates must not be invented.

## 1.1 Phase 5.2 — Architecture planning (2026-12-19)

Status: design approved; documentation synchronization pending.

- Completed static architecture assessment and approved seven planning areas: dashboard, folder structure, reusable UI, services, routing, validation/errors and implementation sequence.
- Recorded Phase 5 roadmap and scope boundaries in SSOT.
- Reconciled stale Phase 4 checkpoint with e12ef06; preserved historical evidence and open security conditions.
- No application, database or dependency changes; no new runtime tests.
- Next: 5.3.1 cmsValidation.js after documentation synchronization.

## 1.2 — 2026-12-20: SSOT documentation cross-review

Status: Documentation package prepared; repository installation and Git synchronization pending.

### Changed

- Cross-reviewed the six uploaded SSOT documents for checkpoint, status, evidence and scope consistency.
- Updated the documented review date and clarified that this session reviewed documentation only.
- Clarified that Phase 5.2.8 remains open until the files are installed in the local repository, reviewed in Git, committed and pushed.
- Preserved historical commit references, test outcomes, review findings and deferred security work.

### Verification

- Static documentation checks are recorded in TEST_REPORT.md under TEST-008.
- No application code, database migration, live database state or Git repository was accessed or changed.
- No application runtime tests were executed.

### Next Step

- Install the reviewed files under `docs/`, inspect the diff, then commit and push using the actual repository state.

## 2. Phase 4 — Authentication and Administrative Foundation

Status: Baseline committed and pushed (128329c); historical Phase 4 record

Branch: portfolio-v2

Baseline: 2026-12-18

### Added

- React Router integration.
- Separate public portfolio component.
- Private administrative route structure.
- Administrator login interface.
- Authentication context and provider.
- Authentication service layer.
- Custom useAuth hook.
- ProtectedRoute component.
- GuestRoute component.
- Administrative dashboard foundation.
- Administrative layout and navigation.
- Unauthorized access page.
- Integrated password recovery UI and provider; Brevo SMTP delivery.
- TOTP enrollment and verification pages, MFA service and route guard.
- Version-controlled MFA enforcement migration.
- Logout confirmation dialog.
- Local and global logout options.
- Pending logout interface.
- Logout retry functionality.

### Changed

- Refactored App.jsx to delegate routing.
- Updated main.jsx to integrate BrowserRouter.
- Upgraded authentication state management.
- Improved session initialization and refresh handling.
- Improved administrator authorization handling.
- Updated project dependencies.
- Preserved the existing public portfolio within the new routing architecture.

### Security

- Implemented administrator authorization checks.
- Require AAL2 for privileged dashboard access and ten administrator management policies; preserve AAL1 identity checks.
- Introduced protected administrative navigation.
- Added session verification and authentication event handling.
- Implemented logout intent tracking.
- Added pending logout restrictions.
- Added administrative noindex and nofollow configuration.
- Configured Vercel rewrites for administrative routes.

Search engine indexing restrictions do not constitute access control.

### Documentation

Established SSOT-01 as a separate documentation milestone.

Documentation files:

- PROJECT_CONTEXT.md
- ARCHITECTURE.md
- PROGRESS.md
- CHANGELOG.md
- AI_REVIEW.md
- TEST_REPORT.md

SSOT-01 completed on 2026-12-19. Initial documentation commit: c5d12a0. GitHub synchronization and rendering verified.

### Verification

- ESLint passed during the repository audit.
- Production build passed with a bundle-size warning.
- Authentication and logout implementation inspected.
- Core logout checks passed; extended checks deferred by developer.
- Recovery email delivery, expired-link rejection and reset form observed; final login evidence pending.
- Seven MFA lifecycle checks reported passed; ten updated live policies and AAL2 private-read result observed.
- Latest lint passed; build passed (2751 modules, 1.44 s, 750.27 kB / 214.23 kB gzip).

### Known Limitations

- Phase 4 baseline committed; subsequent review corrections tracked below.
- Full administrative CMS functionality is not yet implemented.
- Full recovery regression, database write-denial tests and independent review remain outstanding.
- Dynamic public portfolio data integration remains pending verification and development.
- Main JavaScript bundle exceeds the configured build warning threshold.

### Phase 4.17 — Independent Review Corrections (2026-12-19)

Status: Committed and synchronized at e12ef06; based on 128329c.

- Added administrator revalidation and request validity check before MFA assurance retrieval.
- Synchronized recovery state through a reference for password updates.
- Added verified authenticator loading, selection, revalidation and refresh-failure feedback.
- Replaced obsolete dashboard MFA placeholder with current verification and assurance status.
- Made local logout explicit in unauthorized access and failed sign-in cleanup.
- Applied provider formatting/lint corrections.
- Recorded Gemini independent review and updated all six SSOT documents.
- Lint and build passed; six essential runtime checks user-confirmed. Build: 941 ms, 2,751 modules, 752.40 kB main JS / 214.75 kB gzip.

Outstanding: extended recovery and multiple-factor tests, live database write enforcement, trusted enrollment/lost-factor procedure, bundle optimization and final synchronization. Audit also shows possible dashboard character-encoding regression; inspect and correct before committing.

## 3. Phase 3 — Database Architecture and Security

Commit: a718c21

Status: Committed implementation

### Added

- PostgreSQL relational database schema.
- Eleven application tables.
- Database constraints and relationships.
- Timestamp maintenance function.
- Database update triggers.
- Initial portfolio seed data.
- Three version-controlled SQL migration files.

### Security

- Enabled Row Level Security on all eleven application tables in the schema definitions.
- Defined nineteen RLS policies.
- Implemented four security and controlled-access functions.
- Established administrator authorization checks.
- Configured public access to published portfolio content.
- Restricted administrative content management.
- Restricted access to private contact messages and website settings.

### Data Migration

The seed migration defines an expected total of 48 initial records.

### Verification

Migration definitions were inspected during the SSOT audit.

Historical records report eleven successful database and security tests.

Independent revalidation of the live database remains pending.

### Migration References

- 202612150001_initial_schema.sql
- 202612150002_security_policies.sql
- 202612150003_seed_data.sql
## 4. Phase 2 — Supabase Integration

Commit: 7d55bfd

Status: Committed implementation

### Added

- Supabase backend integration.
- Supabase JavaScript SDK.
- Supabase client initialization.
- Frontend environment variable configuration.
- Backend connectivity foundation.

### Security

- Separated local environment configuration from application source code.
- Configured frontend-compatible Supabase credentials.

### Verification

The Supabase client implementation was inspected during the SSOT audit.

Historical backend connectivity verification was reported as successful.

## 5. Phase 1 — Project Initialization and Portfolio Baseline

Status: Committed historical baseline

### Commit 4f18815

Update profile photo to match portfolio theme.

### Commit 996ddae

Refine portfolio education, about statistics and footer.

### Commit 0157972

Replace default Vite favicon with personal branding.

### Commit 440bf81

Add sitemap and production SEO metadata.

### Commit 32c95d8

Initial commit - Professional portfolio.

### Baseline Preservation

The original portfolio implementation was preserved through the main and backup-portfolio-v1 branches.

The portfolio-v2 branch was established for full-stack development.

## 6. Documentation Establishment History

### 2026-12-18 — SSOT-01 Initiated

Established GitHub as the intended shared source of truth for project development.

### Completed Activities

- Identified the correct local Git repository.
- Verified the development branch and remote.
- Identified the last committed baseline.
- Inspected the local working tree.
- Audited authentication-related source code.
- Audited database migration definitions.
- Verified ESLint and production build results.
- Verified the local environment file ignore rule.
- Created the six SSOT documentation files.
- Established project context documentation.
- Established architecture documentation.
- Established development progress documentation.
- Established changelog documentation.
- Established AI review documentation.
- Established test report documentation.
- Passed structural verification for all six documents and 79 main sections.

### Collaboration Strategy

- ChatGPT serves as the primary development assistant.
- Gemini Pro serves as the independent technical reviewer.
- The developer retains final approval authority.
- GitHub stores committed project documentation and implementation history.

### Completion — 2026-12-19

- Completed all six SSOT documentation files.
- Verified documentation structure and consistency.
- Committed and pushed documentation to portfolio-v2.
- Verified local and remote commit synchronization.
- Confirmed GitHub Markdown and Mermaid rendering.
- Preserved uncommitted Phase 4 application changes.
- Established Step 4.15.5 as the application resume point.
## 7. Changelog Maintenance Rules

- Record significant changes after each development milestone.
- Place newer development entries above older entries.
- Preserve historical entries.
- Use accurate dates and Git commit references.
- Distinguish local changes from committed changes.
- Do not describe planned functionality as implemented.
- Do not report unexecuted tests as successful.
- Record security-related changes explicitly.
- Do not include passwords, private credentials or access tokens.
- Record detailed test evidence in TEST_REPORT.md.
- Record independent review findings in AI_REVIEW.md.
- Maintain the current development checkpoint in PROGRESS.md.

## 8. Future Changelog Entry Template

### YYYY-MM-DD — Phase X.Y: Milestone Name

Status: Implemented / Verified / Committed

Commit: Pending or verified commit hash

**Added**

- Describe new functionality.

**Changed**

- Describe modifications to existing functionality.

**Fixed**

- Describe resolved defects.

**Security**

- Describe relevant security improvements.

**Verification**

- Reference executed tests and their results.

**Documentation**

- Identify updated documentation files.

**Known Limitations**

- Record remaining issues and incomplete functionality.

**Next Step**

- Reference the next approved development milestone.

---

**Project:** Digital Portfolio 2.0\
**Maintainer:** Shivansh Singh\
**Baseline Date:** 2026-12-18\
**Documentation Version:** 1.0


---

<!-- PHASE_8_FINAL_CHECKPOINT -->

## Phase 8 - Media and Publication Management

### Added

- Supabase public image and private document buckets.
- Storage authorization policies.
- Resume and publication storage path fields.
- Reusable MediaUpload component.
- Media validation and storage services.
- Public document delivery service.
- DocumentButton component.
- Ten dedicated media-related automated tests.

### Improved

- Upload lifecycle and concurrent operation protection.
- Profile image preview URL validation.
- Document download behavior.
- Publication download permission checks.
- Interactive hover and focus feedback.

### Verification

- 259 automated tests passed.
- Production build completed successfully.
- Eight final runtime checks confirmed by project owner.
