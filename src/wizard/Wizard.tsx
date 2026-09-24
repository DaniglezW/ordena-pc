import { useEffect, useState } from "react";
import { HelpDialog, SiteFooter } from "../components/SiteInfo";
import { Button } from "../components/ui";
import { configSnapshot } from "../config/summary";
import { validateConfig } from "../config/validate";
import { useWizard } from "../state/WizardContext";
import { Categories } from "./steps/Categories";
import { Conflicts } from "./steps/Conflicts";
import { Destinations } from "./steps/Destinations";
import { Exclusions } from "./steps/Exclusions";
import { Review } from "./steps/Review";
import { Safety } from "./steps/Safety";
import { Sources } from "./steps/Sources";
import { Welcome } from "./steps/Welcome";

const PANELS = [
  Welcome,
  Sources,
  Categories,
  Destinations,
  Conflicts,
  Exclusions,
  Safety,
  Review,
];

export function Wizard() {
  const { step, steps, config, next, back, setStep } = useWizard();
  const [helpOpen, setHelpOpen] = useState(false);
  const Panel = PANELS[step];
  const last = step === steps.length - 1;
  const errors = step > 0 ? validateConfig(config) : [];
  const snapshot = configSnapshot(config);
  const canAdvance =
    step === 0 ||
    (step === 1 && snapshot.sources.length > 0) ||
    (step === 2 && snapshot.categories.length > 0) ||
    step > 2;

  const blockReason =
    step === 1 && !canAdvance
      ? "Marca al menos una carpeta para continuar."
      : step === 2 && !canAdvance
        ? "Activa al menos un tipo de archivo."
        : "";

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [step]);

  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col px-4 pb-32 pt-7 sm:pt-10">
      <header className="mb-6 flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-accent text-white shadow-sm">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <path
                d="M4 8.5h6.2L12 10.5h8A2 2 0 0 1 22 12.5v6A2 2 0 0 1 20 20.5H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z"
                fill="currentColor"
              />
            </svg>
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accent">
              Para Windows
            </p>
            <h1 className="text-lg font-bold leading-tight">Organizador de Archivos</h1>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <button
            type="button"
            onClick={() => setHelpOpen(true)}
            className="text-xs font-semibold text-accent hover:text-accent-dark"
          >
            Ayuda
          </button>
          {step > 0 ? (
            <p className="hidden max-w-44 text-right text-xs leading-relaxed text-muted sm:block">
              {snapshot.sourceNames.slice(0, 2).join(" · ") || "Sin carpetas"}
              {snapshot.sourceNames.length > 2 ? "…" : ""}
              <span className="block text-ink/80">
                {snapshot.categories.length} tipos · {snapshot.actionLabel}
              </span>
            </p>
          ) : null}
        </div>
      </header>

      <div className="mb-6">
        <div className="mb-2 flex items-end justify-between gap-3">
          <p className="text-sm font-semibold">
            Paso {step + 1} de {steps.length}
            <span className="ml-2 font-medium text-muted">{steps[step]}</span>
          </p>
          <p className="text-xs text-muted">{Math.round(((step + 1) / steps.length) * 100)}%</p>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/80 ring-1 ring-line">
          <div
            className="h-full rounded-full bg-accent transition-all duration-300"
            style={{ width: `${((step + 1) / steps.length) * 100}%` }}
          />
        </div>
        <ol className="mt-3 flex gap-1.5">
          {steps.map((label, index) => {
            const active = index === step;
            const done = index < step;
            return (
              <li key={label} className="flex-1">
                <button
                  type="button"
                  title={label}
                  onClick={() => setStep(index)}
                  className={`h-1.5 w-full rounded-full transition ${
                    active ? "bg-accent" : done ? "bg-accent/40" : "bg-white ring-1 ring-line"
                  }`}
                  aria-label={`Ir a ${label}`}
                />
              </li>
            );
          })}
        </ol>
      </div>

      <main className="flex-1 rounded-[28px] border border-line bg-card/95 p-5 shadow-[0_16px_50px_-28px_rgba(15,60,50,0.35)] sm:p-8">
        <Panel />
      </main>

      <SiteFooter onHelp={() => setHelpOpen(true)} />
      <HelpDialog open={helpOpen} onClose={() => setHelpOpen(false)} />

      <footer className="fixed inset-x-0 bottom-0 z-10 border-t border-line/80 bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <Button variant="ghost" onClick={back} disabled={step === 0}>
            Atrás
          </Button>
          {last ? (
            <p className="text-xs text-muted">
              {errors.length
                ? "Corrige los avisos de arriba para descargar."
                : "Revisa el resumen y descarga cuando quieras."}
            </p>
          ) : (
            <div className="flex items-center gap-3">
              {blockReason ? (
                <p className="hidden text-xs text-muted sm:block">{blockReason}</p>
              ) : null}
              <Button onClick={next} disabled={!canAdvance}>
                Continuar
              </Button>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}
