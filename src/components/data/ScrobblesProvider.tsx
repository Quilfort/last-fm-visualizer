"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { parseScrobblesCsv, type ArtistIds } from "@/lib/scrobbles/parse";
import { clearUpload, loadUpload, saveUpload } from "@/lib/scrobbles/store";
import type { Scrobble } from "@/lib/scrobbles/types";

/** Where the demo export is served from; `prebuild`/`predev` copy it there from `data/scrobbles/`. */
const DEMO_URL = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/demo/scrobbles.csv`;

/** What is happening while the data loads, for the loading screen. */
export type LoadingStep =
  | { step: "start" }
  | { step: "download"; bytes: number }
  | { step: "read" };

export type ScrobblesState =
  | ({ status: "loading" } & LoadingStep)
  | { status: "error"; message: string }
  | { status: "ready"; scrobbles: Scrobble[]; source: "demo" }
  | { status: "ready"; scrobbles: Scrobble[]; source: "upload"; fileName: string; artistIds: ArtistIds };

interface ScrobblesContextValue {
  state: ScrobblesState;
  /** Keeps an uploaded export in this browser and shows it everywhere. */
  applyUpload: (fileName: string, scrobbles: Scrobble[], artistIds?: ArtistIds) => Promise<void>;
  /** Forgets the upload and goes back to the demo data. */
  resetToDemo: () => Promise<void>;
}

const ScrobblesContext = createContext<ScrobblesContextValue | null>(null);

/** How often the loading screen hears how far the download is. */
const PROGRESS_INTERVAL_MS = 200;

/** Reads a response body, reporting the bytes received so far now and then. */
async function readWithProgress(response: Response, onProgress: (bytes: number) => void): Promise<string> {
  if (!response.body) return response.text();
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  const chunks: string[] = [];
  let bytes = 0;
  let lastReport = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    bytes += value.length; // characters, about the same as bytes for this mostly-ASCII file
    if (performance.now() - lastReport > PROGRESS_INTERVAL_MS) {
      lastReport = performance.now();
      onProgress(bytes);
    }
  }
  return chunks.join("");
}

/** Lets the browser paint the loading screen before a long, blocking step. */
const nextPaint = () => new Promise((resolve) => setTimeout(resolve, 50));

let demo: Promise<Scrobble[]> | null = null;
let demoListener: ((step: LoadingStep) => void) | null = null;

/** The demo export, fetched and parsed once per page load. */
function loadDemo(onStep: (step: LoadingStep) => void): Promise<Scrobble[]> {
  demoListener = onStep;
  const report = (step: LoadingStep) => demoListener?.(step);
  demo ??= (async () => {
    const response = await fetch(DEMO_URL);
    if (!response.ok) throw new Error(`The demo data could not be loaded (${response.status}).`);
    const csv = await readWithProgress(response, (bytes) => report({ step: "download", bytes }));
    report({ step: "read" });
    await nextPaint();
    return parseScrobblesCsv(csv);
  })().catch((error) => {
    demo = null; // allow a retry
    throw error;
  });
  return demo;
}

const errorMessage = (error: unknown) => (error instanceof Error ? error.message : String(error));

/** Loads the visitor's upload from this browser, or else the demo data, for every page. */
export function ScrobblesProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ScrobblesState>({ status: "loading", step: "start" });
  /** Set once an upload is shown, so a demo load that is still running can't replace it. */
  const uploadShown = useRef(false);

  const showDemo = useCallback(async () => {
    const show = (next: ScrobblesState) => {
      if (!uploadShown.current) setState(next);
    };
    try {
      const scrobbles = await loadDemo((step) => show({ status: "loading", ...step }));
      show({ status: "ready", source: "demo", scrobbles });
    } catch (error) {
      show({ status: "error", message: errorMessage(error) });
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadUpload()
      // No IndexedDB (e.g. some private windows): carry on with the demo.
      .catch(() => null)
      .then(async (upload) => {
        if (cancelled) return;
        if (upload) {
          const { fileName, scrobbles, artistIds = new Map() } = upload;
          setState({ status: "ready", source: "upload", fileName, scrobbles, artistIds });
        } else {
          await showDemo();
        }
      });
    return () => {
      cancelled = true;
    };
  }, [showDemo]);

  const applyUpload = useCallback(async (fileName: string, scrobbles: Scrobble[], artistIds: ArtistIds = new Map()) => {
    await saveUpload({ fileName, uploadedAt: new Date(), scrobbles, artistIds });
    uploadShown.current = true;
    setState({ status: "ready", source: "upload", fileName, scrobbles, artistIds });
  }, []);

  const resetToDemo = useCallback(async () => {
    uploadShown.current = false;
    setState({ status: "loading", step: "start" });
    await clearUpload().catch(() => undefined);
    await showDemo();
  }, [showDemo]);

  return <ScrobblesContext value={{ state, applyUpload, resetToDemo }}>{children}</ScrobblesContext>;
}

export function useScrobbles(): ScrobblesContextValue {
  const value = useContext(ScrobblesContext);
  if (!value) throw new Error("useScrobbles must be used inside <ScrobblesProvider>");
  return value;
}
