-- Digital Portfolio 2.0
-- Phase 5.8.5: Skill category deletion protection

BEGIN;

DO $$
DECLARE
    fk_name text;
    fk_definition text;
    fk_count integer;
    delete_action "char";
BEGIN
    SELECT COUNT(*)
    INTO fk_count
    FROM pg_constraint
    WHERE contype = 'f'
      AND conrelid = 'public.skills'::regclass
      AND confrelid = 'public.skill_categories'::regclass;

    IF fk_count <> 1 THEN
        RAISE EXCEPTION
            'Expected exactly one skill category foreign key';
    END IF;

    SELECT
        conname,
        pg_get_constraintdef(oid),
        confdeltype
    INTO
        fk_name,
        fk_definition,
        delete_action
    FROM pg_constraint
    WHERE contype = 'f'
      AND conrelid = 'public.skills'::regclass
      AND confrelid = 'public.skill_categories'::regclass;

    IF delete_action = 'r' THEN
        RAISE NOTICE 'Deletion restriction already implemented';
        RETURN;
    END IF;

    IF delete_action <> 'c' THEN
        RAISE EXCEPTION 'Unexpected foreign key deletion action';
    END IF;

    EXECUTE format(
        'ALTER TABLE public.skills DROP CONSTRAINT %I',
        fk_name
    );

    EXECUTE format(
        'ALTER TABLE public.skills ADD CONSTRAINT %I %s',
        fk_name,
        replace(
            fk_definition,
            'ON DELETE CASCADE',
            'ON DELETE RESTRICT'
        )
    );

    IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conrelid = 'public.skills'::regclass
          AND conname = fk_name
          AND confdeltype = 'r'
          AND convalidated
    ) THEN
        RAISE EXCEPTION 'Foreign key verification failed';
    END IF;

    RAISE NOTICE 'Skill category deletion protection implemented';
END;
$$;

COMMIT;
