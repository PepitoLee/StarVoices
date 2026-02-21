import { NextRequest, NextResponse } from 'next/server';
import { getAuthFromRequest, unauthorizedResponse } from '@/lib/auth';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await getAuthFromRequest(request);
  if (!auth) return unauthorizedResponse();

  const supabase = createServerSupabaseClient();

  const [packResult, audiosResult] = await Promise.all([
    supabase.from('packs').select('*').eq('id', params.id).single(),
    supabase
      .from('audios')
      .select('*')
      .eq('pack_id', params.id)
      .order('sort_order', { ascending: true }),
  ]);

  if (packResult.error) {
    return NextResponse.json({ error: 'Pack no encontrado' }, { status: 404 });
  }

  const response = NextResponse.json({
    pack: packResult.data,
    audios: audiosResult.data || [],
  });
  response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  return response;
}
