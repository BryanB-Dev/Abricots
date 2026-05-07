"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Modal from "react-modal";
import { toast } from "sonner";

function CloseIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
      <path d="M1 1L14 14" stroke="#6B7280" strokeWidth="1.2" />
      <path d="M14 1L1 14" stroke="#6B7280" strokeWidth="1.2" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg width="21" height="21" viewBox="0 0 21 21" fill="none" aria-hidden="true">
      <path d="M9.11 0.8c.35-.75 1.43-.75 1.78 0l2.02 4.3c.1.22.27.39.49.49l4.3 2.02c.75.35.75 1.43 0 1.78l-4.3 2.02a1.12 1.12 0 0 0-.49.49l-2.02 4.3c-.35.75-1.43.75-1.78 0l-2.02-4.3a1.12 1.12 0 0 0-.49-.49L2.3 9.4c-.75-.35-.75-1.43 0-1.78l4.3-2.02c.22-.1.39-.27.49-.49L9.1.8z" fill="#FF8B42" />
    </svg>
  );
}

function IAActionIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#D3590B" />
      <path d="M11.58 8.57c.17-.37.67-.37.84 0l1.16 2.46c.06.12.15.21.27.27l2.46 1.16c.37.17.37.67 0 .84l-2.46 1.16c-.12.06-.21.15-.27.27l-1.16 2.46c-.17.37-.67.37-.84 0l-1.16-2.46a.62.62 0 0 0-.27-.27L7.7 13.3c-.37-.17-.37-.67 0-.84l2.46-1.16c.12-.06.21-.15.27-.27l1.16-2.46z" fill="#fff" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2.5 4h11M6 2.5h4M5 4v8m3-8v8m3-8v8M4.5 14h7a1 1 0 0 0 1-1V4h-9v9a1 1 0 0 0 1 1z" stroke="#9CA3AF" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M2.2 11.9l-.2 2 2-.2 7.1-7.1-1.8-1.8-7.1 7.1zM9.9 3.8l1.8 1.8 1.1-1.1a1.27 1.27 0 0 0 0-1.8l-.1-.1a1.27 1.27 0 0 0-1.8 0L9.8 3.7z" fill="#6B7280" />
    </svg>
  );
}

export default function ProjectCreateTaskIAModal({
  projectId,
  canCreateTask = true,
}) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [description, setDescription] = useState("");
  const [generatedTasks, setGeneratedTasks] = useState([]);

  const isBusy = isGenerating || isSaving;
  const hasGeneratedTasks = generatedTasks.length > 0;
  const canGenerate = useMemo(() => description.trim().length > 0 && !isBusy, [description, isBusy]);

  const resetForm = () => {
    setDescription("");
    setGeneratedTasks([]);
  };

  const openModal = () => {
    if (!canCreateTask) return;
    setIsOpen(true);
  };

  const closeModal = () => {
    if (isBusy) return;
    setIsOpen(false);
    resetForm();
  };

  useEffect(() => {
    if (!isOpen || isBusy) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") closeModal();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isBusy]);

  const resolveAssigneeIds = async (assigneeEmails) => {
    if (!Array.isArray(assigneeEmails) || assigneeEmails.length === 0) return [];

    const ids = [];
    for (const email of assigneeEmails) {
      try {
        const query = encodeURIComponent((email || "").trim());
        if (!query) continue;
        const res = await fetch(`/api/users/search?query=${query}`, { credentials: "include" });
        if (!res.ok) continue;
        const data = await res.json();
        if (Array.isArray(data) && data[0]?.id) ids.push(data[0].id);
        else if (Array.isArray(data?.users) && data.users[0]?.id) ids.push(data.users[0].id);
      } catch {
        // Ignore per-email lookup failures.
      }
    }
    return ids;
  };

  const handleGenerate = async () => {
    if (!projectId) {
      toast.error("ID du projet manquant.");
      return;
    }
    if (!description.trim()) {
      toast.error("Veuillez décrire les tâches que vous souhaitez ajouter.");
      return;
    }

    setIsGenerating(true);
    try {
      const aiRes = await fetch(`/api/projects/${projectId}/tasks/ai`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ description: description.trim() }),
      });

      if (!aiRes.ok) {
        const err = await aiRes.json().catch(() => ({}));
        throw new Error(err.message || "Erreur lors de la génération IA.");
      }

      const aiData = await aiRes.json();
      const tasks = Array.isArray(aiData?.generatedTasks) ? aiData.generatedTasks : [];
      if (tasks.length === 0) throw new Error("Aucune tâche générée.");

      setGeneratedTasks(tasks);
      if (aiData?.warning) toast.warning(aiData.warning);
      else toast.success("Tâches générées.");
    } catch (error) {
      toast.error(error?.message || "Une erreur s'est produite.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDeleteTask = (index) => {
    setGeneratedTasks((prev) => prev.filter((_, i) => i !== index));
  };

  const handleEditTask = (index) => {
    const current = generatedTasks[index];
    if (!current) return;

    const nextTitle = window.prompt("Nom de la tâche", current.title || "") ?? current.title;
    const nextDescription = window.prompt("Description de la tâche", current.description || "") ?? current.description;

    setGeneratedTasks((prev) =>
      prev.map((task, i) =>
        i === index
          ? {
              ...task,
              title: (nextTitle || "").trim() || task.title,
              description: (nextDescription || "").trim() || task.description,
            }
          : task
      )
    );
  };

  const handleSaveAll = async () => {
    if (!projectId) {
      toast.error("ID du projet manquant.");
      return;
    }

    const validTasks = generatedTasks.filter((task) => (task?.title || "").trim().length > 0);
    if (validTasks.length === 0) {
      toast.error("Aucune tâche à ajouter.");
      return;
    }

    setIsSaving(true);
    try {
      for (const task of validTasks) {
        const assigneeIds = await resolveAssigneeIds(task.assigneeEmails || []);

        const saveRes = await fetch(`/api/projects/${projectId}/tasks`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            title: task.title,
            description: task.description || "",
            dueDate: task.dueDate || null,
            status: task.status || "todo",
            assigneeIds,
          }),
        });

        if (!saveRes.ok) {
          const err = await saveRes.json().catch(() => ({}));
          throw new Error(err.message || "Erreur lors de l'enregistrement des tâches.");
        }
      }

      toast.success("Tâches ajoutées au projet.");
      closeModal();
      router.refresh();
    } catch (error) {
      toast.error(error?.message || "Une erreur est survenue.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        disabled={!canCreateTask || isBusy}
        className="flex h-[50px] items-center justify-center gap-[10px] rounded-[10px] bg-[#D3590B] px-[24px] text-[16px] leading-[19px] font-inter font-normal text-white disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <StarIcon />
        <span>IA</span>
      </button>

      <Modal
        isOpen={isOpen}
        onRequestClose={closeModal}
        shouldCloseOnEsc
        shouldCloseOnOverlayClick
        ariaHideApp={false}
        overlayClassName="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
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
          className="relative bg-white"
          style={{
            width: "598px",
            height: hasGeneratedTasks ? "859px" : "797px",
            borderRadius: "10px",
            padding: hasGeneratedTasks ? "79px 73px 39px" : "79px 73px",
            boxSizing: "border-box",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            isolation: "isolate",
          }}
        >
          <button
            onClick={closeModal}
            disabled={isBusy}
            className="absolute top-[34px] right-[37px] flex h-[24px] w-[24px] items-center justify-center rounded-[4px] hover:bg-[#F3F4F6] disabled:opacity-50"
          >
            <CloseIcon />
          </button>

          {!hasGeneratedTasks ? (
            <div className="flex h-full w-[494px] flex-col justify-between">
              <div className="flex h-[33px] items-center gap-[8px]">
                <StarIcon />
                <h2 className="font-manrope text-[24px] leading-[33px] font-semibold text-[#1F1F1F]">Créer une tâche</h2>
              </div>

              <div className="flex flex-1" />

              <div className="flex h-[60px] w-[494px] items-center rounded-[80px] bg-[#F9FAFB] px-[32px]">
                <div className="flex h-[24px] w-full items-center justify-between gap-[10px]">
                  <input
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="Décrivez les tâches que vous souhaitez ajouter..."
                    disabled={isBusy}
                    className="h-[12px] w-[230px] border-none bg-transparent font-inter text-[10px] leading-[12px] text-black outline-none placeholder:text-black"
                  />
                  <button
                    type="button"
                    onClick={handleGenerate}
                    disabled={!canGenerate}
                    className="disabled:opacity-50"
                  >
                    <IAActionIcon />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex h-full w-[494px] flex-col">
              <div className="flex h-[33px] items-center gap-[8px]">
                <StarIcon />
                <h2 className="font-manrope text-[24px] leading-[33px] font-semibold text-[#1F1F1F]">Vos tâches...</h2>
              </div>

              <div className="mt-[40px] flex flex-col gap-[24px]">
                {generatedTasks.map((task, index) => (
                  <div
                    key={`task-${index}`}
                    className="box-border flex h-[146px] w-[494px] items-center rounded-[10px] border border-[#E5E7EB] bg-white px-[40px] py-[25px]"
                  >
                    <div className="flex h-[96px] w-full flex-col justify-between">
                      <div className="flex flex-col gap-[7px]">
                        <h3 className="font-manrope text-[18px] leading-[25px] font-semibold text-black">
                          {task.title || "Nom de la tâche"}
                        </h3>
                        <p className="text-[14px] leading-[17px] text-[#6B7280]">
                          {task.description || "Description de la tâche"}
                        </p>
                      </div>

                      <div className="flex items-center gap-[15px] text-[12px] leading-[15px] text-[#6B7280]">
                        <button
                          type="button"
                          onClick={() => handleDeleteTask(index)}
                          disabled={isBusy}
                          className="flex items-center gap-[4px] disabled:opacity-50"
                        >
                          <TrashIcon />
                          <span>Supprimer</span>
                        </button>

                        <span className="h-[11px] w-0 border border-[#9CA3AF]" />

                        <button
                          type="button"
                          onClick={() => handleEditTask(index)}
                          disabled={isBusy}
                          className="flex items-center gap-[4px] disabled:opacity-50"
                        >
                          <EditIcon />
                          <span>Modifier</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-[24px] flex w-full flex-col items-center gap-[24px]">
                <button
                  type="button"
                  onClick={handleSaveAll}
                  disabled={isBusy || !hasGeneratedTasks}
                  className="flex h-[50px] w-[181px] items-center justify-center rounded-[10px] bg-[#1F1F1F] text-[16px] leading-[19px] text-white disabled:opacity-50"
                >
                  {isSaving ? "Ajout..." : "+ Ajouter les tâches"}
                </button>

                <div className="h-0 w-[600px] border border-[#E5E7EB]" />

                <div className="flex h-[60px] w-[494px] items-center rounded-[80px] bg-[#F9FAFB] px-[32px]">
                  <div className="flex h-[24px] w-full items-center justify-between gap-[10px]">
                    <input
                      value={description}
                      onChange={(event) => setDescription(event.target.value)}
                      placeholder="Décrivez les tâches que vous souhaitez ajouter..."
                      disabled={isBusy}
                      className="h-[12px] w-[230px] border-none bg-transparent font-inter text-[10px] leading-[12px] text-black outline-none placeholder:text-black"
                    />
                    <button
                      type="button"
                      onClick={handleGenerate}
                      disabled={!canGenerate}
                      className="disabled:opacity-50"
                    >
                      <IAActionIcon />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
