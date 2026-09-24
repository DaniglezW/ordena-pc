import { ChoiceCard, Field, SectionTitle, TextInput, Toggle } from "../../components/ui";
import { useWizard } from "../../state/WizardContext";

export function Safety() {
  const { config, setConfig } = useWizard();

  return (
    <div>
      <SectionTitle
        title="Límites y comportamiento"
        description="Estas opciones evitan sustos: un tope de archivos, no tocar ocultos y qué hacer con lo que no encaje."
      />
      <div className="grid gap-5">
        <div className="rounded-2xl border border-line bg-white p-4">
          <Field
            label="Máximo de archivos por ejecución"
            hint="0 = sin límite (el programa sigue teniendo un tope interno de seguridad)."
          >
            <TextInput
              type="number"
              min={0}
              value={config.limits.maxFiles}
              onChange={(event) =>
                setConfig((current) => ({
                  ...current,
                  limits: {
                    ...current.limits,
                    maxFiles: Math.max(0, Number(event.target.value) || 0),
                  },
                }))
              }
            />
          </Field>
          <div className="mt-4">
            <Toggle
              checked={config.limits.includeHidden}
              onChange={(includeHidden) =>
                setConfig((current) => ({
                  ...current,
                  limits: { ...current.limits, includeHidden },
                }))
              }
              label="Incluir archivos ocultos"
              description="Mejor dejarlo apagado. Windows esconde esos archivos por algo."
            />
          </div>
        </div>

        <div>
          <h3 className="mb-1 text-sm font-semibold">Archivos que no encajan</h3>
          <p className="mb-3 text-xs text-muted">
            Lo que no sea foto, documento, etc. según lo que hayas activado.
          </p>
          <div className="grid gap-3">
            <ChoiceCard
              selected={config.uncategorized === "leave"}
              recommended
              title="Dejarlos donde están"
              description="Solo se mueve lo que hayas marcado."
              onClick={() =>
                setConfig((current) => ({ ...current, uncategorized: "leave" }))
              }
            />
            <ChoiceCard
              selected={config.uncategorized === "others_folder"}
              title="Llevarlos a una carpeta Otros"
              description="Se crea Otros dentro de cada origen."
              onClick={() =>
                setConfig((current) => ({
                  ...current,
                  uncategorized: "others_folder",
                }))
              }
            />
          </div>
        </div>

        <div>
          <h3 className="mb-1 text-sm font-semibold">Duplicados</h3>
          <p className="mb-3 text-xs text-muted">
            No se borra nada. Como mucho se apartan copias para que las revises.
          </p>
          <div className="grid gap-3">
            <ChoiceCard
              selected={config.limits.detectDuplicates === "off"}
              title="No buscar duplicados"
              onClick={() =>
                setConfig((current) => ({
                  ...current,
                  limits: { ...current.limits, detectDuplicates: "off" },
                }))
              }
            />
            <ChoiceCard
              selected={config.limits.detectDuplicates === "report"}
              title="Solo mencionarlos en el informe"
              onClick={() =>
                setConfig((current) => ({
                  ...current,
                  limits: { ...current.limits, detectDuplicates: "report" },
                }))
              }
            />
            <ChoiceCard
              selected={config.limits.detectDuplicates === "move"}
              title="Apartar copias a _Duplicados"
              description="Mueve las copias extra. El original se queda."
              onClick={() =>
                setConfig((current) => ({
                  ...current,
                  limits: { ...current.limits, detectDuplicates: "move" },
                }))
              }
            />
          </div>
        </div>
      </div>
    </div>
  );
}
