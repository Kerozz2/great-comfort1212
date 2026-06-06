"use client";

import { useState } from "react";
import { Send } from "lucide-react";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");

    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form));

    const response = await fetch("/api/contact-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      setStatus("error");
      setMessage(data.error ?? "Could not save the request.");
      return;
    }

    form.reset();
    setStatus("success");
    setMessage("Thank you. Our team will contact you soon.");
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-1 text-sm font-medium text-slate-700">
          First name
          <input name="firstName" required className="rounded-md border border-slate-200 px-3 py-2 outline-none focus:border-[#d4af37]" />
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-700">
          Last name
          <input name="lastName" required className="rounded-md border border-slate-200 px-3 py-2 outline-none focus:border-[#d4af37]" />
        </label>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="grid gap-1 text-sm font-medium text-slate-700">
          Phone
          <input name="phone" type="tel" required className="rounded-md border border-slate-200 px-3 py-2 outline-none focus:border-[#d4af37]" />
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-700">
          Email
          <input name="email" type="email" required className="rounded-md border border-slate-200 px-3 py-2 outline-none focus:border-[#d4af37]" />
        </label>
      </div>
      <label className="grid gap-1 text-sm font-medium text-slate-700">
        Reason for callback
        <textarea name="reason" required rows={4} className="rounded-md border border-slate-200 px-3 py-2 outline-none focus:border-[#d4af37]" />
      </label>
      <button
        type="submit"
        disabled={status === "loading"}
        className="inline-flex w-fit items-center gap-2 rounded-md bg-[#0a2647] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#133a62] disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Send size={16} />
        {status === "loading" ? "Sending..." : "Submit & Request Callback"}
      </button>
      {message ? (
        <p className={status === "error" ? "text-sm font-medium text-red-600" : "text-sm font-medium text-emerald-700"}>{message}</p>
      ) : null}
    </form>
  );
}
