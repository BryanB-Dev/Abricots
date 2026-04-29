import { NextResponse } from "next/server";
import { AUTH_TOKEN_COOKIE, authCookieOptions, getBackendBaseUrl } from "@/lib/auth";

export async function POST(request) {
  try {
    const payload = await request.json();
    const response = await fetch(`${getBackendBaseUrl()}/auth/register`, {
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
        message: "Erreur lors de l'inscription",
        error: error instanceof Error ? error.message : "AUTH_REGISTER_FAILED",
      },
      { status: 500 }
    );
  }
}
