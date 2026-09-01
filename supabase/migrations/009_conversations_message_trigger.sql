-- ==============================================================================
-- 009_conversations_message_trigger.sql
--
-- RLS gap found while wiring chat.service.ts to Supabase: 002_rls_policies.sql
-- gives `conversations` a SELECT policy and an INSERT policy, but no UPDATE
-- policy at all. Sending a message needs to bump the parent conversation's
-- last_message_text/last_message_at (used by the chat list preview) — with
-- RLS enabled and no UPDATE policy, that write is silently denied by default.
--
-- Fixed via a SECURITY DEFINER trigger on `messages` instead of adding a
-- client-facing UPDATE policy on `conversations` — participants only ever
-- need to insert messages, not directly rewrite conversation metadata, so
-- this is the smaller privilege surface.
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.touch_conversation_on_message()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE public.conversations
    SET last_message_text = NEW.message_text,
        last_message_at = NEW.created_at
    WHERE id = NEW.conversation_id;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_message_created ON public.messages;
CREATE TRIGGER on_message_created
AFTER INSERT ON public.messages
FOR EACH ROW EXECUTE FUNCTION public.touch_conversation_on_message();
