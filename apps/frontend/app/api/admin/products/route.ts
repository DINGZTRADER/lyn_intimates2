import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { fetchWithTimeout, getServerApiBaseUrl } from '../../../../lib/api-runtime';

export async function POST(request: Request) {
  const token = cookies().get('admin_token')?.value;

  if (!token) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const response = await fetchWithTimeout(`${getServerApiBaseUrl()}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    if ([401, 403].includes(response.status)) {
      cookies().delete('admin_token');
    }

    const payload = await response.json();
    return NextResponse.json(payload, { status: response.status });
  } catch {
    return NextResponse.json(
      { message: 'Unable to reach the product service right now.' },
      { status: 503 },
    );
  }
}
