import { ArrowIcon } from "../../components/icons";
import { Field, SectionTitle, Select, TextInput } from "../../components/ui";
import { FOLDER_LABELS } from "../../config/labels";
import { destinationLabel } from "../../config/summary";
import { useWizard } from "../../state/WizardContext";
import type { Destination, UserFolderId } from "../../types";
import { USER_FOLDERS } from "../../types";

export function Destinations() {
  const { config, setConfig } = useWizard();
  const enabled = config.categories.filter((category) => category.enabled);

  function patchDest(id: string, dest: Partial<Destination>) {
    setConfig((current) => ({
      ...current,
      categories: current.categories.map((category) =>
        category.id === id
          ? { ...category, destination: { ...category.destination, ...dest } }
          : category,
      ),
    }));
  }

  return (
    <div>
      <SectionTitle
        title="¿A dónde va cada tipo?"
        description="Lee cada fila como una flecha: este tipo de archivo se irá a esa carpeta."
      />
      <div className="grid gap-3">
        {enabled.map((category) => (
          <div key={category.id} className="rounded-2xl border border-line bg-white p-4">
            <div className="mb-4 flex flex-wrap items-center gap-2 text-sm">
              <span className="rounded-full bg-accent-soft px-3 py-1 font-semibold text-accent-dark">
                {category.name}
              </span>
              <span className="inline-flex text-muted">
                <ArrowIcon />
              </span>
              <span className="font-semibold">{destinationLabel(category.destination)}</span>
            </div>
            <p className="mb-3 text-xs text-muted">
              {category.extensions.slice(0, 8).join(", ")}
              {category.extensions.length > 8 ? "…" : ""}
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Destino">
                <Select
                  value={
                    category.destination.type === "user_folder"
                      ? `user:${category.destination.folderId}`
                      : category.destination.type
                  }
                  onChange={(event) => {
                    const value = event.target.value;
                    if (value.startsWith("user:")) {
                      patchDest(category.id, {
                        type: "user_folder",
                        folderId: value.slice(5) as UserFolderId,
                      });
                      return;
                    }
                    patchDest(category.id, {
                      type: value as Destination["type"],
                    });
                  }}
                >
                  {USER_FOLDERS.map((id) => (
                    <option key={id} value={`user:${id}`}>
                      Carpeta {FOLDER_LABELS[id]}
                    </option>
                  ))}
                  <option value="inside_source">Subcarpeta dentro del origen</option>
                  <option value="custom">Ruta personalizada</option>
                </Select>
              </Field>
              <Field label="Subcarpeta (opcional)">
                <TextInput
                  value={category.destination.subfolder}
                  placeholder="PDF, Capturas…"
                  onChange={(event) =>
                    patchDest(category.id, { subfolder: event.target.value })
                  }
                />
              </Field>
            </div>
            {category.destination.type === "custom" ? (
              <div className="mt-3">
                <Field label="Ruta de Windows">
                  <TextInput
                    value={category.destination.customPath}
                    placeholder="D:\Ordenado\Fotos"
                    onChange={(event) =>
                      patchDest(category.id, { customPath: event.target.value })
                    }
                  />
                </Field>
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
