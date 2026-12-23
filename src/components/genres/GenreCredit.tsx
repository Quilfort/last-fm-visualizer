const LINK = "font-semibold text-accent hover:underline";

/** Where the genres come from; their license asks for it. */
export function GenreCredit() {
  return (
    <p className="text-sm text-muted">
      Genres from{" "}
      <a href="https://musicbrainz.org" target="_blank" rel="noreferrer" className={LINK}>
        MusicBrainz
      </a>
      , via{" "}
      <a href="https://listenbrainz.org" target="_blank" rel="noreferrer" className={LINK}>
        ListenBrainz
      </a>{" "}
      (
      <a
        href="https://creativecommons.org/licenses/by-nc-sa/3.0/"
        target="_blank"
        rel="noreferrer"
        className={LINK}
      >
        CC BY-NC-SA 3.0
      </a>
      ), sorted into main genres by this site.
    </p>
  );
}
