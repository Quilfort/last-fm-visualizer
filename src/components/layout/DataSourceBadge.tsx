"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useGenres } from "@/components/data/GenresProvider";
import { useScrobbles } from "@/components/data/ScrobblesProvider";
import { formatNumber } from "@/lib/format";

/** Which export the site shows (the demo or your upload), with the way to change it. */
export function DataSourceBadge() {
  const { state, resetToDemo } = useScrobbles();
  const genres = useGenres();
  const progress = genres.status === "ready" ? genres.progress : null;
  const onUploadPage = usePathname() === "/upload";

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-4 text-sm">
      {progress && (
        <span className="whitespace-nowrap text-muted tabular-nums">
          Finding genres: {formatNumber(progress.done)} of {formatNumber(progress.total)} artists
        </span>
      )}
      {state.status === "ready" && (
        <span className="min-w-0 truncate text-muted">
          {state.source === "demo" ? (
            "Demo data"
          ) : (
            <>
              Your data · <span title={state.fileName}>{state.fileName}</span>
            </>
          )}
        </span>
      )}
      {state.status === "ready" && state.source === "upload" && (
        <button
          type="button"
          onClick={() => void resetToDemo()}
          className="font-semibold whitespace-nowrap text-muted hover:text-foreground"
        >
          Back to demo
        </button>
      )}
      <Link
        href="/upload"
        aria-current={onUploadPage ? "page" : undefined}
        className={`border-b-4 py-3 font-semibold whitespace-nowrap ${
          onUploadPage ? "border-highlight text-foreground" : "border-transparent text-accent hover:text-foreground"
        }`}
      >
        Upload own data
      </Link>
    </div>
  );
}
