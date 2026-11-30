import { CODE_SAMPLE } from "./codeSample";

function Column({ heading, lines, sign }: {
  heading: string;
  lines: typeof CODE_SAMPLE.original;
  sign: "−" | "+";
}) {
  return (
    <div className="workspace-code-column">
      <h3>{heading}</h3>
      <div tabIndex={0} aria-label={heading} role="region" className="workspace-code-scroll">
        <pre>
          {lines.map(({ n, code, changed }) => (
            <span className="workspace-code-line" data-change={changed ? sign : undefined} key={n}>
              <span className="workspace-code-number">{n}</span>
              <span className="workspace-code-sign" aria-hidden="true">{changed ? sign : " "}</span>
              {changed && <span className="sr-only">{sign === "−" ? "Original line. " : "Changed line. "}</span>}
              <code>{code}</code>
            </span>
          ))}
        </pre>
      </div>
    </div>
  );
}

export default function CodeWorkspace() {
  return (
    <section className="workspace-desk workspace-code" aria-labelledby="code-sample-title">
      <div className="workspace-code-header">
        <h2 id="code-sample-title">Sample diff</h2>
        <p className="workspace-code-filename">{CODE_SAMPLE.filename}</p>
      </div>
      <div className="workspace-frames">
        <Column heading="Original" lines={CODE_SAMPLE.original} sign="−" />
        <Column heading="Changed version" lines={CODE_SAMPLE.variant} sign="+" />
      </div>
      <div className="workspace-notes">
        <p>Highlighted lines show changes to identifiers and grid layout.</p>
        <p>Team Orbit sample, MIT licensed.</p>
      </div>
    </section>
  );
}
