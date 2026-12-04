/**
 * A placeholder for a screen that hasn't been exported yet. Shows the file it expects,
 * so the page can be reviewed before the assets exist. Swap for Figure, Compare or FigureTabs once they do.
 */
export function AssetSlot({
  file,
  what,
  tag,
  ratio = "16 / 10",
  caption,
}: {
  /** Expected path under /public */
  file: string;
  /** What the screen should show */
  what: string;
  tag?: "Old" | "New";
  ratio?: string;
  caption?: string;
}) {
  return (
    <figure className="ar-fig" data-size="wide">
      <div className="ar-fig-media ar-slot" style={{ aspectRatio: ratio }}>
        {tag ? <span className="ar-slot-tag">{tag}</span> : null}
        <p className="ar-slot-what">{what}</p>
        <code className="ar-slot-file">{file}</code>
      </div>
      {caption ? <figcaption>{caption}</figcaption> : null}
    </figure>
  );
}
