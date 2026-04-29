import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { AUTH_TOKEN_COOKIE, getBackendBaseUrl } from '@/lib/auth';

export async function POST(request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_TOKEN_COOKIE)?.value;

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: 'Utilisateur non authentifié',
          error: 'UNAUTHORIZED',
        },
        { status: 401 }
      );
    }

    const payload = await request.json();
    const response = await fetch(`${getBackendBaseUrl()}/projects`, {
      method: 'POST',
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
        message: 'Erreur lors de la création du projet',
        error: error instanceof Error ? error.message : 'PROJECT_CREATE_FAILED',
      },
      { status: 500 }
    );
  }
}
