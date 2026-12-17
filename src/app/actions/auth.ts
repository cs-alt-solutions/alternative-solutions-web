/* src/app/actions/auth.ts */
'use server';

import { createClient } from '@/utils/supabase/server';
import { isAdminEmail } from '@/utils/portal';
import { redirect } from 'next/navigation';

export async function loginAdmin(formData: FormData) {
  const email = String(formData.get('email') || '').trim().toLowerCase();
  const password = String(formData.get('password') || '');

  if (!email || !password || !isAdminEmail(email)) {
    return { success: false, message: 'Invalid credentials. Access denied.' };
  }

  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user?.email || !isAdminEmail(data.user.email)) {
    await supabase.auth.signOut();
    return { success: false, message: 'Invalid credentials. Access denied.' };
  }

  redirect('/dashboard');
}