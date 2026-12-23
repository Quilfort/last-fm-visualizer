// @vitest-environment jsdom
import { act, createElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { scrobble } from "@/lib/scrobbles/testing";

// jsdom has no IndexedDB: a browser without an earlier upload.
vi.mock("@/lib/scrobbles/store", () => ({
  loadUpload: async () => null,
  saveUpload: async () => undefined,
  clearUpload: async () => undefined,
}));

const DEMO_CSV = [
  "uts,utc_time,artist,artist_mbid,album,album_mbid,track,track_mbid",
  '"1700000000","14 Nov 2023, 22:13","Demo artist","","Demo album","","Demo song",""',
].join("\n");

const upload = [scrobble("My artist", "My song")];

let root: Root;
let context: ReturnType<typeof import("./ScrobblesProvider").useScrobbles>;
let answerDemo: (response: Response) => void;

/** Lets the demo load run to its end, including its short pause before parsing. */
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 150)));

beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("fetch", () => new Promise<Response>((resolve) => (answerDemo = resolve)));
  vi.resetModules(); // the demo is cached per page load
  const { ScrobblesProvider, useScrobbles } = await import("./ScrobblesProvider");
  function Probe() {
    const value = useScrobbles();
    context = value;
    return null;
  }
  root = createRoot(document.createElement("div"));
  await act(async () => root.render(createElement(ScrobblesProvider, null, createElement(Probe))));
});

afterEach(async () => {
  await act(async () => root.unmount());
  vi.unstubAllGlobals();
});

test("shows the demo when nothing is uploaded", async () => {
  answerDemo(new Response(DEMO_CSV));
  await settle();
  expect(context.state).toMatchObject({ status: "ready", source: "demo", scrobbles: [{ artist: "Demo artist" }] });
});

test("keeps an upload when the demo finishes loading later", async () => {
  await act(() => context.applyUpload("mine.csv", upload));
  answerDemo(new Response(DEMO_CSV));
  await settle();
  expect(context.state).toMatchObject({ status: "ready", source: "upload", fileName: "mine.csv" });
});

test("keeps an upload when the demo fails later", async () => {
  await act(() => context.applyUpload("mine.csv", upload));
  answerDemo(new Response("", { status: 500 }));
  await settle();
  expect(context.state).toMatchObject({ status: "ready", source: "upload", fileName: "mine.csv" });
});

test("keeps an upload on screen while the demo is still downloading", async () => {
  await act(() => context.applyUpload("mine.csv", upload));
  const encoder = new TextEncoder();
  // One chunk arrives and the download stays open.
  const body = new ReadableStream({ start: (stream) => stream.enqueue(encoder.encode(DEMO_CSV)) });
  answerDemo(new Response(body));
  await settle();
  expect(context.state).toMatchObject({ status: "ready", source: "upload", fileName: "mine.csv" });
});

test("goes back to the demo on request, also while it is still loading", async () => {
  await act(() => context.applyUpload("mine.csv", upload));
  let reset: Promise<void>;
  await act(async () => {
    reset = context.resetToDemo();
  });
  answerDemo(new Response(DEMO_CSV));
  await settle();
  await reset!;
  expect(context.state).toMatchObject({ status: "ready", source: "demo" });
});
