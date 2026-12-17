/* src/app/actions/broadcast.ts */
'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/utils/supabase/server';
import { isAdminEmail } from '@/utils/portal';
import { Resend } from 'resend';
import { logPulse as recordPulse } from './pulse';

const resend = new Resend(process.env.RESEND_API_KEY);
const fromEmail = process.env.NEXT_PUBLIC_COMPANY_EMAIL || 'hello@alternativesolutions.io';

const MAX_AUDIO_BYTES = 50 * 1024 * 1024; // 50 MB
const ALLOWED_AUDIO_EXTS = new Set(['mp3', 'wav', 'm4a', 'ogg', 'aac', 'webm']);
const ALLOWED_AUDIO_MIMES = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/mp4',
  'audio/x-m4a',
  'audio/ogg',
  'audio/aac',
  'audio/webm',
]);

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeSubject(value: string): string {
  return String(value || '').replace(/[\r\n]/g, '').trim().slice(0, 160);
}

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email || !isAdminEmail(user.email)) {
    throw new Error('Unauthorized: Admin clearance required.');
  }

  return supabase;
}

export async function logPulse(eventType: string, message: string) {
  await requireAdmin();
  await recordPulse(eventType, message);
}

export async function sendCampaignBlast(audience: string, subject: string, content: string) {
  if (!process.env.RESEND_API_KEY) {
    return { success: false, error: 'RESEND_API_KEY is missing from environment variables.' };
  }

  try {
    const supabase = await requireAdmin();

    const cleanSubject = sanitizeSubject(subject);
    const cleanContent = String(content || '').trim();
    if (!cleanSubject || !cleanContent) {
      return { success: false, error: 'Subject and content are required.' };
    }

    let query = supabase.from('supporters').select('email, display_name').eq('status', 'ACTIVE');

    if (audience === 'FOUNDERS') {
      query = query.eq('tier', 'BUILDER');
    } else if (audience === 'OBSERVERS') {
      query = query.eq('tier', 'OBSERVER');
    }

    const { data: recipients, error } = await query;

    if (error) throw error;
    if (!recipients || recipients.length === 0) {
      return { success: false, error: 'No recipients found for this audience.' };
    }

    const emailList = recipients.map((r) => r.email).filter(Boolean);

    const { error: resendError } = await resend.emails.send({
      from: `Alternative Solutions <${fromEmail}>`,
      to: [fromEmail],
      bcc: emailList,
      subject: cleanSubject,
      html: `<div style="font-family: sans-serif; color: #1a1a1e; line-height: 1.6;">
               <p style="white-space: pre-wrap;">${escapeHtml(cleanContent)}</p>
             </div>`,
    });

    if (resendError) throw resendError;

    await recordPulse('EMAIL_BLAST', `Sent "${cleanSubject}" to ${emailList.length} ${audience}`);
    revalidatePath('/dashboard/broadcast');

    return { success: true, count: emailList.length };
  } catch (err: any) {
    console.error('Failed to send campaign:', err);
    return { success: false, error: err.message || 'Transmission failed.' };
  }
}

export async function publishAudioLog(formData: FormData) {
  try {
    const supabase = await requireAdmin();

    const file = formData.get('audioFile') as File | null;
    const title = String(formData.get('title') || '').trim().slice(0, 160);

    if (!file || typeof file === 'string' || file.size === 0) {
      return { success: false, error: 'NO_FILE' };
    }
    if (!title) {
      return { success: false, error: 'Title is required.' };
    }
    if (file.size > MAX_AUDIO_BYTES) {
      return { success: false, error: 'Audio file exceeds 50 MB limit.' };
    }

    const ext = (file.name.split('.').pop() || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!ALLOWED_AUDIO_EXTS.has(ext) || (file.type && !ALLOWED_AUDIO_MIMES.has(file.type))) {
      return { success: false, error: 'Unsupported audio format.' };
    }

    const safeFileName = `${Date.now()}-${file.name.replace(/[^a-z0-9._-]/gi, '_').slice(0, 80)}`;

    const { error: storageError } = await supabase.storage
      .from('workshop_media')
      .upload(`episodes/${safeFileName}`, file, {
        contentType: file.type || 'audio/mpeg',
      });

    if (storageError) return { success: false, error: storageError.message };

    const {
      data: { publicUrl },
    } = supabase.storage.from('workshop_media').getPublicUrl(`episodes/${safeFileName}`);

    const { error: insertError } = await supabase.from('audio_logs').insert([
      {
        title,
        audio_url: publicUrl,
        status: 'ACTIVE',
        date: new Date().toISOString(),
      },
    ]);

    if (insertError) return { success: false, error: insertError.message };

    await recordPulse('NEW_LOG', `Broadcast Live: ${title}`);
    revalidatePath('/shift-studio');
    revalidatePath('/dashboard');
    revalidatePath('/dashboard/broadcast');
    return { success: true };
  } catch (err: any) {
    console.error('Failed to publish audio log:', err);
    return { success: false, error: err.message || 'Audio publish failed.' };
  }
}