/* src/app/actions/directives.ts */
'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/utils/supabase/server';
import { isAdminEmail } from '@/utils/portal';
import { Directive } from '@/utils/glossary';
import { logPulse } from './pulse';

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

export async function logDirective(directive: Omit<Directive, 'id' | 'status'>) {
  const supabase = await requireAdmin();

  const { error } = await supabase.from('ideas_ledger').insert([
    {
      title: directive.title,
      goal_id: directive.goalId,
      priority: directive.priority,
      classification: directive.classification,
      status: 'IN_PROGRESS',
    },
  ]);

  if (!error) {
    await logPulse('BUILD_UPDATE', `New Directive: ${directive.title}`);
    revalidatePath('/dashboard');
    revalidatePath('/dashboard/tasks');
  }
  return { success: !error };
}

export async function getActiveDirectives() {
  try {
    const supabase = await requireAdmin();
    const { data, error } = await supabase
      .from('ideas_ledger')
      .select('*')
      .eq('status', 'IN_PROGRESS')
      .order('created_at', { ascending: false });

    if (error) return [];
    return data;
  } catch {
    return [];
  }
}

export async function getActiveProjects() {
  try {
    const supabase = await requireAdmin();
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('status', 'ACTIVE')
      .order('created_at', { ascending: false });

    if (error) return [];
    return data;
  } catch {
    return [];
  }
}

export async function createNewClient(formData: FormData) {
  const supabase = await requireAdmin();
  const clientName = String(formData.get('clientName') || '').trim().slice(0, 120);

  if (!clientName) {
    return { success: false, clientId: '', error: 'Client name is required.' };
  }

  const clientId = clientName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

  if (!clientId) {
    return { success: false, clientId: '', error: 'Invalid client name.' };
  }

  const { error } = await supabase.from('clients').insert([
    {
      id: clientId,
      name: clientName,
      status: 'ACTIVE',
    },
  ]);

  if (!error) {
    await logPulse('NEW_CLIENT', `Provisioned HQ for: ${clientName}`);
    revalidatePath('/dashboard');
  }

  return { success: !error, clientId, error: error?.message };
}