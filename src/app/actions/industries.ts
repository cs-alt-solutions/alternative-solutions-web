/* src/app/actions/industries.ts */
'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/utils/supabase/server';

export type ImagePosition = 'top' | 'center' | 'bottom' | 'left' | 'right';
export type BlueprintPreset = 'DEFAULT' | 'Culinary' | 'Creative';

export interface IndustryRecord {
  id: string;
  label: string;
  description: string;
  hero_headline: string;
  hero_description: string;
  image_url: string;
  image_position: ImagePosition;
  blueprint_preset: BlueprintPreset;
  is_wanted: boolean;
  is_system_fallback: boolean;
  sort_order: number;
}

export interface IndustryWithStats extends IndustryRecord {
  liveClientCount: number;
  totalClientCount: number;
  prototypeCount: number;
}

const VALID_POSITIONS: ImagePosition[] = ['top', 'center', 'bottom', 'left', 'right'];
const VALID_PRESETS: BlueprintPreset[] = ['DEFAULT', 'Culinary', 'Creative'];

function revalidateAll() {
  revalidatePath('/');
  revalidatePath('/storefronts');
  revalidatePath('/dashboard/website');
  revalidatePath('/dashboard/storefronts');
}

export async function createIndustry(input: {
  label: string;
  description?: string;
  hero_headline?: string;
  hero_description?: string;
  blueprint_preset?: BlueprintPreset;
  is_wanted?: boolean;
}) {
  const cleanLabel = input.label.trim();
  if (!cleanLabel) {
    return { success: false, error: 'Industry name is required.' };
  }

  const preset: BlueprintPreset = VALID_PRESETS.includes(input.blueprint_preset as BlueprintPreset)
    ? (input.blueprint_preset as BlueprintPreset)
    : 'DEFAULT';

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('industries')
    .insert({
      id: cleanLabel,
      label: cleanLabel,
      description: (input.description || '').trim(),
      hero_headline: (input.hero_headline || '').trim(),
      hero_description: (input.hero_description || '').trim(),
      image_url: '',
      image_position: 'center',
      blueprint_preset: preset,
      is_wanted: Boolean(input.is_wanted),
      is_system_fallback: false,
      sort_order: 200,
    })
    .select('*')
    .single();

  if (error) {
    const isDuplicate = error.code === '23505';
    return {
      success: false,
      error: isDuplicate ? `"${cleanLabel}" already exists.` : error.message,
    };
  }

  revalidateAll();
  return { success: true, data: data as IndustryRecord };
}

export async function updateIndustry(
  id: string,
  updates: {
    label: string;
    description: string;
    hero_headline: string;
    hero_description: string;
    image_url: string;
    image_position: ImagePosition;
    blueprint_preset: BlueprintPreset;
    is_wanted: boolean;
    sort_order: number;
  }
) {
  const cleanLabel = updates.label.trim();
  if (!cleanLabel) {
    return { success: false, error: 'Display label cannot be empty.' };
  }

  const position: ImagePosition = VALID_POSITIONS.includes(updates.image_position)
    ? updates.image_position
    : 'center';

  const preset: BlueprintPreset = VALID_PRESETS.includes(updates.blueprint_preset)
    ? updates.blueprint_preset
    : 'DEFAULT';

  const supabase = await createClient();

  const { data, error } = await supabase
    .from('industries')
    .update({
      label: cleanLabel,
      description: updates.description.trim(),
      hero_headline: updates.hero_headline.trim(),
      hero_description: updates.hero_description.trim(),
      image_url: updates.image_url.trim(),
      image_position: position,
      blueprint_preset: preset,
      is_wanted: Boolean(updates.is_wanted),
      sort_order: Number.isFinite(updates.sort_order) ? updates.sort_order : 100,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    return { success: false, error: error.message };
  }

  revalidateAll();
  return { success: true, data: data as IndustryRecord };
}

export async function toggleIndustryWanted(id: string, isWanted: boolean) {
  const supabase = await createClient();

  const { error } = await supabase
    .from('industries')
    .update({ is_wanted: isWanted, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidateAll();
  return { success: true };
}

export async function deleteIndustry(id: string) {
  const supabase = await createClient();

  const { data: row } = await supabase
    .from('industries')
    .select('id, is_system_fallback')
    .eq('id', id)
    .single();

  if (!row) return { success: false, error: 'Industry not found.' };
  if (row.is_system_fallback) {
    return { success: false, error: 'System fallback category cannot be deleted.' };
  }

  const { count } = await supabase
    .from('storefronts')
    .select('id', { count: 'exact', head: true })
    .eq('industry_tag', id);

  if ((count || 0) > 0) {
    return {
      success: false,
      error: `Cannot delete "${id}" while ${count} storefront(s) still use it. Reassign them first.`,
    };
  }

  const { error } = await supabase.from('industries').delete().eq('id', id);
  if (error) return { success: false, error: error.message };

  revalidateAll();
  return { success: true };
}