import { Check } from "lucide-react";
import { useState } from "react";
import { z } from "zod";
import { cn } from "@/lib/utils";

const emailSchema = z.string().trim().email("Please enter a valid email address").max(255);

/** Validates and confirms locally. Subscriptions are saved once the backend is connected (Phase 2). */
export function NewsletterForm({ tone = "light" }: { tone?: "light" | "dark" }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const dark = tone === "dark";

  if (done) {
    return (
      <p role="status" className={cn("flex items-center gap-3 text-sm", dark ? "text-gold-light" : "text-primary")}>
        <Check className="size-4 text-gold" /> Thank you — you're on the list for new collections and stories.
      </p>
    );
  }

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const r = emailSchema.safeParse(email);
        if (!r.success) return setError(r.error.issues[0]?.message ?? "Please enter a valid email address");
        setError(null);
        setDone(true);
      }}
      className="w-full"
    >
      <div className={cn("flex border-b", dark ? "border-gold/60" : "border-primary")}>
        <label htmlFor={`nl-${tone}`} className="sr-only">
          Email address
        </label>
        <input
          id={`nl-${tone}`}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          aria-invalid={!!error}
          aria-describedby={error ? `nl-${tone}-err` : undefined}
          className={cn(
            "min-w-0 flex-1 bg-transparent py-3 text-sm outline-none",
            dark ? "text-on-navy placeholder:text-on-navy-muted" : "text-primary placeholder:text-muted-foreground",
          )}
        />
        <button type="submit" className={cn("eyebrow cursor-pointer px-2 transition-colors", dark ? "text-gold hover:text-gold-light" : "text-primary hover:text-gold")}>
          Subscribe
        </button>
      </div>
      {error && (
        <p id={`nl-${tone}-err`} className="mt-2 text-xs text-destructive">
          {error}
        </p>
      )}
    </form>
  );
}
