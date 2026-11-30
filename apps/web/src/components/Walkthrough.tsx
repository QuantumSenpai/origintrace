import WorkflowScene from "./WorkflowScene";

export default function Walkthrough() {
  return (
    <section id="walkthrough" tabIndex={-1} className="home-section" aria-labelledby="method-heading">
      <h2 id="method-heading" className="section-title">How it works</h2>
      <WorkflowScene />
    </section>
  );
}
