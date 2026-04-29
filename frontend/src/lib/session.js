import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AUTH_TOKEN_COOKIE } from "@/lib/auth";

export async function getAuthToken() {
  const cookieStore = await cookies();
  return cookieStore.get(AUTH_TOKEN_COOKIE)?.value;
}

export async function requireAuth() {
  const token = await getAuthToken();

  if (!token) {
    redirect("/auth/login");
  }

  return token;
}
