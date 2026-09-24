import { useState } from "react";
import { ArrowIcon, DownloadIcon } from "../../components/icons";
import { Button, SectionTitle } from "../../components/ui";
import {
  buildHumanSummary,
  configSnapshot,
  destinationLabel,
  sourceLabel,
} from "../../config/summary";
import { validateConfig } from "../../config/validate";
import { downloadPackage } from "../../generator/download";
import { useWizard } from "../../state/WizardContext";

export function Review() {
  const { config } = useWizard();
  const errors = validateConfig(config);
  const summary = buildHumanSummary(config);
  const snapshot = configSnapshot(config);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  async function download() {
    if (errors.length) return;
    setBusy(true);
    setMessage(null);
    setFailed(false);
    try {
      await downloadPackage(config);
      setMessage("Descarga lista. Descomprime el ZIP y abre Organizador.exe.");
    } catch (error) {
      setFailed(true);
      setMessage(
        error instanceof Error
          ? error.message
          : "No se pudo generar el programa. Inténtalo de nuevo.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <SectionTitle
        title="Revisa y descarga"
        description="Esto es lo que hará el programa. Si te encaja, descárgalo. Si no, vuelve atrás y cámbialo."
      />
      {errors.length ? (
        <div className="mb-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <p className="font-semibold">Hay que corregir esto antes de descargar:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid gap-3">
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            Mirará en
          </p>
          <p className="mt-1 text-sm font-semibold">
            {snapshot.sources.map(sourceLabel).join(" · ") || "Ninguna carpeta"}
          </p>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted">
            {config.action === "copy" ? "Copiará" : "Moverá"}
          </p>
          <ul className="mt-2 grid gap-2">
            {snapshot.categories.map((category) => (
              <li
                key={category.id}
                className="flex flex-wrap items-center gap-2 text-sm"
              >
                <span className="font-semibold">{category.name}</span>
                <span className="text-muted">
                  <ArrowIcon />
                </span>
                <span>{destinationLabel(category.destination)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <details className="mt-4 rounded-2xl border border-line bg-paper/70 px-4 py-3">
        <summary className="cursor-pointer text-sm font-semibold text-accent-dark">
          Ver el texto exacto que irá en el programa
        </summary>
        <pre className="mt-3 max-h-64 overflow-auto whitespace-pre-wrap text-sm leading-relaxed text-ink">
          {summary}
        </pre>
      </details>

      <div className="mt-6 rounded-2xl bg-accent px-5 py-5 text-white">
        <p className="text-lg font-bold">Listo para descargar</p>
        <p className="mt-1 text-sm text-emerald-50">
          ZIP con el programa y dos textos en castellano. Nada de código de esta web.
        </p>
        <Button
          variant="secondary"
          className="mt-4 border-0 bg-white text-accent-dark hover:bg-emerald-50"
          onClick={download}
          disabled={busy || errors.length > 0}
        >
          <DownloadIcon />
          {busy ? "Preparando…" : "Descargar programa"}
        </Button>
      </div>

      {message ? (
        <p className={`mt-4 text-sm ${failed ? "text-red-700" : "text-accent-dark"}`}>
          {message}
        </p>
      ) : null}

      <ol className="mt-5 grid gap-2 text-xs text-muted sm:grid-cols-3">
        <li className="rounded-xl bg-white px-3 py-2 ring-1 ring-line">
          <span className="font-semibold text-ink">1.</span> Descomprime el ZIP
        </li>
        <li className="rounded-xl bg-white px-3 py-2 ring-1 ring-line">
          <span className="font-semibold text-ink">2.</span> Abre Organizador.exe
        </li>
        <li className="rounded-xl bg-white px-3 py-2 ring-1 ring-line">
          <span className="font-semibold text-ink">3.</span> Pulsa «Ver qué haría»
        </li>
      </ol>
    </div>
  );
}
