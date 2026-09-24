import type { AppConfig } from "../types";

const EXT_RE = /^[a-zA-Z0-9]{1,12}$/;
const WIN_PATH_RE = /^[a-zA-Z]:[\\/]/;
const UNC_RE = /^\\\\[^\\/]+\\/;
const DANGEROUS_RE = /[&|<>^%\n\r]/;

export function isSafeWindowsPath(value: string): boolean {
  const path = value.trim();
  if (!path || DANGEROUS_RE.test(path)) return false;
  if (path.includes("..")) return false;
  return WIN_PATH_RE.test(path) || UNC_RE.test(path);
}

export function isSafeExtension(value: string): boolean {
  return EXT_RE.test(value.trim());
}

export function isSafeName(value: string): boolean {
  const name = value.trim();
  if (!name || name.length > 80) return false;
  if (DANGEROUS_RE.test(name)) return false;
  return !/[\\/:*?"<>|]/.test(name);
}

export function validateConfig(config: AppConfig): string[] {
  const errors: string[] = [];
  const enabledSources = config.sources.filter((s) => s.enabled);

  if (enabledSources.length === 0) {
    errors.push("Elige al menos una carpeta de origen.");
  }

  for (const source of enabledSources) {
    if (source.kind === "custom") {
      if (!source.customPath?.trim()) {
        errors.push("Hay una ruta personalizada vacía.");
      } else if (!isSafeWindowsPath(source.customPath)) {
        errors.push(
          `La ruta «${source.customPath}» no es válida. Usa algo como D:\\Carpeta.`,
        );
      }
    }
  }

  const enabledCategories = config.categories.filter((c) => c.enabled);
  if (enabledCategories.length === 0) {
    errors.push("Activa al menos una categoría de archivos.");
  }

  for (const category of enabledCategories) {
    if (category.extensions.length === 0 && !category.namePattern.trim()) {
      errors.push(
        `«${category.name}» no tiene extensiones ni un patrón de nombre.`,
      );
    }
    for (const ext of category.extensions) {
      if (!isSafeExtension(ext)) {
        errors.push(
          `La extensión «${ext}» en ${category.name} no es válida. Solo letras y números.`,
        );
      }
    }
    if (category.namePattern.trim()) {
      if (DANGEROUS_RE.test(category.namePattern) || category.namePattern.length > 80) {
        errors.push(`El patrón de «${category.name}» no es válido.`);
      }
    }
    if (category.destination.type === "custom") {
      if (!isSafeWindowsPath(category.destination.customPath)) {
        errors.push(
          `El destino de «${category.name}» no es una ruta de Windows válida.`,
        );
      }
    }
    if (
      category.destination.subfolder &&
      !isSafeName(category.destination.subfolder.split(/[\\/]/).join(""))
    ) {
      const parts = category.destination.subfolder.split(/[\\/]/);
      if (parts.some((part) => part && !isSafeName(part))) {
        errors.push(
          `La subcarpeta de destino de «${category.name}» tiene caracteres no permitidos.`,
        );
      }
    }
  }

  for (const name of config.exclusions.names) {
    if (name.trim() && !isSafeName(name) && name !== ".git") {
      if (DANGEROUS_RE.test(name) || /[\\/:*?"<>|]/.test(name)) {
        errors.push(`El nombre excluido «${name}» no es válido.`);
      }
    }
  }

  for (const ext of config.exclusions.extensions) {
    if (!isSafeExtension(ext)) {
      errors.push(`La extensión excluida «${ext}» no es válida.`);
    }
  }

  return errors;
}
