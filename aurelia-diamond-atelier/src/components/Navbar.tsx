"use client";

import React, { useEffect, useState } from "react";
import { Diamond, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Collections", href: "#collections" },
  { label: "Solitaires", href: "#solitaires" },
  { label: "Craftsmanship", href: "#craftsmanship" },
  { label: "Atelier", href: "#atelier" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-[#060608]/80 backdrop-blur-xl border-b border-[#d4af7a]/15 py-3.5"
          : "bg-gradient-to-b from-[#060608]/85 to-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10 flex items-center justify-between">
        {/* Brand Mark */}
        <a href="#hero" className="flex items-center gap-3 group">
          <span className="w-8 h-8 rounded-full border border-[#d4af7a]/45 flex items-center justify-center text-[#d4af7a] group-hover:border-[#d4af7a] transition-colors">
            <Diamond className="w-4 h-4" />
          </span>
          <div className="flex flex-col leading-none">
            <span className="font-serif text-xl md:text-2xl tracking-[0.22em] text-[#f5f2eb] font-semibold">
              AURELIA
            </span>
            <span className="text-[9px] tracking-[0.38em] text-[#d4af7a] uppercase mt-1">
              Haute Joaillerie
            </span>
          </div>
        </a>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-9">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-xs uppercase tracking-[0.22em] text-[#f5f2eb]/75 hover:text-[#e8cfa0] transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* CTA + Mobile Toggle */}
        <div className="flex items-center gap-4">
          <a
            href="#atelier"
            className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#d4af7a]/50 text-[11px] uppercase tracking-[0.2em] text-[#e8cfa0] hover:bg-[#d4af7a] hover:text-[#060608] transition-all duration-300"
          >
            Private Viewing
          </a>
          <button
            type="button"
            aria-label="Toggle Menu"
            onClick={() => setOpen((v) => !v)}
            className="md:hidden p-2 text-[#f5f2eb]"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="md:hidden bg-[#0a0a0d]/95 backdrop-blur-xl border-b border-[#d4af7a]/15 px-6 py-6 flex flex-col gap-4">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="text-xs uppercase tracking-[0.24em] text-[#f5f2eb]/85 py-2 border-b border-white/5"
            >
              {item.label}
            </a>
          ))}
          <a
            href="#atelier"
            onClick={() => setOpen(false)}
            className="mt-2 inline-flex justify-center px-5 py-3 rounded-full bg-[#d4af7a] text-[#060608] text-xs font-medium uppercase tracking-[0.2em]"
          >
            Private Viewing
          </a>
        </div>
      )}
    </header>
  );
}
