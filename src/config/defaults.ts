import type {
  AppConfig,
  CategoryConfig,
  Destination,
  SourceConfig,
  UserFolderId,
} from "../types";

function dest(
  type: Destination["type"],
  folderId: UserFolderId,
  subfolder = "",
): Destination {
  return { type, folderId, subfolder, customPath: "" };
}

function known(folderId: UserFolderId, enabled: boolean): SourceConfig {
  return {
    id: folderId,
    kind: "known",
    folderId,
    enabled,
    includeSubfolders: false,
    maxDepth: 1,
  };
}

export function defaultCategories(): CategoryConfig[] {
  return [
    {
      id: "documents",
      name: "Documentos",
      enabled: true,
      extensions: [
        "pdf",
        "doc",
        "docx",
        "odt",
        "txt",
        "rtf",
        "xlsx",
        "xls",
        "csv",
        "pptx",
        "ppt",
      ],
      namePattern: "",
      destination: dest("user_folder", "documents"),
      groupByDate: false,
      dateField: "modified",
      groupBySize: false,
      sizeThresholdMb: 100,
    },
    {
      id: "images",
      name: "Imágenes",
      enabled: true,
      extensions: [
        "jpg",
        "jpeg",
        "png",
        "gif",
        "webp",
        "bmp",
        "svg",
        "heic",
        "ico",
      ],
      namePattern: "",
      destination: dest("user_folder", "pictures"),
      groupByDate: false,
      dateField: "modified",
      groupBySize: false,
      sizeThresholdMb: 100,
    },
    {
      id: "videos",
      name: "Vídeos",
      enabled: true,
      extensions: ["mp4", "mkv", "avi", "mov", "wmv", "webm"],
      namePattern: "",
      destination: dest("user_folder", "videos"),
      groupByDate: false,
      dateField: "modified",
      groupBySize: false,
      sizeThresholdMb: 100,
    },
    {
      id: "audio",
      name: "Audio",
      enabled: true,
      extensions: ["mp3", "wav", "flac", "aac", "ogg", "m4a"],
      namePattern: "",
      destination: dest("user_folder", "music"),
      groupByDate: false,
      dateField: "modified",
      groupBySize: false,
      sizeThresholdMb: 100,
    },
    {
      id: "archives",
      name: "Comprimidos",
      enabled: true,
      extensions: ["zip", "rar", "7z", "tar", "gz"],
      namePattern: "",
      destination: dest("inside_source", "downloads", "Comprimidos"),
      groupByDate: false,
      dateField: "modified",
      groupBySize: false,
      sizeThresholdMb: 100,
    },
    {
      id: "code",
      name: "Código",
      enabled: false,
      extensions: ["py", "js", "ts", "html", "css", "json", "xml", "java", "cs"],
      namePattern: "",
      destination: dest("user_folder", "documents", "Código"),
      groupByDate: false,
      dateField: "modified",
      groupBySize: false,
      sizeThresholdMb: 100,
    },
    {
      id: "installers",
      name: "Instaladores",
      enabled: false,
      extensions: ["msi", "msix"],
      namePattern: "",
      destination: dest("inside_source", "downloads", "Instaladores"),
      groupByDate: false,
      dateField: "modified",
      groupBySize: false,
      sizeThresholdMb: 100,
    },
    {
      id: "shortcuts",
      name: "Accesos directos",
      enabled: false,
      extensions: ["lnk"],
      namePattern: "",
      destination: dest("inside_source", "desktop", "Accesos directos"),
      groupByDate: false,
      dateField: "modified",
      groupBySize: false,
      sizeThresholdMb: 100,
    },
  ];
}

export function createDefaultConfig(): AppConfig {
  return {
    version: 1,
    action: "move",
    sources: [
      known("desktop", false),
      known("downloads", true),
      known("documents", false),
      known("pictures", false),
      known("videos", false),
      known("music", false),
    ],
    categories: defaultCategories(),
    uncategorized: "leave",
    conflicts: "rename",
    exclusions: {
      names: ["desktop.ini", "Thumbs.db", ".git", "node_modules"],
      extensions: ["tmp", "crdownload", "partial", "download"],
      minSizeKb: 0,
      maxSizeMb: 0,
    },
    limits: {
      maxFiles: 2000,
      includeHidden: false,
      detectDuplicates: "off",
    },
  };
}

export function newCustomSource(): SourceConfig {
  return {
    id: `custom-${Date.now()}`,
    kind: "custom",
    customPath: "",
    enabled: true,
    includeSubfolders: false,
    maxDepth: 1,
  };
}
