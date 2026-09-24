import type { UserFolderId } from "../types";

export function FolderMark({
  folderId,
  className = "",
}: {
  folderId?: UserFolderId | string;
  className?: string;
}) {
  const tone: Record<string, string> = {
    desktop: "bg-sky-100 text-sky-700",
    downloads: "bg-amber-100 text-amber-800",
    documents: "bg-teal-100 text-teal-800",
    pictures: "bg-rose-100 text-rose-700",
    videos: "bg-violet-100 text-violet-700",
    music: "bg-orange-100 text-orange-800",
    custom: "bg-slate-100 text-slate-700",
  };

  return (
    <span
      className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${tone[folderId ?? "custom"] ?? tone.custom} ${className}`}
      aria-hidden
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
        <path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h4.2c.4 0 .8.2 1.1.5l1.2 1.3c.3.3.7.5 1.1.5H18.5A2.5 2.5 0 0 1 21 9.8v7.7A2.5 2.5 0 0 1 18.5 20h-13A2.5 2.5 0 0 1 3 17.5v-10Z" />
      </svg>
    </span>
  );
}

export function ArrowIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M3 8h10M9 4l4 4-4 4"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function DownloadIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 4v11m0 0 4-4m-4 4-4-4M5 18h14"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
