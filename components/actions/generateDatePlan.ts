"use server";

export type DatePlanType =
  | "romantisch"
  | "entspannt"
  | "abenteuerlich"
  | "foodie"
  | "sportlich";

export type GenerateDatePlanInput = {
  city: string;
  type: DatePlanType;
};

export type GenerateDatePlanResult =
  | { ok: true; plan: string }
  | { ok: false; error: string };

function getPrompt(city: string, type: DatePlanType) {
  return `Erstelle ein konkretes, kreatives und realistisches Date in ${city} fuer eine Frau, die ${type} ist.
Das Date soll einen klaren Ablauf haben (Start, Hauptteil, Abschluss).
Vermeide generische Vorschlaege und sei so spezifisch wie moeglich.`;
}

function extractText(payload: unknown): string {
  if (!payload || typeof payload !== "object") return "";

  const maybe = payload as {
    output_text?: string;
    output?: Array<{
      content?: Array<{ type?: string; text?: string }>;
    }>;
  };

  if (typeof maybe.output_text === "string" && maybe.output_text.trim()) {
    return maybe.output_text.trim();
  }

  const parts =
    maybe.output
      ?.flatMap((item) => item.content ?? [])
      .filter((item) => item.type === "output_text" && typeof item.text === "string")
      .map((item) => item.text?.trim() ?? "")
      .filter(Boolean) ?? [];

  return parts.join("\n\n").trim();
}

export async function generateDatePlan({
  city,
  type,
}: GenerateDatePlanInput): Promise<GenerateDatePlanResult> {
  const trimmedCity = city.trim();

  if (!trimmedCity) {
    return { ok: false, error: "Bitte gib eine Stadt ein." };
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return {
      ok: false,
      error:
        "OPENAI_API_KEY fehlt. Lege einen API-Key in deiner lokalen Umgebungsdatei an.",
    };
  }

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
        input: [
          {
            role: "system",
            content:
              "Du bist ein hilfreicher Dating-Planer. Antworte auf Deutsch. Gib einen konkreten Plan mit den Abschnitten Start, Hauptteil und Abschluss aus.",
          },
          {
            role: "user",
            content: getPrompt(trimmedCity, type),
          },
        ],
      }),
      signal: AbortSignal.timeout(30000),
    });

    if (!response.ok) {
      const details = await response.text();
      return {
        ok: false,
        error: `Die KI konnte gerade keinen Plan erzeugen. ${details || ""}`.trim(),
      };
    }

    const json = (await response.json()) as unknown;
    const plan = extractText(json);

    if (!plan) {
      return {
        ok: false,
        error: "Die KI hat keinen verwertbaren Date-Plan zurueckgegeben.",
      };
    }

    return { ok: true, plan };
  } catch {
    return {
      ok: false,
      error:
        "Beim Generieren ist ein Fehler aufgetreten. Bitte pruefe deinen API-Key und versuche es erneut.",
    };
  }
}
