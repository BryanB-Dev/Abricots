export default function LoginPage() {
  return (
    <section className="mx-auto w-full max-w-6xl px-6 py-16 sm:px-10 lg:px-12 lg:py-24">
      <div className="max-w-2xl space-y-4">
        <p className="text-sm font-medium uppercase tracking-[0.2em] text-primary">
          Authentification
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Connexion
        </h1>
        <p className="text-lg leading-8 text-foreground/70">
          La page de connexion servira de point d&apos;entrée pour l&apos;accès sécurisé à
          l&apos;application.
        </p>
      </div>
    </section>
  );
}
