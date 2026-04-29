import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { AUTH_TOKEN_COOKIE, getBackendBaseUrl } from '@/lib/auth';

export async function PUT(request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_TOKEN_COOKIE)?.value;

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: 'Utilisateur non authentifie',
          error: 'UNAUTHORIZED',
        },
        { status: 401 }
      );
    }

    const payload = await request.json();
    const response = await fetch(`${getBackendBaseUrl()}/auth/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: 'Erreur lors de la mise a jour du profil',
        error: error instanceof Error ? error.message : 'AUTH_PROFILE_UPDATE_FAILED',
      },
      { status: 500 }
    );
  }
}
