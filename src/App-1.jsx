
import { useEffect, useRef, useState } from "react";
import { motion, useAnimate } from "motion/react";
import "./index.css";

const leftText = "ALWAYS SOME";
const rightText = "THING NEW";

export default function App() {
  const [scope, animate] = useAnimate();
  const [phase, setPhase] = useState("phrase");
  const letterRefs = useRef([]);

  useEffect(() => {
    let cancelled = false;

    async function playIntro() {
      // Wait for the original phrase entrance to finish.
      await new Promise((resolve) => setTimeout(resolve, 3000));
      if (cancelled) return;

      // Hold the complete phrase for 1 second.
      await new Promise((resolve) => setTimeout(resolve, 1000));
      if (cancelled) return;

      // Original letter collapse.
      const center = window.innerWidth / 2;

      const leftOrder = [10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0];
      const rightOrder = [0, 1, 2, 3, 4, 5, 6, 7, 8];

      const steps = Math.max(leftOrder.length, rightOrder.length);
      const animations = [];

      for (let i = 0; i < steps; i++) {
        const leftIndex = leftOrder[i];
        const rightIndex = rightOrder[i];

        [leftIndex, leftText.length + rightIndex].forEach((index) => {
          const element = letterRefs.current[index];
          if (!element) return;

          const rect = element.getBoundingClientRect();
          const letterCenter = rect.left + rect.width / 2;
          const distance = center - letterCenter;

          animations.push(
            animate(
              element,
              { x: distance, opacity: 0 },
              {
                duration: 0.42,
                delay: i * 0.14,
                ease: [0.7, 0, 0.3, 1],
              }
            )
          );
        });
      }

      await Promise.all(animations);
      if (cancelled) return;

      // Reveal the logo on black.
      setPhase("show-logo");

      await new Promise((resolve) => setTimeout(resolve, 700));
      if (cancelled) return;

      // Close white panels from top and bottom.
      setPhase("shutter-close");

      await Promise.all([
        animate(
          ".shutter-top",
          { y: "0%" },
          { duration: 0.7, ease: [0.7, 0, 0.3, 1] }
        ),
        animate(
          ".shutter-bottom",
          { y: "0%" },
          { duration: 0.7, ease: [0.7, 0, 0.3, 1] }
        ),
      ]);
    }

    playIntro();

    return () => {
      cancelled = true;
    };
  }, [animate]);

  return (
    <main ref={scope} className={`loading-screen ${phase}`}>
      <div className="phrase">
        {leftText.split("").map((letter, index) => (
          <motion.span
            key={`left-${index}`}
            ref={(el) => (letterRefs.current[index] = el)}
            initial={{ opacity: 0, x: "-100vw" }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              delay: (leftText.length - 1 - index) * 0.14,
              duration: 0.12,
              ease: "linear",
            }}
          >
            {letter === " " ? "\u00A0" : letter}
          </motion.span>
        ))}

        {rightText.split("").map((letter, index) => (
          <motion.span
            key={`right-${index}`}
            ref={(el) =>
              (letterRefs.current[leftText.length + index] = el)
            }
            initial={{ opacity: 0, x: "100vw" }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              delay: index * 0.14,
              duration: 0.12,
              ease: "linear",
            }}
          >
            {letter === " " ? "\u00A0" : letter}
          </motion.span>
        ))}
      </div>

      <img
        className="brand-logo"
        src="/logo.svg"
        alt="OmnipresenceStudio"
      />

      <motion.div
        className="shutter-panel shutter-top"
        initial={{ y: "-100%" }}
      />

      <motion.div
        className="shutter-panel shutter-bottom"
        initial={{ y: "100%" }}
      />
    </main>
  );
}
