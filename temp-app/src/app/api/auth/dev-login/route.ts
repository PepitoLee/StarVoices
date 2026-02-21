import { NextRequest, NextResponse } from 'next/server';
import { createToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  const host = request.headers.get('host') || '';
  if (!host.includes('localhost') && !host.includes('127.0.0.1')) {
    return NextResponse.json({ error: 'No disponible' }, { status: 403 });
  }

  if (process.env.NODE_ENV !== 'development') {
    return NextResponse.json({ error: 'Solo desarrollo' }, { status: 403 });
  }

  const token = await createToken({
    sub: 'dev_user_001',
    family_id: 'dev_family_001',
    first_name: 'Usuario',
    last_name: 'Demo',
    email: 'demo@example.com',
    code: 'P-DEV00001',
    role: 'parent',
    mini_app: process.env.MINI_APP_ID || 'starbiz_voice',
  });

  return NextResponse.json({
    token,
    user: {
      id: 'dev_user_001',
      firstName: 'Usuario',
      lastName: 'Demo',
      email: 'demo@example.com',
      code: 'P-DEV00001',
      familyId: 'dev_family_001',
    },
  });
}
