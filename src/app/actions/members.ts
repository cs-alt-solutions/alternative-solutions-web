/* src/app/actions/members.ts */
'use server';

import { revalidatePath } from 'next/cache';
import { createClient as createAdminClient } from '@supabase/supabase-js';
import { createClient } from '@/utils/supabase/server';
import { isAdminEmail } from '@/utils/portal';
import { ROUTES } from '@/config/routes';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_MEMBER_ROLES = new Set(['OWNER', 'MANAGER']);

function getAdminSupabase() {
  return createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.SUPABASE_SERVICE_ROLE_KEY as string
  );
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

export async function linkWorkspaceMember(input: {
  storefrontId: string;
  memberEmail: string;
  role?: string;
  bidirectional?: boolean;
}): Promise<{ success: boolean; links?: any[]; error?: string }> {
  try {
    const supabase = await requireAdmin();

    const storefrontId = String(input?.storefrontId || '').trim();
    const memberEmail = String(input?.memberEmail || '').trim().toLowerCase();
    const rawRole = String(input?.role || 'OWNER').trim().toUpperCase();
    const role = ALLOWED_MEMBER_ROLES.has(rawRole) ? rawRole : 'OWNER';
    const bidirectional = input?.bidirectional !== false;

    if (!storefrontId) {
      return { success: false, error: 'Please select a storefront to link.' };
    }
    if (!EMAIL_REGEX.test(memberEmail)) {
      return { success: false, error: 'Please enter a valid login email address.' };
    }

    const { data: targetStore, error: storeErr } = await supabase
      .from('storefronts')
      .select('id, business_name, contact_email')
      .eq('id', storefrontId)
      .single();

    if (storeErr || !targetStore) {
      return { success: false, error: 'Storefront not found.' };
    }

    const targetOwnerEmail = (targetStore.contact_email || '').trim().toLowerCase();

    if (targetOwnerEmail && targetOwnerEmail === memberEmail) {
      return {
        success: false,
        error: `${memberEmail} is already the primary owner of ${targetStore.business_name}.`,
      };
    }

    const createdLinks: any[] = [];

    // 1. Primary requested link: memberEmail -> targetStore
    const { data: primaryLink, error: insertErr } = await supabase
      .from('workspace_members')
      .insert([{ storefront_id: storefrontId, member_email: memberEmail, role }])
      .select('id, storefront_id, member_email, role, created_at')
      .single();

    if (insertErr) {
      if (insertErr.code !== '23505') {
        return { success: false, error: insertErr.message };
      }
    } else if (primaryLink) {
      createdLinks.push(primaryLink);
    }

    // 2. Reciprocal link(s): targetOwnerEmail -> any non-template storefront(s) owned by memberEmail
    if (
      bidirectional &&
      targetOwnerEmail &&
      EMAIL_REGEX.test(targetOwnerEmail) &&
      !isAdminEmail(targetOwnerEmail)
    ) {
      const { data: memberOwnedStores } = await supabase
        .from('storefronts')
        .select('id')
        .eq('is_template', false)
        .not('status', 'in', '("PENDING","CANCELED")')
        .ilike('contact_email', memberEmail);

      for (const owned of memberOwnedStores || []) {
        if (owned.id === storefrontId) continue;

        const { data: reverseLink, error: revErr } = await supabase
          .from('workspace_members')
          .insert([{ storefront_id: owned.id, member_email: targetOwnerEmail, role }])
          .select('id, storefront_id, member_email, role, created_at')
          .single();

        if (!revErr && reverseLink) {
          createdLinks.push(reverseLink);
        }
      }
    }

    if (createdLinks.length === 0) {
      return {
        success: false,
        error: `${memberEmail} is already linked to ${targetStore.business_name}.`,
      };
    }

    revalidatePath(ROUTES.DASHBOARD.DIRECTORY);
    revalidatePath(ROUTES.PORTAL.ROOT);

    return { success: true, links: createdLinks };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to link workspace member.' };
  }
}

export async function unlinkWorkspaceMember(
  linkId: string,
  removeReciprocal = true
): Promise<{ success: boolean; removedIds?: string[]; error?: string }> {
  try {
    const supabase = await requireAdmin();
    const cleanId = String(linkId || '').trim();
    if (!cleanId) return { success: false, error: 'Missing link ID.' };

    const { data: linkRow, error: fetchErr } = await supabase
      .from('workspace_members')
      .select('id, storefront_id, member_email')
      .eq('id', cleanId)
      .maybeSingle();

    if (fetchErr || !linkRow) {
      return { success: false, error: 'Workspace link not found.' };
    }

    const removedIds: string[] = [];

    const { error: delErr } = await supabase
      .from('workspace_members')
      .delete()
      .eq('id', cleanId);

    if (delErr) return { success: false, error: delErr.message };
    removedIds.push(cleanId);

    // Also remove the matching reciprocal link so both rows stay in sync
    if (removeReciprocal) {
      const { data: targetStore } = await supabase
        .from('storefronts')
        .select('contact_email')
        .eq('id', linkRow.storefront_id)
        .maybeSingle();

      const targetOwnerEmail = (targetStore?.contact_email || '').trim().toLowerCase();
      const memberEmail = (linkRow.member_email || '').trim().toLowerCase();

      if (targetOwnerEmail && memberEmail && targetOwnerEmail !== memberEmail) {
        const { data: memberOwnedStores } = await supabase
          .from('storefronts')
          .select('id')
          .ilike('contact_email', memberEmail);

        const ownedIds = (memberOwnedStores || []).map((s) => s.id);
        if (ownedIds.length > 0) {
          const { data: revDeleted } = await supabase
            .from('workspace_members')
            .delete()
            .in('storefront_id', ownedIds)
            .ilike('member_email', targetOwnerEmail)
            .select('id');

          for (const row of revDeleted || []) {
            if (row.id) removedIds.push(row.id);
          }
        }
      }
    }

    revalidatePath(ROUTES.DASHBOARD.DIRECTORY);
    revalidatePath(ROUTES.PORTAL.ROOT);

    return { success: true, removedIds };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to remove workspace link.' };
  }
}

export async function updateClientOwnerName(
  storefrontId: string,
  contactName: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await requireAdmin();
    const cleanName = String(contactName || '').trim().slice(0, 120);

    const { data: store, error: fetchErr } = await supabase
      .from('storefronts')
      .select('id, contact_email')
      .eq('id', storefrontId)
      .single();

    if (fetchErr || !store) {
      return { success: false, error: 'Storefront not found.' };
    }

    const { error: updateErr } = await supabase
      .from('storefronts')
      .update({ contact_name: cleanName })
      .eq('id', storefrontId);

    if (updateErr) return { success: false, error: updateErr.message };

    if (store.contact_email && !isAdminEmail(store.contact_email)) {
      await supabase
        .from('profiles')
        .update({ full_name: cleanName })
        .ilike('email', store.contact_email.trim());
    }

    revalidatePath(ROUTES.DASHBOARD.DIRECTORY);
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to update owner name.' };
  }
}

export async function deleteStaleProfile(
  profileId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = await requireAdmin();
    const cleanId = String(profileId || '').trim();
    if (!cleanId) return { success: false, error: 'Missing profile ID.' };

    const { data: profile, error: fetchErr } = await supabase
      .from('profiles')
      .select('id, email, role')
      .eq('id', cleanId)
      .single();

    if (fetchErr || !profile) {
      return { success: false, error: 'Profile not found.' };
    }

    const normalizedRole = String(profile.role || '').toUpperCase();
    if (
      normalizedRole === 'ADMIN' ||
      normalizedRole === 'STAFF' ||
      isAdminEmail(profile.email)
    ) {
      return { success: false, error: 'Admin and Staff accounts cannot be deleted here.' };
    }

    const normalizedEmail = String(profile.email || '').trim().toLowerCase();
    if (normalizedEmail) {
      const [{ data: ownedStore }, { data: linkedStore }] = await Promise.all([
        supabase
          .from('storefronts')
          .select('id')
          .eq('is_template', false)
          .not('status', 'in', '("PENDING","CANCELED")')
          .ilike('contact_email', normalizedEmail)
          .limit(1)
          .maybeSingle(),
        supabase
          .from('workspace_members')
          .select('id')
          .ilike('member_email', normalizedEmail)
          .limit(1)
          .maybeSingle(),
      ]);

      if (ownedStore || linkedStore) {
        return {
          success: false,
          error: 'Cannot delete a profile while it is still connected to a storefront.',
        };
      }
    }

    const supabaseAdmin = getAdminSupabase();

    // Remove from public.profiles first
    const { error: delProfileErr } = await supabaseAdmin
      .from('profiles')
      .delete()
      .eq('id', cleanId);

    if (delProfileErr) {
      return { success: false, error: delProfileErr.message };
    }

    // Also remove matching Supabase Auth user if present (non-blocking if already gone)
    const { error: authDelErr } = await supabaseAdmin.auth.admin.deleteUser(cleanId);
    if (authDelErr && !authDelErr.message?.toLowerCase().includes('not found')) {
      console.warn('Auth user cleanup note:', authDelErr.message);
    }

    revalidatePath(ROUTES.DASHBOARD.DIRECTORY);
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to delete profile.' };
  }
}
