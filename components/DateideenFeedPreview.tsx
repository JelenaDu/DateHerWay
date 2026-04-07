import { Heart } from "lucide-react";

export function DateideenFeedPreview() {
  return (
    <section data-slot="section" className="line-b px-4 py-12 sm:py-24 md:py-32">
      <div className="container-main">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Traumdate gefaellig?
          </h2>
          <p className="text-muted-foreground mb-10">
            Hier erscheinen spaeter Date-Ideen von Frauen aus dem Feed. Momentan
            ist der Bereich noch leer.
          </p>
        </div>

        <div className="mx-auto max-w-3xl">
          <div className="glass-1 rounded-3xl border border-border/80 p-6 md:p-8">
            <div className="rounded-2xl border border-dashed border-border bg-background/70 p-8 text-center">
              <p className="text-lg font-semibold text-foreground mb-2">
                Noch keine Date-Ideen im Feed
              </p>
              <p className="text-sm text-muted-foreground mb-6">
                Sobald Frauen ihre Ideen eingeben, erscheinen sie hier mit einer
                Vorschau und einem Gefaellt-mir-Button.
              </p>
              <button
                type="button"
                disabled
                className="inline-flex items-center justify-center gap-2 rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-muted-foreground opacity-70"
              >
                <Heart className="size-4" />
                Gefaellt mir
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
