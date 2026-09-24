import { SectionTitle } from "../../components/ui";

const POINTS = [
  {
    step: "1",
    title: "Elige las reglas",
    text: "Carpetas, tipos de archivo y destinos. Nada se mueve en esta página.",
  },
  {
    step: "2",
    title: "Descarga el programa",
    text: "Un ZIP con Organizador.exe y un texto en castellano que explica qué hará.",
  },
  {
    step: "3",
    title: "Simula y organiza",
    text: "En tu PC: primero ves qué haría, luego confirmas. Se puede deshacer.",
  },
];

export function Welcome() {
  return (
    <div>
      <p className="mb-3 inline-flex rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-dark">
        Gratis · sin cuenta · sin subir archivos
      </p>
      <SectionTitle
        title="Organiza tu PC a tu manera"
        description="En unos minutos decides cómo ordenar descargas, documentos o fotos. Luego te llevas un programa listo para abrir en Windows."
      />
      <div className="grid gap-3 sm:grid-cols-3">
        {POINTS.map((point) => (
          <div
            key={point.title}
            className="rounded-2xl border border-line bg-gradient-to-b from-white to-accent-soft/30 px-4 py-4"
          >
            <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-sm font-bold text-white">
              {point.step}
            </span>
            <h3 className="mt-3 text-sm font-semibold">{point.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-muted">{point.text}</p>
          </div>
        ))}
      </div>
      <ul className="mt-6 flex flex-wrap gap-2 text-xs font-semibold text-accent-dark">
        <li className="rounded-full bg-white px-3 py-1 ring-1 ring-line">No usa internet</li>
        <li className="rounded-full bg-white px-3 py-1 ring-1 ring-line">No pide administrador</li>
        <li className="rounded-full bg-white px-3 py-1 ring-1 ring-line">Se puede deshacer</li>
      </ul>
      <p className="mt-5 text-xs leading-relaxed text-muted">
        Esta página no sube tus archivos ni tus rutas a ningún servidor. Las reglas
        viajan dentro del programa que descargas, en tu ordenador.
      </p>
    </div>
  );
}
