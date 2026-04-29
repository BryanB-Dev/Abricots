import { redirect } from "next/navigation";
import { getAuthToken } from "@/lib/session";

export default async function Home() {
  const token = await getAuthToken();

  if (token) {
    redirect("/dashboard");
  }

  redirect("/auth/login");
}