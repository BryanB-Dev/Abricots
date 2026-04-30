"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Modal from "react-modal";
import { toast } from "sonner";
import Input from "@/components/Input";
import Avatar from "@/components/Avatar";

function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M4 4L16 16" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M16 4L4 16" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round" />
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

export default function ProjectEditProjectModal({ project, projectId, canEditProject }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [title, setTitle] = useState(project?.name || "");
  const [description, setDescription] = useState(project?.description || "");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const members = useMemo(() => {
    const owner = project?.owner
      ? [{ id: project.owner.id, name: project.owner.name, email: project.owner.email, role: "Propriétaire" }]
      : [];
    const contributors = (project?.members || [])
      .map((member) => member?.user)
      .filter(Boolean)
      .map((user) => ({ id: user.id, name: user.name, email: user.email, role: "Contributeur" }));

    const combined = [...owner, ...contributors];
    const seen = new Set();
    return combined.filter((member) => {
      if (seen.has(member.id)) {
        return false;
      }
      seen.add(member.id);
      return true;
    });
  }, [project]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setTitle(project?.name || "");
    setDescription(project?.description || "");
    setIsDropdownOpen(false);
  }, [isOpen, project]);

  const isFormComplete = title.trim().length > 0 && description.trim().length > 0;

  const closeModal = () => {
    if (isSubmitting) {
      return;
    }

    setIsOpen(false);
  };

  // Fermer la modale avec Échap
  useEffect(() => {
    if (!isOpen || isSubmitting) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting]);

  // Fermer en cliquant sur l'overlay
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && !isSubmitting) {
      setIsOpen(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!isFormComplete) {
      toast.error("Veuillez compléter le titre et la description.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/projects/${projectId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: title,
          description,
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload?.message || "Impossible de modifier le projet.");
      }

      toast.success("Projet mis à jour avec succès.");
      setIsOpen(false);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible de modifier le projet.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => canEditProject && setIsOpen(true)}
        className="text-[14px] leading-[17px] font-inter font-normal text-[#D3590B] underline underline-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={!canEditProject}
      >
        Modifier
      </button>

      <Modal
        isOpen={isOpen}
        onRequestClose={closeModal}
        shouldCloseOnEsc
        shouldCloseOnOverlayClick
        ariaHideApp={false}
        overlayClassName="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4 py-6"
        style={{
          content: {
            inset: "auto",
            padding: 0,
            border: "none",
            background: "transparent",
            overflow: "visible",
          },
        }}
      >
        <div
          className="relative flex max-h-[calc(100vh-3rem)] flex-col overflow-y-auto rounded-[10px] bg-white px-[73px] py-[79px] shadow-[0_30px_80px_rgba(0,0,0,0.18)]"
          style={{ width: "598px", boxSizing: "border-box" }}
        >
            <button
              type="button"
              onClick={closeModal}
              className="absolute right-[24px] top-[24px] flex h-[28px] w-[28px] items-center justify-center text-[#6B7280]"
              aria-label="Fermer la modale"
            >
              <CloseIcon />
            </button>

            <div className="flex flex-col gap-[40px]">
              <h2 className="text-[24px] leading-[33px] font-manrope font-semibold text-[#1F1F1F]">
                Modifier un projet
              </h2>

              <form className="flex flex-col gap-[24px]" onSubmit={handleSubmit}>
                <Input
                  label="Titre"
                  required
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Input"
                  className="h-[53px]"
                />

                <div className="flex flex-col gap-[7px] w-full">
                  <label className="text-[14px] leading-[17px] font-inter font-normal text-black">
                    Description<span className="ml-1 text-red-500 font-bold">*</span>
                  </label>
                  <textarea
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="Input"
                    className="min-h-[53px] w-full resize-none rounded-[4px] border border-[#E5E7EB] bg-white px-[17px] py-[19px] text-[12px] font-inter text-[#6B7280] focus:border-[#D3590B] focus:outline-none focus:ring-1 focus:ring-[#D3590B]"
                  />
                </div>

                <div className="flex flex-col gap-[7px] w-full">
                  <label className="text-[14px] leading-[17px] font-inter font-normal text-black">Contributeurs</label>
                  <button
                    type="button"
                    onClick={() => setIsDropdownOpen((value) => !value)}
                    className="flex min-h-[53px] items-center justify-between gap-[12px] rounded-[4px] border border-[#E5E7EB] bg-white px-[17px] py-[19px] text-left"
                  >
                    <span className="text-[12px] leading-[15px] font-inter font-normal text-[#6B7280]">
                      {members.length > 0 ? `${members.length} collaborateurs` : "Aucun collaborateur"}
                    </span>
                    <ChevronIcon />
                  </button>

                  {isDropdownOpen && (
                    <div className="rounded-[4px] border border-[#E5E7EB] bg-white p-[16px] shadow-[0_12px_30px_rgba(0,0,0,0.08)]">
                      <div className="max-h-[220px] overflow-y-auto space-y-[8px]">
                        {members.length > 0 ? (
                          members.map((member) => (
                            <div
                              key={member.id}
                              className="flex items-center justify-between rounded-[8px] px-[12px] py-[10px]"
                            >
                              <div className="flex items-center gap-[10px]">
                                <Avatar initials={getInitials(member.name, member.email)} size="sm" variant={member.role === "Propriétaire" ? "light" : "default"} />
                                <div className="flex flex-col">
                                  <span className="text-[12px] leading-[15px] font-inter font-normal text-[#1F1F1F]">
                                    {member.name || "Utilisateur"}
                                  </span>
                                  <span className="text-[10px] leading-[12px] font-inter font-normal text-[#6B7280]">
                                    {member.role}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))
                        ) : (
                          <p className="text-[12px] leading-[15px] font-inter text-[#6B7280]">
                            Aucun collaborateur.
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-[8px]">
                  <button
                    type="submit"
                    disabled={isSubmitting || !isFormComplete}
                    className={`flex h-[50px] w-[181px] items-center justify-center rounded-[10px] px-[24px] text-[16px] leading-[19px] font-inter font-normal whitespace-nowrap transition-colors ${
                      isFormComplete
                        ? "bg-[#D3590B] text-white"
                        : "bg-[#E5E7EB] text-[#9CA3AF]"
                    }`}
                  >
                    Enregistrer
                  </button>
                </div>
              </form>
            </div>
        </div>
      </Modal>
    </>
  );
}
