"use client";

import { useId, useMemo, useState, type FormEvent, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/Button";
import { findArtist, searchArtists } from "@/lib/quiz/artists";

interface ArtistPickerProps {
  /** The only names that can be answered. */
  names: string[];
  onAnswer: (artist: string) => void;
  onSkip: () => void;
}

/** A text field that suggests artists while you type and only accepts one of them. */
export function ArtistPicker({ names, onAnswer, onSkip }: ArtistPickerProps) {
  const id = useId();
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  /** The suggestion the arrow keys are on; -1 for none. */
  const [active, setActive] = useState(-1);
  const [error, setError] = useState<string | null>(null);

  const suggestions = useMemo(() => searchArtists(names, text), [names, text]);
  const showList = open && suggestions.length > 0;

  function choose(name: string) {
    setText(name);
    setOpen(false);
    setActive(-1);
    setError(null);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // Enter also ends the composing of e.g. Japanese text; that is not an answer.
    if (event.nativeEvent.isComposing) return;
    if ((event.key === "ArrowDown" || event.key === "ArrowUp") && suggestions.length > 0) {
      event.preventDefault();
      const step = event.key === "ArrowDown" ? 1 : -1;
      const from = !showList || active < 0 ? (step === 1 ? -1 : suggestions.length) : active;
      setActive((from + step + suggestions.length) % suggestions.length);
      setOpen(true);
    } else if (event.key === "Enter" && showList && active >= 0) {
      event.preventDefault();
      choose(suggestions[active]);
    } else if (event.key === "Escape" && showList) {
      event.preventDefault();
      setOpen(false);
      setActive(-1);
    }
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const artist = findArtist(names, text);
    if (artist) return onAnswer(artist);
    setError(
      text.trim()
        ? `“${text.trim()}” is not an artist you listened to. Pick a name from the list.`
        : "Type the name of an artist first.",
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-xl">
      <label htmlFor={`${id}-input`} className="text-sm text-muted">
        Artist
      </label>
      <div className="relative mt-1">
        <input
          id={`${id}-input`}
          type="text"
          role="combobox"
          aria-expanded={showList}
          aria-controls={`${id}-list`}
          aria-autocomplete="list"
          aria-activedescendant={showList && active >= 0 ? `${id}-${active}` : undefined}
          aria-invalid={error !== null}
          aria-describedby={error ? `${id}-error` : undefined}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          autoFocus
          placeholder="Start typing…"
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            setOpen(true);
            setActive(-1);
            setError(null);
          }}
          onKeyDown={handleKeyDown}
          onBlur={() => setOpen(false)}
          className="w-full border-b-4 border-accent bg-surface px-3 py-2.5 text-lg font-semibold placeholder:font-normal placeholder:text-muted"
        />
        <ul
          id={`${id}-list`}
          role="listbox"
          aria-label="Artists you listened to"
          hidden={!showList}
          className="absolute inset-x-0 top-full z-10 border border-border bg-background shadow-lg"
        >
          {suggestions.map((name, i) => (
            <li
              key={name}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === active}
              // Keeps the focus in the field, so the list does not close before the click.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => choose(name)}
              className={`cursor-pointer truncate px-3 py-2.5 ${i === active ? "bg-accent text-on-accent" : "hover:bg-surface"}`}
            >
              {name}
            </li>
          ))}
        </ul>
      </div>
      <p id={`${id}-error`} role="alert" className="mt-2 text-sm font-semibold break-words text-highlight empty:hidden">
        {error}
      </p>
      <div className="mt-5 flex items-center gap-6">
        <Button type="submit">Check answer</Button>
        <Button variant="plain" onClick={onSkip}>
          I don’t know
        </Button>
      </div>
    </form>
  );
}
