import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAuth } from "@/lib/session";
import { getBackendBaseUrl } from "@/lib/auth";
import Footer from "@/components/Footer";
import Avatar from "@/components/Avatar";
import Tag from "@/components/Tag";
import ProjectTaskCard from "@/components/ProjectTaskCard";
import ProjectCreateTaskModal from "@/components/ProjectCreateTaskModal";
import ProjectCreateTaskIAModal from "@/components/ProjectCreateTaskIAModal";
import ProjectEditProjectModal from "@/components/ProjectEditProjectModal";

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

function formatDate(value) {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
  }).format(new Date(value));
}

function BackIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
      <path d="M9.75 11.25L5.25 7.5L9.75 3.75" stroke="#1F1F1F" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="1.5" y="2.5" width="11" height="10" rx="1.5" stroke="#1F1F1F" strokeWidth="1.1" />
      <path d="M4 1.5V3.5" stroke="#1F1F1F" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M10 1.5V3.5" stroke="#1F1F1F" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

function DropdownIcon() {
  return (
    <svg width="16" height="8" viewBox="0 0 16 8" fill="none" aria-hidden="true">
      <path d="M2 2L8 6L14 2" stroke="#6B7280" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <circle cx="6.25" cy="6.25" r="4.75" stroke="#6B7280" strokeWidth="1.25" />
      <path d="M9.75 9.75L12.5 12.5" stroke="#6B7280" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg width="16" height="8" viewBox="0 0 16 8" fill="none" aria-hidden="true">
      <path d="M2 2L8 6L14 2" stroke="#0F0F0F" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path
        d="M9 1.75L10.97 7.03L16.25 9L10.97 10.97L9 16.25L7.03 10.97L1.75 9L7.03 7.03L9 1.75Z"
        fill="currentColor"
      />
    </svg>
  );
}

function ContributorStrip({ project }) {
  const owner = project?.owner;
  const members = (project?.members || []).map((member) => member?.user).filter(Boolean);
  const people = owner ? [owner, ...members] : members;
  const visiblePeople = people.slice(0, 3);
  const remaining = Math.max(people.length - visiblePeople.length, 0);

  return (
    <div className="flex items-center justify-between gap-[24px] rounded-[10px] bg-[#F3F4F6] px-[50px] py-[20px]">
      <div className="flex items-center gap-[8px] text-[18px] leading-[25px] font-manrope font-semibold text-[#1F1F1F]">
        <span>Contributeurs</span>
        <span className="text-[16px] leading-[19px] font-inter font-normal text-[#6B7280]">{people.length} personnes</span>
      </div>

      <div className="flex items-center gap-[8px] overflow-hidden">
        {visiblePeople.map((person, index) => (
          <div key={person.id || `${person.email}-${index}`} className="flex items-center gap-[5px]">
            <Avatar
              initials={getInitials(person.name, person.email)}
              size="sm"
              variant={index === 0 ? "light" : "default"}
              className={index > 0 ? "-ml-[8px] border border-white" : ""}
            />
            <Tag
              label={index === 0 ? "Propriétaire" : person.name || person.email || "Membre"}
              variant={index === 0 ? "brand" : "grey"}
            />
          </div>
        ))}

        {remaining > 0 && <Tag label={`+${remaining}`} variant="grey" />}
      </div>
    </div>
  );
}

function ProjectTabs() {
  return (
    <div className="flex items-center gap-[10px]">
      <button type="button" className="flex h-[45px] items-center justify-center gap-[10px] rounded-[8px] bg-[#FFE8D9] px-[16px] py-[14px] text-[#D3590B]">
        <span className="text-[14px] leading-[17px] font-inter font-normal">Liste</span>
      </button>
      <button type="button" className="flex h-[45px] items-center justify-center gap-[10px] rounded-[8px] bg-white px-[16px] py-[14px] text-[#D3590B]">
        <span className="text-[14px] leading-[17px] font-inter font-normal">Calendrier</span>
      </button>
    </div>
  );
}

function FiltersBar() {
  return (
    <div className="flex flex-wrap items-center gap-[16px]">
      <button type="button" className="flex h-[63px] w-[152px] items-center justify-between rounded-[8px] border border-[#E5E7EB] bg-white px-[32px] py-[23px] text-[14px] leading-[17px] font-inter font-normal text-[#6B7280]">
        <span>Statut</span>
        <DropdownIcon />
      </button>

      <div className="flex h-[63px] w-[283px] items-center justify-between rounded-[8px] border border-[#E5E7EB] bg-white px-[32px] py-[23px] text-[14px] leading-[17px] font-inter font-normal text-[#6B7280]">
        <span>Rechercher une tâche</span>
        <SearchIcon />
      </div>
    </div>
  );
}

export default async function ProjectDetailPage({ params }) {
  const token = await requireAuth();
  const backendBaseUrl = getBackendBaseUrl();
  const resolvedParams = await params;
  const projectId = resolvedParams?.id;

  const response = await fetch(`${backendBaseUrl}/projects/${projectId}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    notFound();
  }

  const payload = await response.json();
  const project = payload?.data?.project;

  if (!project) {
    notFound();
  }

  const tasksResponse = await fetch(`${backendBaseUrl}/projects/${projectId}/tasks`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: "no-store",
  });

  const tasksPayload = tasksResponse.ok ? await tasksResponse.json() : null;
  const tasks = tasksPayload?.data?.tasks || project?.tasks || [];
  const projectDescription = project?.description || "Aucune description disponible.";
  const userRole = project?.userRole;
  const canEditProject = userRole === "ADMIN";
  const canCreateTask = userRole === "ADMIN" || userRole === "CONTRIBUTOR";
  const projectMembers = [project?.owner, ...((project?.members || []).map((member) => member?.user))]
    .filter(Boolean)
    .filter((member, index, array) => array.findIndex((item) => item.id === member.id) === index);

  return (
    <section className="flex min-h-screen flex-col bg-[#F9FAFB]">
      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col px-[24px] pt-[90px] pb-[40px] md:px-[44px] lg:px-[112px]">
        <div className="mx-auto flex w-full max-w-[1215px] flex-1 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-[16px]">
          <div className="flex items-start gap-[16px]">
            <Link href="/projects" className="flex h-[57px] w-[57px] items-center justify-center rounded-[10px] border border-[#E5E7EB] bg-white">
              <BackIcon />
            </Link>

            <div className="flex flex-col gap-[14px]">
              <div className="flex flex-wrap items-center gap-[8px]">
                <h1 className="text-[24px] leading-[33px] font-manrope font-semibold text-[#1F1F1F]">{project.name}</h1>
                <ProjectEditProjectModal project={project} projectId={project.id} canEditProject={canEditProject} />
              </div>
              <p className="text-[18px] leading-[22px] font-inter font-normal text-[#6B7280]">{projectDescription}</p>
            </div>
          </div>

          <div className="flex items-center gap-[12px]">
            <ProjectCreateTaskModal
              projectId={project.id}
              members={projectMembers}
              canCreateTask={canCreateTask}
              backendBaseUrl={backendBaseUrl}
            />
            <ProjectCreateTaskIAModal
              projectId={project.id}
              canCreateTask={canCreateTask}
              backendBaseUrl={backendBaseUrl}
            />
          </div>
        </div>

        <div className="mt-[31px]">
          <ContributorStrip project={project} />
        </div>

        <section className="mt-[24px] flex flex-col gap-[24px] rounded-[10px] border border-[#E5E7EB] bg-white px-[59px] py-[40px]">
          <div className="flex flex-wrap items-center justify-between gap-[24px]">
            <div className="flex flex-col gap-[8px]">
              <h2 className="text-[18px] leading-[25px] font-manrope font-semibold text-[#1F1F1F]">Tâches</h2>
              <p className="text-[16px] leading-[19px] font-inter font-normal text-[#6B7280]">Par ordre de priorité</p>
            </div>

            <div className="flex flex-wrap items-center gap-[16px]">
              <ProjectTabs />
              <FiltersBar />
            </div>
          </div>

          <div className="flex flex-col gap-[10px]">
            {tasks.length > 0 ? (
              tasks.map((task, index) => (
                <ProjectTaskCard
                  key={task.id}
                  task={task}
                  projectName={project.name}
                  projectId={project.id}
                  members={projectMembers}
                  defaultOpen={index === 0}
                />
              ))
            ) : (
              <div className="rounded-[10px] border border-dashed border-[#E5E7EB] px-6 py-12 text-[14px] text-[#6B7280]">
                Aucune tâche dans ce projet.
              </div>
            )}
          </div>
        </section>
        </div>
      </main>

      <Footer />
    </section>
  );
}