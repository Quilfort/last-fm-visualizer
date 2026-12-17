import { EXPECTED_HEADER, isValidHeader, parseScrobblesCsv } from "./parse";
import type { Scrobble } from "./types";

/** An upload that is not a usable scrobbles export; the message is shown to the visitor. */
export class InvalidExportError extends Error {}

/** Bytes read to check line 1; the header is about 70 characters long. */
const HEADER_BYTES = 4096;

/**
 * Reads a Last.fm scrobbles export the visitor picked. Line 1 is checked
 * first, so a wrong file is refused before the whole of it is read.
 */
export async function readExportFile(file: Blob): Promise<Scrobble[]> {
  if (!isValidHeader(await file.slice(0, HEADER_BYTES).text())) {
    throw new InvalidExportError(
      `This is not a scrobbles export: line 1 must be "${EXPECTED_HEADER}". Pick "Scrobbles" as the type when you export.`,
    );
  }

  const scrobbles = parseScrobblesCsv(await file.text());
  if (scrobbles.length === 0) {
    throw new InvalidExportError("The file has the right header but no plays in it.");
  }
  return scrobbles;
}
