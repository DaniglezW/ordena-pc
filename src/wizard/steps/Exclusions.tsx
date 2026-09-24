import { Field, SectionTitle, TagList, TextInput } from "../../components/ui";
import { isSafeExtension } from "../../config/validate";
import { useWizard } from "../../state/WizardContext";

export function Exclusions() {
  const { config, setConfig } = useWizard();

  return (
    <div>
      <SectionTitle
        title="Qué no se debe tocar"
        description="Windows y Program Files ya están vetados. Aquí añades lo tuyo: nombres, extensiones o tamaños que quieres dejar en paz."
      />
      <div className="grid gap-5">
        <div className="rounded-2xl border border-line bg-white p-4">
          <Field
            label="Nombres o carpetas a ignorar"
            hint="Pulsa Enter para añadir. Ejemplo: node_modules"
          >
            <TagList
              values={config.exclusions.names}
              onChange={(names) =>
                setConfig((current) => ({
                  ...current,
                  exclusions: { ...current.exclusions, names },
                }))
              }
              placeholder="Nombre y Enter"
            />
          </Field>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <Field
            label="Extensiones a ignorar"
            hint="Descargas a medias, temporales…"
          >
            <TagList
              values={config.exclusions.extensions}
              onChange={(extensions) =>
                setConfig((current) => ({
                  ...current,
                  exclusions: { ...current.exclusions, extensions },
                }))
              }
              placeholder="tmp y Enter"
              validate={isSafeExtension}
            />
          </Field>
        </div>
        <div className="rounded-2xl border border-line bg-white p-4">
          <p className="mb-3 text-sm font-semibold">Filtro por tamaño</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Ignorar más pequeños que (KB)" hint="0 = sin mínimo">
              <TextInput
                type="number"
                min={0}
                value={config.exclusions.minSizeKb}
                onChange={(event) =>
                  setConfig((current) => ({
                    ...current,
                    exclusions: {
                      ...current.exclusions,
                      minSizeKb: Math.max(0, Number(event.target.value) || 0),
                    },
                  }))
                }
              />
            </Field>
            <Field label="Ignorar más grandes que (MB)" hint="0 = sin máximo">
              <TextInput
                type="number"
                min={0}
                value={config.exclusions.maxSizeMb}
                onChange={(event) =>
                  setConfig((current) => ({
                    ...current,
                    exclusions: {
                      ...current.exclusions,
                      maxSizeMb: Math.max(0, Number(event.target.value) || 0),
                    },
                  }))
                }
              />
            </Field>
          </div>
        </div>
      </div>
    </div>
  );
}
