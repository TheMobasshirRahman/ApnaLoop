'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Conversation, Message } from '@/types/marketplace';
import { Button } from '@/components/common/Button';
import { PriceDisplay } from '@/components/common/PriceDisplay';
import { ChatService } from '@/services/chat.service';
import { formatRelativeTime } from '@/utils/date';
import { Send, ShieldAlert, Flag, User, MapPin, UserX, UserCheck, AlertCircle } from 'lucide-react';
import { useTranslation } from '@/lib/i18n/context';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';
import { ReportModal } from '@/components/common/ReportModal';
import { BlocksService } from '@/services/blocks.service';

interface ChatWindowProps {
  conversation: Conversation;
  currentUserId?: string;
}

export function ChatWindow({
  conversation,
  currentUserId = 'user-1'
}: ChatWindowProps) {
  const { t } = useTranslation();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const listing = conversation.listing;
  const otherUser = conversation.other_participant;

  useEffect(() => {
    const fetchMsgs = async () => {
      const msgs = await ChatService.getMessages(conversation.id);
      setMessages(msgs);
    };
    fetchMsgs();
  }, [conversation.id]);

  // Realtime: both participants see new messages without a refresh. The
  // sender already appends their own message optimistically in handleSend,
  // so incoming events are de-duplicated by id.
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const channel = supabase
      .channel(`messages:${conversation.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conversation.id}` },
        (payload) => {
          const newMsg = payload.new as Message;
          setMessages((prev) => (prev.some((m) => m.id === newMsg.id) ? prev : [...prev, newMsg]));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversation.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!otherUser?.id) return;
    BlocksService.isBlocked(currentUserId, otherUser.id).then(setIsBlocked);
  }, [currentUserId, otherUser?.id]);

  const handleToggleBlock = async () => {
    if (!otherUser?.id) return;
    try {
      if (isBlocked) {
        await BlocksService.unblockUser(currentUserId, otherUser.id);
        setIsBlocked(false);
      } else {
        await BlocksService.blockUser(currentUserId, otherUser.id);
        setIsBlocked(true);
      }
    } catch (err) {
      setSendError(err instanceof Error ? err.message : 'Failed to update block status.');
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;

    const text = inputText.trim();
    setInputText('');
    setIsLoading(true);
    setSendError(null);

    try {
      const newMsg = await ChatService.sendMessage(conversation.id, currentUserId, text);
      setMessages(prev => [...prev, newMsg]);
    } catch (err) {
      // Surfaces real rejections (rate limit, block) instead of silently
      // dropping the message — the input text is restored so it isn't lost.
      setSendError(err instanceof Error ? err.message : 'Failed to send message.');
      setInputText(text);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-[#121319]/90 rounded-3xl border border-white/10 shadow-2xl flex flex-col h-[650px] overflow-hidden backdrop-blur-xl text-slate-100">
      
      {/* Header with Other User & Safety Actions */}
      <div className="p-4 bg-white/[0.02] border-b border-white/[0.08] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-full bg-white/10 overflow-hidden ring-2 ring-brand-400/30">
            {otherUser?.avatar_url ? (
              <Image src={otherUser.avatar_url} alt="" fill className="object-cover" />
            ) : (
              <User className="w-5 h-5 m-auto text-slate-400" />
            )}
          </div>
          <div>
            <h3 className="text-sm font-bold text-white leading-tight">
              {otherUser?.full_name || 'Neighbor'}
            </h3>
            <div className="flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
              <MapPin className="w-3 h-3 text-brand-400" />
              <span>{otherUser?.neighborhood || 'Greater Noida'}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleBlock}
            title={isBlocked ? t('unblock_user') : t('block_user')}
            className={`p-2 rounded-2xl transition-colors text-xs flex items-center gap-1 font-medium ${
              isBlocked ? 'text-brand-400 hover:bg-white/[0.04]' : 'text-slate-400 hover:text-red-400 hover:bg-white/[0.04]'
            }`}
          >
            {isBlocked ? <UserCheck className="w-3.5 h-3.5" /> : <UserX className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isBlocked ? t('unblock_user') : t('block_user')}</span>
          </button>
          <button
            type="button"
            onClick={() => setIsReportOpen(true)}
            title="Report this conversation"
            className="p-2 text-slate-400 hover:text-red-400 hover:bg-white/[0.04] rounded-2xl transition-colors text-xs flex items-center gap-1 font-medium"
          >
            <Flag className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Report</span>
          </button>
        </div>
      </div>

      {/* Listing Context Banner if linked to an item */}
      {listing && (
        <div className="px-4 py-2.5 bg-brand-400/[0.06] border-b border-brand-400/15 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {listing.images?.[0] && (
              <div className="relative w-10 h-10 rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-white/10">
                <Image src={listing.images[0].image_url} alt="" fill className="object-cover" />
              </div>
            )}
            <div className="min-w-0">
              <span className="text-[9px] font-bold text-brand-400 uppercase tracking-widest block font-mono">
                Listing Reference
              </span>
              <p className="text-xs font-bold text-white truncate">
                {listing.title}
              </p>
            </div>
          </div>

          <div className="shrink-0 flex items-center gap-2">
            <PriceDisplay price={listing.price} listingType={listing.listing_type} size="sm" />
            <Link href={`/listings/${listing.id}`}>
              <Button variant="secondary" size="xs" className="h-7 text-xs px-2.5 py-0 rounded-full font-medium">
                View
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Messages Stream Container */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-black/20">
        
        {/* Safety Advisory */}
        <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center gap-2.5 text-xs text-amber-200">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
          <span>
            Safety reminder: Keep chats inside ApnaLoop. Meet in busy daytime public spots. Never share bank OTPs or advance payments.
          </span>
        </div>

        {messages.map((msg) => {
          const isMe = msg.sender_id === currentUserId;
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  isMe
                    ? 'bg-brand-400 text-black font-medium rounded-br-xs shadow-md shadow-brand-400/10'
                    : 'bg-[#181922] text-slate-100 border border-white/10 rounded-bl-xs shadow-sm'
                }`}
              >
                {msg.message_text}
              </div>
              <span className="text-[10px] text-slate-500 mt-1 px-1 font-mono">
                {formatRelativeTime(msg.created_at)}
              </span>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input Form */}
      <div className="bg-[#121319] border-t border-white/[0.08]">
        {sendError && (
          <div className="mx-3 mt-3 p-2.5 bg-red-500/10 text-red-300 text-xs font-semibold rounded-2xl border border-red-500/30 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
            <span>{sendError}</span>
          </div>
        )}
        <form onSubmit={handleSend} className="p-3 flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={t('type_message_placeholder')}
            disabled={isBlocked}
            className="flex-1 px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-full text-sm text-white placeholder:text-slate-500 focus:bg-white/[0.07] focus:outline-none focus:ring-1 focus:ring-brand-400 transition-all disabled:opacity-50"
          />
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={!inputText.trim() || isLoading || isBlocked}
            className="rounded-full px-4 py-2 font-bold shrink-0 shadow-md"
          >
            <Send className="w-3.5 h-3.5" />
            <span className="hidden sm:inline ml-1 font-mono text-xs">{t('send')}</span>
          </Button>
        </form>
      </div>

      <ReportModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        targetType="user"
        targetId={otherUser?.id || conversation.id}
      />
    </div>
  );
}
