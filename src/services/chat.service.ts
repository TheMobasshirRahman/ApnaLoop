import { Conversation, Message } from '@/types/marketplace';
import { MOCK_CONVERSATIONS, MOCK_MESSAGES, MOCK_USERS, MOCK_LISTINGS } from '@/lib/mockData';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

let dynamicConversations: Conversation[] = [...MOCK_CONVERSATIONS];
const dynamicMessages: Record<string, Message[]> = { ...MOCK_MESSAGES };

const CONVERSATION_SELECT = `
  *,
  listing:listings(*, images:listing_images(*)),
  participant1:profiles!conversations_participant1_id_fkey(*),
  participant2:profiles!conversations_participant2_id_fkey(*)
`;

function reshapeConversation(row: any, viewerId: string): Conversation {
  const otherParticipant = row.participant1_id === viewerId ? row.participant2 : row.participant1;
  return {
    ...row,
    other_participant: otherParticipant,
  } as Conversation;
}

export const ChatService = {
  async getConversations(userId = 'user-1'): Promise<Conversation[]> {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('conversations')
        .select(CONVERSATION_SELECT)
        .or(`participant1_id.eq.${userId},participant2_id.eq.${userId}`)
        .order('last_message_at', { ascending: false });

      if (error) throw new Error(`Failed to load conversations: ${error.message}`);
      return (data || []).map((row) => reshapeConversation(row, userId));
    }

    return dynamicConversations.filter((c) => c.participant1_id === userId || c.participant2_id === userId);
  },

  async getConversationById(conversationId: string, userId = 'user-1'): Promise<Conversation | null> {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('conversations')
        .select(CONVERSATION_SELECT)
        .eq('id', conversationId)
        .maybeSingle();

      if (error) throw new Error(`Failed to load conversation: ${error.message}`);
      return data ? reshapeConversation(data, userId) : null;
    }

    return dynamicConversations.find((c) => c.id === conversationId) || null;
  },

  async getOrCreateConversation(listingId: string, participant1Id: string, participant2Id: string): Promise<Conversation> {
    if (isSupabaseConfigured()) {
      const supabase = createClient();

      const { data: existing, error: findError } = await supabase
        .from('conversations')
        .select(CONVERSATION_SELECT)
        .eq('listing_id', listingId)
        .or(
          `and(participant1_id.eq.${participant1Id},participant2_id.eq.${participant2Id}),and(participant1_id.eq.${participant2Id},participant2_id.eq.${participant1Id})`
        )
        .maybeSingle();

      if (findError) throw new Error(`Failed to look up conversation: ${findError.message}`);
      if (existing) return reshapeConversation(existing, participant1Id);

      const { data: inserted, error: insertError } = await supabase
        .from('conversations')
        .insert({
          listing_id: listingId,
          participant1_id: participant1Id,
          participant2_id: participant2Id,
          last_message_text: 'Started a new conversation',
          last_message_at: new Date().toISOString(),
        })
        .select(CONVERSATION_SELECT)
        .single();

      if (insertError || !inserted) {
        throw new Error(`Failed to start conversation: ${insertError?.message || 'unknown error'}`);
      }

      return reshapeConversation(inserted, participant1Id);
    }

    // ---- Mock/demo path ----
    const existing = dynamicConversations.find(
      (c) =>
        c.listing_id === listingId &&
        ((c.participant1_id === participant1Id && c.participant2_id === participant2Id) ||
          (c.participant1_id === participant2Id && c.participant2_id === participant1Id))
    );

    if (existing) return existing;

    const listing = MOCK_LISTINGS.find((l) => l.id === listingId);
    const otherUser = MOCK_USERS[participant2Id] || MOCK_USERS['user-2'];

    const newConv: Conversation = {
      id: `conv-${Date.now()}`,
      listing_id: listingId,
      participant1_id: participant1Id,
      participant2_id: participant2Id,
      last_message_text: 'Started a new conversation',
      last_message_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      listing: listing,
      other_participant: otherUser,
      unread_count: 0,
    };

    dynamicConversations = [newConv, ...dynamicConversations];
    dynamicMessages[newConv.id] = [];
    return newConv;
  },

  async getMessages(conversationId: string): Promise<Message[]> {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      const { data, error } = await supabase
        .from('messages')
        .select('*, sender:profiles(*)')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (error) throw new Error(`Failed to load messages: ${error.message}`);
      return (data as Message[]) || [];
    }

    return dynamicMessages[conversationId] || [];
  },

  async sendMessage(conversationId: string, senderId: string, text: string): Promise<Message> {
    if (isSupabaseConfigured()) {
      const supabase = createClient();
      // last_message_text/last_message_at on the parent conversation are kept
      // in sync by the on_message_created trigger (009 migration) — no
      // follow-up client write needed (and RLS wouldn't allow one anyway).
      const { data, error } = await supabase
        .from('messages')
        .insert({ conversation_id: conversationId, sender_id: senderId, message_text: text })
        .select('*, sender:profiles(*)')
        .single();

      if (error || !data) throw new Error(`Failed to send message: ${error?.message || 'unknown error'}`);
      return data as Message;
    }

    // ---- Mock/demo path ----
    const sender = MOCK_USERS[senderId] || MOCK_USERS['user-1'];

    const msg: Message = {
      id: `msg-${Date.now()}`,
      conversation_id: conversationId,
      sender_id: senderId,
      message_text: text,
      is_read: false,
      created_at: new Date().toISOString(),
      sender: sender,
    };

    if (!dynamicMessages[conversationId]) {
      dynamicMessages[conversationId] = [];
    }
    dynamicMessages[conversationId].push(msg);

    const conv = dynamicConversations.find((c) => c.id === conversationId);
    if (conv) {
      conv.last_message_text = text;
      conv.last_message_at = msg.created_at;
    }

    return msg;
  },
};
