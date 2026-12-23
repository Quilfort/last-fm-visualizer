"use client";

import { useRouter } from "next/navigation";
import { useState, type ChangeEvent } from "react";
import { useScrobbles } from "@/components/data/ScrobblesProvider";
import { formatNumber } from "@/lib/format";
import { InvalidExportError, readExportFile } from "@/lib/scrobbles/readExport";

const EXPORT_URL = "https://mainstream.ghan.nl/export.html";

type UploadState =
  | { status: "idle" }
  | { status: "reading"; fileName: string }
  | { status: "done"; count: number }
  | { status: "error"; message: string };

const STEPS = [
  <>
    Open the{" "}
    <a href={EXPORT_URL} target="_blank" rel="noreferrer" className="font-semibold text-accent hover:underline">
      Last.fm export tool
    </a>{" "}
    and enter your Last.fm username.
  </>,
  <>
    Under <strong>Select Type</strong>, choose <strong>Scrobbles</strong>, then export and download the CSV.
  </>,
  <>Pick the downloaded file below. Big histories take a few seconds to read.</>,
];

/** Explains how to get a Last.fm export and loads the one the visitor picks. */
export function UploadView() {
  const router = useRouter();
  const { applyUpload } = useScrobbles();
  const [upload, setUpload] = useState<UploadState>({ status: "idle" });

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // picking the same file again should run again
    if (!file) return;

    setUpload({ status: "reading", fileName: file.name });
    try {
      const { scrobbles, artistIds } = await readExportFile(file);
      await applyUpload(file.name, scrobbles, artistIds);
      setUpload({ status: "done", count: scrobbles.length });
      router.push("/");
    } catch (error) {
      const message =
        error instanceof InvalidExportError
          ? error.message
          : `The file could not be read or saved in this browser (${error instanceof Error ? error.message : error}).`;
      setUpload({ status: "error", message });
    }
  }

  const reading = upload.status === "reading";

  return (
    <>
      <header>
        <h1 className="text-4xl leading-none font-black tracking-tight font-stretch-[125%] sm:text-5xl">
          Upload own data
        </h1>
        <p className="mt-2 max-w-[70ch] text-muted">
          See your own listening history here. Your file is read in this browser and kept only on this device. To find
          genres, the browser sends the names and IDs of artists the site does not know yet, and song IDs, to
          ListenBrainz and MusicBrainz; not when or how often you played them.
        </p>
      </header>

      <ol className="grid gap-3 md:grid-cols-3">
        {STEPS.map((step, i) => (
          <li key={i} className="bg-surface px-4 pt-3 pb-4">
            <p className="text-4xl leading-none font-bold text-highlight tabular-nums font-stretch-[62%]">{i + 1}</p>
            <p className="mt-2">{step}</p>
          </li>
        ))}
      </ol>

      <section className="flex flex-col items-start gap-3">
        <label
          className={`inline-block cursor-pointer bg-accent px-5 py-3 font-semibold text-on-accent hover:opacity-90 ${
            reading ? "pointer-events-none opacity-60" : ""
          }`}
        >
          {reading ? "Reading file…" : "Choose CSV file"}
          <input type="file" accept=".csv,text/csv" onChange={handleFile} disabled={reading} className="sr-only" />
        </label>

        <p role="status" aria-live="polite" className="max-w-[70ch] text-sm">
          {upload.status === "reading" && <span className="text-muted">Reading {upload.fileName}…</span>}
          {upload.status === "done" && <span>{formatNumber(upload.count)} plays loaded.</span>}
          {upload.status === "error" && <span className="font-semibold text-highlight">{upload.message}</span>}
        </p>
      </section>
    </>
  );
}
