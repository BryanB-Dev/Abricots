"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Modal from "react-modal";
import { toast } from "sonner";

function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="M4 4L16 16" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M16 4L4 16" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 19 19" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M8.24333 0.574802C8.60336 -0.19163 9.69352 -0.19163 10.0535 0.574802L12.351 5.46554C12.4501 5.67658 12.6199 5.84634 12.8309 5.94548L17.7216 8.2429C18.4881 8.60293 18.4881 9.69309 17.7216 10.0531L12.8309 12.3505C12.6199 12.4497 12.4501 12.6194 12.351 12.8305L10.0535 17.7212C9.69352 18.4876 8.60336 18.4876 8.24333 17.7212L5.9459 12.8305C5.84677 12.6194 5.677 12.4497 5.46597 12.3505L0.575229 10.0531C-0.191203 9.69309 -0.191203 8.60293 0.575229 8.2429L5.46597 5.94547C5.677 5.84634 5.84677 5.67658 5.9459 5.46554L8.24333 0.574802Z" fill="#FF8B42"/>
    </svg>
  );
}

function AIButtonIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="20" cy="20" r="20" fill="#D3590B"/>
      <path d="M19.3966 14.2845C19.6366 13.7736 20.3634 13.7736 20.6034 14.2845L22.135 17.545C22.2011 17.6857 22.3143 17.7989 22.455 17.865L25.7155 19.3966C26.2264 19.6366 26.2264 20.3634 25.7155 20.6034L22.455 22.135C22.3143 22.2011 22.2011 22.3143 22.135 22.455L20.6034 25.7155C20.3634 26.2264 19.6366 26.2264 19.3966 25.7155L17.865 22.455C17.7989 22.3143 17.6857 22.2011 17.545 22.135L14.2845 20.6034C13.7736 20.3634 13.7736 19.6366 14.2845 19.3966L17.545 17.865C17.6857 17.7989 17.7989 17.6857 17.865 17.545L19.3966 14.2845Z" fill="white"/>
    </svg>
  );
}

function AIButtonIconFocus() {
  return (
    <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="20" cy="20" r="20" fill="#FFE8D9"/>
      <path d="M19.3966 14.2845C19.6366 13.7736 20.3634 13.7736 20.6034 14.2845L22.135 17.545C22.2011 17.6857 22.3143 17.7989 22.455 17.865L25.7155 19.3966C26.2264 19.6366 26.2264 20.3634 25.7155 20.6034L22.455 22.135C22.3143 22.2011 22.2011 22.3143 22.135 22.455L20.6034 25.7155C20.3634 26.2264 19.6366 26.2264 19.3966 25.7155L17.865 22.455C17.7989 22.3143 17.6857 22.2011 17.545 22.135L14.2845 20.6034C13.7736 20.3634 13.7736 19.6366 14.2845 19.3966L17.545 17.865C17.6857 17.7989 17.7989 17.6857 17.865 17.545L19.3966 14.2845Z" fill="#D3590B"/>
    </svg>
  );
}

export default function ProjectCreateTaskIAModal({
  projectId,
  canCreateTask = true,
  backendBaseUrl,
}) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [description, setDescription] = useState("");

  const resetForm = () => {
    setDescription("");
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

  const isFormComplete = () => {
    return description.trim().length > 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!isFormComplete()) {
      toast.error("Veuillez décrire les tâches que vous souhaitez créer.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/projects/${projectId}/tasks/ai`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          description: description.trim(),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Erreur lors de la création des tâches IA.");
      }

      const data = await response.json();

      toast.success("Tâches créées avec succès !");
      setIsSubmitting(false);
      closeModal();
      resetForm();
      router.refresh();
    } catch (error) {
      setIsSubmitting(false);
      console.error("Erreur:", error);
      toast.error(error.message || "Une erreur s'est produite.");
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        disabled={!canCreateTask || isSubmitting}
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
          className="relative flex flex-col items-center justify-center rounded-[10px] bg-white p-[79px]"
          style={{
            width: "598px",
            height: "797px",
            boxSizing: "border-box",
            gap: "56px",
          }}
        >
            {/* Close button */}
            <button
              onClick={closeModal}
              disabled={isSubmitting}
              className="absolute top-[16px] right-[16px] flex h-[24px] w-[24px] items-center justify-center rounded-[4px] hover:bg-[#F3F4F6] disabled:opacity-50"
            >
              <CloseIcon />
            </button>

            {/* Header */}
            <div
              className="flex flex-col items-stretch gap-[40px]"
              style={{
                width: "494px",
                height: "523px",
              }}
            >
              {/* Title section */}
              <div
                className="flex flex-row items-center"
                style={{
                  gap: "8px",
                  width: "494px",
                  height: "33px",
                }}
              >
                <div
                  style={{
                    width: "21px",
                    height: "21px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <StarIcon />
                </div>
                <h2
                  className="font-manrope font-semibold text-[#1F1F1F]"
                  style={{
                    fontSize: "24px",
                    lineHeight: "33px",
                    width: "185px",
                    height: "33px",
                  }}
                >
                  Créer une tâche
                </h2>
              </div>

              {/* Form section */}
              <form
                onSubmit={handleSubmit}
                className="flex flex-col items-stretch"
                style={{
                  width: "494px",
                  height: "460px",
                  gap: "24px",
                }}
              >
                {/* Comment/Description input */}
                <div
                  className="flex flex-col items-stretch rounded-[80px]"
                  style={{
                    width: "494px",
                    backgroundColor: "#F9FAFB",
                    padding: "18px 32px",
                    gap: "10px",
                  }}
                >
                  <div
                    className="flex flex-row items-center justify-between"
                    style={{
                      gap: "10px",
                      minHeight: "24px",
                    }}
                  >
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Décrivez les tâches que vous souhaitez ajouter..."
                      disabled={isSubmitting}
                      className="flex-1 resize-none border-none bg-transparent font-inter text-[10px] leading-[12px] font-normal text-[#000000] placeholder-[#999999] outline-none disabled:opacity-50"
                      style={{
                        minHeight: "24px",
                        maxHeight: "300px",
                      }}
                    />
                    <button
                      type="submit"
                      onClick={handleSubmit}
                      disabled={!isFormComplete() || isSubmitting}
                      className="flex h-[40px] w-[40px] items-center justify-center rounded-[50%] flex-shrink-0 hover:opacity-85 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity group"
                      title="Générer les tâches avec l'IA"
                    >
                      <span className="group-hover:hidden">
                        <AIButtonIcon />
                      </span>
                      <span className="hidden group-hover:block">
                        <AIButtonIconFocus />
                      </span>
                    </button>
                  </div>
                </div>

                {/* Spacer to push content to fill the 460px height */}
                <div className="flex-1" />
              </form>
            </div>
        </div>
      </Modal>
    </>
  );
}
