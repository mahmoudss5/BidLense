-- Upgrade existing databases to match User.added_by.
-- Execute inside a transaction; existing accounts retain NULL for their creator.
SET LOCAL lock_timeout = '5s';

ALTER TABLE public.users
    ADD COLUMN IF NOT EXISTS added_by INTEGER REFERENCES public.users(id);
