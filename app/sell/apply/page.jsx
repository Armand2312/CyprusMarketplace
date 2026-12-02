"use client";

import { useState } from "react";
import Link from "next/link";

export default function ApplyToSellPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting || isSubmitted) return;
    /** Follow the submission from the form to the database.
     * 'event.currentTarget' is the '<form>' because that's where 'onSubmit' is attached.
     * 'new FormData(event.currentTarget)' collects the form's values using each input's 'name'.
     * 'String(formData.get("businessName") ?? "").trim()': reads one value, uses an empty string if the field is missing, and trims surrounding whitespace.
     * 'JSON.stringify(details)' prepares the request body for 'POST /api/sellerApplications'.
     */

    const formData = new FormData(event.currentTarget); 
    const details = {
      businessName: String(formData.get("businessName") ?? "").trim(),
      businessEmail: String(formData.get("businessEmail") ?? "").trim(),
      phoneNumber: String(formData.get("phoneNumber") ?? "").trim(),
      address: String(formData.get("address") ?? "").trim(),
    };

    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/sellerApplications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(details),
      });

      if (response.status === 201) {
        setIsSubmitted(true);
        return;
      }

      const result = await response.json().catch(() => null); // uses 'null' if the response body can't be parsed as JSON.
      const apiError = result?.error; // safely reads 'error', yielding 'undefined' if 'result' variable is empty.

      setError(
        typeof apiError === "string"
          ? apiError
          : apiError?.message ?? "Could not submit your application.",
      );
    } catch {
      setError("Could not reach the server. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-lg p-6">
      <h1 className="mb-4 text-2xl font-bold">Apply to sell</h1>

      {isSubmitted ? (
        <>
        <p role="status">Your application was submitted and is pending review.</p>
        <Link href="/sell/status" className="underline">View your application status</Link>
        </>
      ) : (
        <form onSubmit={handleSubmit}>
          <fieldset disabled={isSubmitting} className="grid gap-4">
            <label className="grid gap-1">
              Business name
              <input
                name="businessName"
                autoComplete="organization"
                required
                className="rounded border p-2"
              />
            </label>

            <label className="grid gap-1">
              Business email
              <input
                name="businessEmail"
                type="email"
                autoComplete="email"
                required
                className="rounded border p-2"
              />
            </label>

            <label className="grid gap-1">
              Phone number
              <input
                name="phoneNumber"
                type="tel"
                autoComplete="tel"
                required
                className="rounded border p-2"
              />
            </label>

            <label className="grid gap-1">
              Business address
              <textarea
                name="address"
                autoComplete="street-address"
                rows={3}
                required
                className="rounded border p-2"
              />
            </label>

            <button type="submit" className="rounded border p-2">
              {isSubmitting ? "Submitting…" : "Submit application"}
            </button>
          </fieldset>

          {error && <p role="alert" className="mt-3">{error}</p>}
        </form>
      )}
    </main>
  );
}