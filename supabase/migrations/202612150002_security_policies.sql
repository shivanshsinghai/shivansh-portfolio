
-- ==========================================================
-- PORTFOLIO 2.0
-- FULL-STACK PERSONAL PORTFOLIO & CMS
-- Author: Shivansh Singh
-- Migration: 002 - Database Security Policies
-- Database: PostgreSQL / Supabase
-- ==========================================================

BEGIN;


-- ==========================================================
-- 01. PRIVATE SECURITY SCHEMA
-- ==========================================================

CREATE SCHEMA IF NOT EXISTS private;

REVOKE ALL ON SCHEMA private
FROM PUBLIC, anon, authenticated;

GRANT USAGE ON SCHEMA private
TO authenticated;


-- ==========================================================
-- 02. ADMINISTRATOR AUTHORIZATION FUNCTION
-- ==========================================================

CREATE OR REPLACE FUNCTION private.is_admin()

RETURNS BOOLEAN

LANGUAGE sql

STABLE

SECURITY DEFINER

SET search_path = ''

AS $$

    SELECT EXISTS (

        SELECT 1

        FROM public.admin_users AS admin

        WHERE admin.id = (SELECT auth.uid())

        AND admin.is_active = TRUE

    );

$$;


REVOKE ALL ON FUNCTION private.is_admin()
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION private.is_admin()
TO authenticated;


-- ==========================================================
-- 03. SCHEMA ACCESS
-- ==========================================================

GRANT USAGE ON SCHEMA public
TO anon, authenticated;


-- ==========================================================
-- 04. PUBLIC CONTENT READ PERMISSIONS
-- ==========================================================

GRANT SELECT ON TABLE

    public.profile,
    public.skill_categories,
    public.skills,
    public.education,
    public.training,
    public.certifications,
    public.projects,
    public.publications

TO anon, authenticated;


-- ==========================================================
-- 05. AUTHENTICATED CONTENT PERMISSIONS
-- ==========================================================

-- SQL grants permit the operation at the table level.
-- RLS policies determine which users may actually perform it.

GRANT INSERT, UPDATE, DELETE ON TABLE

    public.profile,
    public.skill_categories,
    public.skills,
    public.education,
    public.training,
    public.certifications,
    public.projects,
    public.publications

TO authenticated;


-- ==========================================================
-- 06. ADMINISTRATOR RECORD PERMISSIONS
-- ==========================================================

GRANT SELECT ON public.admin_users
TO authenticated;


CREATE POLICY admin_read_own_record

ON public.admin_users

FOR SELECT

TO authenticated

USING (

    id = (SELECT auth.uid())

    AND is_active = TRUE

);


-- No client-side INSERT, UPDATE or DELETE permissions
-- are granted on admin_users.
-- Administrator provisioning is performed separately.


-- ==========================================================
-- 07. PERSONAL PROFILE POLICIES
-- ==========================================================

CREATE POLICY public_read_published_profile

ON public.profile

FOR SELECT

TO anon, authenticated

USING (is_published = TRUE);


CREATE POLICY admin_manage_profile

ON public.profile

FOR ALL

TO authenticated

USING ((SELECT private.is_admin()))

WITH CHECK ((SELECT private.is_admin()));


-- ==========================================================
-- 08. SKILL CATEGORY POLICIES
-- ==========================================================

CREATE POLICY public_read_published_categories

ON public.skill_categories

FOR SELECT

TO anon, authenticated

USING (is_published = TRUE);


CREATE POLICY admin_manage_categories

ON public.skill_categories

FOR ALL

TO authenticated

USING ((SELECT private.is_admin()))

WITH CHECK ((SELECT private.is_admin()));


-- ==========================================================
-- 09. TECHNICAL SKILLS POLICIES
-- ==========================================================

CREATE POLICY public_read_published_skills

ON public.skills

FOR SELECT

TO anon, authenticated

USING (

    is_published = TRUE

    AND EXISTS (

        SELECT 1

        FROM public.skill_categories AS category

        WHERE category.id = skills.category_id

        AND category.is_published = TRUE

    )

);


CREATE POLICY admin_manage_skills

ON public.skills

FOR ALL

TO authenticated

USING ((SELECT private.is_admin()))

WITH CHECK ((SELECT private.is_admin()));


-- ==========================================================
-- 10. EDUCATION POLICIES
-- ==========================================================

CREATE POLICY public_read_published_education

ON public.education

FOR SELECT

TO anon, authenticated

USING (is_published = TRUE);


CREATE POLICY admin_manage_education

ON public.education

FOR ALL

TO authenticated

USING ((SELECT private.is_admin()))

WITH CHECK ((SELECT private.is_admin()));


-- ==========================================================
-- 11. PROFESSIONAL TRAINING POLICIES
-- ==========================================================

CREATE POLICY public_read_published_training

ON public.training

FOR SELECT

TO anon, authenticated

USING (is_published = TRUE);


CREATE POLICY admin_manage_training

ON public.training

FOR ALL

TO authenticated

USING ((SELECT private.is_admin()))

WITH CHECK ((SELECT private.is_admin()));


-- ==========================================================
-- 12. CERTIFICATION POLICIES
-- ==========================================================

CREATE POLICY public_read_published_certifications

ON public.certifications

FOR SELECT

TO anon, authenticated

USING (is_published = TRUE);


CREATE POLICY admin_manage_certifications

ON public.certifications

FOR ALL

TO authenticated

USING ((SELECT private.is_admin()))

WITH CHECK ((SELECT private.is_admin()));


-- ==========================================================
-- 13. PROJECT POLICIES
-- ==========================================================

CREATE POLICY public_read_published_projects

ON public.projects

FOR SELECT

TO anon, authenticated

USING (is_published = TRUE);


CREATE POLICY admin_manage_projects

ON public.projects

FOR ALL

TO authenticated

USING ((SELECT private.is_admin()))

WITH CHECK ((SELECT private.is_admin()));


-- ==========================================================
-- 14. PUBLICATION POLICIES
-- ==========================================================

CREATE POLICY public_read_published_publications

ON public.publications

FOR SELECT

TO anon, authenticated

USING (is_published = TRUE);


CREATE POLICY admin_manage_publications

ON public.publications

FOR ALL

TO authenticated

USING ((SELECT private.is_admin()))

WITH CHECK ((SELECT private.is_admin()));


-- ==========================================================
-- 15. CONTACT MESSAGE SECURITY
-- ==========================================================

GRANT SELECT, INSERT, UPDATE, DELETE

ON public.messages

TO authenticated;


CREATE POLICY admin_manage_messages

ON public.messages

FOR ALL

TO authenticated

USING ((SELECT private.is_admin()))

WITH CHECK ((SELECT private.is_admin()));


-- Public message submission is intentionally disabled.
-- A protected submission mechanism will be added in Phase 9.


-- ==========================================================
-- 16. SITE SETTINGS SECURITY
-- ==========================================================

GRANT SELECT, INSERT, UPDATE, DELETE

ON public.site_settings

TO authenticated;


CREATE POLICY admin_manage_site_settings

ON public.site_settings

FOR ALL

TO authenticated

USING ((SELECT private.is_admin()))

WITH CHECK ((SELECT private.is_admin()));


-- ==========================================================
-- 17. PUBLIC GITHUB VISIBILITY FUNCTION
-- ==========================================================

-- Returns only IDs of GitHub repositories that have
-- been explicitly hidden from the public portfolio.
--
-- Does not expose unpublished project descriptions,
-- images, titles or other private project metadata.

CREATE OR REPLACE FUNCTION public.get_hidden_github_repo_ids()

RETURNS TABLE (github_repo_id BIGINT)

LANGUAGE sql

STABLE

SECURITY DEFINER

SET search_path = ''

AS $$

    SELECT project.github_repo_id

    FROM public.projects AS project

    WHERE project.source_type = 'github'

    AND project.is_published = FALSE

    AND project.github_repo_id IS NOT NULL;

$$;


REVOKE ALL ON FUNCTION public.get_hidden_github_repo_ids()

FROM PUBLIC, anon, authenticated;


GRANT EXECUTE ON FUNCTION public.get_hidden_github_repo_ids()

TO anon, authenticated;


-- ==========================================================
-- 18. PUBLIC SITE SETTINGS FUNCTION
-- ==========================================================

-- Exposes only explicitly approved public settings.

CREATE OR REPLACE FUNCTION public.get_public_site_settings()

RETURNS TABLE (

    site_name TEXT,

    site_title TEXT,

    site_description TEXT,

    site_url TEXT,

    contact_enabled BOOLEAN,

    github_sync_enabled BOOLEAN,

    maintenance_mode BOOLEAN,

    footer_text TEXT

)

LANGUAGE sql

STABLE

SECURITY DEFINER

SET search_path = ''

AS $$

    SELECT

        settings.site_name,

        settings.site_title,

        settings.site_description,

        settings.site_url,

        settings.contact_enabled,

        settings.github_sync_enabled,

        settings.maintenance_mode,

        settings.footer_text

    FROM public.site_settings AS settings

    WHERE settings.singleton = TRUE;

$$;


REVOKE ALL ON FUNCTION public.get_public_site_settings()

FROM PUBLIC, anon, authenticated;


GRANT EXECUTE ON FUNCTION public.get_public_site_settings()

TO anon, authenticated;


-- ==========================================================
-- 19. ADMIN SESSION AUTHORIZATION FUNCTION
-- ==========================================================

-- Used by the future React admin dashboard to verify
-- whether the current authenticated user is an admin.

CREATE OR REPLACE FUNCTION public.check_admin_access()

RETURNS BOOLEAN

LANGUAGE sql

STABLE

SECURITY INVOKER

SET search_path = ''

AS $$

    SELECT private.is_admin();

$$;


REVOKE ALL ON FUNCTION public.check_admin_access()

FROM PUBLIC, anon, authenticated;


GRANT EXECUTE ON FUNCTION public.check_admin_access()

TO authenticated;


-- ==========================================================
-- COMPLETE SECURITY MIGRATION
-- ==========================================================

COMMIT;


-- ==========================================================
-- END OF MIGRATION 002
-- ==========================================================
