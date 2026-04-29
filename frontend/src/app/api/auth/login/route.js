import { NextResponse } from "next/server";
import { AUTH_TOKEN_COOKIE, authCookieOptions, getBackendBaseUrl } from "@/lib/auth";

export async function POST(request) {
  try {
    const payload = await request.json();
    const response = await fetch(`${getBackendBaseUrl()}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }

    const nextResponse = NextResponse.json(data, { status: response.status });
    nextResponse.cookies.set(AUTH_TOKEN_COOKIE, data?.data?.token, authCookieOptions);

    return nextResponse;
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Erreur lors de la connexion",
        error: error instanceof Error ? error.message : "AUTH_LOGIN_FAILED",
      },
      { status: 500 }
    );
  }
}
