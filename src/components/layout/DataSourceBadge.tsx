"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useScrobbles } from "@/components/data/ScrobblesProvider";

/** Which export the site shows (the demo or your upload), with the way to change it. */
export function DataSourceBadge() {
  const { state, resetToDemo } = useScrobbles();
  const onUploadPage = usePathname() === "/upload";

  return (
    <div className="flex min-w-0 items-center gap-4 text-sm">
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
