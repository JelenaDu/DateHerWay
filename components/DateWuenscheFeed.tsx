"use client";

import { useCallback, useEffect, useId, useMemo, useState } from "react";

const STORAGE_KEY = "date-wuensche-feed-v1";

export type DateWunschKategorie =
  | "romantisch"
  | "entspannt"
  | "abenteuerlich"
  | "foodie"
  | "sportlich";

export type DateWunschInteresse =
  | "foodie"
  | "natur-outdoor"
  | "kultur"
  | "nachtleben"
  | "aktivitaeten";

export type DateWunschEntry = {
  id: string;
  stadt: string;
  beschreibung: string;
  kategorie: DateWunschKategorie;
  interesse: DateWunschInteresse;
  budget: string;
  tageszeit: string;
  vonFrauBeschrieben: string;
  createdAt: string;
};

const STADT_OPTIONS = [
  "Zürich",
  "Genf",
  "Basel",
  "Bern",
  "Lausanne",
  "Winterthur",
  "Luzern",
  "St. Gallen",
  "Lugano",
  "Biel/Bienne",
  "Andere / andere Region",
];

const BUDGET_OPTIONS = [
  "Unter 50 CHF",
  "50–100 CHF",
  "100–200 CHF",
  "Über 200 CHF",
  "Egal / offen",
];

const TAGESZEIT_OPTIONS = ["Vormittag", "Nachmittag", "Abend"];

const KATEGORIE_OPTIONS: { value: DateWunschKategorie; label: string }[] = [
  {
    value: "romantisch",
    label: "Romantisch (mag schöne Momente & Atmosphäre)",
  },
  {
    value: "entspannt",
    label: "Entspannt (unkompliziert & locker)",
  },
  {
    value: "abenteuerlich",
    label: "Abenteuerlich (liebt neue Erlebnisse)",
  },
  {
    value: "foodie",
    label: "Foodie (genießt gutes Essen)",
  },
  {
    value: "sportlich",
    label: "Sportlich (ist gern aktiv)",
  },
];

const INTERESSEN_OPTIONS: { value: DateWunschInteresse; label: string }[] = [
  { value: "foodie", label: "Foodie (Essen & Restaurants)" },
  { value: "natur-outdoor", label: "Natur / Outdoor" },
  { value: "kultur", label: "Kultur (Museen, Ausstellungen)" },
  { value: "nachtleben", label: "Nachtleben (Bars, Drinks)" },
  { value: "aktivitaeten", label: "Aktivitäten (Sport, Action)" },
];

const BUDGET_FILTER_LET_ALL = "__alle__";
const DAUER_FILTER_LET_ALL = "__alle__";

function loadEntries(): DateWunschEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is DateWunschEntry =>
        typeof x === "object" &&
        x !== null &&
        typeof (x as DateWunschEntry).id === "string",
    );
  } catch {
    return [];
  }
}

function saveEntries(entries: DateWunschEntry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function resolveStadtChoice(
  stadt: string,
  stadtAndere: string,
): string {
  if (stadt === "Andere / andere Region") {
    return stadtAndere.trim() || "Andere";
  }
  return stadt.trim();
}

function stadtMatches(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

function filterMatches(
  all: DateWunschEntry[],
  opts: {
    stadt: string;
    kategorie: DateWunschKategorie;
    budgetFilter: string;
    tageszeitFilter: string;
  },
): DateWunschEntry[] {
  return all.filter((w) => {
    if (!stadtMatches(w.stadt, opts.stadt)) return false;
    if (w.kategorie !== opts.kategorie) return false;

    if (opts.budgetFilter !== BUDGET_FILTER_LET_ALL) {
      const womanOpen = w.budget === "Egal / offen";
      if (!womanOpen && w.budget !== opts.budgetFilter) return false;
    }

    if (
      opts.tageszeitFilter !== DAUER_FILTER_LET_ALL &&
      w.tageszeit !== opts.tageszeitFilter
    ) {
      return false;
    }

    return true;
  });
}

const inputClass =
  "border-input bg-background ring-offset-background placeholder:text-muted-foreground focus-visible:ring-ring flex h-10 w-full rounded-md border px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-hidden";

const labelClass = "text-sm font-medium text-foreground";

function kategorieLabel(k: DateWunschKategorie) {
  return KATEGORIE_OPTIONS.find((o) => o.value === k)?.label ?? k;
}

function interesseLabel(i: DateWunschInteresse) {
  return INTERESSEN_OPTIONS.find((o) => o.value === i)?.label ?? i;
}

type WunschCardProps = { entry: DateWunschEntry; mounted: boolean };

function WunschCard({ entry: e, mounted }: WunschCardProps) {
  return (
    <li className="glass-1 rounded-2xl p-6 md:p-8 border border-border/80">
      <div className="flex flex-wrap gap-2 mb-4">
        <span className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-foreground">
          {e.stadt}
        </span>
        <span className="inline-flex items-center rounded-full bg-primary/15 text-primary px-3 py-1 text-xs font-semibold">
          {kategorieLabel(e.kategorie)}
        </span>
        <span className="inline-flex items-center rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
          {interesseLabel(e.interesse)}
        </span>
        <span className="inline-flex items-center rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
          {e.budget}
        </span>
        <span className="inline-flex items-center rounded-full border border-border px-3 py-1 text-xs text-muted-foreground">
          {e.tageszeit}
        </span>
      </div>
      <p className="text-foreground leading-relaxed whitespace-pre-wrap mb-4">
        {e.beschreibung}
      </p>
      {e.vonFrauBeschrieben ? (
        <div className="border-t border-border pt-4 mt-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
            Von Frau beschrieben
          </p>
          <p className="text-sm text-muted-foreground whitespace-pre-wrap">
            {e.vonFrauBeschrieben}
          </p>
        </div>
      ) : null}
      <p className="text-xs text-muted-foreground mt-4">
        {mounted
          ? new Date(e.createdAt).toLocaleString("de-CH", {
              dateStyle: "medium",
              timeStyle: "short",
            })
          : ""}
      </p>
    </li>
  );
}

export function DateWuenscheFeed() {
  const uid = useId();
  const [entries, setEntries] = useState<DateWunschEntry[]>([]);
  const [mounted, setMounted] = useState(false);

  const [stadt, setStadt] = useState("");
  const [stadtAndere, setStadtAndere] = useState("");
  const [beschreibung, setBeschreibung] = useState("");
  const [kategorie, setKategorie] = useState<DateWunschKategorie>("romantisch");
  const [interesse, setInteresse] = useState<DateWunschInteresse>("foodie");
  const [budget, setBudget] = useState(BUDGET_OPTIONS[0]!);
  const [tageszeit, setTageszeit] = useState(TAGESZEIT_OPTIONS[0]!);
  const [vonFrauBeschrieben, setVonFrauBeschrieben] = useState("");

  const [mStadt, setMStadt] = useState("");
  const [mStadtAndere, setMStadtAndere] = useState("");
  const [mKategorie, setMKategorie] = useState<DateWunschKategorie>("romantisch");
  const [mBudgetFilter, setMBudgetFilter] = useState(BUDGET_FILTER_LET_ALL);
  const [mTageszeitFilter, setMTageszeitFilter] = useState(DAUER_FILTER_LET_ALL);
  const [mNotizen, setMNotizen] = useState("");
  const [matches, setMatches] = useState<DateWunschEntry[] | null>(null);

  useEffect(() => {
    setEntries(loadEntries());
    setMounted(true);
  }, []);

  const sorted = useMemo(
    () =>
      [...entries].sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
    [entries],
  );

  const persist = useCallback((next: DateWunschEntry[]) => {
    setEntries(next);
    saveEntries(next);
  }, []);

  const handleSubmitFrau = (e: React.FormEvent) => {
    e.preventDefault();
    const resolvedStadt = resolveStadtChoice(stadt, stadtAndere);
    if (!resolvedStadt || !beschreibung.trim()) return;

    const entry: DateWunschEntry = {
      id: crypto.randomUUID(),
      stadt: resolvedStadt,
      beschreibung: beschreibung.trim(),
      kategorie,
      interesse,
      budget,
      tageszeit,
      vonFrauBeschrieben: vonFrauBeschrieben.trim(),
      createdAt: new Date().toISOString(),
    };
    persist([entry, ...entries]);

    setBeschreibung("");
    setVonFrauBeschrieben("");
    setStadtAndere("");
  };

  const handleSubmitMann = (e: React.FormEvent) => {
    e.preventDefault();
    const resolved = resolveStadtChoice(mStadt, mStadtAndere);
    if (!resolved) return;

    const fresh = loadEntries();
    setEntries(fresh);

    const hit = filterMatches(fresh, {
      stadt: resolved,
      kategorie: mKategorie,
      budgetFilter: mBudgetFilter,
      tageszeitFilter: mTageszeitFilter,
    });
    setMatches(hit);
  };

  const sortedMatches = useMemo(
    () =>
      matches
        ? [...matches].sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          )
        : [],
    [matches],
  );

  return (
    <div className="space-y-16">
      <section
        data-slot="section"
        className="line-b px-4 py-12 sm:py-16 md:py-20"
        id="date-wunsch-formular"
      >
        <div className="container-main max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
              Wie sieht dein perfektes Date aus?
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Teile deine Idee und hilf dabei, dass mehr Frauen genau solche
              Dates erleben.
            </p>
          </div>

          <form
            onSubmit={handleSubmitFrau}
            className="glass-1 rounded-2xl p-6 md:p-8 space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 md:col-span-2">
                <label htmlFor={`${uid}-stadt`} className={labelClass}>
                  Stadt
                </label>
                <select
                  id={`${uid}-stadt`}
                  required
                  value={stadt}
                  onChange={(e) => setStadt(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Bitte wählen …</option>
                  {STADT_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              {stadt === "Andere / andere Region" && (
                <div className="space-y-2 md:col-span-2">
                  <label htmlFor={`${uid}-stadt-andere`} className={labelClass}>
                    Deine Stadt oder Region
                  </label>
                  <input
                    id={`${uid}-stadt-andere`}
                    type="text"
                    value={stadtAndere}
                    onChange={(e) => setStadtAndere(e.target.value)}
                    placeholder="z. B. Chur, Zug, …"
                    className={inputClass}
                    required
                  />
                </div>
              )}

              <div className="space-y-2 md:col-span-2">
                <label htmlFor={`${uid}-beschreibung`} className={labelClass}>
                  Beschreibung
                </label>
                <textarea
                  id={`${uid}-beschreibung`}
                  required
                  rows={5}
                  value={beschreibung}
                  onChange={(e) => setBeschreibung(e.target.value)}
                  placeholder="Wie stellst du dir das Date vor? Was ist dir wichtig?"
                  className={`${inputClass} min-h-[120px] py-3 resize-y`}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor={`${uid}-kategorie`} className={labelClass}>
                  Kategorie
                </label>
                <select
                  id={`${uid}-kategorie`}
                  value={kategorie}
                  onChange={(e) =>
                    setKategorie(e.target.value as DateWunschKategorie)
                  }
                  className={inputClass}
                >
                  {KATEGORIE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor={`${uid}-budget`} className={labelClass}>
                  Budget
                </label>
                <select
                  id={`${uid}-budget`}
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className={inputClass}
                >
                  {BUDGET_OPTIONS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 md:col-span-2">
                <label htmlFor={`${uid}-interesse`} className={labelClass}>
                  Interessen
                </label>
                <select
                  id={`${uid}-interesse`}
                  value={interesse}
                  onChange={(e) =>
                    setInteresse(e.target.value as DateWunschInteresse)
                  }
                  className={inputClass}
                >
                  {INTERESSEN_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 md:col-span-2">
                <label htmlFor={`${uid}-tageszeit`} className={labelClass}>
                  Tageszeit
                </label>
                <select
                  id={`${uid}-tageszeit`}
                  value={tageszeit}
                  onChange={(e) => setTageszeit(e.target.value)}
                  className={inputClass}
                >
                  {TAGESZEIT_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 md:col-span-2">
                <label htmlFor={`${uid}-von-frau`} className={labelClass}>
                  Von Frau beschrieben
                </label>
                <textarea
                  id={`${uid}-von-frau`}
                  rows={3}
                  value={vonFrauBeschrieben}
                  onChange={(e) => setVonFrauBeschrieben(e.target.value)}
                  placeholder="Optional: Stimme, Kontext oder Hinweis — in deinen eigenen Worten."
                  className={`${inputClass} min-h-[80px] py-3 resize-y`}
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-6 shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden"
              >
                Im Feed veröffentlichen
              </button>
            </div>
          </form>
        </div>
      </section>

      <section
        data-slot="section"
        className="line-b px-4 py-12 sm:py-16 md:py-20 bg-muted/30"
        id="date-wuensche-feed"
      >
        <div className="container-main max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
              Feed: Date-Wünsche
            </h2>
            <p className="text-muted-foreground">
              {mounted && sorted.length === 0
                ? "Noch keine Einträge — trag oben den ersten Wunsch ein."
                : `${sorted.length} Eintrag${sorted.length === 1 ? "" : "e"}`}
            </p>
          </div>

          <ul className="space-y-6">
            {sorted.map((e) => (
              <WunschCard key={e.id} entry={e} mounted={mounted} />
            ))}
          </ul>
        </div>
      </section>

      <section
        data-slot="section"
        className="line-b px-4 py-12 sm:py-16 md:py-20"
        id="date-vorschlaege-maenner"
      >
        <div className="container-main max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
              Plane Dates, die wirklich Eindruck machen.
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Beschreib sie kurz - wir planen dein Date. Wähle Stadt und Typ,
              und finde Ideen, die wirklich zu ihr passen.
            </p>
          </div>

          <form
            onSubmit={handleSubmitMann}
            className="glass-1 rounded-2xl p-6 md:p-8 space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2 md:col-span-2">
                <label htmlFor={`${uid}-m-stadt`} className={labelClass}>
                  Wo ist dein Date?
                </label>
                <select
                  id={`${uid}-m-stadt`}
                  required
                  value={mStadt}
                  onChange={(e) => setMStadt(e.target.value)}
                  className={inputClass}
                >
                  <option value="">Bitte wählen …</option>
                  {STADT_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              {mStadt === "Andere / andere Region" && (
                <div className="space-y-2 md:col-span-2">
                  <label htmlFor={`${uid}-m-stadt-andere`} className={labelClass}>
                    Stadt oder Region
                  </label>
                  <input
                    id={`${uid}-m-stadt-andere`}
                    type="text"
                    value={mStadtAndere}
                    onChange={(e) => setMStadtAndere(e.target.value)}
                    placeholder="Wie im Feed der Frauen angegeben"
                    className={inputClass}
                    required
                  />
                </div>
              )}

              <div className="space-y-2 md:col-span-2">
                <label htmlFor={`${uid}-m-kategorie`} className={labelClass}>
                  Wie schätzt du sie ein?
                </label>
                <select
                  id={`${uid}-m-kategorie`}
                  value={mKategorie}
                  onChange={(e) =>
                    setMKategorie(e.target.value as DateWunschKategorie)
                  }
                  className={inputClass}
                >
                  {KATEGORIE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <p className="text-xs text-muted-foreground">
                  Entspricht der Kategorie bei den Date-Wünschen im Feed
                  (romantisch, entspannt, abenteuerlich, foodie, sportlich).
                </p>
              </div>

              <div className="space-y-2">
                <label htmlFor={`${uid}-m-budget`} className={labelClass}>
                  Budget (Filter)
                </label>
                <select
                  id={`${uid}-m-budget`}
                  value={mBudgetFilter}
                  onChange={(e) => setMBudgetFilter(e.target.value)}
                  className={inputClass}
                >
                  <option value={BUDGET_FILTER_LET_ALL}>Egal — alle Budgets</option>
                  {BUDGET_OPTIONS.map((b) => (
                    <option key={b} value={b}>
                      Nur: {b}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor={`${uid}-m-tageszeit`} className={labelClass}>
                  Tageszeit (Filter)
                </label>
                <select
                  id={`${uid}-m-tageszeit`}
                  value={mTageszeitFilter}
                  onChange={(e) => setMTageszeitFilter(e.target.value)}
                  className={inputClass}
                >
                  <option value={DAUER_FILTER_LET_ALL}>Egal — alle Tageszeiten</option>
                  {TAGESZEIT_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      Nur: {option}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2 md:col-span-2">
                <label htmlFor={`${uid}-m-notizen`} className={labelClass}>
                  Notizen (optional)
                </label>
                <textarea
                  id={`${uid}-m-notizen`}
                  rows={3}
                  value={mNotizen}
                  onChange={(e) => setMNotizen(e.target.value)}
                  placeholder="Zusätzlicher Kontext — wird in dieser Demo noch nicht für die Suche genutzt; später für die KI."
                  className={`${inputClass} min-h-[80px] py-3 resize-y`}
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="inline-flex items-center justify-center rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-6 shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-hidden"
              >
                Passende Wünsche anzeigen
              </button>
            </div>
          </form>

          {matches !== null ? (
            <div className="mt-14" id="vorschlaege-ergebnis">
              <h3 className="text-xl font-bold text-foreground mb-2 text-center">
                Deine Vorschläge aus dem Feed
              </h3>
              <p className="text-center text-sm text-muted-foreground mb-8">
                {sortedMatches.length === 0
                  ? "Keine Einträge mit dieser Kombination. Probiere eine andere Kategorie oder schalte Budget/Tageszeit auf «Egal»."
                  : `${sortedMatches.length} passende${sortedMatches.length === 1 ? "r" : ""} Wunsch${sortedMatches.length === 1 ? "" : "e"}`}
              </p>
              {sortedMatches.length > 0 ? (
                <ul className="space-y-6">
                  {sortedMatches.map((e) => (
                    <WunschCard key={e.id} entry={e} mounted={mounted} />
                  ))}
                </ul>
              ) : null}
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}
