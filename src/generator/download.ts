import JSZip from "jszip";
import { buildHumanSummary, buildReadme } from "../config/summary";
import type { AppConfig } from "../types";
import { embedConfig } from "./embed";

export async function downloadPackage(config: AppConfig): Promise<void> {
  const engineUrl = `${import.meta.env.BASE_URL}Organizador.exe`;
  const response = await fetch(engineUrl);
  if (!response.ok) {
    throw new Error(
      "Falta Organizador.exe en la web. Compílalo con npm run engine.",
    );
  }

  const exeBytes = new Uint8Array(await response.arrayBuffer());
  const json = JSON.stringify(config);
  const customized = embedConfig(exeBytes, json);
  const zip = new JSZip();
  zip.file("Organizador.exe", customized);
  zip.file("Qué hará este programa.txt", "\uFEFF" + buildHumanSummary(config));
  zip.file("LEEME.txt", "\uFEFF" + buildReadme());

  const blob = await zip.generateAsync({
    type: "blob",
    compression: "DEFLATE",
    compressionOptions: { level: 6 },
  });

  const stamp = new Date().toISOString().slice(0, 10);
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `Organizador-de-archivos-${stamp}.zip`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}
