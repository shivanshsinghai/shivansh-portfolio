BEGIN;

CREATE OR REPLACE FUNCTION public.submit_contact_message(
    p_sender_name TEXT,
    p_sender_email TEXT,
    p_subject TEXT,
    p_message TEXT
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$

DECLARE
    v_name TEXT;
    v_email TEXT;
    v_subject TEXT;
    v_message TEXT;
    v_contact_enabled BOOLEAN;
    v_recent_count INTEGER;

BEGIN

    -- Normalize visitor input.

    v_name := btrim(coalesce(p_sender_name, ''));
    v_email := lower(btrim(coalesce(p_sender_email, '')));
    v_subject := nullif(btrim(coalesce(p_subject, '')), '');
    v_message := btrim(coalesce(p_message, ''));

    -- Check whether contact submissions are enabled.

    SELECT settings.contact_enabled
           AND NOT settings.maintenance_mode
    INTO v_contact_enabled
    FROM public.site_settings AS settings
    WHERE settings.singleton = TRUE;

    IF v_contact_enabled IS DISTINCT FROM TRUE THEN
        RAISE EXCEPTION 'Contact submissions are currently unavailable.';
    END IF;

    -- Validate sender name.

    IF char_length(v_name) NOT BETWEEN 1 AND 100 THEN
        RAISE EXCEPTION 'Invalid sender name.';
    END IF;

    -- Validate sender email.

    IF char_length(v_email) > 254
       OR v_email !~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    THEN
        RAISE EXCEPTION 'Invalid email address.';
    END IF;

    -- Validate subject.

    IF v_subject IS NOT NULL
       AND char_length(v_subject) > 200
    THEN
        RAISE EXCEPTION 'Subject exceeds the allowed length.';
    END IF;

    -- Validate message.

    IF char_length(v_message) NOT BETWEEN 1 AND 5000 THEN
        RAISE EXCEPTION 'Invalid message length.';
    END IF;

    -- Serialize submissions from the same email address.

    PERFORM pg_catalog.pg_advisory_xact_lock(
        pg_catalog.hashtextextended(v_email, 0)
    );

    -- Basic rate limiting:
    -- Maximum 3 submissions per email in 15 minutes.

    SELECT COUNT(*)
    INTO v_recent_count
    FROM public.messages AS msg
    WHERE lower(msg.sender_email) = v_email
      AND msg.created_at >= now() - INTERVAL '15 minutes';

    IF v_recent_count >= 3 THEN
        RAISE EXCEPTION 'Too many submissions. Please try again later.';
    END IF;

    -- Insert only permitted visitor fields.

    INSERT INTO public.messages (
        sender_name,
        sender_email,
        subject,
        message,
        status
    )
    VALUES (
        v_name,
        v_email,
        v_subject,
        v_message,
        'unread'
    );

    RETURN TRUE;

END;

$function$;


-- Remove unrestricted function execution.

REVOKE ALL ON FUNCTION public.submit_contact_message(
    TEXT, TEXT, TEXT, TEXT
) FROM PUBLIC;


-- Permit controlled public submissions.

GRANT EXECUTE ON FUNCTION public.submit_contact_message(
    TEXT, TEXT, TEXT, TEXT
) TO anon, authenticated;


-- Prevent anonymous direct table access.

REVOKE ALL ON TABLE public.messages FROM anon;


-- Improve rate-limit query performance.

CREATE INDEX IF NOT EXISTS idx_messages_sender_email_created_at
ON public.messages (
    lower(sender_email),
    created_at DESC
);

COMMIT;
