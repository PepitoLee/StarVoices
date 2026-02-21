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
    .from('packs')
    .select('*')
    .order('sort_order', { ascending: true });

  if (error) {
    console.error('Packs fetch error:', error);
    return NextResponse.json({ error: 'Error al cargar packs' }, { status: 500 });
  }

  const response = NextResponse.json({ packs: data || [] });
  response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  return response;
}
