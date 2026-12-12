import { useEffect, useRef } from "react";
import gsap from "gsap";

interface EntranceProps {
  onComplete: () => void;
}

const Entrance = ({ onComplete }: EntranceProps) => {
  const containerRef = useRef<HTMLElement>(null);
  const carRef = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const roadTrackRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const completedRef = useRef(false);

  useEffect(() => {
    const container = containerRef.current;
    const car = carRef.current;
    const roadTrack = roadTrackRef.current;

    if (!container || !car || !roadTrack) return;

    const ctx = gsap.context(() => {
      // Continuous road movement
      gsap.to(roadTrack, {
        xPercent: -50,
        duration: 1.5,
        ease: "none",
        repeat: -1,
      });

      // Main entrance sequence
      const timeline = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: finishIntro,
      });

      timelineRef.current = timeline;

      timeline
        // Reveal the night environment
        .fromTo(".road-glow", { opacity: 0 }, { opacity: 1, duration: 1.2 })

        // Car drives onto the road
        .fromTo(
          car,
          {
            x: () => -window.innerWidth * 0.9,
            opacity: 0,
            scale: 0.85,
          },
          {
            x: 0,
            opacity: 1,
            scale: 1,
            duration: 2.7,
            ease: "power4.out",
          },
          "-=0.3",
        )

        // Small suspension movement
        .to(car, {
          y: -5,
          duration: 0.25,
          ease: "power2.out",
        })
        .to(car, {
          y: 0,
          duration: 0.35,
          ease: "power2.inOut",
        })

        // CaRz brand appears after the car arrives
        .fromTo(
          brandRef.current,
          { opacity: 0, y: 35 },
          {
            opacity: 1,
            y: 0,
            duration: 1,
          },
        )

        // Supporting text
        .fromTo(
          subtitleRef.current,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
          },
          "-=0.35",
        )

        // Bootstrap loading indicator
        .fromTo(
          loaderRef.current,
          { opacity: 0, y: 15 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
          },
          "-=0.1",
        )

        // Allow the loading indicator to show
        .to({}, { duration: 2 })

        // Transition to the application
        .to(container, {
          opacity: 0,
          scale: 1.025,
          duration: 0.85,
          ease: "power2.inOut",
        });
    }, container);

    return () => {
      timelineRef.current?.kill();
      ctx.revert();
    };
  }, []);

  const finishIntro = () => {
    if (completedRef.current) return;

    completedRef.current = true;
    onComplete();
  };

  const skipIntro = () => {
    if (completedRef.current) return;

    timelineRef.current?.kill();

    gsap.to(containerRef.current, {
      opacity: 0,
      duration: 0.4,
      ease: "power2.inOut",
      onComplete: finishIntro,
    });
  };

  return (
    <section
      ref={containerRef}
      className="position-fixed top-0 start-0 w-100 vh-100 overflow-hidden text-white d-flex flex-column"
      style={{
        zIndex: 9999,
        minHeight: "100dvh",
        background: "#05040c",
        isolation: "isolate",
      }}
    >
      {/* Background atmosphere */}
      <div
        className="road-glow position-absolute top-0 start-0 w-100 h-100"
        style={{
          zIndex: -1,
          opacity: 0,
          background: `
            radial-gradient(ellipse at 50% 55%, rgba(90,35,180,0.22), transparent 55%),
            radial-gradient(ellipse at 10% 30%, rgba(0,110,255,0.15), transparent 40%),
            radial-gradient(ellipse at 90% 30%, rgba(190,30,255,0.12), transparent 40%)
          `,
        }}
      />

      {/* Top section */}
      <header className="container-fluid px-4 px-md-5 py-4 d-flex justify-content-between align-items-center position-relative">
        <div
          className="fw-bold text-uppercase"
          style={{
            letterSpacing: "4px",
            fontSize: "12px",
            color: "#aaa0c8",
          }}
        >
          <i className="bi bi-speedometer2 me-2 text-info" />
          Automotive Experience
        </div>

        <button
          type="button"
          onClick={skipIntro}
          className="btn rounded-pill px-3 px-md-4 py-2 text-white"
          style={{
            fontSize: "12px",
            border: "1px solid rgba(255,255,255,0.2)",
            background: "rgba(255,255,255,0.06)",
          }}
        >
          Skip Intro <i className="bi bi-arrow-right ms-2" />
        </button>
      </header>

      {/* Brand reveal */}
      <div className="position-relative flex-grow-1 d-flex flex-column align-items-center justify-content-center text-center px-3">
        <div
          ref={brandRef}
          style={{
            opacity: 0,
            zIndex: 5,
            marginTop: "-100px",
          }}
        >
          <div
            className="text-uppercase fw-bold mb-3"
            style={{
              color: "#a78bfa",
              letterSpacing: "5px",
              fontSize: "11px",
            }}
          >
            Your journey starts here
          </div>

          <h1
            className="fw-bold mb-2"
            style={{
              fontSize: "clamp(55px, 10vw, 100px)",
              letterSpacing: "-5px",
              lineHeight: 1,
            }}
          >
            CaR
            <span
              style={{
                background: "linear-gradient(90deg, #a855f7, #e052ff, #348aff)",
                backgroundClip: "text",
                WebkitBackgroundClip: "text",
                color: "transparent",
              }}
            >
              z
            </span>
            <span style={{ color: "#ffffff" }}>.</span>
          </h1>
        </div>

        <p
          ref={subtitleRef}
          className="mt-3 mb-0 px-2"
          style={{
            opacity: 0,
            zIndex: 5,
            color: "#b8b2ca",
            fontSize: "clamp(12px, 2vw, 16px)",
            letterSpacing: "0.5px",
          }}
        >
          Discover cars. Find your ride. Drive your dreams.
        </p>

        {/* Road scene */}
        <div
          className="position-absolute bottom-0 start-0 w-100"
          style={{
            height: "43%",
            minHeight: "200px",
            background: `
              linear-gradient(to bottom, transparent, rgba(8,8,18,0.6) 15%),
              linear-gradient(180deg, #171522 0%, #08080e 100%)
            `,
            borderTop: "1px solid rgba(140,90,255,0.2)",
            overflow: "hidden",
          }}
        >
          {/* Roadside neon lights */}
          <div
            className="position-absolute top-0 start-0 w-100"
            style={{
              height: "2px",
              background:
                "linear-gradient(90deg, transparent, #168cff, #a855f7, #168cff, transparent)",
              boxShadow: "0 0 20px #6d35ff",
            }}
          />

          {/* Road surface */}
          <div
            className="position-absolute bottom-0 start-0 w-100"
            style={{
              height: "75%",
              background:
                "linear-gradient(180deg, #22212c 0%, #101018 65%, #08080d 100%)",
              clipPath: "polygon(34% 0, 66% 0, 100% 100%, 0 100%)",
            }}
          />

          {/* Road lane markings */}
          <div
            className="position-absolute w-100 overflow-hidden"
            style={{
              top: "48%",
              height: "8px",
              transform: "perspective(200px) rotateX(35deg)",
            }}
          >
            <div
              ref={roadTrackRef}
              className="d-flex align-items-center h-100"
              style={{
                width: "200%",
                gap: "65px",
              }}
            >
              {Array.from({ length: 24 }).map((_, index) => (
                <div
                  key={index}
                  style={{
                    flex: "0 0 55px",
                    height: "4px",
                    borderRadius: "5px",
                    background: "#d9d5ff",
                    boxShadow: "0 0 10px rgba(168,85,247,0.8)",
                    opacity: 0.7,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Roadside lights */}
          <div
            className="position-absolute start-0 w-100 d-flex justify-content-between px-3 px-md-5"
            style={{ top: "20%" }}
          >
            {[1, 2, 3, 4, 5, 6].map((light) => (
              <div
                key={light}
                style={{
                  width: "3px",
                  height: "35px",
                  background: "#8b5cf6",
                  boxShadow: "0 0 15px 3px rgba(139,92,246,0.6)",
                  opacity: 0.65,
                }}
              />
            ))}
          </div>
        </div>

        {/* Animated car illustration - no image required */}
        <div
          ref={carRef}
          className="position-absolute"
          style={{
            zIndex: 4,
            left: "50%",
            bottom: "23%",
            width: "min(75vw, 480px)",
            opacity: 0,
            filter: "drop-shadow(0 12px 25px rgba(0,0,0,0.7))",
          }}
        >
          <svg
            viewBox="0 0 520 190"
            width="100%"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="carBody" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#c4a3ff" />
                <stop offset="45%" stopColor="#7138c9" />
                <stop offset="100%" stopColor="#21143e" />
              </linearGradient>

              <linearGradient id="carWindow" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#91dfff" />
                <stop offset="100%" stopColor="#16172c" />
              </linearGradient>
            </defs>

            {/* Car shadow */}
            <ellipse
              cx="260"
              cy="160"
              rx="205"
              ry="17"
              fill="#000000"
              opacity="0.55"
            />

            {/* Main body */}
            <path
              d="M45 130 L65 105 Q85 93 135 88 L185 43 Q204 25 240 25 L335 28 Q365 31 390 60 L440 88 L475 105 Q490 115 490 135 L480 151 L38 151 L30 140 Z"
              fill="url(#carBody)"
              stroke="#c3a0ff"
              strokeWidth="3"
            />

            {/* Windows */}
            <path
              d="M150 87 L198 46 Q209 35 239 35 L276 37 L276 88 Z"
              fill="url(#carWindow)"
              stroke="#b7a0ff"
              strokeWidth="2"
            />

            <path
              d="M289 37 L332 39 Q355 42 377 68 L395 88 L289 88 Z"
              fill="url(#carWindow)"
              stroke="#b7a0ff"
              strokeWidth="2"
            />

            {/* Side body detail */}
            <path
              d="M55 120 L465 120"
              stroke="#d9c5ff"
              strokeWidth="2"
              opacity="0.65"
            />

            <path d="M110 137 L405 137" stroke="#8d5cff" strokeWidth="3" />

            {/* Headlight */}
            <path d="M455 104 L480 113 L483 124 L453 120 Z" fill="#b8f0ff" />
            <path
              d="M455 104 L480 113"
              stroke="#ffffff"
              strokeWidth="3"
              filter="drop-shadow(0 0 7px #36baff)"
            />

            {/* Rear light */}
            <path
              d="M38 112 L60 105 L65 121 L38 126 Z"
              fill="#ff3d70"
              filter="drop-shadow(0 0 7px #ff1744)"
            />

            {/* Wheels */}
            <g>
              <circle cx="130" cy="145" r="36" fill="#09090d" />
              <circle cx="130" cy="145" r="23" fill="#777487" />
              <circle cx="130" cy="145" r="13" fill="#24222e" />
              <circle cx="130" cy="145" r="5" fill="#c5a8ff" />
            </g>

            <g>
              <circle cx="395" cy="145" r="36" fill="#09090d" />
              <circle cx="395" cy="145" r="23" fill="#777487" />
              <circle cx="395" cy="145" r="13" fill="#24222e" />
              <circle cx="395" cy="145" r="5" fill="#c5a8ff" />
            </g>

            {/* Neon underglow */}
            <ellipse
              cx="260"
              cy="158"
              rx="165"
              ry="5"
              fill="#843dff"
              opacity="0.75"
              filter="blur(8px)"
            />
          </svg>
        </div>

        {/* Loading indicator */}
        <div
          ref={loaderRef}
          className="position-absolute d-flex flex-column align-items-center"
          style={{
            zIndex: 6,
            bottom: "8%",
            opacity: 0,
          }}
        >
          <div
            className="spinner-border spinner-border-sm mb-2"
            role="status"
            style={{
              color: "#a855f7",
              width: "24px",
              height: "24px",
              borderWidth: "2px",
            }}
          >
            <span className="visually-hidden">Loading...</span>
          </div>

          <span
            className="small"
            style={{
              color: "#bcb4d2",
              letterSpacing: "2px",
              fontSize: "10px",
            }}
          >
            PREPARING YOUR EXPERIENCE
          </span>
        </div>
      </div>

      {/* Bottom brand services */}
      <footer
        className="position-relative text-center py-3"
        style={{
          background: "#05040c",
          zIndex: 7,
        }}
      >
        <div
          className="d-flex justify-content-center align-items-center flex-wrap gap-2 gap-md-3 fw-bold"
          style={{
            color: "#e3def1",
            letterSpacing: "3px",
            fontSize: "10px",
          }}
        >
          <span>DRIVE</span>
          <span className="text-primary">•</span>
          <span>BUY</span>
          <span className="text-primary">•</span>
          <span>SELL</span>
          <span className="text-primary">•</span>
          <span>BOOK</span>
        </div>

        <div className="mt-2" style={{ color: "#716b83", fontSize: "10px" }}>
          © 2026 CaRz. All rights reserved.
        </div>
      </footer>
    </section>
  );
};

export default Entrance;
