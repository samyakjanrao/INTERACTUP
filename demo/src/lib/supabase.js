import { createClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

if (/\/rest\/v1\/?$/i.test(rawUrl)) {
  console.warn(
    '[InteractUp] VITE_SUPABASE_URL includes a trailing "/rest/v1" path. Stripping it automatically so createClient uses the project root URL.'
  );
}

const supabaseUrl = rawUrl.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[InteractUp] Supabase env missing or empty. Ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are defined in demo/.env and restart Vite.',
    {
      hasUrl: Boolean(supabaseUrl),
      hasAnonKey: Boolean(supabaseAnonKey),
    }
  );
}

export const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

const VISITOR_KEY = 'interactup:visitor_id';

export function getVisitorId() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return 'anon-ssr';
    let id = window.localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `iu-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      window.localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return 'anon-restricted';
  }
}

export async function syncProfileToSupabase(patch = {}) {
  if (!supabase) return { error: new Error('Supabase client not configured') };
  try {
    const payload = {
      updated_at: new Date().toISOString(),
    };
    if (patch.role !== undefined) payload.role = patch.role;
    if (patch.goal !== undefined) payload.goal = patch.goal;
    if (patch.xp !== undefined) payload.xp = patch.xp;
    if (patch.badges !== undefined) payload.badges = patch.badges;
    if (patch.streak_days !== undefined) payload.streak_days = patch.streak_days;

    const { error } = await supabase.from('profiles').insert([payload]);
    if (error) {
      console.error('Supabase profiles insert error:', error.code, error.message, error.details, error.hint, error);
    }
    return { error: error || null };
  } catch (err) {
    console.error('Supabase profiles sync exception:', err?.message || err, err);
    return { error: err };
  }
}
