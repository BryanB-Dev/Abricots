import { requireAuth } from "@/lib/session";
import { getBackendBaseUrl } from "@/lib/auth";
import DashboardView from "@/components/DashboardView";

export default async function DashboardPage() {
  const token = await requireAuth();
  const backendBaseUrl = getBackendBaseUrl();

  const [profileResponse, tasksResponse] = await Promise.all([
    fetch(`${backendBaseUrl}/auth/profile`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    }),
    fetch(`${backendBaseUrl}/dashboard/assigned-tasks`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: 'no-store',
    }),
  ]);

  const profilePayload = await profileResponse.json();
  const tasksPayload = await tasksResponse.json();
  const user = profilePayload?.data?.user;
  const tasks = tasksPayload?.data?.tasks ?? [];
  return <DashboardView user={user} tasks={tasks} />;
}
