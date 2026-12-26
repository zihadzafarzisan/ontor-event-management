"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { LeafPetalIcon } from "./FitosaunaIcons";

export function TextCrossfadeSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLImageElement>(null);
  const phraseOneRef = useRef<HTMLDivElement>(null);
  const phraseTwoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      if (!sectionRef.current) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=1100",
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
        },
      });

      if (bgRef.current) {
        tl.fromTo(
          bgRef.current,
          { yPercent: -10, scale: 1.06 },
          { yPercent: 10, scale: 1.0, ease: "none", duration: 1 },
          0
        );
      }

      if (phraseOneRef.current && phraseTwoRef.current) {
        const linesOne = phraseOneRef.current.querySelectorAll(".fito-xfade-line");
        const linesTwo = phraseTwoRef.current.querySelectorAll(".fito-xfade-line");

        gsap.set(linesTwo, { yPercent: 110, opacity: 0 });

        tl.to(
          linesOne,
          {
            yPercent: -110,
            opacity: 0,
            stagger: 0.06,
            duration: 0.35,
            ease: "power2.inOut",
          },
          0.32
        );

        tl.to(
          linesTwo,
          {
            yPercent: 0,
            opacity: 1,
            stagger: 0.06,
            duration: 0.38,
            ease: "power2.out",
          },
          0.52
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      data-header="light"
      className="relative h-screen min-h-[680px] w-full overflow-hidden bg-[#27221A] text-[#FCF6EC] flex items-center justify-center"
    >
      {/* Full-bleed Parallax Sanctuary Image */}
      <img
        ref={bgRef}
        src="/fitosauna/sanctuary-relax.jpg"
        alt="Relaxing home wellness sanctuary with Fitosauna steam barrel"
        className="absolute inset-0 h-[130%] w-full -top-[15%] object-cover will-change-transform"
      />
      <div className="absolute inset-0 bg-[#27221A]/30 pointer-events-none" />

      {/* Centered Stacked Statements Crossfaded on Scroll */}
      <div className="relative z-10 w-full max-w-[960px] px-6 text-center">
        <div className="relative min-h-[160px] flex items-center justify-center">
          {/* Statement 1 */}
          <div ref={phraseOneRef} className="w-full">
            <h2 className="fito-h2 text-[#FCF6EC]">
              <span className="fito-split-line">
                <span className="fito-xfade-line inline-block">
                  Modern life leaves little
                </span>
              </span>
              <span className="fito-split-line">
                <span className="fito-xfade-line inline-flex items-center justify-center gap-3">
                  <span>room for</span>
                  <LeafPetalIcon variant="two" />
                  <span>recovery</span>
                </span>
              </span>
            </h2>
          </div>

          {/* Statement 2 */}
          <div
            ref={phraseTwoRef}
            className="absolute inset-0 flex items-center justify-center w-full pointer-events-none"
          >
            <h2 className="fito-h2 text-[#FCF6EC]">
              <span className="fito-split-line">
                <span className="fito-xfade-line inline-block">
                  Fitosauna is here to make
                </span>
              </span>
              <span className="fito-split-line">
                <span className="fito-xfade-line inline-flex items-center justify-center gap-3">
                  <span>stress relief</span>
                  <LeafPetalIcon variant="four" />
                  <span>possible</span>
                </span>
              </span>
            </h2>
          </div>
        </div>
      </div>
    </section>
  );
}
