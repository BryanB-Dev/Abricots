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

export default function ProjectCreateProjectModal() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [contributorsQuery, setContributorsQuery] = useState("");
  const [contributors, setContributors] = useState([]);
  const [selectedContributors, setSelectedContributors] = useState([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const isFormComplete = useMemo(() => {
    return title.trim().length > 0 && description.trim().length > 0;
  }, [title, description]);

  const closeModal = () => {
    if (isSubmitting) {
      return;
    }

    setIsOpen(false);
    setTitle("");
    setDescription("");
    setContributorsQuery("");
    setContributors([]);
    setSelectedContributors([]);
    setIsDropdownOpen(false);
  };

  // Fermer la modale avec Échap
  useEffect(() => {
    if (!isOpen || isSubmitting) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        setTitle("");
        setDescription("");
        setContributorsQuery("");
        setContributors([]);
        setSelectedContributors([]);
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, isSubmitting]);

  // Fermer en cliquant sur l'overlay
  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget && !isSubmitting) {
      setIsOpen(false);
      setTitle("");
      setDescription("");
      setContributorsQuery("");
      setContributors([]);
      setSelectedContributors([]);
      setIsDropdownOpen(false);
    }
  };

  const openModal = () => {
    setIsOpen(true);
  };

  const toggleContributor = (user) => {
    setSelectedContributors((current) => {
      const alreadySelected = current.some((item) => item.id === user.id);
      if (alreadySelected) {
        return current.filter((item) => item.id !== user.id);
      }

      return [...current, user];
    });
  };

  const removeContributor = (userId) => {
    setSelectedContributors((current) => current.filter((item) => item.id !== userId));
  };

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const searchValue = contributorsQuery.trim();

    if (searchValue.length < 2) {
      setContributors([]);
      setIsSearching(false);
      return;
    }

    let isMounted = true;
    const timeoutId = setTimeout(async () => {
      try {
        setIsSearching(true);
        const response = await fetch(`/api/users/search?query=${encodeURIComponent(searchValue)}`);
        const payload = await response.json();

        if (!isMounted) {
          return;
        }

        if (!response.ok) {
          throw new Error(payload?.message || "Impossible de charger les utilisateurs.");
        }

        setContributors(payload?.data?.users || []);
      } catch (error) {
        if (isMounted) {
          setContributors([]);
          toast.error(error instanceof Error ? error.message : "Impossible de charger les utilisateurs.");
        }
      } finally {
        if (isMounted) {
          setIsSearching(false);
        }
      }
    }, 300);

    return () => {
      isMounted = false;
      clearTimeout(timeoutId);
    };
  }, [contributorsQuery, isOpen]);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!isFormComplete) {
      toast.error("Veuillez compléter le titre et la description.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: title,
          description,
          contributors: selectedContributors.map((contributor) => contributor.email),
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload?.message || "Impossible de créer le projet.");
      }

      toast.success("Projet créé avec succès.");
      closeModal();
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Impossible de créer le projet.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className="flex h-[50px] w-[181px] items-center justify-center rounded-[10px] bg-[#1F1F1F] text-[16px] leading-[19px] font-inter font-normal text-white"
      >
        Créer un projet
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
                Créer un projet
              </h2>

              <form className="flex flex-col gap-[24px]" onSubmit={handleSubmit}>
                <Input
                  label="Titre"
                  required
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Nom du projet"
                  className="h-[53px]"
                />

                <div className="flex flex-col gap-[7px] w-full">
                  <label className="text-[14px] leading-[17px] font-inter font-normal text-black">
                    Description<span className="ml-1 text-red-500 font-bold">*</span>
                  </label>
                  <textarea
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="Description du projet"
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
                    {selectedContributors.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-[8px]">
                        {selectedContributors.map((contributor) => (
                          <span
                            key={contributor.id}
                            className="flex items-center gap-[6px] rounded-full bg-[#F3F4F6] px-[10px] py-[4px] text-[12px] leading-[15px] font-inter font-normal text-[#1F1F1F]"
                          >
                            <Avatar initials={getInitials(contributor.name, contributor.email)} size="sm" variant="default" />
                            <span>{contributor.name || contributor.email}</span>
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-[12px] leading-[15px] font-inter font-normal text-[#6B7280]">
                        Choisir un ou plusieurs collaborateurs
                      </span>
                    )}
                    <ChevronIcon />
                  </button>

                  {isDropdownOpen && (
                    <div className="rounded-[4px] border border-[#E5E7EB] bg-white p-[16px] shadow-[0_12px_30px_rgba(0,0,0,0.08)]">
                      <input
                        type="text"
                        value={contributorsQuery}
                        onChange={(event) => setContributorsQuery(event.target.value)}
                        placeholder="Rechercher un collaborateur"
                        className="w-full rounded-[4px] border border-[#E5E7EB] px-[14px] py-[12px] text-[12px] text-[#1F1F1F] outline-none focus:border-[#D3590B]"
                      />

                      <div className="mt-[12px] max-h-[220px] overflow-y-auto space-y-[8px]">
                        {isSearching && (
                          <p className="text-[12px] leading-[15px] font-inter text-[#6B7280]">
                            Recherche en cours...
                          </p>
                        )}

                        {!isSearching && contributorsQuery.trim().length < 2 && (
                          <p className="text-[12px] leading-[15px] font-inter text-[#6B7280]">
                            Saisissez au moins 2 caractères pour rechercher.
                          </p>
                        )}

                        {!isSearching && contributorsQuery.trim().length >= 2 && contributors.length === 0 && (
                          <p className="text-[12px] leading-[15px] font-inter text-[#6B7280]">
                            Aucun collaborateur trouvé.
                          </p>
                        )}

                        {contributors.map((user) => {
                          const isSelected = selectedContributors.some((item) => item.id === user.id);

                          return (
                            <button
                              key={user.id}
                              type="button"
                              onClick={() => toggleContributor(user)}
                              className="flex w-full items-center justify-between rounded-[8px] px-[12px] py-[10px] text-left hover:bg-[#F9FAFB]"
                            >
                              <div className="flex items-center gap-[10px]">
                                <Avatar initials={getInitials(user.name, user.email)} size="sm" variant={isSelected ? "light" : "default"} />
                                <div className="flex flex-col">
                                  <span className="text-[12px] leading-[15px] font-inter font-normal text-[#1F1F1F]">
                                    {user.name || "Utilisateur"}
                                  </span>
                                  <span className="text-[10px] leading-[12px] font-inter font-normal text-[#6B7280]">
                                    {user.email}
                                  </span>
                                </div>
                              </div>

                              <span className={`text-[12px] ${isSelected ? "text-[#D3590B]" : "text-[#6B7280]"}`}>
                                {isSelected ? "Sélectionné" : "Ajouter"}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      {selectedContributors.length > 0 && (
                        <div className="mt-[12px] flex flex-wrap gap-[8px]">
                          {selectedContributors.map((contributor) => (
                            <button
                              key={contributor.id}
                              type="button"
                              onClick={() => removeContributor(contributor.id)}
                              className="flex items-center gap-[8px] rounded-full bg-[#FFE8D9] px-[10px] py-[4px] text-[12px] leading-[15px] font-inter font-normal text-[#D3590B]"
                            >
                              <Avatar initials={getInitials(contributor.name, contributor.email)} size="sm" variant="light" />
                              <span>{contributor.name || contributor.email}</span>
                              <span aria-hidden="true">×</span>
                            </button>
                          ))}
                        </div>
                      )}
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
                    Ajouter un projet
                  </button>
                </div>
              </form>
            </div>
        </div>
      </Modal>
    </>
  );
}
