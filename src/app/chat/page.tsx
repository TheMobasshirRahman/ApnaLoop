'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Conversation } from '@/types/marketplace';
import { ChatService } from '@/services/chat.service';
import { ChatWindow } from '@/components/chat/ChatWindow';
import { Button } from '@/components/common/Button';
import { MessageSquare, User, MapPin } from 'lucide-react';
import { formatRelativeTime } from '@/utils/date';
import { useTranslation } from '@/lib/i18n/context';
import { useAuth } from '@/hooks/useAuth';

function ChatContent() {
  const searchParams = useSearchParams();
  const { t } = useTranslation();
  const { userId, isLoading: authLoading } = useAuth();
  const convIdParam = searchParams.get('convId');

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    async function loadConversations() {
      setIsLoading(true);
      try {
        const list = await ChatService.getConversations(userId!);
        setConversations(list);

        if (convIdParam) {
          const match = list.find((c) => c.id === convIdParam);
          if (match) setActiveConversation(match);
          else if (list.length > 0) setActiveConversation(list[0]);
        } else if (list.length > 0) {
          setActiveConversation(list[0]);
        }
      } catch (err) {
        console.error('Error fetching conversations:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadConversations();
  }, [convIdParam, userId]);

  if (authLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="animate-spin w-8 h-8 border-2 border-brand-400 border-t-transparent rounded-full mx-auto" />
      </div>
    );
  }

  if (!userId) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h2 className="text-xl font-bold text-white">Sign in to view your messages</h2>
        <Link href="/login?next=/chat">
          <Button variant="primary">Log In</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      
      <div>
        <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
          Direct <span className="gradient-text-lime">Messages</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Private, direct 1-to-1 conversations with neighbors about listings and trades.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Conversations List (4 cols) */}
        <div className="lg:col-span-4 bg-[#14151c]/90 rounded-3xl border border-white/[0.08] p-4 shadow-xl space-y-3 backdrop-blur-xl">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 px-2 font-mono">
            Recent Conversations
          </div>

          {isLoading ? (
            <div className="py-12 text-center">
              <div className="animate-spin w-6 h-6 border-2 border-brand-400 border-t-transparent rounded-full mx-auto" />
            </div>
          ) : conversations.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400 px-4">
              {t('no_conversations')}
            </div>
          ) : (
            <div className="space-y-1.5 max-h-[580px] overflow-y-auto pr-1">
              {conversations.map((conv) => {
                const isSelected = activeConversation?.id === conv.id;
                const other = conv.other_participant;
                return (
                  <button
                    key={conv.id}
                    onClick={() => setActiveConversation(conv)}
                    className={`w-full p-3 rounded-2xl text-left transition-all flex items-center gap-3 ${
                      isSelected
                        ? 'bg-brand-400/15 border border-brand-400/30'
                        : 'hover:bg-white/[0.04] border border-transparent'
                    }`}
                  >
                    <div className="relative w-10 h-10 rounded-full bg-white/10 overflow-hidden shrink-0 ring-1 ring-white/15">
                      {other?.avatar_url ? (
                        <Image src={other.avatar_url} alt="" fill className="object-cover" />
                      ) : (
                        <User className="w-5 h-5 m-auto text-slate-400" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-bold truncate ${isSelected ? 'text-white' : 'text-slate-200'}`}>
                          {other?.full_name || 'Neighbor'}
                        </span>
                        {conv.last_message_at && (
                          <span className="text-[10px] text-slate-400 font-mono">
                            {formatRelativeTime(conv.last_message_at)}
                          </span>
                        )}
                      </div>

                      {conv.listing && (
                        <div className="text-[11px] text-brand-400 font-medium truncate">
                          Re: {conv.listing.title}
                        </div>
                      )}

                      {conv.last_message_text && (
                        <div className="text-xs text-slate-400 truncate mt-0.5">
                          {conv.last_message_text}
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Column: Chat Window (8 cols) */}
        <div className="lg:col-span-8">
          {activeConversation && userId ? (
            <ChatWindow conversation={activeConversation} currentUserId={userId} />
          ) : (
            <div className="bg-[#14151c]/90 rounded-3xl border border-white/[0.08] p-16 text-center text-xs text-slate-400 backdrop-blur-xl">
              Select a conversation to view chat messages.
            </div>
          )}
        </div>

      </div>

    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-20 text-center">
          <div className="animate-spin w-8 h-8 border-2 border-brand-400 border-t-transparent rounded-full mx-auto" />
        </div>
      }
    >
      <ChatContent />
    </Suspense>
  );
}
