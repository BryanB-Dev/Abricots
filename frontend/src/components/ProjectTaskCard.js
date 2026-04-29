"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Avatar from "@/components/Avatar";
import Tag from "@/components/Tag";
import ProjectEditTaskModal from "@/components/ProjectEditTaskModal";

function formatDate(value) {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
  }).format(new Date(value));
}

function formatCommentDate(value) {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  })
    .format(new Date(value))
    .replace(".", "");
}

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

function getStatusLabel(status) {
  switch (status) {
    case "DONE":
      return { label: "Terminée", variant: "green" };
    case "IN_PROGRESS":
      return { label: "En cours", variant: "orange" };
    case "TODO":
    default:
      return { label: "À faire", variant: "red" };
  }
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

function CommentIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
      <path d="M2.5 3.5H12.5V10.5H7.2L4.5 13V10.5H2.5V3.5Z" fill="#6B7280" />
    </svg>
  );
}

function ChevronIcon({ isOpen }) {
  return (
    <svg
      width="16"
      height="8"
      viewBox="0 0 16 8"
      fill="none"
      aria-hidden="true"
      className={isOpen ? "rotate-180 transition-transform" : "transition-transform"}
    >
      <path d="M2 2L8 6L14 2" stroke="#0F0F0F" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
      <circle cx="7.5" cy="3.5" r="1" fill="#6B7280" />
      <circle cx="7.5" cy="7.5" r="1" fill="#6B7280" />
      <circle cx="7.5" cy="11.5" r="1" fill="#6B7280" />
    </svg>
  );
}

export default function ProjectTaskCard({ task, projectName, projectId, members = [], defaultOpen = false }) {
  const router = useRouter();
  const [isCommentsOpen, setIsCommentsOpen] = useState(defaultOpen);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const status = getStatusLabel(task.status);
  const assignees = (task?.assignees || [])
    .map((assignment) => assignment?.user)
    .filter(Boolean)
    .map((user) => ({
      id: user.id,
      name: user.name,
      email: user.email,
      initials: getInitials(user.name, user.email),
    }));

  const comments = task?.comments || [];
  const dueDate = formatDate(task.dueDate);

  const handleDeleteTask = async () => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cette tâche ?")) {
      return;
    }

    try {
      const response = await fetch(`/api/projects/${projectId}/tasks/${task.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Impossible de supprimer la tâche.");
      }

      toast.success("Tâche supprimée.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible de supprimer la tâche.");
    }
  };

  return (
    <>
      <article className="box-border flex flex-col gap-[24px] rounded-[10px] border border-[#E5E7EB] bg-white px-[40px] py-[25px]">
      <div className="flex items-start justify-between gap-[24px]">
        <div className="min-w-0 flex-1 space-y-[7px]">
          <div className="flex flex-wrap items-center gap-[8px]">
            <h3 className="text-[18px] leading-[25px] font-manrope font-semibold text-[#1F1F1F]">
              {task.title}
            </h3>
            <Tag label={status.label} variant={status.variant} />
          </div>

          <p className="text-[14px] leading-[17px] font-inter font-normal text-[#6B7280]">
            {task.description || "Aucune description disponible."}
          </p>
        </div>

        <div className="relative">
          <button
            type="button"
            className="flex h-[34px] w-[34px] items-center justify-center rounded-[8px] border border-[#E5E7EB] bg-white text-[#6B7280]"
            onClick={() => setIsMenuOpen((value) => !value)}
            aria-label="Ouvrir le menu"
            aria-expanded={isMenuOpen}
          >
            <MenuIcon />
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 top-full z-50 mt-1 w-[160px] rounded-[8px] border border-[#E5E7EB] bg-white shadow-lg">
              <button
                type="button"
                onClick={() => {
                  setIsEditModalOpen(true);
                  setIsMenuOpen(false);
                }}
                className="flex w-full items-center gap-[8px] px-[16px] py-[12px] text-[14px] leading-[17px] font-inter font-normal text-[#1F1F1F] hover:bg-[#F9FAFB]"
              >
                <span>Modifier</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  handleDeleteTask();
                  setIsMenuOpen(false);
                }}
                className="flex w-full items-center gap-[8px] px-[16px] py-[12px] text-[14px] leading-[17px] font-inter font-normal text-[#EF4444] hover:bg-[#FFF5F5]"
              >
                <span>Supprimer</span>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="space-y-[15px]">
        <div className="flex flex-wrap items-center gap-[8px] text-[12px] leading-[15px] font-inter font-normal text-[#6B7280]">
          <span>Échéance :</span>
          <div className="flex items-center gap-[4px] text-[#1F1F1F]">
            <CalendarIcon />
            <span>{dueDate}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-[8px] text-[12px] leading-[15px] font-inter font-normal text-[#6B7280]">
          <span>Assigné à :</span>
          {assignees.length > 0 ? (
            assignees.map((assignee, index) => (
              <div key={assignee.id || `${assignee.initials}-${index}`} className="flex items-center gap-[4px]">
                <Avatar initials={assignee.initials} size="sm" variant={index === 0 ? "light" : "default"} />
                <Tag label={assignee.name || assignee.email || "Utilisateur"} variant="grey" />
              </div>
            ))
          ) : (
            <Tag label="Aucun assigné" variant="grey" />
          )}
        </div>
      </div>

      <div className="border-t border-[#E5E7EB] pt-[17px]">
        <button
          type="button"
          className="flex w-full items-center justify-between gap-[24px] text-left text-[14px] leading-[17px] font-inter font-normal text-[#1F1F1F]"
          onClick={() => setIsCommentsOpen((value) => !value)}
          aria-expanded={isCommentsOpen}
        >
          <span>Commentaires ({comments.length})</span>
          <ChevronIcon isOpen={isCommentsOpen} />
        </button>

        {isCommentsOpen && (
          <div className="mt-[16px] space-y-[16px]">
            {comments.length > 0 ? (
              comments.map((comment) => {
                const authorName = comment.author?.name || comment.author?.email || "Utilisateur";
                const authorEmail = comment.author?.email || authorName;

                return (
                  <div key={comment.id} className="flex items-start gap-[14px]">
                    <Avatar initials={getInitials(authorName, authorEmail)} size="sm" variant="default" />
                    <div className="flex-1 rounded-[10px] bg-[#F3F4F6] px-[14px] py-[18px]">
                      <div className="flex items-center justify-between gap-[12px]">
                        <p className="text-[14px] leading-[17px] font-inter font-normal text-black">{authorName}</p>
                        <p className="text-[10px] leading-[12px] font-inter font-normal text-[#6B7280]">
                          {formatCommentDate(comment.createdAt)}
                        </p>
                      </div>
                      <p className="mt-[18px] text-[10px] leading-[12px] font-inter font-normal text-black">
                        {comment.content}
                      </p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="rounded-[10px] bg-[#F3F4F6] px-[14px] py-[18px] text-[14px] text-[#6B7280]">
                Aucun commentaire pour cette tâche.
              </div>
            )}

            <div className="flex items-start gap-[14px]">
              <Avatar initials="AD" size="sm" variant="light" />
              <div className="flex-1 rounded-[10px] bg-[#F9FAFB] px-[14px] py-[18px] text-[10px] leading-[12px] font-inter font-normal text-black">
                Ajouter un commentaire...
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                className="flex h-[50px] w-[209px] items-center justify-center rounded-[10px] bg-[#E5E7EB] px-[74px] text-[16px] leading-[19px] font-inter font-normal text-[#9CA3AF]"
                disabled
              >
                Envoyer
              </button>
            </div>
          </div>
        )}
      </div>

      <p className="text-[12px] leading-[15px] font-inter font-normal text-[#6B7280]">Projet : {projectName}</p>
    </article>

    <ProjectEditTaskModal
      isOpen={isEditModalOpen}
      onClose={() => setIsEditModalOpen(false)}
      task={task}
      projectId={projectId}
      members={members}
    />
  </>
  );
}