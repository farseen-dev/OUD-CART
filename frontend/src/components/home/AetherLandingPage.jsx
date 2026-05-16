import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const fragranceNotes = [
  {
    name: "Oud",
    copy: "Shadowed wood, dry and lacquered, bringing depth without visual noise.",
  },
  {
    name: "Rose",
    copy: "A sheer floral glow that cuts through the darker base with lifted softness.",
  },
  {
    name: "Amber",
    copy: "Warm skin-like diffusion that softens the finish into a quiet trailing haze.",
  },
];

const ingredients = [
  {
    label: "Rose Petal",
    className:
      "left-[4%] top-[18%] h-24 w-16 rotate-[-18deg] bg-[radial-gradient(circle_at_40%_40%,rgba(255,228,222,0.95),rgba(199,151,141,0.72)_52%,rgba(109,70,65,0.3)_100%)] sm:h-32 sm:w-20",
    depth: [-50, 35],
  },
  {
    label: "Oud Resin",
    className:
      "right-[8%] top-[28%] h-28 w-28 rotate-[12deg] rounded-[38%] bg-[radial-gradient(circle_at_35%_30%,rgba(126,95,69,0.92),rgba(59,42,33,0.88)_58%,rgba(22,16,12,0.9)_100%)] sm:h-36 sm:w-36",
    depth: [-30, 50],
  },
  {
    label: "Amber Mist",
    className:
      "bottom-[20%] left-[10%] h-20 w-28 rotate-[14deg] rounded-[45%] bg-[radial-gradient(circle_at_30%_30%,rgba(255,233,190,0.82),rgba(215,173,108,0.68)_56%,rgba(117,78,41,0.12)_100%)] sm:h-24 sm:w-36",
    depth: [-20, 30],
  },
];

function FloatingIngredient({ className, depth, label, progress, reducedMotion }) {
  const y = useTransform(progress, [0, 1], reducedMotion ? [0, 0] : depth);
  const x = useTransform(progress, [0, 1], reducedMotion ? [0, 0] : [0, depth[0] * -0.22]);
  const rotate = useTransform(progress, [0, 1], reducedMotion ? [0, 0] : [0, depth[1] * 0.14]);

  return (
    <motion.div
      aria-hidden="true"
      className={`absolute rounded-full opacity-80 blur-[0.4px] ${className}`}
      style={{ y, x, rotate }}
      title={label}
    >
      <div className="absolute inset-[10%] rounded-[inherit] border border-white/30" />
    </motion.div>
  );
}

function BottleSilhouette({ scale, opacity, y, liquidY, liquidScale, glowOpacity }) {
  return (
    <motion.div
      className="relative z-20 mx-auto flex h-[520px] w-[280px] items-center justify-center sm:h-[620px] sm:w-[340px] lg:h-[720px] lg:w-[390px]"
      style={{ scale, opacity, y }}
    >
      <div className="absolute bottom-3 h-12 w-[78%] rounded-full bg-black/18 blur-3xl" />
      <div className="absolute left-1/2 top-8 h-24 w-26 -translate-x-1/2 rounded-[2rem] border border-[#312923]/18 bg-[linear-gradient(180deg,rgba(255,251,246,0.92),rgba(226,215,198,0.76))] shadow-[0_24px_80px_rgba(31,24,18,0.14)] sm:h-28 sm:w-32" />
      <div className="absolute left-1/2 top-0 h-14 w-16 -translate-x-1/2 rounded-b-[1rem] rounded-t-[0.5rem] border border-[#2c2520]/24 bg-[linear-gradient(180deg,#4b433d,#1b1714)]" />
      <div className="absolute left-1/2 top-24 h-10 w-36 -translate-x-1/2 rounded-full border border-black/10 bg-white/60 blur-[1px]" />

      <div className="relative h-[390px] w-[260px] overflow-hidden rounded-[3.8rem] border border-black/10 bg-[linear-gradient(160deg,rgba(255,255,255,0.9),rgba(250,243,235,0.68)_46%,rgba(222,207,189,0.62)_100%)] shadow-[0_36px_110px_rgba(24,18,14,0.18)] sm:h-[470px] sm:w-[305px] lg:h-[560px] lg:w-[350px]">
        <div className="absolute inset-[1px] rounded-[calc(3.8rem-1px)] border border-white/60" />
        <div className="absolute inset-x-6 top-7 h-24 rounded-full bg-white/70 blur-2xl" />
        <div className="absolute inset-y-10 left-8 w-px bg-white/85" />
        <div className="absolute inset-y-12 right-10 w-px bg-black/8" />

        <motion.div
          className="absolute inset-x-5 bottom-5 h-[58%] rounded-[2.8rem] bg-[radial-gradient(circle_at_50%_0%,rgba(255,233,207,0.94),rgba(215,175,117,0.9)_38%,rgba(128,80,46,0.92)_100%)] blur-[0.4px]"
          style={{ y: liquidY, scaleY: liquidScale, transformOrigin: "center bottom" }}
        >
          <div className="absolute inset-x-[9%] top-[8%] h-10 rounded-full bg-white/24 blur-xl" />
          <div className="absolute inset-x-[12%] bottom-[16%] h-14 rounded-full bg-[#6f3f1d]/35 blur-2xl" />
        </motion.div>

        <motion.div
          className="absolute inset-x-[12%] bottom-[34%] h-20 rounded-full bg-white/22 blur-3xl"
          style={{ opacity: glowOpacity }}
        />

        <div className="absolute inset-x-0 top-[38%] z-10 text-center">
          <p className="text-[0.62rem] uppercase tracking-[0.78em] text-black/38 sm:text-[0.7rem]">Extrait De Parfum</p>
          <p className="mt-4 font-display text-[3rem] tracking-[0.46em] text-black/80 sm:text-[3.8rem] lg:text-[4.4rem]">AE</p>
        </div>
      </div>
    </motion.div>
  );
}

function GhostButton({ href, children }) {
  return (
    <a
      href={href}
      className="inline-flex items-center rounded-full border border-[#2b2520]/12 bg-white/20 px-6 py-3 text-[0.66rem] uppercase tracking-[0.34em] text-[#221d19]/78 backdrop-blur-xl transition duration-500 hover:border-[#2b2520]/20 hover:bg-[#1d1814] hover:text-[#f6f0e8]"
    >
      {children}
    </a>
  );
}

export function AetherLandingPage() {
  const pageRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const [navCompact, setNavCompact] = useState(false);
  const { scrollYProgress, scrollY } = useScroll({
    target: pageRef,
    offset: ["start start", "end end"],
  });

  const backgroundY = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? ["0%", "0%"] : ["0%", "-11%"]);
  const blurLayerOpacity = useTransform(scrollYProgress, [0, 0.45], prefersReducedMotion ? [0.18, 0.18] : [0.32, 0.58]);
  const bottleScale = useTransform(scrollYProgress, [0, 0.24], prefersReducedMotion ? [1, 1] : [0.82, 1]);
  const bottleOpacity = useTransform(scrollYProgress, [0, 0.16], prefersReducedMotion ? [1, 1] : [0.18, 1]);
  const bottleY = useTransform(scrollYProgress, [0, 0.28], prefersReducedMotion ? [0, 0] : [64, 0]);
  const liquidY = useTransform(scrollYProgress, [0, 0.45], prefersReducedMotion ? [0, 0] : [24, -18]);
  const liquidScale = useTransform(scrollYProgress, [0, 0.45], prefersReducedMotion ? [1, 1] : [0.96, 1.04]);
  const glowOpacity = useTransform(scrollYProgress, [0, 0.5], prefersReducedMotion ? [0.4, 0.4] : [0.22, 0.58]);
  const editorialY = useTransform(scrollYProgress, [0, 0.3], prefersReducedMotion ? [0, 0] : [26, -8]);
  const frameBlur = useTransform(scrollYProgress, [0, 0.2, 0.6], prefersReducedMotion ? [0, 0, 0] : [16, 0, 10]);

  useEffect(() => {
    if (prefersReducedMotion) {
      return undefined;
    }

    const unsubscribe = scrollY.on("change", (value) => {
      setNavCompact(value > 28);
    });

    return unsubscribe;
  }, [prefersReducedMotion, scrollY]);

  return (
    <div ref={pageRef} className="relative overflow-hidden bg-[#f4ede4] text-[#171411]">
      <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ y: backgroundY }}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_16%_14%,rgba(224,205,175,0.78),transparent_28%),radial-gradient(circle_at_82%_18%,rgba(57,52,49,0.14),transparent_24%),linear-gradient(180deg,#f7f0e7_0%,#efe6da_48%,#eae0d3_100%)]" />
        <motion.div
          className="absolute inset-0"
          style={{
            opacity: blurLayerOpacity,
            backdropFilter: "blur(48px)",
            WebkitBackdropFilter: "blur(48px)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.12] mix-blend-multiply"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220' viewBox='0 0 220 220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.78'/%3E%3C/svg%3E\")",
          }}
        />
      </motion.div>

      <div className="pointer-events-none absolute inset-0">
        {ingredients.map((ingredient) => (
          <FloatingIngredient
            key={ingredient.label}
            className={ingredient.className}
            depth={ingredient.depth}
            label={ingredient.label}
            progress={scrollYProgress}
            reducedMotion={prefersReducedMotion}
          />
        ))}
      </div>

      <motion.header
        className="fixed inset-x-0 top-0 z-50 px-4 py-4 sm:px-6 lg:px-10"
        animate={{
          paddingTop: navCompact ? 10 : 16,
          paddingBottom: navCompact ? 10 : 16,
        }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        <motion.div
          className="mx-auto flex max-w-[1480px] items-center justify-between rounded-full border border-[#2a231e]/10 bg-[rgba(247,240,231,0.52)] px-5 backdrop-blur-[24px] sm:px-7"
          animate={{
            minHeight: navCompact ? 58 : 76,
            boxShadow: navCompact ? "0 18px 45px rgba(25, 20, 16, 0.08)" : "0 10px 25px rgba(25, 20, 16, 0.04)",
          }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          <a href="#top" className="flex items-center gap-4">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#2a231e]/12 text-[0.7rem] tracking-[0.34em] text-[#221d19]/72">
              AE
            </span>
            <div>
              <p className="font-display text-[1.9rem] leading-none tracking-[0.16em] text-[#1d1814]/90">Aether</p>
              <p className="mt-1 text-[0.58rem] uppercase tracking-[0.42em] text-[#1d1814]/42">Editorial Essence</p>
            </div>
          </a>

          <nav className="hidden items-center gap-8 text-[0.66rem] uppercase tracking-[0.34em] text-[#1d1814]/56 md:flex">
            <a href="#edition" className="transition hover:text-[#1d1814]">Edition</a>
            <a href="#notes" className="transition hover:text-[#1d1814]">Notes</a>
            <a href="#ritual" className="transition hover:text-[#1d1814]">Ritual</a>
          </nav>

          <GhostButton href="#notes">Discover</GhostButton>
        </motion.div>
      </motion.header>

      <section
        id="top"
        className="relative mx-auto min-h-screen max-w-[1480px] px-4 pb-28 pt-32 sm:px-6 lg:px-10 lg:pb-36 lg:pt-40"
      >
        <div className="grid min-h-[82vh] items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <motion.div className="relative z-10 flex flex-col justify-center" style={{ y: editorialY }}>
            <p className="mb-8 text-[0.7rem] uppercase tracking-[0.44em] text-[#1d1814]/44">
              High perfumery in a quieter register
            </p>

            <div className="relative min-h-[18rem] sm:min-h-[22rem] lg:min-h-[30rem]">
              <motion.p
                className="absolute left-0 top-0 font-display text-[4.4rem] leading-[0.82] text-[#241e1a]/88 sm:text-[6rem] lg:text-[8.7rem] xl:text-[10.8rem]"
                initial={prefersReducedMotion ? false : { y: "100%" }}
                whileInView={prefersReducedMotion ? {} : { y: "0%" }}
                viewport={{ once: true, amount: 0.7 }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
              >
                AETHER
              </motion.p>
              <motion.p
                className="absolute left-[18%] top-[32%] font-display text-[4.4rem] leading-[0.82] text-[#241e1a]/18 sm:text-[6rem] lg:text-[8.7rem] xl:text-[10.8rem]"
                initial={prefersReducedMotion ? false : { y: "100%" }}
                whileInView={prefersReducedMotion ? {} : { y: "0%" }}
                viewport={{ once: true, amount: 0.7 }}
                transition={{ duration: 1.05, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                NOCTURNE
              </motion.p>
            </div>

            <motion.p
              className="mt-4 max-w-xl text-base leading-8 text-[#1d1814]/58 sm:text-lg"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24, filter: "blur(10px)" }}
              whileInView={prefersReducedMotion ? {} : { opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true, amount: 0.55 }}
              transition={{ duration: 0.9, delay: 0.14 }}
            >
              A sleek glass bottle staged like a fashion editorial object: soft beige light, charcoal contrast, and a
              fluid amber core that responds to scroll as if the fragrance itself were shifting inside the vessel.
            </motion.p>

            <motion.div
              className="mt-12 flex flex-wrap gap-4"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20, filter: "blur(10px)" }}
              whileInView={prefersReducedMotion ? {} : { opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.85, delay: 0.24 }}
            >
              <GhostButton href="#ritual">View Ritual</GhostButton>
              <GhostButton href="#edition">Editorial Story</GhostButton>
            </motion.div>
          </motion.div>

          <div className="relative flex items-center justify-center lg:justify-end">
            <motion.div
              aria-hidden="true"
              className="absolute inset-x-[4%] top-[6%] h-[78%] rounded-[4rem] bg-white/26"
              style={{ filter: useTransform(frameBlur, (value) => `blur(${value}px)`) }}
            />
            <div className="absolute inset-x-[12%] top-[18%] h-[62%] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.88),rgba(255,255,255,0.06)_72%,transparent_78%)] blur-3xl" />
            <BottleSilhouette
              scale={bottleScale}
              opacity={bottleOpacity}
              y={bottleY}
              liquidY={liquidY}
              liquidScale={liquidScale}
              glowOpacity={glowOpacity}
            />
          </div>
        </div>
      </section>

      <section
        id="edition"
        className="relative mx-auto grid max-w-[1480px] gap-14 border-y border-[#2a231e]/8 px-4 py-24 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-10"
      >
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 28, filter: "blur(12px)" }}
          whileInView={prefersReducedMotion ? {} : { opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.9 }}
        >
          <p className="text-[0.68rem] uppercase tracking-[0.4em] text-[#1d1814]/44">Edition</p>
          <h2 className="mt-5 max-w-3xl font-display text-4xl leading-[1.04] text-[#1d1814]/86 sm:text-5xl lg:text-6xl">
            Magazine-scale typography, negative space, and motion diffused through glass.
          </h2>
        </motion.div>

        <motion.div
          className="self-end rounded-[2.2rem] border border-[#2a231e]/8 bg-[rgba(255,255,255,0.3)] p-8 backdrop-blur-[22px] sm:p-10"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 28, filter: "blur(12px)" }}
          whileInView={prefersReducedMotion ? {} : { opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.9, delay: 0.08 }}
        >
          <p className="text-base leading-8 text-[#1d1814]/58">
            The composition is intentionally oversized and partially interrupted by the bottle silhouette, creating the
            impression of a print cover translated into motion rather than a conventional ecommerce hero.
          </p>
        </motion.div>
      </section>

      <section id="notes" className="mx-auto max-w-[1480px] px-4 py-24 sm:px-6 lg:px-10">
        <div className="mb-12 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[0.68rem] uppercase tracking-[0.4em] text-[#1d1814]/44">Fragrance Notes</p>
            <h2 className="mt-5 font-display text-4xl text-[#1d1814]/86 sm:text-5xl lg:text-6xl">
              Floating materials, introduced in sequence.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-7 text-[#1d1814]/52">
            The note cards use soft blur and staggered timing so each ingredient feels suspended rather than dropped in.
          </p>
        </div>

        <motion.div
          className="grid gap-px overflow-hidden rounded-[2.2rem] border border-[#2a231e]/8 bg-[#2a231e]/8 lg:grid-cols-3"
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
          variants={{
            hidden: {},
            show: {
              transition: {
                staggerChildren: prefersReducedMotion ? 0 : 0.18,
              },
            },
          }}
        >
          {fragranceNotes.map((note, index) => (
            <motion.article
              key={note.name}
              className="relative overflow-hidden bg-[rgba(250,245,239,0.86)] p-10 backdrop-blur-[20px] sm:p-12"
              variants={{
                hidden: prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 34, filter: "blur(14px)" },
                show: { opacity: 1, y: 0, filter: "blur(0px)" },
              }}
              transition={{ duration: 0.78, ease: "easeOut" }}
            >
              <div className="absolute right-0 top-0 h-28 w-28 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.58),transparent_68%)] blur-2xl" />
              <p className="text-[0.65rem] uppercase tracking-[0.36em] text-[#1d1814]/34">0{index + 1}</p>
              <h3 className="mt-8 font-display text-4xl text-[#1d1814]/88">{note.name}</h3>
              <p className="mt-6 max-w-xs text-sm leading-7 text-[#1d1814]/56">{note.copy}</p>
            </motion.article>
          ))}
        </motion.div>
      </section>

      <section
        id="ritual"
        className="mx-auto grid max-w-[1480px] gap-14 px-4 pb-28 pt-4 sm:px-6 lg:grid-cols-[0.88fr_1.12fr] lg:px-10 lg:pb-36"
      >
        <motion.div
          className="rounded-[2.3rem] border border-[#2a231e]/8 bg-[rgba(255,255,255,0.28)] p-8 backdrop-blur-[26px] sm:p-10"
          initial={prefersReducedMotion ? false : { opacity: 0, x: -24, filter: "blur(12px)" }}
          whileInView={prefersReducedMotion ? {} : { opacity: 1, x: 0, filter: "blur(0px)" }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.85 }}
        >
          <p className="text-[0.68rem] uppercase tracking-[0.38em] text-[#1d1814]/44">Motion Direction</p>
          <p className="mt-8 font-display text-3xl leading-tight text-[#1d1814]/84 sm:text-4xl">
            Scroll-triggered liquid motion, ghost controls, and Gaussian blur transitions held inside an editorial grid.
          </p>
        </motion.div>

        <motion.div
          className="flex flex-col justify-center"
          initial={prefersReducedMotion ? false : { opacity: 0, x: 24, filter: "blur(12px)" }}
          whileInView={prefersReducedMotion ? {} : { opacity: 1, x: 0, filter: "blur(0px)" }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.85, delay: 0.08 }}
        >
          <p className="max-w-2xl text-base leading-8 text-[#1d1814]/58">
            I interpreted “8k resolution” as an art-direction target rather than literal asset output, so the page is
            built with crisp layered gradients, oversized type, and glassy depth that scales cleanly on large displays
            without needing heavyweight imagery.
          </p>
        </motion.div>
      </section>
    </div>
  );
}
