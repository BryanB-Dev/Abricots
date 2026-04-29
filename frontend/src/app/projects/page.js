import Link from "next/link";
import { requireAuth } from "@/lib/session";
import { getBackendBaseUrl } from "@/lib/auth";
import Footer from "@/components/Footer";
import Avatar from "@/components/Avatar";
import Tag from "@/components/Tag";
import ProgressBar from "@/components/ProgressBar";

function getInitials(name, email) {
  const safeName = (name || "").trim();
  if (safeName) {
    const initials = safeName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("");

    if (initials) {
      return initials;
    }
  }

  const safeEmail = (email || "").trim();
  return safeEmail.slice(0, 2).toUpperCase() || "AD";
}

function getProgress(project) {
  const tasks = project?.tasks || [];
  const total = project?._count?.tasks ?? tasks.length ?? 0;
  const completed = tasks.filter((task) => task.status === "DONE").length;

  if (!total) {
    return { progress: 0, completed: 0, total: 0 };
  }

  return {
    progress: Math.round((completed / total) * 100),
    completed,
    total,
  };
}

function getTeamMembers(project) {
  const owner = project?.owner
    ? {
        initials: getInitials(project.owner.name, project.owner.email),
        variant: "light",
      }
    : null;

  const members = (project?.members || []).map((member) => ({
    initials: getInitials(member?.user?.name, member?.user?.email),
    variant: "default",
  }));

  return owner ? [owner, ...members] : members;
}

function ProjectCard({ project }) {
  const { progress, completed, total } = getProgress(project);
  const teamMembers = getTeamMembers(project);
  const visibleMembers = teamMembers.slice(0, 3);
  const extraMembers = Math.max(teamMembers.length - visibleMembers.length, 0);
  const owner = project?.owner;
  const ownerLabel = owner?.id ? (project?.userRole === "OWNER" ? "Propriétaire" : project?.userRole === "ADMIN" ? "Admin" : "Contributeur") : "Propriétaire";

  return (
    <article className="flex h-[351px] w-full max-w-[380px] flex-col justify-between rounded-[10px] border border-[#E5E7EB] bg-white p-[30px]">
      <div className="space-y-[8px]">
        <h3 className="text-[18px] leading-[25px] font-manrope font-semibold text-[#1F1F1F]">
          {project?.name || "Nom du projet"}
        </h3>
        <p className="line-clamp-2 text-[14px] leading-[17px] font-inter font-normal text-[#6B7280]">
          {project?.description || "Aucune description disponible."}
        </p>
      </div>

      <div className="space-y-[8px]">
        <ProgressBar
          progress={progress}
          label="Progression"
          color="orange"
          className="mt-[4px]"
        />
        <div className="flex items-center justify-between text-[10px] leading-[12px] font-inter font-normal text-[#6B7280]">
          <span>{completed}/{total} tâches terminées</span>
          <span>{project?._count?.tasks ?? 0} tâches</span>
        </div>
      </div>

      <div className="space-y-[15px]">
        <div className="flex items-center gap-[8px] text-[10px] leading-[12px] font-inter font-normal text-[#6B7280]">
          <span>👥</span>
          <span>Équipe ({teamMembers.length})</span>
        </div>

        <div className="flex items-center gap-[5px]">
          {visibleMembers.map((member, index) => (
            <Avatar
              key={`${member.initials}-${index}`}
              initials={member.initials}
              size="sm"
              variant={member.variant}
              className={index > 0 ? "-ml-[8px] border border-white" : ""}
            />
          ))}

          {extraMembers > 0 && (
            <Avatar
              initials={`+${extraMembers}`}
              size="sm"
              variant="default"
              className="-ml-[8px] border border-white"
            />
          )}

          {teamMembers.length === 0 && (
            <>
              <Avatar initials="AD" size="sm" variant="light" />
              <Avatar initials="BD" size="sm" variant="default" className="-ml-[8px] border border-white" />
              <Avatar initials="CV" size="sm" variant="default" className="-ml-[8px] border border-white" />
            </>
          )}

          <Tag label={ownerLabel} variant="brand" className="ml-[4px]" />
        </div>
      </div>
    </article>
  );
}

export default async function ProjectsPage() {
  const token = await requireAuth();
  const backendBaseUrl = getBackendBaseUrl();

  const response = await fetch(`${backendBaseUrl}/projects`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  const payload = await response.json();
  const projects = payload?.data?.projects ?? [];

  const projectDetails = await Promise.all(
    projects.map(async (project) => {
      try {
        const detailResponse = await fetch(`${backendBaseUrl}/projects/${project.id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        if (!detailResponse.ok) {
          return project;
        }

        const detailPayload = await detailResponse.json();
        return detailPayload?.data?.project || project;
      } catch {
        return project;
      }
    })
  );

  return (
    <section className="flex min-h-screen flex-col bg-[#F9FAFB]">
      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col items-center px-[24px] pt-[170px] pb-[60px] md:px-[40px] lg:px-[60px]">
        <div className="w-full max-w-[1166px]">
        <div className="mb-[41px] flex items-end justify-between gap-[40px]">
          <div className="flex flex-col gap-[14px]">
            <h1 className="text-[24px] leading-[33px] font-manrope font-semibold text-[#1F1F1F]">Mes projets</h1>
            <p className="text-[18px] leading-[22px] font-inter font-normal text-black">Gérez vos projets</p>
          </div>

          <button type="button" className="flex h-[50px] w-[181px] items-center justify-center rounded-[10px] bg-[#1F1F1F] text-[16px] leading-[19px] font-inter font-normal text-white">
            + Créer un projet
          </button>
        </div>

        {projectDetails.length > 0 ? (
          <div className="grid gap-[14px] md:grid-cols-2 xl:grid-cols-[repeat(3,380px)] xl:justify-between">
            {projectDetails.map((project) => (
              <Link key={project.id} href={`/projects/${project.id}`} className="block">
                <ProjectCard project={project} />
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-[10px] border border-dashed border-[#E5E7EB] bg-white px-6 py-12 text-[14px] text-[#6B7280]">
            Aucun projet disponible.
          </div>
        )}
        </div>
      </main>

      <Footer />
    </section>
  );
}
