import { ChoiceCard, SectionTitle } from "../../components/ui";
import { useWizard } from "../../state/WizardContext";

export function Conflicts() {
  const { config, setConfig } = useWizard();

  return (
    <div>
      <SectionTitle
        title="¿Mover o copiar?"
        description="Mover deja la carpeta de origen más limpia. Copiar conserva el original por si acaso."
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <ChoiceCard
          selected={config.action === "move"}
          recommended
          title="Mover"
          description="Sale de la carpeta de origen y queda ordenado en el destino."
          onClick={() => setConfig((current) => ({ ...current, action: "move" }))}
        />
        <ChoiceCard
          selected={config.action === "copy"}
          title="Copiar"
          description="Deja el original donde está y crea una copia ordenada."
          onClick={() => setConfig((current) => ({ ...current, action: "copy" }))}
        />
      </div>

      <h3 className="mt-8 text-base font-bold">Si el nombre ya existe</h3>
      <p className="mt-1 mb-3 text-sm text-muted">
        Nunca se sobrescribe. Elige qué hacer cuando en el destino ya hay un
        <span className="font-semibold text-ink"> informe.pdf</span>.
      </p>
      <div className="grid gap-3">
        <ChoiceCard
          selected={config.conflicts === "rename"}
          recommended
          title="Renombrar"
          description="Pasará a llamarse informe (1).pdf"
          onClick={() =>
            setConfig((current) => ({ ...current, conflicts: "rename" }))
          }
        />
        <ChoiceCard
          selected={config.conflicts === "skip"}
          title="Dejarlo en su sitio"
          description="No lo mueve y lo anota en el informe."
          onClick={() =>
            setConfig((current) => ({ ...current, conflicts: "skip" }))
          }
        />
        <ChoiceCard
          selected={config.conflicts === "conflicts_folder"}
          title="Apartar a _Conflictos"
          description="Lo deja en una carpeta aparte para que lo revises."
          onClick={() =>
            setConfig((current) => ({
              ...current,
              conflicts: "conflicts_folder",
            }))
          }
        />
      </div>
    </div>
  );
}
