
-- ==========================================================
-- PHASE 8.2 - MEDIA STORAGE AND SECURITY
-- ==========================================================

BEGIN;

-- 01. CREATE STORAGE BUCKETS

INSERT INTO storage.buckets (
    id,
    name,
    public,
    file_size_limit,
    allowed_mime_types
)
VALUES
(
    'portfolio-images',
    'portfolio-images',
    TRUE,
    5242880,
    ARRAY[
        'image/jpeg',
        'image/png',
        'image/webp'
    ]
),
(
    'portfolio-documents',
    'portfolio-documents',
    FALSE,
    20971520,
    ARRAY['application/pdf']
)
ON CONFLICT (id) DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;


-- 02. REMOVE PREVIOUS PHASE 8 POLICIES IF PRESENT

DROP POLICY IF EXISTS portfolio_media_admin_select
ON storage.objects;

DROP POLICY IF EXISTS portfolio_media_admin_insert
ON storage.objects;

DROP POLICY IF EXISTS portfolio_media_admin_delete
ON storage.objects;


-- 03. ADMIN READ ACCESS

CREATE POLICY portfolio_media_admin_select
ON storage.objects
FOR SELECT
TO authenticated
USING (
    bucket_id IN (
        'portfolio-images',
        'portfolio-documents'
    )
    AND (SELECT private.is_mfa_admin())
);


-- 04. ADMIN UPLOAD ACCESS

CREATE POLICY portfolio_media_admin_insert
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    (SELECT private.is_mfa_admin())
    AND (
        (
            bucket_id = 'portfolio-images'
            AND (storage.foldername(name))[1]
                IN ('profile', 'projects', 'publications')
            AND LOWER(storage.extension(name))
                IN ('jpg', 'jpeg', 'png', 'webp')
        )
        OR
        (
            bucket_id = 'portfolio-documents'
            AND (storage.foldername(name))[1]
                IN ('resume', 'publications')
            AND LOWER(storage.extension(name)) = 'pdf'
        )
    )
);


-- 05. ADMIN DELETE ACCESS

CREATE POLICY portfolio_media_admin_delete
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id IN (
        'portfolio-images',
        'portfolio-documents'
    )
    AND (SELECT private.is_mfa_admin())
);

-- UPDATE access is intentionally not granted.
-- Replacement uploads will use unique object paths.

COMMIT;
