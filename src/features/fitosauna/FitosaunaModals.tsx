"use client";

import React, { useState } from "react";
import { ArrowRightIcon } from "./FitosaunaIcons";

interface ShowreelModalProps {
  open: boolean;
  onClose: () => void;
}

export function ShowreelModal({ open, onClose }: ShowreelModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[120] bg-[#27221A]/85 backdrop-blur-md flex items-center justify-center p-4 md:p-8"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[980px] bg-[#1C1812] text-[#FCF6EC] border border-[#FCF6EC]/20 overflow-hidden fito-dropdown-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#FCF6EC]/15">
          <span className="fito-h5">FITOSAUNA SHOWREEL&apos;26</span>
          <button
            type="button"
            onClick={onClose}
            className="fito-h5 px-3 py-1 border border-[#FCF6EC]/30 hover:bg-[#FCF6EC] hover:text-[#27221A] transition-colors cursor-pointer"
          >
            CLOSE ×
          </button>
        </div>

        <div className="relative aspect-video w-full overflow-hidden bg-[#27221A]">
          <img
            src="/fitosauna/hero-barrel.jpg"
            alt="Fitosauna Showreel 2026 Showcase"
            className="h-full w-full object-cover animate-pulse"
            style={{ animationDuration: "9s" }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#27221A]/85 via-[#27221A]/20 to-transparent flex flex-col justify-end p-6 md:p-10">
            <span className="fito-eyebrow text-[#D2942D] mb-2">
              HANDCRAFTED IN LATVIA · THERMO-ASPEN STEAM SAUNA
            </span>
            <h3 className="fito-h3 text-[#FCF6EC] max-w-[540px]">
              15-minute warm-up. 99% gentle herbal humidity. Less than 1 m² footprint.
            </h3>
          </div>
        </div>
      </div>
    </div>
  );
}

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cartCount: number;
  onAddSample: () => void;
  onClearCart: () => void;
}

export function CartDrawer({
  open,
  onClose,
  cartCount,
  onAddSample,
  onClearCart,
}: CartDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[120] bg-[#27221A]/55 backdrop-blur-sm flex justify-end"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-[440px] h-full bg-[#FCF6EC] text-[#27221A] flex flex-col justify-between p-6 shadow-2xl fito-dropdown-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-5 border-b border-[#27221A]/15">
          <span className="fito-h5">YOUR CART ({cartCount})</span>
          <button
            type="button"
            onClick={onClose}
            className="fito-h5 px-3 py-1.5 border border-[#27221A]/30 hover:bg-[#27221A] hover:text-[#FCF6EC] transition-colors cursor-pointer"
          >
            CLOSE ×
          </button>
        </div>

        {cartCount === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
            {/* Orbital Empty-Cart Dot Animation (recreated from fitosauna-empty-dot-cycle) */}
            <div className="relative h-24 w-24 rounded-full border border-[#27221A]/25 flex items-center justify-center mb-6">
              <span className="fito-orbital-dot h-3.5 w-3.5 rounded-full bg-[#27221A]" />
            </div>
            <h4 className="fito-h4 text-[#27221A] mb-2">Your cart is empty</h4>
            <p className="fito-p-sm text-[#27221A]/65 max-w-[260px] mb-8">
              Explore our thermo-aspen barrel steam saunas with a 30-day risk-free home trial.
            </p>
            <button
              type="button"
              onClick={onAddSample}
              className="fito-rect-btn fito-rect-btn--outline-dark"
            >
              <span>ADD FITOSAUNA CLASSIC TO CART</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <div className="flex-1 py-6 flex flex-col justify-between">
            <div className="border border-[#27221A]/15 bg-[#F3EDE2] p-4 flex gap-4">
              <img
                src="/fitosauna/hero-barrel.jpg"
                alt="Fitosauna Classic Thermo-Aspen Barrel"
                className="h-20 w-20 object-cover shrink-0"
              />
              <div className="flex-1">
                <div className="fito-h5 text-[#27221A]">
                  FITOSAUNA CLASSIC BARREL
                </div>
                <p className="fito-p-sm text-[#27221A]/65 mt-1">
                  Thermo-aspen · 2 kW Steam Generator · Qty {cartCount}
                </p>
                <div className="fito-h5 mt-3 text-[#27221A]">
                  €{(2490 * cartCount).toLocaleString("en-IE")}
                </div>
              </div>
            </div>

            <div className="space-y-3 border-t border-[#27221A]/15 pt-5">
              <div className="flex items-center justify-between fito-h5">
                <span>ESTIMATED TOTAL</span>
                <span>€{(2490 * cartCount).toLocaleString("en-IE")}</span>
              </div>
              <button
                type="button"
                onClick={onAddSample}
                className="fito-rect-btn fito-rect-btn--solid-dark w-full"
              >
                <span>ADD ANOTHER UNIT</span>
                <ArrowRightIcon className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onClearCart}
                className="fito-h6 w-full py-2 text-[#27221A]/55 hover:text-[#27221A] cursor-pointer"
              >
                CLEAR CART
              </button>
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-[#27221A]/15 fito-h6 text-[#27221A]/50 flex justify-between">
          <span>30-DAY RISK-FREE TRIAL</span>
          <span>FREE EU RETURNS</span>
        </div>
      </aside>
    </div>
  );
}

interface ConsultModalProps {
  open: boolean;
  onClose: () => void;
}

export function ConsultModal({ open, onClose }: ConsultModalProps) {
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[120] bg-[#27221A]/65 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[460px] bg-[#FCF6EC] text-[#27221A] p-6 md:p-8 shadow-2xl fito-dropdown-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <span className="inline-block bg-[#27221A] text-[#FCF6EC] px-2 py-0.5 fito-h6">
            PERSONAL CONSULTATION
          </span>
          <button
            type="button"
            onClick={onClose}
            className="fito-h5 hover:opacity-60 cursor-pointer"
          >
            CLOSE ×
          </button>
        </div>

        {submitted ? (
          <div className="py-8">
            <h3 className="fito-h3 mb-3">Request received</h3>
            <p className="fito-p-sm text-[#27221A]/75 mb-6">
              Our Riga craftsmanship specialist will contact you within one business day to help choose the right barrel size and steam generator for your space.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                onClose();
              }}
              className="fito-rect-btn fito-rect-btn--solid-dark w-full"
            >
              <span>RETURN TO FITOSAUNA</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
            }}
            className="space-y-4"
          >
            <h3 className="fito-h3 mb-2">Speak with a sauna specialist</h3>
            <p className="fito-p-sm text-[#27221A]/70 mb-4">
              Tell us about your room dimensions and wellness goals.
            </p>
            <input
              type="text"
              required
              placeholder="YOUR NAME *"
              className="fito-h6 w-full border border-[#27221A]/25 bg-transparent px-3.5 py-3 focus:border-[#27221A] focus:outline-none"
            />
            <input
              type="email"
              required
              placeholder="EMAIL ADDRESS *"
              className="fito-h6 w-full border border-[#27221A]/25 bg-transparent px-3.5 py-3 focus:border-[#27221A] focus:outline-none"
            />
            <textarea
              rows={3}
              placeholder="ROOM SPACE OR QUESTIONS"
              className="fito-h6 w-full border border-[#27221A]/25 bg-transparent px-3.5 py-3 focus:border-[#27221A] focus:outline-none"
            />
            <button
              type="submit"
              className="fito-rect-btn fito-rect-btn--solid-dark w-full"
            >
              <span>REQUEST CONSULTATION</span>
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
