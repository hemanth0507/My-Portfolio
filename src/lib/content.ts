import { seedItems, seedProfile } from '../data/seed';
import type { PortfolioItem, SiteProfile } from '../types';
import { isSupabaseConfigured, supabase } from './supabase';

export async function loadPublicContent(): Promise<{ profile: SiteProfile; items: PortfolioItem[] }> {
  if (!isSupabaseConfigured || !supabase || import.meta.env.VITE_CONTENT_MODE === 'source') {
    return { profile: seedProfile, items: seedItems };
  }

  const [profileResult, itemsResult] = await Promise.all([
    supabase.from('site_profile').select('*').limit(1).maybeSingle(),
    supabase.from('portfolio_items').select('*').eq('published', true).order('sort_order', { ascending: true }),
  ]);

  if (profileResult.error || itemsResult.error) {
    console.error('Could not load portfolio content from Supabase:', profileResult.error ?? itemsResult.error);
    return { profile: seedProfile, items: seedItems };
  }

  return {
    profile: (profileResult.data as SiteProfile | null) ?? seedProfile,
    items: (itemsResult.data as PortfolioItem[]) ?? [],
  };
}
