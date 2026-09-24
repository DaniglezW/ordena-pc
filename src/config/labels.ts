import type { UserFolderId } from "../types";

export const FOLDER_LABELS: Record<UserFolderId, string> = {
  desktop: "Escritorio",
  downloads: "Descargas",
  documents: "Documentos",
  pictures: "Imágenes",
  videos: "Vídeos",
  music: "Música",
};

export const FOLDER_HINTS: Record<UserFolderId, string> = {
  desktop: "Los iconos y archivos sueltos del escritorio",
  downloads: "Lo que baja el navegador y otras apps",
  documents: "La carpeta Documentos de Windows",
  pictures: "La carpeta Imágenes de Windows",
  videos: "La carpeta Vídeos de Windows",
  music: "La carpeta Música de Windows",
};

export const DEPTH_LABELS: Record<number, string> = {
  1: "Solo esa carpeta",
  2: "Un nivel de subcarpetas",
  3: "Dos niveles de subcarpetas",
  0: "Todas las subcarpetas (con tope de seguridad)",
};
