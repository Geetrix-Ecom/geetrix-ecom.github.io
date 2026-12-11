import React from "react";
import { Diamond, MapPin, Phone, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer id="atelier" className="relative border-t border-[#d4af7a]/15 bg-[#050507] pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-16 border-b border-white/10">
          {/* Maison */}
          <div className="md:col-span-5 space-y-5">
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-full border border-[#d4af7a]/45 flex items-center justify-center text-[#d4af7a]">
                <Diamond className="w-4 h-4" />
              </span>
              <span className="font-serif text-2xl tracking-[0.22em] text-[#f5f2eb] font-semibold">
                AURELIA
              </span>
            </div>
            <p className="text-sm text-[#9a9488] leading-relaxed max-w-sm">
              Crafting rare, GIA-certified diamond solitaires and bespoke heirloom pieces with
              uncompromising brilliance and timeless architectural form.
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="text-[11px] uppercase tracking-[0.28em] text-[#d4af7a]">Maison</h3>
            <ul className="space-y-3 text-sm text-[#f5f2eb]/75">
              <li>
                <a href="#collections" className="hover:text-[#e8cfa0] transition-colors">
                  High Jewelry Collections
                </a>
              </li>
              <li>
                <a href="#solitaires" className="hover:text-[#e8cfa0] transition-colors">
                  Rare Solitaires
                </a>
              </li>
              <li>
                <a href="#craftsmanship" className="hover:text-[#e8cfa0] transition-colors">
                  The 4Cs &amp; Craftsmanship
                </a>
              </li>
            </ul>
          </div>

          {/* Private Salon */}
          <div className="md:col-span-4 space-y-4">
            <h3 className="text-[11px] uppercase tracking-[0.28em] text-[#d4af7a]">
              Private Salon
            </h3>
            <ul className="space-y-3 text-sm text-[#f5f2eb]/75">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#d4af7a] shrink-0 mt-0.5" />
                <span>Suite 402, Diamond Bourse, Bandra Kurla Complex, Mumbai</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[#d4af7a] shrink-0" />
                <span>+91 98200 11400</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[#d4af7a] shrink-0" />
                <span>concierge@aureliadiamonds.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9a9488]">
          <p>© 2026 Aurelia Haute Joaillerie. All rights reserved.</p>
          <p className="tracking-[0.2em] uppercase text-[#d4af7a]/80">
            GIA Certified · Conflict-Free · Ethically Sourced
          </p>
        </div>
      </div>
    </footer>
  );
}
