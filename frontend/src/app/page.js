import Link from "next/link";

export default function Home() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 py-16 sm:px-10 lg:px-12 lg:py-24">
      <div className="max-w-3xl space-y-6">
        <p className="inline-flex rounded-full border border-primary/20 bg-primary/10 px-4 py-1 text-sm font-medium text-primary-strong">
          Abricot.co
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
          Gestion de projet assistée par IA pour freelances et équipes agiles.
        </h1>
        <p className="text-lg leading-8 text-foreground/70">
          Une base front simple, claire et prête à accueillir l&apos;authentification,
          le tableau de bord, les projets et les fonctionnalités IA.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/dashboard"
            className="rounded-full bg-primary px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-primary-strong"
          >
            Ouvrir le dashboard
          </Link>
          <Link
            href="/projects"
            className="rounded-full border border-surface-muted bg-surface px-5 py-3 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:text-primary-strong"
          >
            Voir les projets
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          ["Navigation", "Un layout global avec accès direct aux zones clés de l'application."],
          ["Routing", "Des pages Next.js App Router pour structurer le produit dès maintenant."],
          ["Base UI", "Des variables design prêtes pour construire l'interface métier."],
        ].map(([title, description]) => (
          <article
            key={title}
            className="rounded-3xl border border-surface-muted bg-surface p-6 shadow-sm"
          >
            <h2 className="text-lg font-semibold text-foreground">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-foreground/70">{description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
