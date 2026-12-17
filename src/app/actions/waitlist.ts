/* src/app/actions/waitlist.ts */
'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/utils/supabase/server';
import { isAdminEmail } from '@/utils/portal';
import { logPulse } from './pulse';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function joinWaitlist(formData: FormData) {
  const rawEmail = String(formData.get('email') || '').trim().toLowerCase().slice(0, 254);
  const source = String(formData.get('source') || 'Workshop').trim().slice(0, 80);

  if (!rawEmail || !EMAIL_REGEX.test(rawEmail)) {
    return { success: false, error: 'A valid email is required', isNew: false };
  }

  try {
    const supabase = await createClient();

    // ignoreDuplicates prevents downgrading existing BUILDER / Founder records
    const { data, error } = await supabase
      .from('supporters')
      .upsert(
        {
          email: rawEmail,
          tier: 'OBSERVER',
          status: 'ACTIVE',
          amount: 0,
          source,
        },
        {
          onConflict: 'email',
          ignoreDuplicates: true,
        }
      )
      .select('email');

    if (error) {
      console.error('Database connection error:', error);
      return { success: false, error: error.message, isNew: false };
    }

    const isNew = Boolean(data && data.length > 0);
    if (isNew) {
      await logPulse('BETA_REQUEST', `New request from ${rawEmail}`);
      revalidatePath('/dashboard');
      revalidatePath('/dashboard/foundation');
    }

    return { success: true, isNew };
  } catch (error) {
    console.error('Action failed:', error);
    return { success: false, error: 'Internal Server Error', isNew: false };
  }
}

export async function toggleAnonymity(
  id: string,
  currentDisplayName: string,
  originalName: string | null
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email || !isAdminEmail(user.email)) {
    return { success: false, error: 'Unauthorized: Admin clearance required.' };
  }

  const newName =
    currentDisplayName === 'Anonymous' ? originalName || 'Anonymous Builder' : 'Anonymous';
  const { error } = await supabase
    .from('supporters')
    .update({ display_name: newName })
    .eq('id', id);

  if (error) return { success: false };
  revalidatePath('/dashboard/foundation');
  revalidatePath('/blueprint');
  return { success: true };
}