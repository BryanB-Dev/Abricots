"use client";

import { useEffect, useMemo, useState } from "react";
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

export default function ProjectEditTaskModal({
  isOpen,
  onClose,
  task,
  projectId,
  members = [],
}) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [title, setTitle] = useState(task?.title || "");
  const [description, setDescription] = useState(task?.description || "");
  const [dueDate, setDueDate] = useState(
    task?.dueDate ? new Date(task.dueDate).toISOString().split("T")[0] : ""
  );
  const [selectedStatus, setSelectedStatus] = useState(task?.status || "TODO");
  const [selectedAssigneeIds, setSelectedAssigneeIds] = useState(
    (task?.assignees || []).map((assignment) => assignment?.user?.id).filter(Boolean) || []
  );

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

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    setTitle(task?.title || "");
    setDescription(task?.description || "");
    setDueDate(task?.dueDate ? new Date(task.dueDate).toISOString().split("T")[0] : "");
    setSelectedStatus(task?.status || "TODO");
    setSelectedAssigneeIds(
      (task?.assignees || []).map((assignment) => assignment?.user?.id).filter(Boolean) || []
    );
    setFormError("");
  }, [isOpen, task]);

  // Fermer la modale avec Échap
  useEffect(() => {
    if (!isOpen || isSubmitting) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting, onClose]);

  // Fermer en cliquant sur l'overlay
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && !isSubmitting) {
      onClose();
    }
  };

  const closeModal = () => {
    setTitle(task?.title || "");
    setDescription(task?.description || "");
    setDueDate(task?.dueDate ? new Date(task.dueDate).toISOString().split("T")[0] : "");
    setSelectedStatus(task?.status || "TODO");
    setSelectedAssigneeIds((task?.assignees || []).map((assignment) => assignment?.user?.id).filter(Boolean) || []);
    setFormError("");
    onClose();
  };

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
      const response = await fetch(`/api/projects/${projectId}/tasks/${task.id}`, {
        method: "PUT",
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
        const message = payload?.message || "Impossible de modifier la tâche.";
        throw new Error(message);
      }

      closeModal();
      toast.success("Tâche modifiée avec succès.");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible de modifier la tâche.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onClose}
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
            Modifier
          </h2>

          <form className="flex flex-col gap-[24px]" onSubmit={handleSubmit}>
            <Input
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
  );
}
