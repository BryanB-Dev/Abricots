export default function DashboardPage() {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-16 sm:px-10 lg:px-12 lg:py-24">
      <div className="max-w-3xl space-y-4">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary">
          Dashboard
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Vue d&apos;ensemble du projet
        </h1>
        <p className="text-lg leading-8 text-foreground/70">
          Cette page servira de point d&apos;entrée pour suivre les tâches, les projets
          et les indicateurs clés.
        </p>
      </div>
    </section>
  );
}
