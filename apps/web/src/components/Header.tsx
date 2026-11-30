"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import Brand from "./Brand";

const destinations = [
  ["Home", "/"],
  ["How it works", "/#walkthrough"],
  ["Tools", "/#tools"],
  ["Workspace", "/workspace"],
  ["FAQ", "/#faq"],
] as const;

export default function Header() {
  const pathname = usePathname();
  const panel = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (panel.current?.open) {
      panel.current.close();
      setOpen(false);
    }
  }, [pathname]);

  function showMenu() {
    const dialog = panel.current;
    if (!dialog || dialog.open) return;
    dialog.inert = false;
    dialog.showModal();
    setOpen(true);
  }

  function dismissMenu() {
    panel.current?.close();
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  function selectLink(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    dismissMenu();
  }

  function containFocus(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== "Tab") return;
    const controls = event.currentTarget.querySelectorAll<HTMLElement>("a[href], button:not([disabled])");
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }

  return (
    <header className="site-header site-shell">
      <Brand />
      <nav className="header-actions" aria-label="Site">
        <Link href="/workspace" className="header-workspace">
          Workspace <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
        <button type="button" className="menu-button" onClick={showMenu} ref={trigger}
          aria-haspopup="dialog" aria-expanded={open} aria-controls="site-menu">
          Menu <Menu size={17} aria-hidden="true" />
        </button>
      </nav>

      <dialog className="site-menu" id="site-menu" ref={panel} aria-label="Site menu"
        inert={!open}
        onKeyDown={containFocus}
        onCancel={(event) => { event.preventDefault(); dismissMenu(); }}>
        <div className="site-menu-inner site-shell">
          <div className="menu-top">
            <Brand onClick={selectLink} />
            <button type="button" className="menu-button" onClick={dismissMenu} autoFocus>
              Close <X size={18} aria-hidden="true" />
            </button>
          </div>
          <div className="menu-content">
            <nav aria-label="Primary destinations" className="menu-primary">
              {destinations.map(([label, href]) => (
                <Link key={href} href={href} onClick={selectLink} aria-current={pathname === href ? "page" : undefined}>
                  <span className="menu-link-mask"><span>{label}</span></span>
                  <ArrowUpRight size={23} aria-hidden="true" />
                </Link>
              ))}
            </nav>
            <div className="menu-secondary">
              <nav aria-label="Account">
                <h2>Account</h2>
                <Link href="/login" onClick={selectLink}>Sign in</Link>
                <Link href="/signup" onClick={selectLink}>Create account</Link>
              </nav>
              <nav aria-label="Legal">
                <h2>Legal</h2>
                <Link href="/terms" onClick={selectLink}>Terms &amp; Conditions</Link>
                <Link href="/privacy" onClick={selectLink}>Privacy Policy</Link>
              </nav>
            </div>
          </div>
        </div>
      </dialog>
    </header>
  );
}
