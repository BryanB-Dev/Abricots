import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { AUTH_TOKEN_COOKIE, getBackendBaseUrl } from '@/lib/auth';

export async function PUT(request, { params }) {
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
    const taskId = resolvedParams?.taskId;

    if (!projectId || !taskId) {
      return NextResponse.json(
        {
          success: false,
          message: 'ID du projet ou de la tâche manquant',
          error: 'INVALID_REQUEST',
        },
        { status: 400 }
      );
    }

    const payload = await request.json();
    const response = await fetch(`${getBackendBaseUrl()}/projects/${projectId}/tasks/${taskId}`, {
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
        message: 'Erreur lors de la modification de la tâche',
        error: error instanceof Error ? error.message : 'TASK_UPDATE_FAILED',
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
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
    const taskId = resolvedParams?.taskId;

    if (!projectId || !taskId) {
      return NextResponse.json(
        {
          success: false,
          message: 'ID du projet ou de la tâche manquant',
          error: 'INVALID_REQUEST',
        },
        { status: 400 }
      );
    }

    const response = await fetch(`${getBackendBaseUrl()}/projects/${projectId}/tasks/${taskId}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (response.status === 204) {
      return NextResponse.json({ success: true }, { status: 200 });
    }

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: 'Erreur lors de la suppression de la tâche',
        error: error instanceof Error ? error.message : 'TASK_DELETE_FAILED',
      },
      { status: 500 }
    );
  }
}
