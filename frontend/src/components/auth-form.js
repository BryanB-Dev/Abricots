"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

function buildEndpoint(type) {
  return type === "login" ? "/api/auth/login" : "/api/auth/register";
}

export default function AuthForm({ type }) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isLogin = type === "login";

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const payload = isLogin
        ? { email: formData.email, password: formData.password }
        : {
            name: formData.name,
            email: formData.email,
            password: formData.password,
          };

      const response = await fetch(buildEndpoint(type), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok) {
        const message = data?.message || "Une erreur est survenue";
        setError(message);
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch (requestError) {
      setError("Impossible de contacter le serveur d'authentification.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-4 rounded-3xl border border-surface-muted bg-surface p-6 shadow-sm">
      {!isLogin ? (
        <label className="block space-y-2 text-sm font-medium text-foreground">
          <span>Nom</span>
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full rounded-2xl border border-surface-muted bg-background px-4 py-3 outline-none transition focus:border-primary"
            placeholder="Alice Martin"
          />
        </label>
      ) : null}
      <label className="block space-y-2 text-sm font-medium text-foreground">
        <span>Email</span>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          required
          className="w-full rounded-2xl border border-surface-muted bg-background px-4 py-3 outline-none transition focus:border-primary"
          placeholder="alice@example.com"
        />
      </label>
      <label className="block space-y-2 text-sm font-medium text-foreground">
        <span>Mot de passe</span>
        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          required
          minLength={8}
          className="w-full rounded-2xl border border-surface-muted bg-background px-4 py-3 outline-none transition focus:border-primary"
          placeholder="••••••••"
        />
      </label>
      {error ? (
        <p className="rounded-2xl border border-danger/20 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={isSubmitting}
        className="inline-flex rounded-full bg-primary px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-primary-strong disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? "En cours..." : isLogin ? "Se connecter" : "Créer mon compte"}
      </button>
    </form>
  );
}
