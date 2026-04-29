export const AUTH_TOKEN_COOKIE = "abricot_token";

export const authCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  path: "/",
  secure: process.env.NODE_ENV === "production",
};

export function getBackendBaseUrl() {
  return process.env.NEXT_PUBLIC_BACKEND_URL || "http://127.0.0.1:8000";
}
