import { NextRequest, NextResponse } from 'next/server';
import { getAuthFromRequest, unauthorizedResponse } from '@/lib/auth';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request: NextRequest) {
  const auth = await getAuthFromRequest(request);
  if (!auth) return unauthorizedResponse();

  const supabase = createServerSupabaseClient();

  const { data, error } = await supabase
    .from('audios')
    .select('*, pack:packs(*)')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Feed fetch error:', error);
    return NextResponse.json({ error: 'Error al cargar el feed' }, { status: 500 });
  }

  // Shuffle for variety
  const shuffled = (data || []).sort(() => Math.random() - 0.5);

  const response = NextResponse.json({ audios: shuffled });
  response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  return response;
}
