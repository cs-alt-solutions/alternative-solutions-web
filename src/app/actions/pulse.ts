/* src/app/actions/pulse.ts */
import { revalidatePath } from 'next/cache';
import { createClient } from '@/utils/supabase/server';

export async function logPulse(eventType: string, message: string) {
  const supabase = await createClient();
  await supabase.from('pulse_log').insert([
    {
      event_type: String(eventType || 'SYSTEM').slice(0, 60),
      message: String(message || '').slice(0, 500),
    },
  ]);
  revalidatePath('/dashboard');
}