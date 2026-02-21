import { NextRequest, NextResponse } from 'next/server';
import { createToken } from '@/lib/auth';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const HUB_CENTRAL_API = process.env.HUB_CENTRAL_API_URL;
const MINI_APP_ID = process.env.MINI_APP_ID || 'starbiz_voice';

export async function POST(request: NextRequest) {
  try {
    const { code } = await request.json();

    if (!code) {
      return NextResponse.json({ error: 'Codigo requerido' }, { status: 400 });
    }

    const hubResponse = await fetch(`${HUB_CENTRAL_API}/auth/mini-app-exchange`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Mini-App-Id': MINI_APP_ID,
      },
      body: JSON.stringify({ code }),
    });

    if (!hubResponse.ok) {
      const errorData = await hubResponse.json().catch(() => ({}));
      return NextResponse.json(
        { error: errorData.message || 'Codigo invalido o expirado' },
        { status: 401 }
      );
    }

    const hubData = await hubResponse.json();

    const userData = {
      id: hubData.user.id,
      family_id: hubData.user.familyId,
      first_name: hubData.user.firstName,
      last_name: hubData.user.lastName,
      email: hubData.user.email || null,
      code: hubData.user.code,
      role: hubData.user.role,
    };

    // Validar codigo P- para audiencia parent
    if (!userData.code?.startsWith('P-')) {
      return NextResponse.json(
        { error: 'Este codigo no es valido para esta aplicacion' },
        { status: 403 }
      );
    }

    const token = await createToken({
      sub: userData.id,
      family_id: userData.family_id,
      first_name: userData.first_name,
      last_name: userData.last_name,
      email: userData.email,
      code: userData.code,
      role: userData.role,
      mini_app: MINI_APP_ID,
    });

    return NextResponse.json({
      token,
      user: {
        id: userData.id,
        firstName: userData.first_name,
        lastName: userData.last_name,
        email: userData.email,
        code: userData.code,
        familyId: userData.family_id,
      },
    });
  } catch (error) {
    console.error('Auth exchange error:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
