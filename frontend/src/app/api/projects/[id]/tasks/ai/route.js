import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { AUTH_TOKEN_COOKIE, getBackendBaseUrl } from '@/lib/auth';

export async function POST(request, { params }) {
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

    const resolvedParams = await params;
    const projectId = resolvedParams?.id;

    if (!projectId) {
      return NextResponse.json(
        {
          success: false,
          message: 'ID du projet manquant',
          error: 'INVALID_REQUEST',
        },
        { status: 400 }
      );
    }

    const payload = await request.json();
    const response = await fetch(`${getBackendBaseUrl()}/projects/${projectId}/tasks/ai`, {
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
        message: 'Erreur lors de la création des tâches IA',
        error: error instanceof Error ? error.message : 'AI_TASK_CREATION_FAILED',
      },
      { status: 500 }
    );
  }
}
