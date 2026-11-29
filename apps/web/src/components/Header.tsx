"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Fingerprint, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { durations, easing } from "@/lib/motion";

const NAV_ITEMS = [
  { href: "#walkthrough", label: "How it works" },
  { href: "#compare", label: "Compare" },
  { href: "#evidence", label: "Evidence" },
];

const CTA_HREF = "#compare";

function focusSection(href: string) {
  const target = document.getElementById(href.slice(1));
  if (target) target.focus({ preventScroll: true });
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const panel = panelRef.current;
    const trigger = triggerRef.current;
    if (!panel || !trigger) return undefined;

    panel.querySelector<HTMLAnchorElement>("a")?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        trigger.focus();
        return;
      }
      if (event.key !== "Tab") return;
      const focusables = Array.from(panel.querySelectorAll<HTMLElement>("a, button"));
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!panel.contains(target) && !trigger.contains(target)) {
        setOpen(false);
        trigger.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  const handleNavClick = (href: string) => {
    setOpen(false);
    focusSection(href);
  };

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200",
        scrolled ? "border-line bg-page/92 backdrop-blur-md" : "border-transparent bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 max-w-shell items-center justify-between px-6">
        <a
          href="#hero"
          className="group inline-flex items-center gap-2 py-2 text-[17px] font-medium tracking-tight text-primary"
          onClick={() => focusSection("#hero")}
        >
          <Fingerprint size={18} className="text-accent" aria-hidden="true" />
          OriginTrace
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Site">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="py-2 text-sm text-secondary transition-colors hover:text-primary"
              onClick={() => focusSection(item.href)}
            >
              {item.label}
            </a>
          ))}
          <a
            href={CTA_HREF}
            className="group ml-3 inline-flex items-center gap-2 rounded-md bg-accent px-3.5 py-2 text-sm font-medium text-page transition-colors hover:bg-accent/85 active:bg-accent/75"
            onClick={() => focusSection(CTA_HREF)}
          >
            Compare images
            <ArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
          </a>
        </nav>

        <button
          ref={triggerRef}
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-md text-primary transition-colors hover:bg-inset active:bg-inset/70 md:hidden"
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={open ? "close" : "open"}
              initial={{ opacity: 0, rotate: -45 }}
              animate={{ opacity: 1, rotate: 0 }}
              exit={{ opacity: 0, rotate: 45 }}
              transition={{ duration: durations.fast, ease: easing.standard }}
              className="flex"
            >
              {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="site-menu"
            ref={panelRef}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: durations.panel, ease: easing.standard }}
            className="border-t border-line bg-page/95 backdrop-blur-md md:hidden"
          >
            <nav aria-label="Site menu">
              <ul className="mx-auto flex max-w-shell flex-col px-6 py-4">
                {NAV_ITEMS.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="flex min-h-11 items-center text-[15px] text-secondary transition-colors hover:text-primary"
                      onClick={() => handleNavClick(item.href)}
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
                <li className="mt-3">
                  <a
                    href={CTA_HREF}
                    className="group flex min-h-11 items-center justify-center gap-2 rounded-md bg-accent px-4 text-sm font-medium text-page transition-colors hover:bg-accent/85 active:bg-accent/75"
                    onClick={() => handleNavClick(CTA_HREF)}
                  >
                    Compare images
                    <ArrowRight size={14} className="transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                  </a>
                </li>
              </ul>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
