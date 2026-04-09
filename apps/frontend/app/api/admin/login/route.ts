import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { fetchWithTimeout, getServerApiBaseUrl } from '../../../../lib/api-runtime';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const response = await fetchWithTimeout(`${getServerApiBaseUrl()}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
    const payload = await response.json();

    if (!response.ok) {
      return NextResponse.json(payload, { status: response.status });
    }

    cookies().set('admin_token', payload.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 8,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { message: 'Unable to reach the authentication service right now.' },
      { status: 503 },
    );
  }
}
