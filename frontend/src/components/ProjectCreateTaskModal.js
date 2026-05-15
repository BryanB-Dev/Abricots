"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Modal from "react-modal";
import { toast } from "sonner";
import Input from "@/components/Input";
import Tag from "@/components/Tag";
import Avatar from "@/components/Avatar";

const statusOptions = [
  { label: "À faire", value: "TODO", variant: "red" },
  { label: "En cours", value: "IN_PROGRESS", variant: "orange" },
  { label: "Terminée", value: "DONE", variant: "green" },
];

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

function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M4 4L16 16" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M16 4L4 16" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="1.5" y="2.5" width="13" height="12" rx="1.5" stroke="#6B7280" strokeWidth="1.1" />
      <path d="M4.5 1.5V4" stroke="#6B7280" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M11.5 1.5V4" stroke="#6B7280" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M1.75 5.5H14.25" stroke="#6B7280" strokeWidth="1.1" strokeLinecap="round" />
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

export default function ProjectCreateTaskModal({
  projectId,
  members = [],
  canCreateTask = true,
  backendBaseUrl,
}) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("TODO");
  const [selectedAssigneeIds, setSelectedAssigneeIds] = useState([]);

  const assigneeOptions = useMemo(() => {
    const seen = new Set();

    return members
      .filter((member) => member?.id && !seen.has(member.id) && seen.add(member.id))
      .map((member) => ({
        id: member.id,
        name: member.name || member.email || "Utilisateur",
        email: member.email || "",
        initials: getInitials(member.name, member.email),
      }));
  }, [members]);

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setDueDate("");
    setSelectedStatus("TODO");
    setSelectedAssigneeIds([]);
    setFormError("");
  };

  const openModal = () => {
    if (!canCreateTask) {
      return;
    }

    setIsOpen(true);
  };

  const closeModal = () => {
    if (isSubmitting) {
      return;
    }

    setIsOpen(false);
    resetForm();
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
      resetForm();
    }
  };

  // Focus initial sur le titre lorsque la modale s'ouvre
  useEffect(() => {
    if (isOpen) {
      const el = document.getElementById('create-task-title');
      if (el && typeof el.focus === 'function') {
        setTimeout(() => el.focus(), 50);
      }
    }
  }, [isOpen]);

  const toggleAssignee = (id) => {
    setSelectedAssigneeIds((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id]
    );
  };

  const isFormComplete = () => {
    return (
      title.trim().length > 0 &&
      description.trim().length > 0 &&
      dueDate.trim().length > 0 &&
      selectedAssigneeIds.length > 0 &&
      selectedStatus !== ""
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!isFormComplete()) {
      toast.error("Veuillez compléter tous les champs obligatoires.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/projects/${projectId}/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          description,
          dueDate: new Date(dueDate).toISOString(),
          assigneeIds: selectedAssigneeIds,
          status: selectedStatus,
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        const message = payload?.message || "Impossible de créer la tâche.";
        throw new Error(message);
      }

      closeModal();
      toast.success("Tâche créée avec succès.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible de créer la tâche.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button
        onClick={openModal}
        type="button"
        disabled={!canCreateTask}
        className="flex h-[50px] w-[181px] items-center justify-start rounded-[10px] bg-[#1F1F1F] px-[24px] text-[16px] leading-[19px] font-inter font-normal text-white whitespace-nowrap disabled:bg-[#E5E7EB] disabled:text-[#9CA3AF]"
      >
        Créer une tâche
      </button>

      <Modal
        isOpen={isOpen}
        onRequestClose={closeModal}
        shouldCloseOnEsc
        shouldCloseOnOverlayClick
        ariaHideApp={false}
        contentLabel="Créer une tâche"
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
              <h2 id="create-task-title" className="text-[24px] leading-[33px] font-manrope font-semibold text-[#1F1F1F]">
                Créer une tâche
              </h2>

              <form className="flex flex-col gap-[24px]" onSubmit={handleSubmit}>
                <Input
                  id="create-task-title"
                  label="Titre"
                  required
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Nom de la tâche"
                  className="h-[53px]"
                />

                <div className="flex flex-col gap-[7px] w-full">
                  <label className="text-[14px] leading-[17px] font-inter font-normal text-black">
                    Description<span className="ml-1 text-red-500 font-bold">*</span>
                  </label>
                  <textarea
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="Description de la tâche"
                    className="min-h-[53px] w-full resize-none rounded-[4px] border border-[#E5E7EB] bg-white px-[17px] py-[19px] text-[12px] font-inter text-[#6B7280] focus:border-[#D3590B] focus:outline-none focus:ring-1 focus:ring-[#D3590B]"
                  />
                </div>

                <Input
                  label="Échéance"
                  required
                  type="date"
                  value={dueDate}
                  onChange={(event) => setDueDate(event.target.value)}
                  className="h-[53px] pr-[54px]"
                  icon={<CalendarIcon />}
                />

                <div className="flex flex-col gap-[7px] w-full">
                  <label className="text-[14px] leading-[17px] font-inter font-normal text-black">Assigné à :</label>
                  <div className="flex min-h-[53px] flex-wrap items-center gap-[8px] rounded-[4px] border border-[#E5E7EB] bg-white px-[17px] py-[12px]">
                    {assigneeOptions.length > 0 ? (
                      assigneeOptions.map((member) => {
                        const isSelected = selectedAssigneeIds.includes(member.id);

                        return (
                          <button
                            key={member.id}
                            type="button"
                            onClick={() => toggleAssignee(member.id)}
                            aria-pressed={isSelected}
                            aria-label={`${isSelected ? 'Retirer' : 'Assigner'} ${member.name}`}
                            className={`flex items-center gap-[6px] rounded-full border px-[10px] py-[4px] transition-colors ${
                              isSelected ? "border-[#D3590B] bg-[#FFE8D9]" : "border-transparent bg-transparent"
                            }`}
                          >
                            <Avatar initials={member.initials} size="sm" variant={isSelected ? "light" : "default"} />
                            <span className="text-[12px] leading-[15px] font-inter font-normal text-[#6B7280]">
                              {member.name}
                            </span>
                          </button>
                        );
                      })
                    ) : (
                      <span className="text-[12px] leading-[15px] font-inter font-normal text-[#6B7280]">
                        Aucun collaborateur disponible.
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-col gap-[16px]">
                  <label className="text-[14px] leading-[17px] font-inter font-normal text-black">Statut :</label>
                  <div className="flex flex-wrap items-center gap-[8px]">
                    {statusOptions.map((status) => (
                      <button
                        key={status.value}
                        type="button"
                        onClick={() => setSelectedStatus(status.value)}
                        aria-pressed={selectedStatus === status.value}
                        aria-label={`Statut ${status.label}`}
                        className="rounded-full"
                      >
                        <Tag
                          label={status.label}
                          variant={status.variant}
                          className={selectedStatus === status.value ? "ring-2 ring-[#D3590B] ring-offset-2" : ""}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-[8px]">
                  <button
                    type="submit"
                    disabled={isSubmitting || !isFormComplete()}
                    className={`flex h-[50px] w-[244px] items-center justify-center rounded-[10px] px-[24px] text-[16px] leading-[19px] font-inter font-normal whitespace-nowrap transition-colors ${
                      isFormComplete()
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