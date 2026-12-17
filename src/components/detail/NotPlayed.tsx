import Link from "next/link";
import { DocumentTitle } from "@/components/data/DocumentTitle";

interface NotPlayedProps {
  kind: "artist" | "album";
  name: string;
}

/** Shown on a detail page for an artist or album that is not in the loaded export. */
export function NotPlayed({ kind, name }: NotPlayedProps) {
  const overview = kind === "artist" ? "/artists" : "/albums";
  return (
    <div className="flex flex-col items-start gap-3">
      <DocumentTitle title={kind === "artist" ? "Artist not found" : "Album not found"} />
      <h1 className="text-3xl font-black tracking-tight break-words font-stretch-[125%]">
        {name ? `“${name}” is not in your plays` : `No ${kind} chosen`}
      </h1>
      <p className="max-w-[70ch] text-muted">
        This {kind} does not appear in the loaded export. Pick one from the list instead.
      </p>
      <Link href={overview} className="font-semibold text-accent hover:underline">
        All {kind}s
      </Link>
    </div>
  );
}
