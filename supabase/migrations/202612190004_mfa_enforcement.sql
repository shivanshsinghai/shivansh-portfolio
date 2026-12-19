
-- ==========================================================
-- PORTFOLIO 2.0
-- FULL-STACK PERSONAL PORTFOLIO & CMS
-- Author: Shivansh Singh
-- Migration: 004 - MFA Enforcement
-- Database: PostgreSQL / Supabase
-- ==========================================================

BEGIN;


-- ==========================================================
-- 01. MFA ADMINISTRATOR AUTHORIZATION FUNCTION
-- ==========================================================

CREATE OR REPLACE FUNCTION private.is_mfa_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = ''
AS $$

    SELECT
        private.is_admin()
        AND COALESCE(
            (SELECT auth.jwt() ->> 'aal') = 'aal2',
            FALSE
        );

$$;


-- ==========================================================
-- 02. FUNCTION PERMISSIONS
-- ==========================================================

REVOKE ALL ON FUNCTION private.is_mfa_admin()
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION private.is_mfa_admin()
TO authenticated;


-- ==========================================================
-- 03. PROFILE SECURITY
-- ==========================================================

ALTER POLICY admin_manage_profile
ON public.profile
USING ((SELECT private.is_mfa_admin()))
WITH CHECK ((SELECT private.is_mfa_admin()));


-- ==========================================================
-- 04. SKILL CATEGORY SECURITY
-- ==========================================================

ALTER POLICY admin_manage_categories
ON public.skill_categories
USING ((SELECT private.is_mfa_admin()))
WITH CHECK ((SELECT private.is_mfa_admin()));


-- ==========================================================
-- 05. SKILLS SECURITY
-- ==========================================================

ALTER POLICY admin_manage_skills
ON public.skills
USING ((SELECT private.is_mfa_admin()))
WITH CHECK ((SELECT private.is_mfa_admin()));


-- ==========================================================
-- 06. EDUCATION SECURITY
-- ==========================================================

ALTER POLICY admin_manage_education
ON public.education
USING ((SELECT private.is_mfa_admin()))
WITH CHECK ((SELECT private.is_mfa_admin()));


-- ==========================================================
-- 07. TRAINING SECURITY
-- ==========================================================

ALTER POLICY admin_manage_training
ON public.training
USING ((SELECT private.is_mfa_admin()))
WITH CHECK ((SELECT private.is_mfa_admin()));


-- ==========================================================
-- 08. CERTIFICATION SECURITY
-- ==========================================================

ALTER POLICY admin_manage_certifications
ON public.certifications
USING ((SELECT private.is_mfa_admin()))
WITH CHECK ((SELECT private.is_mfa_admin()));


-- ==========================================================
-- 09. PROJECT SECURITY
-- ==========================================================

ALTER POLICY admin_manage_projects
ON public.projects
USING ((SELECT private.is_mfa_admin()))
WITH CHECK ((SELECT private.is_mfa_admin()));


-- ==========================================================
-- 10. PUBLICATION SECURITY
-- ==========================================================

ALTER POLICY admin_manage_publications
ON public.publications
USING ((SELECT private.is_mfa_admin()))
WITH CHECK ((SELECT private.is_mfa_admin()));


-- ==========================================================
-- 11. CONTACT MESSAGE SECURITY
-- ==========================================================

ALTER POLICY admin_manage_messages
ON public.messages
USING ((SELECT private.is_mfa_admin()))
WITH CHECK ((SELECT private.is_mfa_admin()));


-- ==========================================================
-- 12. SITE SETTINGS SECURITY
-- ==========================================================

ALTER POLICY admin_manage_site_settings
ON public.site_settings
USING ((SELECT private.is_mfa_admin()))
WITH CHECK ((SELECT private.is_mfa_admin()));


-- ==========================================================
-- COMPLETE MFA SECURITY MIGRATION
-- ==========================================================

COMMIT;


-- ==========================================================
-- END OF MIGRATION 004
-- ==========================================================
