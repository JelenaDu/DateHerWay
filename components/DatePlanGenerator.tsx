"use client";

import { useMemo, useState, useTransition } from "react";
import {
  generateDatePlan,
  type DatePlanType,
} from "./actions/generateDatePlan";

const TYPE_OPTIONS: Array<{ value: DatePlanType; label: string }> = [
  { value: "romantisch", label: "Romantisch" },
  { value: "entspannt", label: "Entspannt" },
  { value: "abenteuerlich", label: "Abenteuerlich" },
  { value: "foodie", label: "Foodie" },
  { value: "sportlich", label: "Sportlich" },
];

const inputClass =
  "border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-12 w-full rounded-xl border px-4 py-3 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-hidden";

export function DatePlanGenerator() {
  const [city, setCity] = useState("");
  const [type, setType] = useState<DatePlanType>("romantisch");
  const [plan, setPlan] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  const buttonLabel = useMemo(
    () => (isPending ? "Date wird erstellt..." : "Date erstellen"),
    [isPending],
  );

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    startTransition(async () => {
      const result = await generateDatePlan({ city, type });
      if (!result.ok) {
        setPlan("");
        setError(result.error);
        return;
      }
      setPlan(result.plan);
    });
  }

  return (
    <section id="date-generator" data-slot="section" className="line-b px-4 py-12 sm:py-20 md:py-24">
      <div className="container-main">
        <div className="mx-auto max-w-5xl">
          <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
            <div className="glass-1 rounded-3xl border border-border/80 p-6 sm:p-8">
              <div className="mb-6">
                <p className="mb-2 text-sm font-medium uppercase tracking-wide text-primary">
                  2. Input Bereich
                </p>
                <h2 className="text-2xl font-bold text-foreground md:text-3xl">
                  In wenigen Sekunden zum Date-Plan
                </h2>
                <p className="mt-3 text-muted-foreground">
                  Frauen beschreiben ihr perfektes Date. Du gibst nur Stadt und Typ ein
                  und bekommst daraus eine konkrete Idee.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <label htmlFor="city" className="text-sm font-medium text-foreground">
                    Stadt eingeben
                  </label>
                  <input
                    id="city"
                    type="text"
                    placeholder="z. B. Zürich"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="type" className="text-sm font-medium text-foreground">
                    Typ auswählen
                  </label>
                  <select
                    id="type"
                    value={type}
                    onChange={(e) => setType(e.target.value as DatePlanType)}
                    className={inputClass}
                  >
                    {TYPE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {buttonLabel}
                </button>
              </form>

              <p className="mt-5 text-sm text-muted-foreground">
                Als Frau kannst du deine perfekten Dates im{" "}
                <a href="/feed#date-wunsch-formular" className="font-medium text-primary underline-offset-4 hover:underline">
                  Feed beschreiben
                </a>
                . Diese echten Wünsche machen die Vorschläge besser.
              </p>
            </div>

            <div className="glass-1 rounded-3xl border border-border/80 p-6 sm:p-8">
              <div className="mb-6">
                <p className="mb-2 text-sm font-medium uppercase tracking-wide text-primary">
                  3. Output Bereich
                </p>
                <h2 className="text-2xl font-bold text-foreground md:text-3xl">
                  Dein Date-Plan
                </h2>
              </div>

              <div className="min-h-[360px] rounded-2xl border border-dashed border-border bg-background/80 p-5">
                {error ? (
                  <p className="whitespace-pre-wrap text-sm leading-7 text-destructive">
                    {error}
                  </p>
                ) : plan ? (
                  <div className="whitespace-pre-wrap text-sm leading-7 text-foreground">
                    {plan}
                  </div>
                ) : (
                  <p className="text-sm leading-7 text-muted-foreground">
                    Dein persönlicher Date-Plan erscheint hier…
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
