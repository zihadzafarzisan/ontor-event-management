"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FITOSAUNA_FOOTER_COMPANY, FITOSAUNA_FOOTER_SOCIAL } from "./data";
import { ArrowUpIcon, EuFundingBadges } from "./FitosaunaIcons";

interface FitosaunaFooterProps {
  onScrollTo: (href: string) => void;
}

export function FitosaunaFooter({ onScrollTo }: FitosaunaFooterProps) {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const bottomStageRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      if (!bottomStageRef.current) return;

      if (veilRef.current) {
        gsap.fromTo(
          veilRef.current,
          { opacity: 0.88 },
          {
            opacity: 0.16,
            ease: "none",
            scrollTrigger: {
              trigger: bottomStageRef.current,
              start: "top bottom",
              end: "bottom bottom",
              scrub: true,
            },
          }
        );
      }

      if (imgRef.current) {
        gsap.fromTo(
          imgRef.current,
          { scale: 1.12, yPercent: -6 },
          {
            scale: 1.0,
            yPercent: 4,
            ease: "none",
            scrollTrigger: {
              trigger: bottomStageRef.current,
              start: "top bottom",
              end: "bottom bottom",
              scrub: true,
            },
          }
        );
      }
    }, bottomStageRef);

    return () => ctx.revert();
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer id="footer" className="bg-[#FCF6EC] text-[#27221A]">
      {/* Upper Editorial Directory */}
      <div data-header="dark" className="px-6 pt-16 pb-10">
        {/* Top Row: Left Brand Statement + Right Newsletter & Links */}
        <div className="grid grid-cols-1 lg:grid-cols-[24%_1fr] gap-10 pb-10 border-b border-[#27221A]/15">
          {/* Left Column */}
          <div className="flex flex-col justify-between gap-8 lg:border-r lg:border-[#27221A]/15 lg:pr-8">
            <h3 className="fito-h3 text-[#27221A] max-w-[260px]">
              Explore wellness at home with Fitosauna
            </h3>
            <span className="fito-h6 text-[#27221A]/40">
              VERIFY OUR COMPANY DETAILS
            </span>
          </div>

          {/* Right 5-Column Cluster */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[170px_235px_1fr_1fr_1.15fr] xl:grid-cols-[200px_275px_1fr_1fr_1.15fr] gap-7">
            {/* Trustpilot Dark Rating Widget */}
            <div>
              <div className="bg-[#191F2E] text-[#FCF6EC] p-4 min-h-[78px] flex flex-col justify-between">
                <div className="flex items-center gap-1.5 text-xs font-semibold">
                  <span className="h-2 w-2 bg-[#00B67A] inline-block" />
                  <span>Trustpilot</span>
                </div>
                <div className="mt-2 flex items-center gap-1 text-[11px]">
                  <span className="h-3.5 w-3.5 bg-[#00B67A] inline-block" />
                  <span className="h-3.5 w-3.5 bg-[#00B67A] inline-block" />
                  <span className="h-3.5 w-3.5 bg-[#00B67A] inline-block" />
                  <span className="h-3.5 w-3.5 bg-[#00B67A] inline-block" />
                  <span className="h-3.5 w-3.5 bg-[#00B67A] inline-block" />
                  <span className="ml-1.5 opacity-80">5.0 / 5</span>
                </div>
              </div>
            </div>

            {/* Newsletter Column */}
            <div>
              <p className="fito-h6 text-[#D2942D] mb-4">SIGN UP FOR OUR EMAILS</p>
              {subscribed ? (
                <div className="border border-[#27221A]/30 bg-[#F3EDE2] px-3 py-2.5 fito-h6 text-[#27221A]">
                  THANK YOU FOR SUBSCRIBING TO FITOSAUNA UPDATES.
                </div>
              ) : (
                <form
                  onSubmit={handleSubmit}
                  className="flex items-stretch border border-[#27221A]/25 p-1 bg-transparent"
                >
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="YOUR EMAIL *"
                    aria-label="Your email"
                    className="fito-h6 flex-1 min-w-0 bg-transparent px-2.5 py-1.5 text-[#27221A] placeholder:text-[#27221A]/45 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="fito-h6 bg-[#27221A] text-[#FCF6EC] px-3.5 py-1.5 hover:bg-[#D2942D] hover:text-[#27221A] transition-colors cursor-pointer shrink-0"
                  >
                    SUBSCRIBE
                  </button>
                </form>
              )}
            </div>

            {/* Company Links */}
            <div>
              <p className="fito-h6 text-[#D2942D] mb-4">COMPANY</p>
              <ul className="space-y-2.5">
                {FITOSAUNA_FOOTER_COMPANY.map((item) => (
                  <li key={item.label}>
                    <button
                      type="button"
                      onClick={() => onScrollTo(item.href)}
                      className="fito-h6 text-[#27221A] hover:text-[#D2942D] transition-colors cursor-pointer"
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Social Media */}
            <div>
              <p className="fito-h6 text-[#D2942D] mb-4">SOCIAL MEDIA</p>
              <ul className="space-y-2.5">
                {FITOSAUNA_FOOTER_SOCIAL.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="fito-h6 text-[#27221A] hover:text-[#D2942D] transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Details */}
            <div>
              <p className="fito-h6 text-[#D2942D] mb-4">CONTACT</p>
              <div className="space-y-3 fito-h6 text-[#27221A] leading-[1.45]">
                <div>
                  <div>SIA FITOSAUNA</div>
                  <div>REG. NO. 41203071420</div>
                  <div>VAT NO. LV41203071420</div>
                </div>
                <div>
                  <div>PULKVEŽA BRIEŽA 35-43</div>
                  <div>RĪGA, LATVIJA, LV-1045</div>
                </div>
                <div>
                  <a href="tel:+37129624479" className="hover:text-[#D2942D] transition-colors">
                    (+371) 29624479
                  </a>
                </div>
                <div>
                  <a
                    href="mailto:info@fitosauna.com"
                    className="border-b border-[#27221A]/50 pb-0.5 hover:text-[#D2942D] hover:border-[#D2942D] transition-colors"
                  >
                    INFO@FITOSAUNA.COM
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Row: Funding Label & Year */}
        <div className="grid grid-cols-1 lg:grid-cols-[24%_1fr] pt-4 pb-6">
          <div className="hidden lg:block" />
          <div className="flex items-center justify-between fito-h6 text-[#27221A]/40">
            <span>FUNDING</span>
            <span>© 2026</span>
          </div>
        </div>

        {/* Bottom Legal & EU Funding Row */}
        <div className="grid grid-cols-1 lg:grid-cols-[24%_1fr] gap-8 items-end">
          <p className="fito-h6 text-[#27221A]/50 leading-[1.5] max-w-[250px]">
            <a
              href="https://www.lursoft.lv/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#27221A] underline underline-offset-2 hover:text-[#D2942D]"
            >
              CLICK HERE
            </a>{" "}
            TO VERIFY OUR COMPANY&apos;S REGISTRATION AND LEGAL STATUS THROUGH
            THE OFFICIAL LURSOFT IT BUSINESS DATABASE.
          </p>

          <div className="lg:border-l lg:border-[#27221A]/15 lg:pl-8 flex flex-col gap-6">
            <EuFundingBadges />

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <p className="fito-h6 text-[#27221A]/45 leading-[1.5] max-w-[540px]">
                SIA FITOSAUNA IS IMPLEMENTING AN INVESTMENT PROJECT FOR THE
                DEVELOPMENT OF A NEW COMPANY WEBSITE AND THE DIGITALIZATION OF
                SALES PROCESSES IN COOPERATION WITH THE INVESTMENT AND
                DEVELOPMENT AGENCY OF LATVIA (LIAA). THE PROJECT IS FUNDED BY
                THE EUROPEAN UNION RECOVERY FUND (NEXTGENERATIONEU).
              </p>

              <div className="flex items-center gap-3 fito-h6 text-[#27221A]/50 shrink-0">
                <button
                  type="button"
                  onClick={() => onScrollTo("#top")}
                  className="hover:text-[#27221A] cursor-pointer"
                >
                  TERMS,
                </button>
                <button
                  type="button"
                  onClick={() => onScrollTo("#top")}
                  className="hover:text-[#27221A] cursor-pointer"
                >
                  PRIVACY POLICY
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Panoramic Image Stage with Scrubbed Dark Veil & Giant Watermark */}
      <div
        ref={bottomStageRef}
        data-header="light"
        className="relative min-h-[62vh] md:min-h-[70vh] w-full overflow-hidden bg-[#27221A] flex flex-col justify-end"
      >
        <img
          ref={imgRef}
          src="/fitosauna/footer-living.jpg"
          alt="Fitosauna thermo-aspen barrel inside a sunlit European living room"
          className="absolute inset-0 h-full w-full object-cover will-change-transform"
        />

        {/* Dynamic --footer-opacity Dark Veil (scrubs 0.88 -> 0.16) */}
        <div
          ref={veilRef}
          className="absolute inset-0 bg-[#27221A] pointer-events-none"
        />

        {/* Colossal 19.444vw FITOSAUNA Watermark */}
        <div className="relative z-10 w-full overflow-hidden px-3 text-center">
          <div className="fito-watermark">FITOSAUNA</div>
        </div>

        {/* Bottom Utility Strip */}
        <div className="relative z-10 flex items-center justify-between px-6 py-4 text-[#FCF6EC] fito-h6">
          <span>FITOSAUNA. ALL RIGHTS RESERVED</span>
          <button
            type="button"
            onClick={() => onScrollTo("#top")}
            className="inline-flex items-center gap-2 hover:text-[#D2942D] transition-colors cursor-pointer"
          >
            <span>BACK TO TOP</span>
            <ArrowUpIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
