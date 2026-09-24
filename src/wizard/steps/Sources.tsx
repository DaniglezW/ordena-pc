import { FolderMark } from "../../components/icons";
import {
  Button,
  Field,
  SectionTitle,
  Select,
  TextInput,
} from "../../components/ui";
import { newCustomSource } from "../../config/defaults";
import { DEPTH_LABELS, FOLDER_HINTS, FOLDER_LABELS } from "../../config/labels";
import { isSafeWindowsPath } from "../../config/validate";
import { useWizard } from "../../state/WizardContext";
import type { SourceConfig, UserFolderId } from "../../types";
import { USER_FOLDERS } from "../../types";

function DepthSelect({
  source,
  onChange,
}: {
  source: SourceConfig;
  onChange: (partial: Partial<SourceConfig>) => void;
}) {
  return (
    <Select
      value={source.includeSubfolders ? String(source.maxDepth) : "none"}
      onChange={(event) => {
        const value = event.target.value;
        if (value === "none") {
          onChange({ includeSubfolders: false, maxDepth: 1 });
          return;
        }
        onChange({ includeSubfolders: true, maxDepth: Number(value) });
      }}
    >
      <option value="none">No entrar en subcarpetas</option>
      <option value="2">{DEPTH_LABELS[2]}</option>
      <option value="3">{DEPTH_LABELS[3]}</option>
      <option value="0">{DEPTH_LABELS[0]}</option>
    </Select>
  );
}

export function Sources() {
  const { config, setConfig } = useWizard();

  function patch(id: string, partial: Partial<SourceConfig>) {
    setConfig((current) => ({
      ...current,
      sources: current.sources.map((source) =>
        source.id === id ? { ...source, ...partial } : source,
      ),
    }));
  }

  return (
    <div>
      <SectionTitle
        title="¿Qué carpetas quieres ordenar?"
        description="Marca solo donde haya desorden. El Escritorio viene desmarcado a propósito: mover iconos suele molestar más que ayudar."
      />
      <div className="grid gap-3">
        {USER_FOLDERS.map((folderId: UserFolderId) => {
          const source = config.sources.find((item) => item.id === folderId);
          if (!source) return null;
          return (
            <div
              key={folderId}
              className={`overflow-hidden rounded-2xl border transition ${
                source.enabled
                  ? "border-accent bg-accent-soft/40 ring-1 ring-accent/10"
                  : "border-line bg-white"
              }`}
            >
              <button
                type="button"
                onClick={() => patch(source.id, { enabled: !source.enabled })}
                className="flex w-full items-start gap-3 px-4 py-3.5 text-left"
              >
                <FolderMark folderId={folderId} />
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">
                    {FOLDER_LABELS[folderId]}
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                    {FOLDER_HINTS[folderId]}
                  </span>
                </span>
                <span
                  className={`mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                    source.enabled
                      ? "border-accent bg-accent text-white"
                      : "border-slate-300 bg-white"
                  }`}
                >
                  {source.enabled ? (
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                      <path
                        d="M2.5 6.2 4.8 8.5 9.5 3.5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : null}
                </span>
              </button>
              {source.enabled ? (
                <div className="border-t border-accent/15 px-4 py-3">
                  <Field label="¿También las subcarpetas?">
                    <DepthSelect
                      source={source}
                      onChange={(partial) => patch(source.id, partial)}
                    />
                  </Field>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      <div className="mt-8">
        <h3 className="text-sm font-semibold">Otra carpeta de tu disco</h3>
        <p className="mt-1 text-xs text-muted">
          Por ejemplo D:\Trabajo. El programa la usará en tu Windows, no en esta web.
        </p>
        <div className="mt-3 grid gap-3">
          {config.sources
            .filter((source) => source.kind === "custom")
            .map((source) => {
              const invalid =
                Boolean(source.customPath?.trim()) &&
                !isSafeWindowsPath(source.customPath ?? "");
              return (
                <div
                  key={source.id}
                  className="rounded-2xl border border-line bg-white p-4"
                >
                  <div className="mb-3 flex items-center gap-3">
                    <FolderMark folderId="custom" />
                    <span className="text-sm font-semibold">Ruta personalizada</span>
                  </div>
                  <Field
                    label="Ruta de Windows"
                    hint={
                      invalid
                        ? "Usa una ruta como D:\\Carpeta. No se aceptan comandos ni .."
                        : undefined
                    }
                  >
                    <TextInput
                      value={source.customPath ?? ""}
                      placeholder="D:\Mis archivos"
                      className={invalid ? "border-red-300" : ""}
                      onChange={(event) =>
                        patch(source.id, { customPath: event.target.value })
                      }
                    />
                  </Field>
                  <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
                    <div className="min-w-56 flex-1">
                      <Field label="Subcarpetas">
                        <DepthSelect
                          source={source}
                          onChange={(partial) => patch(source.id, partial)}
                        />
                      </Field>
                    </div>
                    <Button
                      variant="ghost"
                      onClick={() =>
                        setConfig((current) => ({
                          ...current,
                          sources: current.sources.filter(
                            (item) => item.id !== source.id,
                          ),
                        }))
                      }
                    >
                      Quitar
                    </Button>
                  </div>
                </div>
              );
            })}
        </div>
        <Button
          className="mt-3"
          variant="secondary"
          onClick={() =>
            setConfig((current) => ({
              ...current,
              sources: [...current.sources, newCustomSource()],
            }))
          }
        >
          Añadir otra carpeta
        </Button>
      </div>
    </div>
  );
}
