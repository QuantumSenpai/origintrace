import Link from "next/link";
import type { MouseEventHandler } from "react";
import { cn } from "@/lib/utils";

export function OriginMark({ className }: { className?: string }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <path d="M6 17V6h13m-5 20h12V15" stroke="currentColor" strokeWidth="4" />
    </svg>
  );
}

export default function Brand({ className, onClick }: { className?: string; onClick?: MouseEventHandler<HTMLAnchorElement> }) {
  return <Link href="/" className={cn("site-brand", className)} onClick={onClick}><OriginMark />OriginTrace</Link>;
}
