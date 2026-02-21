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
    .from('favorites')
    .select('*, audio:audios(*, pack:packs(*))')
    .eq('user_id', auth.sub)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Favorites fetch error:', error);
    return NextResponse.json({ error: 'Error al cargar favoritos' }, { status: 500 });
  }

  const response = NextResponse.json({ favorites: data || [] });
  response.headers.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  return response;
}

export async function POST(request: NextRequest) {
  const auth = await getAuthFromRequest(request);
  if (!auth) return unauthorizedResponse();

  const { audio_id } = await request.json();
  if (!audio_id) {
    return NextResponse.json({ error: 'audio_id requerido' }, { status: 400 });
  }

  const supabase = createServerSupabaseClient();

  const { error } = await supabase
    .from('favorites')
    .upsert(
      { user_id: auth.sub, audio_id },
      { onConflict: 'user_id,audio_id' }
    );

  if (error) {
    console.error('Favorite add error:', error);
    return NextResponse.json({ error: 'Error al guardar favorito' }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

export async function DELETE(request: NextRequest) {
  const auth = await getAuthFromRequest(request);
  if (!auth) return unauthorizedResponse();

  const { audio_id } = await request.json();
  if (!audio_id) {
    return NextResponse.json({ error: 'audio_id requerido' }, { status: 400 });
  }

  const supabase = createServerSupabaseClient();

  const { error } = await supabase
    .from('favorites')
    .delete()
    .eq('user_id', auth.sub)
    .eq('audio_id', audio_id);

  if (error) {
    console.error('Favorite delete error:', error);
    return NextResponse.json({ error: 'Error al eliminar favorito' }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
