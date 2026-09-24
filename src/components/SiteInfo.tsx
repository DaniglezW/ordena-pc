import { useEffect } from "react";
import { SITE } from "../site";

const HELP_ITEMS = [
  {
    title: "Cómo usar el programa",
    text: "Descarga el ZIP, descomprímelo y abre Organizador.exe. La primera vez pulsa «Ver qué haría»: no mueve nada, solo te enseña qué haría.",
  },
  {
    title: "Si Windows dice que protegió tu PC",
    text: "Es el aviso normal para programas sin firma de empresa. Pulsa «Más información» y luego «Ejecutar de todas formas». El programa no usa internet y no pide ser administrador.",
  },
  {
    title: "Deshacer",
    text: "Si no te gusta el resultado, en la misma ventana pulsa «Deshacer». Solo puede revertir la última organización, y solo si los archivos siguen donde se dejaron.",
  },
  {
    title: "Privacidad",
    text: "Esta web no pide cuenta ni sube tus archivos o rutas. Las reglas viajan dentro del programa que descargas, en tu ordenador.",
  },
];

export function HelpDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-30 flex items-end justify-center bg-ink/40 p-4 sm:items-center"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="ayuda-titulo"
        className="max-h-[85vh] w-full max-w-lg overflow-auto rounded-3xl bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent">
              {SITE.product}
            </p>
            <h2 id="ayuda-titulo" className="text-xl font-bold">
              Ayuda
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-2 py-1 text-sm font-semibold text-muted hover:text-ink"
          >
            Cerrar
          </button>
        </div>
        <div className="grid gap-4">
          {HELP_ITEMS.map((item) => (
            <div key={item.title}>
              <h3 className="text-sm font-semibold">{item.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{item.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-5 text-xs leading-relaxed text-muted">
          Tú eliges las carpetas. Simula primero. El uso del programa es bajo tu
          responsabilidad.
        </p>
        <p className="mt-3 text-sm">
          ¿Dudas?{" "}
          <a
            className="font-semibold text-accent hover:text-accent-dark"
            href={`mailto:${SITE.email}`}
          >
            {SITE.email}
          </a>
        </p>
      </div>
    </div>
  );
}

export function SiteFooter({ onHelp }: { onHelp: () => void }) {
  const year = new Date().getFullYear();

  return (
    <div className="mt-8 border-t border-line/70 pt-5 text-center text-xs leading-relaxed text-muted">
      <p>
        © {year} {SITE.author}. Todos los derechos reservados.
      </p>
      <p className="mt-2">
        {SITE.product} no sube tus archivos. Tú eliges las carpetas; simula
        primero y úsalo bajo tu responsabilidad.
      </p>
      <p className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 font-semibold">
        <button type="button" className="text-accent hover:text-accent-dark" onClick={onHelp}>
          Ayuda
        </button>
        <a className="text-accent hover:text-accent-dark" href={`mailto:${SITE.email}`}>
          Contacto
        </a>
        <a
          className="text-accent hover:text-accent-dark"
          href={SITE.github}
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub
        </a>
      </p>
    </div>
  );
}
