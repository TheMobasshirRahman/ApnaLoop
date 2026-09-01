import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';

/**
 * Receives a Supabase Database Webhook fired on INSERT into `public.notifications`
 * (configure in the Supabase dashboard: Database → Webhooks → new webhook,
 * table `notifications`, event INSERT, HTTP POST to
 * `${NEXT_PUBLIC_APP_URL}/api/notifications/dispatch`, header
 * `x-webhook-secret: <NOTIFICATIONS_WEBHOOK_SECRET>`) and sends the matching
 * transactional email via Resend's HTTP API.
 *
 * SUPABASE_SERVICE_ROLE_KEY and RESEND_API_KEY are read only here, server-side
 * — never sent to the client, never NEXT_PUBLIC_-prefixed.
 */

const NOTIFICATION_EMAIL_SUBJECTS: Record<string, string> = {
  NEW_MESSAGE: 'New message on ApnaLoop',
  BID_OUTBID: "You've been outbid on ApnaLoop",
  AUCTION_ENDING_SOON: 'Your auction is ending soon',
  AUCTION_WON: 'You won an auction on ApnaLoop!',
  EXCHANGE_OFFER: 'New swap proposal on ApnaLoop',
  NEED_RESPONSE: 'Someone responded to your need',
  REVIEW_RECEIVED: 'You received a new review',
  SYSTEM: 'ApnaLoop notification',
};

interface NotificationRecord {
  user_id: string;
  type: string;
  title: string;
  body: string;
  link_url?: string;
}

export async function POST(request: NextRequest) {
  const secret = request.headers.get('x-webhook-secret');
  const expectedSecret = process.env.NOTIFICATIONS_WEBHOOK_SECRET;
  if (!expectedSecret || secret !== expectedSecret) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let payload: { record?: NotificationRecord };
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const record = payload.record;
  if (!record?.user_id || !record?.type) {
    return NextResponse.json({ error: 'Malformed payload' }, { status: 400 });
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  if (!resendApiKey) {
    // Not configured yet — the in-app notification row already exists and
    // is enough for the bell/badge; email is best-effort on top of that.
    return NextResponse.json({ skipped: 'RESEND_API_KEY not configured' });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json({ error: 'Supabase not configured' }, { status: 500 });
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });

  const { data: profile } = await supabaseAdmin
    .from('profiles')
    .select('email, full_name')
    .eq('id', record.user_id)
    .single();

  if (!profile?.email || profile.email.endsWith('@phone.apnaloop.local')) {
    // Phone-only signup with no real email on file — nothing to send to.
    return NextResponse.json({ skipped: 'no email on file' });
  }

  const subject = NOTIFICATION_EMAIL_SUBJECTS[record.type] || 'ApnaLoop notification';
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || '';

  const resendRes = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'ApnaLoop <notifications@apnaloop.example>', // replace with your verified Resend sending domain
      to: profile.email,
      subject,
      html: `<p>Hi ${profile.full_name || 'there'},</p><p>${record.body}</p>${
        record.link_url ? `<p><a href="${appUrl}${record.link_url}">Open ApnaLoop</a></p>` : ''
      }`,
    }),
  });

  if (!resendRes.ok) {
    const text = await resendRes.text();
    return NextResponse.json({ error: `Resend error: ${text}` }, { status: 502 });
  }

  return NextResponse.json({ sent: true });
}
