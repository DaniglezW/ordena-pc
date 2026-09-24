import {
  Field,
  SectionTitle,
  Select,
  TagList,
  TextInput,
  Toggle,
} from "../../components/ui";
import { isSafeExtension } from "../../config/validate";
import { useWizard } from "../../state/WizardContext";
import type { CategoryConfig } from "../../types";

export function Categories() {
  const { config, setConfig } = useWizard();

  function patch(id: string, partial: Partial<CategoryConfig>) {
    setConfig((current) => ({
      ...current,
      categories: current.categories.map((category) =>
        category.id === id ? { ...category, ...partial } : category,
      ),
    }));
  }

  return (
    <div>
      <SectionTitle
        title="¿Qué tipos de archivo se organizan?"
        description="Activa solo lo que te interese. Puedes editar las extensiones: escribe pdf y pulsa Enter. Los .exe van desactivados a propósito."
      />
      <div className="grid gap-3">
        {config.categories.map((category) => (
          <div
            key={category.id}
            className={`rounded-2xl border p-4 transition ${
              category.enabled
                ? "border-accent/40 bg-white shadow-sm"
                : "border-line bg-white/70"
            }`}
          >
            <Toggle
              plain
              checked={category.enabled}
              onChange={(enabled) => patch(category.id, { enabled })}
              label={category.name}
              description={
                category.enabled
                  ? category.extensions.slice(0, 8).join(", ") +
                    (category.extensions.length > 8 ? "…" : "")
                  : "Desactivada"
              }
            />
            {category.enabled ? (
              <div className="mt-4 grid gap-4 border-t border-line pt-4">
                <Field label="Extensiones" hint="Sin el punto. Ejemplo: pdf">
                  <TagList
                    values={category.extensions}
                    onChange={(extensions) => patch(category.id, { extensions })}
                    placeholder="Añadir y pulsar Enter"
                    validate={isSafeExtension}
                  />
                </Field>
                <details className="rounded-xl bg-paper/80 px-3 py-2">
                  <summary className="cursor-pointer text-sm font-semibold text-accent-dark">
                    Opciones extra (fecha, tamaño, nombre)
                  </summary>
                  <div className="mt-4 grid gap-4 pb-2">
                    <Field
                      label="Patrón de nombre"
                      hint="Ejemplo: Captura*.png. Vacío = solo por extensión."
                    >
                      <TextInput
                        value={category.namePattern}
                        placeholder="Opcional"
                        onChange={(event) =>
                          patch(category.id, { namePattern: event.target.value })
                        }
                      />
                    </Field>
                    <Toggle
                      checked={category.groupByDate}
                      onChange={(groupByDate) => patch(category.id, { groupByDate })}
                      label="Agrupar por fecha"
                      description="Crea subcarpetas 2026/09 según la fecha del archivo"
                    />
                    {category.groupByDate ? (
                      <Field label="Usar fecha de">
                        <Select
                          value={category.dateField}
                          onChange={(event) =>
                            patch(category.id, {
                              dateField:
                                event.target.value === "created"
                                  ? "created"
                                  : "modified",
                            })
                          }
                        >
                          <option value="modified">Última modificación</option>
                          <option value="created">Creación</option>
                        </Select>
                      </Field>
                    ) : null}
                    <Toggle
                      checked={category.groupBySize}
                      onChange={(groupBySize) => patch(category.id, { groupBySize })}
                      label="Apartar archivos grandes"
                      description="Los que superen el umbral irán a «Archivos grandes»"
                    />
                    {category.groupBySize ? (
                      <Field label="Umbral en MB">
                        <TextInput
                          type="number"
                          min={1}
                          value={category.sizeThresholdMb}
                          onChange={(event) =>
                            patch(category.id, {
                              sizeThresholdMb: Math.max(
                                1,
                                Number(event.target.value) || 1,
                              ),
                            })
                          }
                        />
                      </Field>
                    ) : null}
                  </div>
                </details>
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
