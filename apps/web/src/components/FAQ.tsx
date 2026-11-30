"use client";

import { useState } from "react";

const answers = [
  ["What do the Image and Thumbnail tools compare?", "Load two supported images to inspect their framing, dimensions, format, and file size side by side. The Thumbnail tool presents the comparison in 16:9 frames. You can also simulate a crop, resize, or compression to see how an edit changes the original."],
  ["Where are my files processed?", "The public comparison tools read and process your selected images in your browser. They do not upload your comparison files to OriginTrace."],
  ["What does the Code sample do?", "It shows a predefined example of a code diff. The public demo does not accept code uploads or run a live code comparison."],
  ["What can the evidence support?", "Visible differences and file details can help you document an observation for review. Ownership, permission, and infringement are matters for the appropriate review or legal process."],
] as const;

export default function FAQ() {
  const [active, setActive] = useState<number | null>(0);

  return (
    <section id="faq" tabIndex={-1} className="faq-section" aria-labelledby="faq-heading">
      <h2 className="section-title" id="faq-heading">FAQ</h2>
      <div className="faq-list">
        {answers.map(([question, answer], index) => {
          const expanded = active === index;
          const triggerId = `faq-question-${index}`;
          const answerId = `faq-answer-${index}`;
          return (
            <div className="faq-row" key={question} data-expanded={expanded}>
              <h3>
                <button
                  type="button"
                  className="faq-trigger"
                  id={triggerId}
                  aria-expanded={expanded}
                  aria-controls={answerId}
                  onClick={() => setActive((current) => current === index ? null : index)}
                >
                  <span>{question}</span>
                  <span className="faq-icon" aria-hidden="true" />
                </button>
              </h3>
              <div className="faq-panel" id={answerId} role="region" aria-labelledby={triggerId} inert={!expanded}>
                <div className="faq-panel-inner">
                  <p className="faq-answer">{answer}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
