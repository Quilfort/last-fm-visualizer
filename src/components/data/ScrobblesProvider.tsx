"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { parseScrobblesCsv } from "@/lib/scrobbles/parse";
import { clearUpload, loadUpload, saveUpload } from "@/lib/scrobbles/store";
import type { Scrobble } from "@/lib/scrobbles/types";

/** Where the demo export is served from; `prebuild`/`predev` copy it there from `data/scrobbles/`. */
const DEMO_URL = `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/demo/scrobbles.csv`;

export type ScrobblesState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; scrobbles: Scrobble[]; source: "demo" }
  | { status: "ready"; scrobbles: Scrobble[]; source: "upload"; fileName: string };

interface ScrobblesContextValue {
  state: ScrobblesState;
  /** Keeps an uploaded export in this browser and shows it everywhere. */
  applyUpload: (fileName: string, scrobbles: Scrobble[]) => Promise<void>;
  /** Forgets the upload and goes back to the demo data. */
  resetToDemo: () => Promise<void>;
}

const ScrobblesContext = createContext<ScrobblesContextValue | null>(null);

let demo: Promise<Scrobble[]> | null = null;

/** The demo export, fetched and parsed once per page load. */
function loadDemo(): Promise<Scrobble[]> {
  demo ??= fetch(DEMO_URL)
    .then((response) => {
      if (!response.ok) throw new Error(`The demo data could not be loaded (${response.status}).`);
      return response.text();
    })
    .then(parseScrobblesCsv)
    .catch((error) => {
      demo = null; // allow a retry
      throw error;
    });
  return demo;
}

const errorMessage = (error: unknown) => (error instanceof Error ? error.message : String(error));

/** Loads the visitor's upload from this browser, or else the demo data, for every page. */
export function ScrobblesProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<ScrobblesState>({ status: "loading" });

  const showDemo = useCallback(async () => {
    try {
      setState({ status: "ready", source: "demo", scrobbles: await loadDemo() });
    } catch (error) {
      setState({ status: "error", message: errorMessage(error) });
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
          setState({ status: "ready", source: "upload", fileName: upload.fileName, scrobbles: upload.scrobbles });
        } else {
          await showDemo();
        }
      });
    return () => {
      cancelled = true;
    };
  }, [showDemo]);

  const applyUpload = useCallback(async (fileName: string, scrobbles: Scrobble[]) => {
    await saveUpload({ fileName, uploadedAt: new Date(), scrobbles });
    setState({ status: "ready", source: "upload", fileName, scrobbles });
  }, []);

  const resetToDemo = useCallback(async () => {
    setState({ status: "loading" });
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
