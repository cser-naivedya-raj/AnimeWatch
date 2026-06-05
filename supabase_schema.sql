-- Supabase Database Schema for Anime Watchlist Application
-- This script sets up the database tables, triggers, and Row-Level Security (RLS) policies.

-- Enable UUID extension if not enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

--------------------------------------------------
-- 1. ANIME ENTRIES TABLE
--------------------------------------------------
CREATE TABLE IF NOT EXISTS public.anime_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('Watching', 'Plan to Watch', 'Completed', 'Dropped')),
    episodes_watched INTEGER NOT NULL DEFAULT 0 CHECK (episodes_watched >= 0),
    total_episodes INTEGER DEFAULT 0 CHECK (total_episodes >= 0),
    rating INTEGER CHECK (rating >= 1 AND rating <= 10),
    notes TEXT,
    start_date DATE,
    finish_date DATE,
    image_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for anime_entries
ALTER TABLE public.anime_entries ENABLE ROW LEVEL SECURITY;

-- Policies for anime_entries
CREATE POLICY "Users can create their own anime entries"
    ON public.anime_entries FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own anime entries"
    ON public.anime_entries FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own anime entries"
    ON public.anime_entries FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own anime entries"
    ON public.anime_entries FOR DELETE
    USING (auth.uid() = user_id);


--------------------------------------------------
-- 2. ACTIVITIES TABLE
--------------------------------------------------
CREATE TABLE IF NOT EXISTS public.activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    anime_id UUID, -- NULL if the anime is deleted
    anime_title TEXT NOT NULL,
    action_type TEXT NOT NULL CHECK (action_type IN ('created', 'status_change', 'episode_increment', 'completed', 'rated', 'notes_update', 'deleted')),
    details TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS for activities
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;

-- Policies for activities
CREATE POLICY "Users can create their own activity logs"
    ON public.activities FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own activity logs"
    ON public.activities FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own activity logs"
    ON public.activities FOR DELETE
    USING (auth.uid() = user_id);


--------------------------------------------------
-- 3. TRIGGERS FOR AUTOMATIC ACTIVITY LOGGING
--------------------------------------------------

-- Trigger function to log anime inserts
CREATE OR REPLACE FUNCTION public.log_anime_insert()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.activities (user_id, anime_id, anime_title, action_type, details)
    VALUES (
        NEW.user_id,
        NEW.id,
        NEW.title,
        'created',
        'Added ' || NEW.title || ' to watchlist with status "' || NEW.status || '"'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER tr_anime_insert
    AFTER INSERT ON public.anime_entries
    FOR EACH ROW
    EXECUTE FUNCTION public.log_anime_insert();


-- Trigger function to log anime updates
CREATE OR REPLACE FUNCTION public.log_anime_update()
RETURNS TRIGGER AS $$
DECLARE
    details_text TEXT;
    action_text TEXT;
BEGIN
    -- Detect specific changes and log them
    IF OLD.status IS DISTINCT FROM NEW.status THEN
        IF NEW.status = 'Completed' THEN
            action_text := 'completed';
            details_text := 'Completed watching ' || NEW.title || (CASE WHEN NEW.rating IS NOT NULL THEN ' and rated it ' || NEW.rating || '/10' ELSE '' END);
        ELSE
            action_text := 'status_change';
            details_text := 'Changed status of ' || NEW.title || ' from "' || OLD.status || '" to "' || NEW.status || '"';
        END IF;
    ELSIF OLD.episodes_watched IS DISTINCT FROM NEW.episodes_watched AND NEW.episodes_watched > OLD.episodes_watched THEN
        action_text := 'episode_increment';
        details_text := 'Watched episode ' || NEW.episodes_watched || ' of ' || NEW.title;
    ELSIF OLD.rating IS DISTINCT FROM NEW.rating THEN
        action_text := 'rated';
        details_text := 'Rated ' || NEW.title || ' ' || NEW.rating || '/10';
    ELSIF OLD.notes IS DISTINCT FROM NEW.notes THEN
        action_text := 'notes_update';
        details_text := 'Updated notes for ' || NEW.title;
    ELSE
        -- Fallback generic update
        action_text := 'status_change';
        details_text := 'Updated details of ' || NEW.title;
    END IF;

    -- Add activity entry
    INSERT INTO public.activities (user_id, anime_id, anime_title, action_type, details)
    VALUES (NEW.user_id, NEW.id, NEW.title, action_text, details_text);

    -- Update the updated_at timestamp
    NEW.updated_at := timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER tr_anime_update
    BEFORE UPDATE ON public.anime_entries
    FOR EACH ROW
    EXECUTE FUNCTION public.log_anime_update();


-- Trigger function to log anime deletions
CREATE OR REPLACE FUNCTION public.log_anime_delete()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.activities (user_id, anime_id, anime_title, action_type, details)
    VALUES (
        OLD.user_id,
        NULL, -- anime is deleted
        OLD.title,
        'deleted',
        'Removed ' || OLD.title || ' from watchlist'
    );
    RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER tr_anime_delete
    BEFORE DELETE ON public.anime_entries
    FOR EACH ROW
    EXECUTE FUNCTION public.log_anime_delete();
