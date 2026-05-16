import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function useScrollAnimations(scope) {
  useEffect(() => {
    if (!scope.current) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      gsap.utils.toArray("[data-reveal]").forEach((element) => {
        gsap.fromTo(
          element,
          { opacity: 0, y: 44, filter: "blur(10px)" },
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            duration: 1,
            ease: "power4.out",
            scrollTrigger: {
              trigger: element,
              start: "top 87%",
            },
          },
        );
      });

      gsap.utils.toArray("[data-reveal-stagger]").forEach((element) => {
        const targets = element.children;
        gsap.fromTo(
          targets,
          { opacity: 0, y: 28, filter: "blur(8px)" },
          {
            opacity: 1,
            y: 0,
            filter: "blur(0px)",
            stagger: 0.12,
            duration: 0.9,
            ease: "power4.out",
            scrollTrigger: {
              trigger: element,
              start: "top 84%",
            },
          },
        );
      });

      gsap.utils.toArray("[data-parallax]").forEach((element) => {
        gsap.to(element, {
          yPercent: -16,
          ease: "none",
          scrollTrigger: {
            trigger: element,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      gsap.utils.toArray("[data-parallax-soft]").forEach((element) => {
        gsap.to(element, {
          yPercent: -5,
          ease: "none",
          scrollTrigger: {
            trigger: element,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      gsap.utils.toArray("[data-zoom]").forEach((element) => {
        gsap.fromTo(
          element,
          { scale: 1.08 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: {
              trigger: element,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });

      gsap.utils.toArray("[data-rotate-in]").forEach((element) => {
        gsap.fromTo(
          element,
          { opacity: 0, rotateX: -12, y: 30, transformPerspective: 1000 },
          {
            opacity: 1,
            rotateX: 0,
            y: 0,
            duration: 1,
            ease: "power4.out",
            scrollTrigger: {
              trigger: element,
              start: "top 88%",
            },
          },
        );
      });

      gsap.utils.toArray("[data-fade-mask]").forEach((element) => {
        gsap.fromTo(
          element,
          { clipPath: "inset(0 0 100% 0)", opacity: 0.35 },
          {
            clipPath: "inset(0 0 0% 0)",
            opacity: 1,
            duration: 1.1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: element,
              start: "top 82%",
            },
          },
        );
      });

      gsap.utils.toArray("[data-horizontal-track]").forEach((element) => {
        const panels = element.querySelector("[data-horizontal-panels]");
        if (!panels) return;

        const overflow = panels.scrollWidth - element.clientWidth;
        if (overflow <= 0) return;

        gsap.to(panels, {
          x: -overflow,
          ease: "none",
          scrollTrigger: {
            trigger: element,
            start: "top top",
            end: `+=${overflow * 1.3}`,
            scrub: true,
            pin: true,
            anticipatePin: 1,
          },
        });
      });
    }, scope);

    return () => ctx.revert();
  }, [scope]);
}
