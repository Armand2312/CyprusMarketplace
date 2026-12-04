"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    const form = new FormData(event.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const password = String(form.get("password") ?? "");

    if (!name) {
      setError("Lütfen adınızı giriniz");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => null);
        setError(
          result?.error ?? "Hesabınız oluşturulamadı. Lütfen tekrar deneyiniz.",
        );
        return;
      }
      router.replace("/login");
    } catch {
      setError("Sunucuya ulaşılamadı. Lütfen tekrar deneyiniz.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
      <h1 className="mb-4 text-2xl font-bold">Kayıt Ol</h1>

      <form onSubmit={handleSubmit} className="grid w-full max-w-sm gap-4">
        <fieldset disabled={isSubmitting} className="grid gap-4">
          <label className="grid gap-1">
            Adınız
            <input
              name="name"
              autoComplete="name"
              required
              className="rounded border p-2"
            />
          </label>

          <label className="grid gap-1">
            Email Adresiniz
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              className="rounded border p-2"
            />
          </label>

          <label className="grid gap-1">
            Şifreniz
            <input
              name="password"
              type="password"
              autoComplete="new-password"
              required
              className="rounded border p-2"
            />
          </label>

          <button type="submit" className="rounded border p-2">
            {isSubmitting ? "Hesabınız oluşturuluyor..." : "Hesap Oluştur"}
          </button>
        </fieldset>

        {error && <p role="alert">{error}</p>}
      </form>
    </main>
  );
}
