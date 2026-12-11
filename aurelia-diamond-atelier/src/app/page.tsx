"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Sparkles, ShieldCheck, Gem, Award, Infinity as InfinityIcon, Hammer } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

gsap.registerPlugin(ScrollTrigger);

const PILLARS = [
  {
    icon: Gem,
    title: "Ideal Cut",
    desc: "Proportions calibrated to 0.1° precision for maximum fire, scintillation, and light return.",
  },
  {
    icon: Sparkles,
    title: "D–F Colorless",
    desc: "Only the top 1% of gem-grade diamonds, graded pure icy white under 10x loupe inspection.",
  },
  {
    icon: ShieldCheck,
    title: "GIA Certified",
    desc: "Every solitaire is laser-inscribed and accompanied by an independent GIA dossier.",
  },
  {
    icon: Award,
    title: "18K & Platinum",
    desc: "Hand-forged settings in hallmarked 18K champagne gold and 950 platinum.",
  },
];

export default function HomePage() {
  const mainRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero entrance
      gsap.from(".hero-reveal", {
        y: 34,
        opacity: 0,
        duration: 1.1,
        stagger: 0.12,
        ease: "power3.out",
      });

      // Scroll-triggered section reveals
      gsap.utils.toArray<HTMLElement>(".scroll-reveal").forEach((el) => {
        gsap.from(el, {
          y: 44,
          opacity: 0,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: el,
            start: "top 82%",
            once: true,
          },
        });
      });

      // Parallax depth on transparent diamond videos
      gsap.utils.toArray<HTMLElement>(".video-parallax").forEach((vid) => {
        gsap.fromTo(
          vid,
          { scale: 0.92, y: 30 },
          {
            scale: 1.06,
            y: -30,
            ease: "none",
            scrollTrigger: {
              trigger: vid,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.2,
            },
          }
        );
      });
    }, mainRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={mainRef} className="min-h-screen bg-[#080605] text-[#f5f2eb]">
      <Navbar />

      {/* 1. HERO SECTION — Editorial Left Typography + Right Transparent Diamond Video */}
      <section
        id="hero"
        className="relative min-h-screen flex items-center overflow-hidden pt-28 pb-16"
      >
        {/* Warm bronze-champagne studio glow matching reference */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_72%_52%,rgba(196,146,84,0.22),rgba(90,62,32,0.08)_45%,transparent_72%)]" />

        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column: Editorial Copy + CTAs + 3-Pillar Trust Strip */}
          <div className="lg:col-span-6 space-y-7 text-left">
            <div className="hero-reveal flex items-center gap-3.5">
              <span className="w-8 h-[1px] bg-[#d4af7a]" />
              <span className="text-[11px] uppercase tracking-[0.34em] text-[#d4af7a]">
                Fine Jewellery Collection
              </span>
            </div>

            <h1 className="hero-reveal font-serif text-5xl sm:text-6xl xl:text-7xl font-normal tracking-tight leading-[1.03] text-[#f5f2eb]">
              Eternal Brilliance
              <br />
              <span className="italic text-[#d4af7a]">Sculpted in Light</span>
            </h1>

            <p className="hero-reveal text-sm sm:text-base text-[#f5f2eb]/70 max-w-md leading-relaxed font-light">
              Rare, GIA-certified diamonds and exquisite artistry, crafted for those who value the
              extraordinary.
            </p>

            <div className="hero-reveal flex flex-wrap items-center gap-4 pt-1">
              <a
                href="#collections"
                className="inline-flex items-center gap-3 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#e2be87] to-[#cfa366] text-[#060608] text-[11px] font-semibold uppercase tracking-[0.22em] hover:brightness-110 transition-all"
              >
                Explore Collections
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#atelier"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full border border-[#d4af7a]/45 text-[11px] uppercase tracking-[0.22em] text-[#f5f2eb] hover:border-[#d4af7a] transition-colors"
              >
                Private Viewing
              </a>
            </div>

            {/* 3-Column Trust Strip */}
            <div className="hero-reveal grid grid-cols-3 gap-4 pt-6 max-w-md border-t border-white/10">
              <div className="flex flex-col items-center text-center gap-2 pr-2 border-r border-white/10">
                <Gem className="w-4 h-4 text-[#d4af7a]" />
                <span className="text-[9px] uppercase tracking-[0.2em] text-[#f5f2eb]/70 leading-snug">
                  GIA Certified
                  <br />
                  Diamonds
                </span>
              </div>
              <div className="flex flex-col items-center text-center gap-2 px-2 border-r border-white/10">
                <Hammer className="w-4 h-4 text-[#d4af7a]" />
                <span className="text-[9px] uppercase tracking-[0.2em] text-[#f5f2eb]/70 leading-snug">
                  Expert
                  <br />
                  Craftsmanship
                </span>
              </div>
              <div className="flex flex-col items-center text-center gap-2 pl-2">
                <InfinityIcon className="w-4 h-4 text-[#d4af7a]" />
                <span className="text-[9px] uppercase tracking-[0.2em] text-[#f5f2eb]/70 leading-snug">
                  Timeless
                  <br />
                  Designs
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Transparent Diamond Video with Scroll Parallax */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <div className="video-parallax relative w-full max-w-2xl aspect-square flex items-center justify-center">
              <video
                autoPlay
                loop
                muted
                playsInline
                className="video-transparent w-full h-full object-cover"
              >
                <source src="./videos/hero-diamond.mp4" type="video/mp4" />
              </video>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SIGNATURE COLLECTION — Transparent Showcase 1 Video */}
      <section id="collections" className="relative py-24 md:py-32 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_55%,rgba(196,146,84,0.16),transparent_60%)]" />
        <div className="max-w-7xl mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5 space-y-6 scroll-reveal">
            <span className="text-[11px] uppercase tracking-[0.36em] text-[#d4af7a]">
              01 · Signature Series
            </span>
            <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl leading-[1.08] text-[#f5f2eb]">
              The Lumière <span className="italic text-[#e8cfa0]">Solitaire</span>
            </h2>
            <p className="text-sm sm:text-base text-[#9a9488] leading-relaxed">
              Suspended in minimal platinum claws so light enters from every angle. Each facet is
              hand-polished to unleash prismatic fire across the entire spectrum.
            </p>
            <div className="grid grid-cols-3 gap-6 pt-4 border-t border-white/10">
              <div className="border-r border-white/10 pr-4">
                <p className="font-serif text-2xl text-[#e8cfa0]">2.40 ct</p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#9a9488] mt-1">
                  Centre Stone
                </p>
              </div>
              <div className="border-r border-white/10 pr-4">
                <p className="font-serif text-2xl text-[#e8cfa0]">IF / D</p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#9a9488] mt-1">
                  Clarity &amp; Color
                </p>
              </div>
              <div>
                <p className="font-serif text-2xl text-[#e8cfa0]">950 Pt</p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#9a9488] mt-1">
                  Platinum Band
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 flex items-center justify-center">
            <div className="video-parallax relative w-full max-w-xl aspect-square flex items-center justify-center">
              <video
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-contain"
              >
                <source src="./videos/showcase-1.webm" type="video/webm" />
              </video>
            </div>
          </div>
        </div>
      </section>

      {/* 3. RARE SOLITAIRES — Transparent Showcase 2 Video */}
      <section id="solitaires" className="relative py-24 md:py-32 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_30%_55%,rgba(196,146,84,0.16),transparent_60%)]" />
        <div className="max-w-7xl mx-auto px-6 md:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 order-2 lg:order-1 flex items-center justify-center">
            <div className="video-parallax relative w-full max-w-2xl aspect-video flex items-center justify-center">
              <video
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-contain"
              >
                <source src="./videos/showcase-2.webm" type="video/webm" />
              </video>
            </div>
          </div>

          <div className="lg:col-span-5 order-1 lg:order-2 space-y-6 scroll-reveal">
            <span className="text-[11px] uppercase tracking-[0.36em] text-[#d4af7a]">
              02 · High Jewelry
            </span>
            <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl leading-[1.08] text-[#f5f2eb]">
              Bespoke <span className="italic text-[#e8cfa0]">Heirlooms</span>
            </h2>
            <p className="text-sm sm:text-base text-[#9a9488] leading-relaxed">
              From custom engagement rings to couture diamond necklaces, our master setters shape
              18K champagne gold around stones selected from the world’s rarest roughs.
            </p>
            <a
              href="#atelier"
              className="inline-flex items-center gap-3 text-xs uppercase tracking-[0.24em] text-[#e8cfa0] hover:text-white transition-colors pt-2"
            >
              Commission a Custom Piece
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      {/* 4. CRAFTSMANSHIP — Transparent Craft Diamond Video + 4Cs Grid */}
      <section id="craftsmanship" className="relative py-28 md:py-36 overflow-hidden">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(196,146,84,0.18),transparent_62%)]" />
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-55">
          <video
            autoPlay
            loop
            muted
            playsInline
            className="video-transparent w-full max-w-5xl h-full object-cover"
          >
            <source src="./videos/craft-diamond.mp4" type="video/mp4" />
          </video>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-10 space-y-14">
          <div className="text-center max-w-2xl mx-auto space-y-4 scroll-reveal">
            <span className="text-[11px] uppercase tracking-[0.36em] text-[#d4af7a]">
              03 · The Aurelia Standard
            </span>
            <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl text-[#f5f2eb]">
              Precision in Every <span className="italic text-[#e8cfa0]">Facet</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="scroll-reveal rounded-2xl border border-[#d4af7a]/20 bg-[#0b0b0e]/70 backdrop-blur-md p-7 space-y-4 hover:border-[#d4af7a]/55 transition-colors"
                >
                  <span className="w-10 h-10 rounded-full border border-[#d4af7a]/35 flex items-center justify-center text-[#d4af7a]">
                    <Icon className="w-4 h-4" />
                  </span>
                  <h3 className="font-serif text-2xl text-[#f5f2eb]">{item.title}</h3>
                  <p className="text-sm text-[#9a9488] leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
