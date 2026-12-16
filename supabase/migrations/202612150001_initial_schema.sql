
-- ==========================================================
-- PORTFOLIO 2.0
-- FULL-STACK PERSONAL PORTFOLIO & CMS
-- Author: Shivansh Singh
-- Migration: 001 - Initial Database Schema
-- Database: PostgreSQL / Supabase
-- ==========================================================

BEGIN;


-- ==========================================================
-- 01. ADMIN USERS
-- ==========================================================

CREATE TABLE public.admin_users (

    id UUID PRIMARY KEY
        REFERENCES auth.users(id) ON DELETE CASCADE,

    full_name TEXT NOT NULL,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()

);


-- ==========================================================
-- 02. PERSONAL PROFILE
-- ==========================================================

CREATE TABLE public.profile (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    singleton BOOLEAN NOT NULL DEFAULT TRUE
        UNIQUE CHECK (singleton = TRUE),

    full_name TEXT NOT NULL,

    short_name TEXT NOT NULL,

    title TEXT NOT NULL,

    roles TEXT[] NOT NULL DEFAULT '{}',

    tagline TEXT,

    location TEXT,

    email TEXT,

    profile_image_url TEXT,

    resume_url TEXT,

    github_url TEXT,

    github_username TEXT,

    linkedin_url TEXT,

    availability TEXT,

    about TEXT[] NOT NULL DEFAULT '{}',

    interests TEXT[] NOT NULL DEFAULT '{}',

    is_published BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()

);


-- ==========================================================
-- 03. SKILL CATEGORIES
-- ==========================================================

CREATE TABLE public.skill_categories (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name TEXT NOT NULL UNIQUE,

    icon TEXT NOT NULL DEFAULT '</>',

    theme TEXT NOT NULL DEFAULT 'cyan',

    is_learning BOOLEAN NOT NULL DEFAULT FALSE,

    display_order INTEGER NOT NULL DEFAULT 0,

    is_published BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_category_theme
        CHECK (
            theme IN (
                'cyan',
                'violet',
                'emerald',
                'amber',
                'blue',
                'purple'
            )
        ),

    CONSTRAINT valid_category_order
        CHECK (display_order >= 0)

);


-- ==========================================================
-- 04. TECHNICAL SKILLS
-- ==========================================================

CREATE TABLE public.skills (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    category_id UUID NOT NULL
        REFERENCES public.skill_categories(id)
        ON DELETE CASCADE,

    name TEXT NOT NULL,

    display_order INTEGER NOT NULL DEFAULT 0,

    is_published BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT unique_skill_per_category
        UNIQUE (category_id, name),

    CONSTRAINT valid_skill_order
        CHECK (display_order >= 0)

);


-- ==========================================================
-- 05. EDUCATION
-- ==========================================================

CREATE TABLE public.education (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    degree TEXT NOT NULL,

    institution TEXT NOT NULL,

    location TEXT,

    graduation_year INTEGER NOT NULL,

    display_order INTEGER NOT NULL DEFAULT 0,

    is_published BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_graduation_year
        CHECK (graduation_year BETWEEN 1900 AND 2200),

    CONSTRAINT valid_education_order
        CHECK (display_order >= 0)

);


-- ==========================================================
-- 06. PROFESSIONAL TRAINING
-- ==========================================================

CREATE TABLE public.training (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    title TEXT NOT NULL,

    institution TEXT NOT NULL,

    location TEXT,

    start_date DATE NOT NULL,

    end_date DATE,

    is_ongoing BOOLEAN NOT NULL DEFAULT FALSE,

    description TEXT,

    display_order INTEGER NOT NULL DEFAULT 0,

    is_published BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_training_dates
        CHECK (
            end_date IS NULL
            OR end_date >= start_date
        ),

    CONSTRAINT valid_training_status
        CHECK (
            (is_ongoing = TRUE AND end_date IS NULL)
            OR
            (is_ongoing = FALSE AND end_date IS NOT NULL)
        ),

    CONSTRAINT valid_training_order
        CHECK (display_order >= 0)

);


-- ==========================================================
-- 07. CERTIFICATIONS
-- ==========================================================

CREATE TABLE public.certifications (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    title TEXT NOT NULL,

    issuer TEXT NOT NULL,

    platform TEXT,

    issued_date DATE,

    duration_hours INTEGER,

    credential_id TEXT,

    credential_url TEXT UNIQUE,

    description TEXT,

    skills TEXT[] NOT NULL DEFAULT '{}',

    display_order INTEGER NOT NULL DEFAULT 0,

    is_published BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_certificate_duration
        CHECK (
            duration_hours IS NULL
            OR duration_hours >= 0
        ),

    CONSTRAINT valid_certificate_order
        CHECK (display_order >= 0)

);


-- ==========================================================
-- 08. PROJECTS
-- ==========================================================

CREATE TABLE public.projects (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    github_repo_id BIGINT UNIQUE,

    source_type TEXT NOT NULL DEFAULT 'manual',

    title TEXT NOT NULL,

    description TEXT,

    github_url TEXT,

    demo_url TEXT,

    image_url TEXT,

    language TEXT,

    technologies TEXT[] NOT NULL DEFAULT '{}',

    is_featured BOOLEAN NOT NULL DEFAULT FALSE,

    is_published BOOLEAN NOT NULL DEFAULT FALSE,

    display_order INTEGER NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_project_source
        CHECK (source_type IN ('github', 'manual')),

    CONSTRAINT valid_github_repository
        CHECK (
            (
                source_type = 'github'
                AND github_repo_id IS NOT NULL
                AND github_repo_id > 0
            )
            OR
            (
                source_type = 'manual'
                AND github_repo_id IS NULL
            )
        ),

    CONSTRAINT valid_project_order
        CHECK (display_order >= 0)

);


-- ==========================================================
-- 09. PUBLICATIONS
-- ==========================================================

CREATE TABLE public.publications (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    title TEXT NOT NULL,

    subtitle TEXT,

    author TEXT NOT NULL,

    category TEXT,

    publication_type TEXT NOT NULL DEFAULT 'Book',

    publication_date DATE,

    genre TEXT,

    description TEXT[] NOT NULL DEFAULT '{}',

    chapters INTEGER,

    pages INTEGER,

    themes TEXT[] NOT NULL DEFAULT '{}',

    cover_image_url TEXT,

    pdf_url TEXT,

    download_filename TEXT,

    is_free BOOLEAN NOT NULL DEFAULT TRUE,

    allow_download BOOLEAN NOT NULL DEFAULT TRUE,

    is_published BOOLEAN NOT NULL DEFAULT FALSE,

    display_order INTEGER NOT NULL DEFAULT 0,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_chapter_count
        CHECK (chapters IS NULL OR chapters > 0),

    CONSTRAINT valid_page_count
        CHECK (pages IS NULL OR pages > 0),

    CONSTRAINT valid_publication_order
        CHECK (display_order >= 0)

);


-- ==========================================================
-- 10. CONTACT MESSAGES
-- ==========================================================

CREATE TABLE public.messages (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    sender_name TEXT NOT NULL,

    sender_email TEXT NOT NULL,

    subject TEXT,

    message TEXT NOT NULL,

    status TEXT NOT NULL DEFAULT 'unread',

    admin_notes TEXT,

    read_at TIMESTAMPTZ,

    replied_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_message_status
        CHECK (
            status IN (
                'unread',
                'read',
                'replied',
                'archived'
            )
        ),

    CONSTRAINT valid_sender_name
        CHECK (
            char_length(btrim(sender_name))
            BETWEEN 1 AND 100
        ),

    CONSTRAINT valid_sender_email
        CHECK (
            char_length(sender_email) <= 254
            AND sender_email ~*
                '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
        ),

    CONSTRAINT valid_message_subject
        CHECK (
            subject IS NULL
            OR char_length(subject) <= 200
        ),

    CONSTRAINT valid_message_length
        CHECK (
            char_length(btrim(message))
            BETWEEN 1 AND 5000
        )

);


-- ==========================================================
-- 11. SITE SETTINGS
-- ==========================================================

CREATE TABLE public.site_settings (

    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    singleton BOOLEAN NOT NULL DEFAULT TRUE
        UNIQUE CHECK (singleton = TRUE),

    site_name TEXT NOT NULL DEFAULT 'Shivansh Singh',

    site_title TEXT,

    site_description TEXT,

    site_url TEXT,

    contact_enabled BOOLEAN NOT NULL DEFAULT TRUE,

    github_sync_enabled BOOLEAN NOT NULL DEFAULT TRUE,

    maintenance_mode BOOLEAN NOT NULL DEFAULT FALSE,

    footer_text TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()

);


-- ==========================================================
-- 12. DATABASE INDEXES
-- ==========================================================

CREATE INDEX idx_skill_categories_order
    ON public.skill_categories(display_order);

CREATE INDEX idx_skills_category_order
    ON public.skills(category_id, display_order);

CREATE INDEX idx_education_order
    ON public.education(display_order);

CREATE INDEX idx_training_order
    ON public.training(display_order);

CREATE INDEX idx_certifications_order
    ON public.certifications(display_order);

CREATE INDEX idx_certifications_date
    ON public.certifications(issued_date DESC);

CREATE INDEX idx_projects_order
    ON public.projects(is_featured DESC, display_order);

CREATE INDEX idx_publications_order
    ON public.publications(display_order);

CREATE INDEX idx_messages_status_date
    ON public.messages(status, created_at DESC);

CREATE INDEX idx_messages_created_at
    ON public.messages(created_at DESC);


-- ==========================================================
-- 13. AUTOMATIC UPDATED_AT FUNCTION
-- ==========================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()

RETURNS TRIGGER

LANGUAGE plpgsql

SET search_path = ''

AS $$

BEGIN

    NEW.updated_at = NOW();

    RETURN NEW;

END;

$$;


-- ==========================================================
-- 14. AUTOMATIC TIMESTAMP TRIGGERS
-- ==========================================================

DO $$

DECLARE

    table_name TEXT;

BEGIN

    FOREACH table_name IN ARRAY ARRAY[
        'admin_users',
        'profile',
        'skill_categories',
        'skills',
        'education',
        'training',
        'certifications',
        'projects',
        'publications',
        'messages',
        'site_settings'
    ]

    LOOP

        EXECUTE format(
            'CREATE TRIGGER set_updated_at
             BEFORE UPDATE ON public.%I
             FOR EACH ROW
             EXECUTE FUNCTION public.set_updated_at()',
            table_name
        );

    END LOOP;

END;

$$;


-- ==========================================================
-- 15. ENABLE ROW LEVEL SECURITY
-- ==========================================================

ALTER TABLE public.admin_users
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.profile
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.skill_categories
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.skills
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.education
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.training
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.certifications
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.projects
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.publications
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.messages
    ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.site_settings
    ENABLE ROW LEVEL SECURITY;


-- ==========================================================
-- 16. REVOKE DEFAULT PUBLIC API PERMISSIONS
-- ==========================================================

REVOKE ALL PRIVILEGES ON TABLE

    public.admin_users,
    public.profile,
    public.skill_categories,
    public.skills,
    public.education,
    public.training,
    public.certifications,
    public.projects,
    public.publications,
    public.messages,
    public.site_settings

FROM PUBLIC, anon, authenticated;


REVOKE ALL ON FUNCTION public.set_updated_at()

FROM PUBLIC, anon, authenticated;


-- ==========================================================
-- COMPLETE INITIAL SCHEMA TRANSACTION
-- ==========================================================

COMMIT;


-- ==========================================================
-- END OF MIGRATION 001
-- ==========================================================
