
import { useEffect, useRef } from "react";
import gsap from "gsap";

interface EntranceProps {
  onComplete: () => void;
}

const GOLD = "#D6AE55";
const LIGHT_GOLD = "#F2D58A";
const BROWN = "#70452C";
const DARK = "#100D09";
const BLACK = "#080706";

const Entrance = ({ onComplete }: EntranceProps) => {
  const containerRef = useRef<HTMLElement>(null);
  const carRef = useRef<HTMLDivElement>(null);
  const brandRef = useRef<HTMLDivElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const loaderRef = useRef<HTMLDivElement>(null);
  const roadTrackRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const finishIntro = () => {
    if (completedRef.current) return;

    completedRef.current = true;
    onCompleteRef.current();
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

      // Main entrance animation
      const timeline = gsap.timeline({
        defaults: { ease: "power3.out" },
        onComplete: finishIntro,
      });

      timelineRef.current = timeline;

      timeline
        // Reveal the road environment
        .fromTo(
          ".road-glow",
          { opacity: 0 },
          { opacity: 1, duration: 1.2 }
        )

        // Car drives into the scene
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
          "-=0.3"
        )

        // Car suspension movement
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

        // CaRz brand reveal
        .fromTo(
          brandRef.current,
          { opacity: 0, y: 35 },
          {
            opacity: 1,
            y: 0,
            duration: 1,
          }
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
          "-=0.35"
        )

        // Loading indicator
        .fromTo(
          loaderRef.current,
          { opacity: 0, y: 15 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
          },
          "-=0.1"
        )

        // Allow loading indicator to show
        .to({}, { duration: 2 })

        // Transition into the application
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

  return (
    <section
      ref={containerRef}
      className="position-fixed top-0 start-0 w-100 vh-100 overflow-hidden text-white d-flex flex-column"
      style={{
        zIndex: 9999,
        minHeight: "100dvh",
        background: DARK,
        isolation: "isolate",
      }}
    >
      {/* Solid dark background atmosphere */}
      <div
        className="road-glow position-absolute top-0 start-0 w-100 h-100"
        style={{
          zIndex: -1,
          opacity: 0,
          background: "#171009",
        }}
      />

      {/* Top section */}
      <header className="container-fluid px-4 px-md-5 py-4 d-flex justify-content-between align-items-center position-relative">
        <div
          className="fw-bold text-uppercase"
          style={{
            letterSpacing: "4px",
            fontSize: "12px",
            color: LIGHT_GOLD,
          }}
        >
          <i
            className="bi bi-speedometer2 me-2"
            style={{ color: GOLD }}
          />
          Automotive Experience
        </div>

        <button
          type="button"
          onClick={skipIntro}
          className="btn rounded-pill px-3 px-md-4 py-2"
          style={{
            fontSize: "12px",
            color: LIGHT_GOLD,
            border: `1px solid ${GOLD}`,
            background: "#21180F",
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
              color: GOLD,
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
              color: LIGHT_GOLD,
            }}
          >
            CaR
            <span style={{ color: GOLD }}>z</span>
            <span style={{ color: "#FFFFFF" }}>.</span>
          </h1>

          <div
            className="mx-auto"
            style={{
              width: "65px",
              height: "3px",
              borderRadius: "5px",
              background: GOLD,
            }}
          />
        </div>

        <p
          ref={subtitleRef}
          className="mt-3 mb-0 px-2"
          style={{
            opacity: 0,
            zIndex: 5,
            color: "#C4B7A4",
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
            background: "#17120E",
            borderTop: `1px solid ${BROWN}`,
            overflow: "hidden",
          }}
        >
          {/* Roadside gold line */}
          <div
            className="position-absolute top-0 start-0 w-100"
            style={{
              height: "2px",
              background: GOLD,
              boxShadow: `0 0 18px ${GOLD}`,
            }}
          />

          {/* Road surface */}
          <div
            className="position-absolute bottom-0 start-0 w-100"
            style={{
              height: "75%",
              background: "#211B15",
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
                    background: LIGHT_GOLD,
                    boxShadow: `0 0 10px ${GOLD}`,
                    opacity: 0.75,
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
                  background: GOLD,
                  boxShadow: `0 0 15px 3px ${GOLD}`,
                  opacity: 0.65,
                }}
              />
            ))}
          </div>
        </div>

        {/* Animated car illustration */}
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
            {/* Car shadow */}
            <ellipse
              cx="260"
              cy="160"
              rx="205"
              ry="17"
              fill="#000000"
              opacity="0.55"
            />

            {/* Main car body */}
            <path
              d="M45 130 L65 105 Q85 93 135 88 L185 43 Q204 25 240 25 L335 28 Q365 31 390 60 L440 88 L475 105 Q490 115 490 135 L480 151 L38 151 L30 140 Z"
              fill={GOLD}
              stroke={LIGHT_GOLD}
              strokeWidth="3"
            />

            {/* Front window */}
            <path
              d="M150 87 L198 46 Q209 35 239 35 L276 37 L276 88 Z"
              fill="#30251A"
              stroke={LIGHT_GOLD}
              strokeWidth="2"
            />

            {/* Rear window */}
            <path
              d="M289 37 L332 39 Q355 42 377 68 L395 88 L289 88 Z"
              fill="#30251A"
              stroke={LIGHT_GOLD}
              strokeWidth="2"
            />

            {/* Side body detail */}
            <path
              d="M55 120 L465 120"
              stroke="#FFF0C5"
              strokeWidth="2"
              opacity="0.65"
            />

            <path
              d="M110 137 L405 137"
              stroke={BROWN}
              strokeWidth="3"
            />

            {/* Headlight */}
            <path
              d="M455 104 L480 113 L483 124 L453 120 Z"
              fill={LIGHT_GOLD}
            />

            <path
              d="M455 104 L480 113"
              stroke="#FFFFFF"
              strokeWidth="3"
            />

            {/* Rear light */}
            <path
              d="M38 112 L60 105 L65 121 L38 126 Z"
              fill="#A83C2D"
            />

            {/* Front wheel */}
            <g>
              <circle cx="130" cy="145" r="36" fill="#090807" />
              <circle cx="130" cy="145" r="23" fill="#786B59" />
              <circle cx="130" cy="145" r="13" fill="#29231C" />
              <circle cx="130" cy="145" r="5" fill={GOLD} />
            </g>

            {/* Rear wheel */}
            <g>
              <circle cx="395" cy="145" r="36" fill="#090807" />
              <circle cx="395" cy="145" r="23" fill="#786B59" />
              <circle cx="395" cy="145" r="13" fill="#29231C" />
              <circle cx="395" cy="145" r="5" fill={GOLD} />
            </g>

            {/* Gold underglow */}
            <ellipse
              cx="260"
              cy="158"
              rx="165"
              ry="5"
              fill={GOLD}
              opacity="0.55"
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
              color: GOLD,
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
              color: "#C4B7A4",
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
          background: BLACK,
          borderTop: `1px solid #30251A`,
          zIndex: 7,
        }}
      >
        <div
          className="d-flex justify-content-center align-items-center flex-wrap gap-2 gap-md-3 fw-bold"
          style={{
            color: "#E8DCC9",
            letterSpacing: "3px",
            fontSize: "10px",
          }}
        >
          <span>DRIVE</span>
          <span style={{ color: GOLD }}>•</span>
          <span>BUY</span>
          <span style={{ color: GOLD }}>•</span>
          <span>SELL</span>
          <span style={{ color: GOLD }}>•</span>
          <span>BOOK</span>
        </div>

        <div
          className="mt-2"
          style={{ color: "#827565", fontSize: "10px" }}
        >
          © 2026 CaRz. All rights reserved.
        </div>
      </footer>
    </section>
  );
};

export default Entrance;
