const NAV_ITEMS = [
  { href: "#hero", label: "Top" },
  { href: "#walkthrough", label: "How it works" },
  { href: "#compare", label: "Compare" },
  { href: "#evidence", label: "Evidence" },
];

export default function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto max-w-shell px-6 py-12">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-start">
          <div>
            <p className="text-[17px] font-medium tracking-tight text-primary">OriginTrace</p>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-secondary">
              Creator provenance tools by Team Orbit.
            </p>
          </div>
          <nav aria-label="Footer">
            <ul className="flex flex-col gap-1 md:flex-row md:gap-7">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="inline-flex py-1.5 text-sm text-secondary underline-offset-4 transition-colors hover:text-primary hover:underline"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-10 flex flex-col justify-between gap-3 border-t border-line pt-6 md:flex-row">
          <p className="text-sm text-secondary">© 2026 Team Orbit. All rights reserved.</p>
          <p className="max-w-xl text-sm text-secondary/80">
            Sample artwork is generated for this demo. Inter Tight and JetBrains Mono are used
            under the SIL Open Font License. Registration and notices are planned features.
          </p>
        </div>
      </div>
    </footer>
  );
}
