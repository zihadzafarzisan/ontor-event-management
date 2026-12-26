"use client";

import React, { useEffect, useRef, useState } from "react";
import { FITOSAUNA_LANGUAGES, FITOSAUNA_NAV } from "./data";
import {
  CartOutlineIcon,
  FitosaunaWordmark,
  PlusCircleIcon,
  WhatsAppOutlineIcon,
} from "./FitosaunaIcons";

interface FitosaunaHeaderProps {
  theme: "light" | "dark";
  isSticky: boolean;
  cartCount: number;
  onOpenCart: () => void;
  onScrollTo: (href: string) => void;
}

export function FitosaunaHeader({
  theme,
  isSticky,
  cartCount,
  onOpenCart,
  onScrollTo,
}: FitosaunaHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [langOpen, setLangOpen] = useState(false);
  const [lang, setLang] = useState<(typeof FITOSAUNA_LANGUAGES)[number]>("EN");
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
        setLangOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenDropdown(null);
        setLangOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const borderColor =
    theme === "light" ? "rgba(252, 246, 236, 0.36)" : "rgba(39, 34, 26, 0.35)";

  const handleNavClick = (href: string) => {
    setOpenDropdown(null);
    setMenuOpen(false);
    onScrollTo(href);
  };

  return (
    <header
      ref={headerRef}
      className={`fito-header ${theme === "light" ? "is-light" : "is-dark"} ${
        isSticky ? "is-sticky" : ""
      }`}
    >
      {/* Left Navigation Cluster */}
      <div className="relative z-20 flex items-stretch">
        <div
          className="flex items-stretch h-10"
          style={{ border: `1px solid ${borderColor}` }}
        >
          {/* MENU / CLOSE Button */}
          <button
            type="button"
            onClick={() => {
              setMenuOpen((prev) => !prev);
              setOpenDropdown(null);
              setLangOpen(false);
            }}
            aria-expanded={menuOpen}
            className={`fito-curtain-cell fito-h5 flex items-center gap-2 px-3.5 h-full cursor-pointer whitespace-nowrap ${
              menuOpen ? "is-active" : ""
            }`}
          >
            {menuOpen ? (
              <span className="inline-flex items-center gap-1.5">
                <span className="text-[13px] leading-none">×</span>
                <span>CLOSE</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-2">
                <span className="flex flex-col gap-[3px] w-2.5">
                  <span className="block h-[1px] w-full bg-current" />
                  <span className="block h-[1px] w-2/3 bg-current" />
                </span>
                <span>MENU</span>
              </span>
            )}
          </button>

          {/* Expanding Desktop Bordered Nav Cells */}
          <nav
            aria-label="Primary Fitosauna navigation"
            className="hidden lg:flex items-stretch transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              maxWidth: menuOpen ? "560px" : "0px",
              opacity: menuOpen ? 1 : 0,
              overflow: menuOpen ? "visible" : "hidden",
              pointerEvents: menuOpen ? "auto" : "none",
            }}
          >
            {FITOSAUNA_NAV.map((item) => {
              const hasChildren = Boolean(item.children?.length);
              const isDropOpen = openDropdown === item.id;
              return (
                <div
                  key={item.id}
                  className="relative flex items-stretch"
                  style={{ borderLeft: `1px solid ${borderColor}` }}
                >
                  {hasChildren ? (
                    <button
                      type="button"
                      onClick={() => {
                        setOpenDropdown(isDropOpen ? null : item.id);
                        setLangOpen(false);
                      }}
                      className={`fito-curtain-cell fito-h6 flex items-center gap-1 px-2.5 h-full cursor-pointer whitespace-nowrap ${
                        isDropOpen ? "is-active" : ""
                      }`}
                    >
                      <span>{item.label}</span>
                      <PlusCircleIcon open={isDropOpen} className="h-3 w-3" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleNavClick(item.href)}
                      className="fito-curtain-cell fito-h6 flex items-center px-2.5 h-full cursor-pointer whitespace-nowrap"
                    >
                      {item.label}
                    </button>
                  )}

                  {hasChildren && isDropOpen && (
                    <div
                      className="fito-dropdown-enter absolute left-0 top-full mt-[1px] min-w-[180px] bg-[#FCF6EC] text-[#27221A] shadow-xl z-40"
                      style={{ border: "1px solid rgba(39, 34, 26, 0.16)" }}
                    >
                      {item.children?.map((child) => (
                        <button
                          key={child.label}
                          type="button"
                          onClick={() => handleNavClick(child.href)}
                          className="fito-h5 block w-full text-left px-3.5 py-3 border-b border-[#27221A]/10 last:border-b-0 hover:bg-[#F3EDE2] transition-colors cursor-pointer"
                        >
                          {child.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Language Switcher Cell */}
          <div
            className="relative flex items-stretch"
            style={{ borderLeft: `1px solid ${borderColor}` }}
          >
            <button
              type="button"
              onClick={() => {
                setLangOpen((prev) => !prev);
                setOpenDropdown(null);
              }}
              className={`fito-curtain-cell fito-h5 flex items-center justify-center gap-1 px-3 h-full min-w-[40px] cursor-pointer ${
                langOpen ? "is-active" : ""
              }`}
              aria-label="Select language"
            >
              <span>{lang}</span>
              {menuOpen && <PlusCircleIcon open={langOpen} className="h-3.5 w-3.5 hidden lg:block" />}
            </button>

            {langOpen && (
              <div
                className="fito-dropdown-enter absolute left-0 top-full mt-[1px] min-w-[64px] bg-[#FCF6EC] text-[#27221A] shadow-lg z-40"
                style={{ border: "1px solid rgba(39, 34, 26, 0.16)" }}
              >
                {FITOSAUNA_LANGUAGES.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setLang(code);
                      setLangOpen(false);
                    }}
                    className={`fito-h5 block w-full text-left px-3 py-2.5 border-b border-[#27221A]/10 last:border-b-0 hover:bg-[#F3EDE2] transition-colors cursor-pointer ${
                      code === lang ? "bg-[#F3EDE2]" : ""
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Center Stylized FITOSAUNA Wordmark */}
      <button
        type="button"
        onClick={() => handleNavClick("#top")}
        aria-label="Fitosauna Home"
        className={`absolute left-1/2 -translate-x-1/2 cursor-pointer transition-opacity duration-300 ${
          menuOpen ? "lg:opacity-0 xl:opacity-100" : "opacity-100"
        }`}
      >
        <FitosaunaWordmark className="h-[19px] sm:h-[22px] w-auto" />
      </button>

      {/* Right Action Icons (Square WhatsApp + Circular Cart) */}
      <div className="relative z-20 flex items-center gap-2">
        <a
          href="https://wa.me/37129624479"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Contact via WhatsApp"
          className="fito-curtain-cell flex h-10 w-10 items-center justify-center"
          style={{ border: `1px solid ${borderColor}` }}
        >
          <WhatsAppOutlineIcon className="h-[18px] w-[18px]" />
        </a>

        <button
          type="button"
          onClick={onOpenCart}
          aria-label="Open shopping cart"
          className="fito-curtain-cell relative flex h-10 w-10 items-center justify-center rounded-full cursor-pointer"
          style={{ border: `1px solid ${borderColor}` }}
        >
          <CartOutlineIcon className="h-[17px] w-[17px]" />
          <span className="fito-h6 absolute top-1 right-1.5 text-[9px] leading-none">
            {cartCount}
          </span>
        </button>
      </div>

      {/* Mobile Dropdown Drawer */}
      {menuOpen && (
        <div className="lg:hidden fixed inset-x-0 top-[88.8px] bottom-0 bg-[#FCF6EC] text-[#27221A] z-50 overflow-y-auto p-6 flex flex-col justify-between fito-dropdown-enter">
          <div className="divide-y divide-[#27221A]/15 border-t border-b border-[#27221A]/15">
            {FITOSAUNA_NAV.map((item) => (
              <div key={item.id} className="py-4">
                <button
                  type="button"
                  onClick={() => handleNavClick(item.href)}
                  className="fito-h3 w-full text-left hover:opacity-65 transition-opacity cursor-pointer"
                >
                  {item.label}
                </button>
                {item.children && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {item.children.map((sub) => (
                      <button
                        key={sub.label}
                        type="button"
                        onClick={() => handleNavClick(sub.href)}
                        className="fito-h5 px-3 py-1.5 border border-[#27221A]/25 hover:bg-[#27221A] hover:text-[#FCF6EC] transition-colors cursor-pointer"
                      >
                        {sub.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="pt-6 flex items-center justify-between text-[#27221A]/70 fito-h5">
            <span>RIGA, LATVIA</span>
            <span>(+371) 29624479</span>
          </div>
        </div>
      )}
    </header>
  );
}
