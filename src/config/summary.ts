import { FOLDER_LABELS } from "./labels";
import type { AppConfig, Destination, SourceConfig } from "../types";

export function sourceLabel(source: SourceConfig): string {
  if (source.kind === "known" && source.folderId) {
    return FOLDER_LABELS[source.folderId];
  }
  return source.customPath?.trim() || "Ruta personalizada";
}

export function destinationLabel(dest: Destination): string {
  const sub = dest.subfolder.trim();
  const suffix = sub ? ` / ${sub.replace(/\\/g, " / ")}` : "";
  if (dest.type === "custom") {
    return (dest.customPath.trim() || "ruta personalizada") + suffix;
  }
  if (dest.type === "inside_source") {
    return `una subcarpeta del origen${suffix || ""}`;
  }
  return FOLDER_LABELS[dest.folderId] + suffix;
}

export function configSnapshot(config: AppConfig) {
  const sources = config.sources.filter((source) => source.enabled);
  const categories = config.categories.filter((category) => category.enabled);
  return {
    sources,
    categories,
    sourceNames: sources.map(sourceLabel),
    actionLabel: config.action === "copy" ? "Copiar" : "Mover",
  };
}

export function buildHumanSummary(config: AppConfig): string {
  const sources = config.sources.filter((s) => s.enabled);
  const categories = config.categories.filter((c) => c.enabled);
  const action = config.action === "copy" ? "COPIARÁ" : "MOVERÁ";
  const lines: string[] = [];

  lines.push("Este programa NO usa internet y NO pide ser administrador.");
  lines.push("");
  lines.push("Va a MIRAR (no borrar) en:");
  for (const source of sources) {
    const depth =
      source.includeSubfolders && source.maxDepth === 0
        ? "incluyendo subcarpetas"
        : source.includeSubfolders
          ? `hasta ${source.maxDepth} nivel${source.maxDepth === 1 ? "" : "es"}`
          : "sin entrar en subcarpetas";
    lines.push(`  • ${sourceLabel(source)}  (${depth})`);
  }

  lines.push("");
  lines.push(`${action}:`);
  for (const category of categories) {
    const exts = category.extensions.length
      ? ` (${category.extensions.join(", ")})`
      : "";
    const pattern = category.namePattern.trim()
      ? `, nombres como ${category.namePattern}`
      : "";
    let extra = "";
    if (category.groupByDate) {
      extra += ", agrupado por fecha";
    }
    if (category.groupBySize) {
      extra += `, los de más de ${category.sizeThresholdMb} MB aparte`;
    }
    lines.push(
      `  • ${category.name}${exts}${pattern}  →  ${destinationLabel(category.destination)}${extra}`,
    );
  }

  if (config.uncategorized === "leave") {
    lines.push("  • Lo demás  →  se deja donde está");
  } else {
    lines.push("  • Lo demás  →  carpeta Otros dentro del origen");
  }

  lines.push("");
  if (config.conflicts === "rename") {
    lines.push(
      "Si un archivo ya existe en destino: lo renombra (informe (1).pdf).",
    );
  } else if (config.conflicts === "skip") {
    lines.push("Si un archivo ya existe en destino: lo deja en su sitio.");
  } else {
    lines.push("Si un archivo ya existe en destino: lo aparta a _Conflictos.");
  }

  if (config.exclusions.names.length || config.exclusions.extensions.length) {
    const bits = [
      ...config.exclusions.names,
      ...config.exclusions.extensions.map((e) => `.${e}`),
    ];
    lines.push(`No tocará: ${bits.join(", ")}.`);
  }

  if (config.limits.maxFiles > 0) {
    lines.push(
      `Como máximo organizará ${config.limits.maxFiles} archivos por vez.`,
    );
  }

  if (config.limits.detectDuplicates === "report") {
    lines.push("Si hay duplicados, solo los mencionará en el informe.");
  } else if (config.limits.detectDuplicates === "move") {
    lines.push("Si hay duplicados, apartará las copias a _Duplicados.");
  }

  lines.push("");
  lines.push('La primera vez se recomienda pulsar "Ver qué haría".');
  lines.push('Si no te gusta el resultado, usa "Deshacer".');

  return lines.join("\n");
}

export function buildReadme(): string {
  return [
    "Organizador de Archivos",
    "=======================",
    "",
    "1. Descomprime esta carpeta donde quieras.",
    "2. Abre Organizador.exe.",
    "3. Lee el resumen y pulsa «Ver qué haría» la primera vez.",
    "4. Si te encaja, pulsa «Organizar ahora».",
    "5. Si te arrepientes, pulsa «Deshacer última organización».",
    "",
    "Si Windows dice «Windows protegió tu PC»:",
    "es porque este programa no está firmado por una empresa (es habitual",
    "en software pequeño). Pulsa «Más información» y luego «Ejecutar de todas formas».",
    "El programa no usa internet y no pide ser administrador.",
    "",
    "Lee también «Qué hará este programa.txt» antes de usarlo.",
    "Puedes borrar esta carpeta cuando termines; no se instala nada.",
    "",
  ].join("\n");
}
