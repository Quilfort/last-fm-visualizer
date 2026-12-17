import type { CSSProperties } from "react";

/** Each bar bounces at its own pace, so together they look like music, not a metronome. */
const BARS = [
  { duration: "1.1s", delay: "-0.4s", rest: 0.5 },
  { duration: "0.8s", delay: "-0.2s", rest: 0.8 },
  { duration: "1.3s", delay: "-0.9s", rest: 0.4 },
  { duration: "0.9s", delay: "-0.5s", rest: 1 },
  { duration: "1.2s", delay: "-0.1s", rest: 0.7 },
  { duration: "0.7s", delay: "-0.6s", rest: 0.45 },
  { duration: "1s", delay: "-0.3s", rest: 0.6 },
];

const NOTES = [
  { left: "12%", delay: "0s", drift: "-14px", double: false },
  { left: "46%", delay: "0.8s", drift: "10px", double: true },
  { left: "76%", delay: "1.6s", drift: "16px", double: false },
];

/** An eighth note, or two beamed ones. */
function Note({ double }: { double: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="size-10" aria-hidden>
      {double ? (
        <path d="M9 3.5 21 1v13.5a3.5 3 0 1 1-2-2.7V5.6L11 7.3v9.2a3.5 3 0 1 1-2-2.7z" />
      ) : (
        <path d="M11 2h2c0 3 4 4 4 8-1-2-2.5-3-4-3.2V17a4 3.3 0 1 1-2-2.9z" />
      )}
    </svg>
  );
}

interface MusicLoaderProps {
  /** What is loading, e.g. "Loading the demo data". */
  title?: string;
  /** A second line, e.g. how far the download is. */
  detail?: string;
}

/**
 * Shown while the scrobbles load: blue equalizer bars with pink notes rising
 * over them, where the two inks mix. Pure CSS, so it costs no script.
 */
export function MusicLoader({ title = "Loading your listening history", detail }: MusicLoaderProps) {
  return (
    <div role="status" aria-live="polite" className="flex min-h-[50vh] flex-col items-center justify-center gap-6">
      <div className="relative isolate h-28 w-44" aria-hidden>
        <div className="flex h-full items-end justify-between">
          {BARS.map((bar, i) => (
            <span
              key={i}
              className="eq-bar block h-full w-4 bg-accent"
              style={
                { "--duration": bar.duration, "--delay": bar.delay, "--rest": bar.rest } as CSSProperties
              }
            />
          ))}
        </div>
        {NOTES.map((note, i) => (
          <span
            key={i}
            className="note-rise overprint absolute bottom-6 z-10 text-highlight"
            style={{ left: note.left, "--delay": note.delay, "--drift": note.drift } as CSSProperties}
          >
            <Note double={note.double} />
          </span>
        ))}
      </div>
      <div className="text-center">
        <p className="text-xl font-extrabold tracking-tight font-stretch-[125%]">{title}</p>
        <p className="mt-1 min-h-6 text-muted tabular-nums">{detail}</p>
      </div>
    </div>
  );
}
