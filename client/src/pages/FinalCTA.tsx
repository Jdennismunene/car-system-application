import { useEffect, useRef } from "react";
import { ArrowRight, CarFront, Sparkles } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function FinalCTA() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      gsap.from(".final-cta-content", {
        opacity: 0,
        y: 55,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          once: true,
        },
      });

      gsap.from(".final-cta-actions", {
        opacity: 0,
        y: 25,
        duration: 0.8,
        delay: 0.3,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          once: true,
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="join-carz"
      className="py-5 px-3"
      style={{
        background: "#080a12",
      }}
    >
      <div className="container py-5">
        <div
          className="position-relative overflow-hidden rounded-5 text-center px-3 px-md-5 py-5"
          style={{
            background:
              "radial-gradient(circle at 15% 20%, rgba(111,66,193,0.28), transparent 38%), radial-gradient(circle at 85% 80%, rgba(13,110,253,0.22), transparent 38%), linear-gradient(135deg, #151326, #0b1020 65%, #111329)",
            border: "1px solid rgba(150,120,255,0.25)",
            boxShadow: "0 25px 80px rgba(0,0,0,0.35)",
          }}
        >
          {/* Decorative glow */}
          <div
            className="position-absolute top-0 start-50 translate-middle rounded-circle"
            style={{
              width: "300px",
              height: "180px",
              background: "rgba(111,66,193,0.18)",
              filter: "blur(90px)",
              pointerEvents: "none",
            }}
          />

          <div className="final-cta-content position-relative">
            <div
              className="d-inline-flex align-items-center gap-2 rounded-pill px-3 py-2 mb-4"
              style={{
                background: "rgba(255,255,255,0.07)",
                border: "1px solid rgba(255,255,255,0.12)",
                color: "#c8b5ff",
                fontSize: "0.8rem",
                letterSpacing: "1.5px",
              }}
            >
              <Sparkles size={15} />
              YOUR JOURNEY STARTS HERE
            </div>

            <h2
              className="fw-bold text-white mb-3"
              style={{
                fontSize: "clamp(2rem, 5vw, 3.6rem)",
                lineHeight: 1.15,
              }}
            >
              Ready to Make Your
              <br />
              <span
                style={{
                  background: "linear-gradient(90deg, #a78bfa, #60a5fa)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Next Move?
              </span>
            </h2>

            <p
              className="mx-auto mb-4"
              style={{
                maxWidth: "620px",
                color: "#a5a5b5",
                fontSize: "1.05rem",
                lineHeight: 1.8,
              }}
            >
              Whether you're buying your dream car, selling a vehicle, looking
              for a rental, or booking a ride, CaRz brings everything together
              in one place.
            </p>
          </div>

          <div className="final-cta-actions position-relative d-flex flex-column flex-sm-row justify-content-center align-items-center gap-3">
            <a
              href="#vehicles"
              className="btn btn-lg rounded-pill px-4 py-3 fw-semibold d-inline-flex align-items-center gap-2 text-white border-0"
              style={{
                background: "linear-gradient(100deg, #7046c8, #2868d9)",
                boxShadow: "0 8px 30px rgba(93,75,210,0.3)",
              }}
              onMouseEnter={(event) => {
                gsap.to(event.currentTarget, {
                  y: -4,
                  scale: 1.03,
                  duration: 0.25,
                });
              }}
              onMouseLeave={(event) => {
                gsap.to(event.currentTarget, {
                  y: 0,
                  scale: 1,
                  duration: 0.25,
                });
              }}
            >
              Explore Vehicles
              <ArrowRight size={19} />
            </a>

            <a
              href="/register"
              className="btn btn-lg rounded-pill px-4 py-3 fw-semibold d-inline-flex align-items-center gap-2"
              style={{
                color: "#ffffff",
                background: "rgba(255,255,255,0.06)",
                border: "1px solid rgba(255,255,255,0.2)",
              }}
              onMouseEnter={(event) => {
                gsap.to(event.currentTarget, {
                  y: -4,
                  backgroundColor: "rgba(255,255,255,0.12)",
                  duration: 0.25,
                });
              }}
              onMouseLeave={(event) => {
                gsap.to(event.currentTarget, {
                  y: 0,
                  backgroundColor: "rgba(255,255,255,0.06)",
                  duration: 0.25,
                });
              }}
            >
              <CarFront size={19} />
              Join CaRz
            </a>
          </div>

          <div
            className="position-relative mt-4 pt-3"
            style={{
              color: "#77778b",
              fontSize: "0.82rem",
            }}
          >
            Buy. Sell. Rent. Book. Everything starts with CaRz.
          </div>
        </div>
      </div>
    </section>
  );
}

export default FinalCTA;
