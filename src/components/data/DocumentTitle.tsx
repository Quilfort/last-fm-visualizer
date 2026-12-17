/**
 * The browser tab's title for a page whose subject is only known in the
 * browser (the detail pages). React puts the <title> in the document head.
 */
export function DocumentTitle({ title }: { title: string }) {
  return <title>{`${title} · Last.fm Visualizer`}</title>;
}
