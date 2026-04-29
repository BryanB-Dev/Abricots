'use client';

import Link from 'next/link';
import { useState } from 'react';
import Footer from './Footer';

function ListIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="1.5" y="2.5" width="3" height="3" rx="0.75" fill="currentColor" />
      <rect x="6" y="2.5" width="8.5" height="1.5" rx="0.75" fill="currentColor" />
      <rect x="6" y="5" width="8.5" height="1.5" rx="0.75" fill="currentColor" />
      <rect x="1.5" y="7.5" width="3" height="3" rx="0.75" fill="currentColor" />
      <rect x="6" y="7.5" width="8.5" height="1.5" rx="0.75" fill="currentColor" />
      <rect x="6" y="10" width="8.5" height="1.5" rx="0.75" fill="currentColor" />
    </svg>
  );
}

function KanbanIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="1.5" y="1.5" width="3.5" height="5" rx="0.75" fill="currentColor" />
      <rect x="6.25" y="1.5" width="3.5" height="8" rx="0.75" fill="currentColor" />
      <rect x="11" y="1.5" width="3.5" height="3" rx="0.75" fill="currentColor" />
      <rect x="11" y="6" width="3.5" height="7" rx="0.75" fill="currentColor" />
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

function FolderIcon() {
  return (
    <svg width="18" height="14" viewBox="0 0 18 14" fill="none" aria-hidden="true">
      <path d="M1.5 3C1.5 2.17 2.17 1.5 3 1.5H7.2L8.7 3H15C15.83 3 16.5 3.67 16.5 4.5V11C16.5 11.83 15.83 12.5 15 12.5H3C2.17 12.5 1.5 11.83 1.5 11V3Z" fill="#9CA3AF" />
    </svg>
  );
}

function CalendarIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <rect x="1.5" y="2.5" width="11" height="10" rx="1.5" stroke="#9CA3AF" strokeWidth="1.1" />
      <path d="M4 1.5V3.5" stroke="#9CA3AF" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M10 1.5V3.5" stroke="#9CA3AF" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M1.75 5H12.25" stroke="#9CA3AF" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

function CommentIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true">
      <path d="M3 3.5C3 2.67157 3.67157 2 4.5 2H10.5C11.3284 2 12 2.67157 12 3.5V8.5C12 9.32843 11.3284 10 10.5 10H7.1L4.2 12V10H4.5C3.67157 10 3 9.32843 3 8.5V3.5Z" fill="#9CA3AF" />
    </svg>
  );
}

function CardTag({ children, variant = 'error' }) {
  const styles = {
    error: 'bg-[#FFE0E0] text-[#EF4444] w-[75px]',
    warning: 'bg-[#FFF0D7] text-[#E08D00] w-[90px]',
    success: 'bg-[#E5F6EA] text-[#16A34A] w-[88px]',
  };

  return (
    <div className={`flex h-[25px] items-center justify-center rounded-full px-4 py-1 ${styles[variant]}`}>
      <span className="text-[14px] leading-[17px] font-inter font-normal">{children}</span>
    </div>
  );
}

const statusLabels = {
  TODO: { label: 'À faire', variant: 'error' },
  IN_PROGRESS: { label: 'En cours', variant: 'warning' },
  DONE: { label: 'Terminé', variant: 'success' },
  CANCELLED: { label: 'Annulé', variant: 'error' },
};

const kanbanColumns = [
  { key: 'TODO', title: 'À faire', borderClass: 'border-[#FFE0E0]', badgeClass: 'bg-[#E5E7EB] text-[#6B7280]' },
  { key: 'IN_PROGRESS', title: 'En cours', borderClass: 'border-[#FFE0E0]', badgeClass: 'bg-[#E5E7EB] text-[#6B7280]' },
  { key: 'DONE', title: 'Terminées', borderClass: 'border-[#FFE0E0]', badgeClass: 'bg-[#E5E7EB] text-[#6B7280]' },
];

function formatTaskDate(value) {
  if (!value) {
    return '-';
  }

  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
  }).format(new Date(value));
}

function groupTasksByStatus(tasks) {
  return tasks.reduce(
    (accumulator, task) => {
      const status = task.status || 'TODO';
      if (!accumulator[status]) {
        accumulator[status] = [];
      }
      accumulator[status].push(task);
      return accumulator;
    },
    { TODO: [], IN_PROGRESS: [], DONE: [], CANCELLED: [] }
  );
}

function TaskMeta({ task }) {
  return (
    <div className="flex items-center gap-[15px]">
      <div className="flex items-center gap-[8px]">
        <FolderIcon />
        <span className="text-[12px] leading-[15px] font-inter font-normal text-[#6B7280]">{task.project?.name || '-'}</span>
      </div>
      <span className="h-[11px] w-px rotate-90 border border-[#9CA3AF]" />
      <div className="flex items-center gap-[8px]">
        <CalendarIcon />
        <span className="text-[12px] leading-[15px] font-inter font-normal text-[#6B7280]">{formatTaskDate(task.dueDate)}</span>
      </div>
      <span className="h-[11px] w-px rotate-90 border border-[#9CA3AF]" />
      <div className="flex items-center gap-[8px]">
        <CommentIcon />
        <span className="text-[12px] leading-[15px] font-inter font-normal text-[#6B7280]">{task.comments?.length ?? 0}</span>
      </div>
    </div>
  );
}

function TaskCard({ task }) {
  const tagMeta = statusLabels[task.status] || statusLabels.TODO;
  const projectHref = task.project?.id ? `/projects/${task.project.id}` : null;

  return (
    <article className="flex min-h-[229.54px] flex-col gap-[20px] rounded-[10px] border border-[#E5E7EB] bg-white px-[40px] py-[25px]">
      <div className="flex items-start justify-between gap-[24px]">
        <div className="min-w-0 flex-1 space-y-[7px]">
          <h4 className="break-words text-[18px] leading-[25px] font-manrope font-semibold text-black">
            {task.title}
          </h4>
          <p className="break-words text-[14px] leading-[17px] font-inter font-normal text-[#6B7280]">{task.description || '-'}</p>
        </div>

        <CardTag variant={tagMeta.variant}>{tagMeta.label}</CardTag>
      </div>

      <TaskMeta task={task} />

      {projectHref ? (
        <Link
          href={projectHref}
          className="mt-auto flex h-[50px] w-[121px] items-center justify-center rounded-[10px] bg-[#1F1F1F] text-[16px] leading-[19px] font-inter font-normal text-white"
        >
          Voir
        </Link>
      ) : (
        <button
          type="button"
          className="mt-auto flex h-[50px] w-[121px] items-center justify-center rounded-[10px] bg-[#1F1F1F] text-[16px] leading-[19px] font-inter font-normal text-white"
          disabled
        >
          Voir
        </button>
      )}
    </article>
  );
}

export default function DashboardView({ user, tasks }) {
  const [view, setView] = useState('kanban');
  const groupedTasks = groupTasksByStatus(tasks);
  const greetingName = user?.name || user?.email || '';

  return (
    <section className="flex min-h-screen flex-col bg-[#F9FAFB]">
      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col bg-[#F9FAFB] px-[100px] pt-[89px]">
        <div>
          <div className="flex items-start justify-between">
            <div className="flex flex-col gap-[14px]">
              <h1 className="text-[24px] leading-[33px] font-manrope font-semibold text-[#1F1F1F]">Tableau de bord</h1>
              <p className="text-[18px] leading-[22px] font-inter font-normal text-black">
                Bonjour {greetingName}, voici un aperçu de vos projets et tâches
              </p>
            </div>

            <button type="button" className="mt-[7px] flex h-[45px] w-[101px] items-center justify-center rounded-[10px] bg-[#1F1F1F] px-4 text-[14px] leading-[17px] font-inter font-normal text-white">
              + Créer un projet
            </button>
          </div>

          <div className="mt-[39px] flex items-center gap-[10px]">
            <button
              type="button"
              onClick={() => setView('list')}
              aria-pressed={view === 'list'}
              className={`flex h-[45px] w-[94px] items-center justify-center gap-[8px] rounded-[8px] px-4 py-[14px] ${
                view === 'list' ? 'bg-[#FFE8D9] text-[#D3590B]' : 'bg-white text-[#D3590B]'
              }`}
            >
              <ListIcon />
              <span className="text-[14px] leading-[17px] font-inter font-normal">Liste</span>
            </button>
            <button
              type="button"
              onClick={() => setView('kanban')}
              aria-pressed={view === 'kanban'}
              className={`flex h-[45px] w-[111px] items-center justify-center gap-[8px] rounded-[8px] px-4 py-[14px] ${
                view === 'kanban' ? 'bg-[#FFE8D9] text-[#D3590B]' : 'bg-white text-[#D3590B]'
              }`}
            >
              <KanbanIcon />
              <span className="text-[14px] leading-[17px] font-inter font-normal">Kanban</span>
            </button>
          </div>

          <div className="mt-[17px] flex min-h-[1112px] flex-col gap-[41px] rounded-[10px] border border-[#E5E7EB] bg-white px-[24px] py-10 lg:px-[24px] xl:px-[24px]">
            <div className="flex items-start justify-between gap-[41px] px-[16px]">
              <div className="flex flex-col gap-2">
                <h2 className="text-[18px] leading-[25px] font-manrope font-semibold text-[#1F1F1F]">Mes tâches assignées</h2>
                <p className="text-[16px] leading-[19px] font-inter font-normal text-[#6B7280]">Par ordre de priorité</p>
              </div>

              <div className="flex h-[63px] w-[357px] items-center justify-between rounded-[8px] border border-[#E5E7EB] bg-white px-[32px] py-[23px]">
                <span className="text-[14px] leading-[17px] font-inter font-normal text-[#6B7280]">Rechercher une tâche</span>
                <SearchIcon />
              </div>
            </div>

            {view === 'list' ? (
              <div className="flex flex-col gap-[17px] px-[16px]">
                {tasks.length === 0 ? (
                  <div className="rounded-[10px] border border-dashed border-[#E5E7EB] px-6 py-10 text-[14px] text-[#6B7280]">
                    Aucune tâche assignée.
                  </div>
                ) : (
                  tasks.map((task, index) => {
                    const tagMeta = statusLabels[task.status] || statusLabels.TODO;

                    return (
                      <article key={task.id || `${task.title}-${index}`} className="flex h-[162px] items-center justify-between rounded-[10px] border border-[#E5E7EB] bg-white px-10 py-[25px]">
                        <div className="flex w-[291px] flex-col gap-[32px]">
                          <div className="flex flex-col gap-[7px]">
                            <h4 className="break-words text-[18px] leading-[25px] font-manrope font-semibold text-black">{task.title}</h4>
                            <p className="break-words text-[14px] leading-[17px] font-inter font-normal text-[#6B7280]">{task.description || '-'}</p>
                          </div>

                          <TaskMeta task={task} />
                        </div>

                        <div className="flex w-[121px] flex-col items-end gap-[37px]">
                          <CardTag variant={tagMeta.variant}>{tagMeta.label}</CardTag>
                          <button type="button" className="flex h-[50px] w-[121px] items-center justify-center rounded-[10px] bg-[#1F1F1F] text-[16px] leading-[19px] font-inter font-normal text-white">
                            Voir
                          </button>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            ) : (
              <div className="grid gap-[22px] lg:grid-cols-3">
                {kanbanColumns.map((column) => {
                  const columnTasks = groupedTasks[column.key] || [];

                  return (
                    <section key={column.key} className={`flex min-h-[1112px] flex-col gap-[16px] rounded-[10px] border ${column.borderClass} bg-white px-[24px] py-[40px]`}>
                      <div className="flex items-center gap-[8px]">
                        <h3 className="text-[18px] leading-[25px] font-manrope font-semibold text-[#1F1F1F]">{column.title}</h3>
                        <span className={`rounded-full px-[10px] py-[2px] text-[14px] leading-[17px] font-inter font-normal ${column.badgeClass}`}>
                          {columnTasks.length}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col gap-[16px]">
                        {columnTasks.length === 0 ? (
                          <div className="rounded-[10px] border border-dashed border-[#E5E7EB] px-6 py-10 text-[14px] text-[#6B7280]">
                            Aucune tâche.
                          </div>
                        ) : (
                          columnTasks.map((task, index) => <TaskCard key={task.id || `${column.key}-${task.title}-${index}`} task={task} />)
                        )}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </section>
  );
}