BEGIN;

-- Persistent storage references for private documents.

ALTER TABLE public.profile
ADD COLUMN IF NOT EXISTS resume_storage_path TEXT;

ALTER TABLE public.publications
ADD COLUMN IF NOT EXISTS pdf_storage_path TEXT;


-- Restrict document references to valid storage paths.

ALTER TABLE public.profile
ADD CONSTRAINT profile_resume_storage_path_check
CHECK (
    resume_storage_path IS NULL
    OR resume_storage_path ~
    '^resume/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.pdf$'
);

ALTER TABLE public.publications
ADD CONSTRAINT publications_pdf_storage_path_check
CHECK (
    pdf_storage_path IS NULL
    OR pdf_storage_path ~
    '^publications/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.pdf$'
);


-- Public access to published resumes and free books.

DROP POLICY IF EXISTS portfolio_public_document_select
ON storage.objects;

CREATE POLICY portfolio_public_document_select
ON storage.objects
FOR SELECT
TO anon, authenticated
USING (
    bucket_id = 'portfolio-documents'
    AND (
        EXISTS (
            SELECT 1
            FROM public.profile AS p
            WHERE p.singleton = TRUE
              AND p.is_published = TRUE
              AND p.resume_storage_path = storage.objects.name
        )
        OR
        EXISTS (
            SELECT 1
            FROM public.publications AS p
            WHERE p.is_published = TRUE
              AND p.is_free = TRUE
              AND p.pdf_storage_path = storage.objects.name
        )
    )
);

COMMIT;