
import { useEffect, useRef, useState } from "react";
import { motion, useAnimate } from "motion/react";
import "./index.css";

const leftText = "ALWAYS SOME";
const rightText = "THING NEW";

export default function App() {
  const [scope, animate] = useAnimate();
  const [phase, setPhase] = useState("phrase");

  const letterRefs = useRef([]);
  const videoRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    async function playIntro() {
      // Wait for the letters to finish entering
await new Promise((resolve) => setTimeout(resolve, 1600));
if (cancelled) return;

// Short extra hold
await new Promise((resolve) => setTimeout(resolve, 100));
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

      // Original logo reveal.
      setPhase("show-logo");

      await new Promise((resolve) => setTimeout(resolve, 700));
      if (cancelled) return;

      // Original white shutters close.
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

      if (cancelled) return;

      // Play the intro video once behind the closed shutters.
      setPhase("video");

      if (videoRef.current) {
        videoRef.current.currentTime = 0;
        videoRef.current.play().catch((error) => {
          console.error("Intro video playback failed:", error);
        });
      }

      // Open the shutters to reveal the intro video.
      await Promise.all([
        animate(
          ".shutter-top",
          { y: "-100%" },
          { duration: 0.8, ease: [0.7, 0, 0.3, 1] }
        ),
        animate(
          ".shutter-bottom",
          { y: "100%" },
          { duration: 0.8, ease: [0.7, 0, 0.3, 1] }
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

      {/* Intro slideshow video */}
      <video
        ref={videoRef}
        className="intro-video"
        src="/fastcut.mp4"
        muted
        playsInline
        preload="auto"
        onEnded={() => setPhase("home")}
      />

      {/* Home page appears when intro video ends */}
      {phase === "home" && (
        <section className="home-page">
          <video
            className="home-video"
            src="/home-video.mp4"
            autoPlay
            muted
            playsInline
            loop
          />

          <img
            className="home-overlay"
            src="/Home-header-overlay.svg"
            alt="OmnipresenceStudio Home page"
          />
        </section>
      )}

      {/* Original phrase */}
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

      {/* Original logo */}
      <img
        className="brand-logo"
        src="/logo.svg"
        alt="OmnipresenceStudio"
      />

      {/* Original shutters */}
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
