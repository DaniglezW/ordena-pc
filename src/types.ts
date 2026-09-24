export type UserFolderId =
  | "desktop"
  | "downloads"
  | "documents"
  | "pictures"
  | "videos"
  | "music";

export type DestinationType = "user_folder" | "inside_source" | "custom";

export interface Destination {
  type: DestinationType;
  folderId: UserFolderId;
  subfolder: string;
  customPath: string;
}

export interface SourceConfig {
  id: string;
  kind: "known" | "custom";
  folderId?: UserFolderId;
  customPath?: string;
  enabled: boolean;
  includeSubfolders: boolean;
  maxDepth: number;
}

export interface CategoryConfig {
  id: string;
  name: string;
  enabled: boolean;
  extensions: string[];
  namePattern: string;
  destination: Destination;
  groupByDate: boolean;
  dateField: "modified" | "created";
  groupBySize: boolean;
  sizeThresholdMb: number;
}

export type ConflictPolicy = "rename" | "skip" | "conflicts_folder";
export type UncategorizedPolicy = "leave" | "others_folder";
export type DuplicatePolicy = "off" | "report" | "move";
export type FileAction = "move" | "copy";

export interface AppConfig {
  version: 1;
  action: FileAction;
  sources: SourceConfig[];
  categories: CategoryConfig[];
  uncategorized: UncategorizedPolicy;
  conflicts: ConflictPolicy;
  exclusions: {
    names: string[];
    extensions: string[];
    minSizeKb: number;
    maxSizeMb: number;
  };
  limits: {
    maxFiles: number;
    includeHidden: boolean;
    detectDuplicates: DuplicatePolicy;
  };
}

export const USER_FOLDERS: UserFolderId[] = [
  "desktop",
  "downloads",
  "documents",
  "pictures",
  "videos",
  "music",
];
