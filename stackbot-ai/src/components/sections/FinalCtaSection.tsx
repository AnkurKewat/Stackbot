"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";

export function FinalCtaSection() {
  const [email, setEmail] = useState("");
  const [joined, setJoined] = useState(false);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim().includes("@")) return;
    setJoined(true);
  }

  return (
    <section id="waitlist" className="border-b border-line py-24 sm:py-32">
      <div className="mx-auto max-w-content px-4 text-center sm:px-6">
        <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight text-ink sm:text-5xl">
          Start building on verified free tiers today.
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-base text-muted">
          Get weekly launch digests, limit-change alerts, and early Team API access.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-8 flex max-w-md flex-col gap-2 sm:flex-row"
        >
          <label htmlFor="waitlist-email" className="sr-only">
            Email address
          </label>
          <input
            id="waitlist-email"
            type="email"
            required
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (joined) setJoined(false);
            }}
            placeholder="you@company.com"
            className="min-h-[44px] flex-1 rounded-control border border-line bg-surface px-3.5 text-sm text-ink placeholder:text-muted focus:border-line-strong focus:outline-none"
          />
          <Button type="submit">{joined ? "On the list" : "Join waitlist"}</Button>
        </form>
      </div>
    </section>
  );
}
