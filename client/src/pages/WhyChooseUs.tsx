import { useEffect, useRef } from "react";
import {
  ShieldCheck,
  Search,
  CarFront,
  Headset,
  ArrowUpRight,
  CheckCircle2,
  Sparkles,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const benefits = [
  {
    number: "01",
    icon: ShieldCheck,
    title: "Verified Listings",
    description:
      "Discover vehicles from verified sellers and trusted providers. We prioritize transparency and confidence in every transaction.",
    accent: "#A78BFA",
  },
  {
    number: "02",
    icon: Search,
    title: "Effortless Discovery",
    description:
      "Find your ideal vehicle with convenient search and filtering options based on price, model, location, and more.",
    accent: "#60A5FA",
  },
  {
    number: "03",
    icon: CarFront,
    title: "Everything in One Place",
    description:
      "Buy, sell, rent, or book a ride through one convenient automotive platform.",
    accent: "#C084FC",
  },
  {
    number: "04",
    icon: Headset,
    title: "Reliable Support",
    description:
      "Get assistance when navigating vehicle listings, communicating with providers, and managing your bookings.",
    accent: "#38BDF8",
  },
];

const highlights = [
  "One platform for multiple automotive services",
  "Convenient vehicle discovery",
  "Accessible seller and provider information",
  "Simple ride-booking experience",
];

function WhyChooseUs() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".why-heading", {
        y: 45,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".why-heading",
          start: "top 85%",
          once: true,
        },
      });

      gsap.from(".why-card", {
        y: 55,
        opacity: 0,
        duration: 0.85,
        stagger: 0.16,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".why-grid",
          start: "top 82%",
          once: true,
        },
      });

      gsap.from(".why-highlight", {
        x: -35,
        opacity: 0,
        duration: 0.8,
        stagger: 0.15,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".why-highlights",
          start: "top 85%",
          once: true,
        },
      });

      gsap.from(".why-visual", {
        scale: 0.94,
        opacity: 0,
        duration: 1.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".why-visual",
          start: "top 85%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleCardEnter = (event: React.MouseEvent<HTMLDivElement>) => {
    gsap.to(event.currentTarget, {
      y: -9,
      duration: 0.3,
      ease: "power2.out",
    });
  };

  const handleCardLeave = (event: React.MouseEvent<HTMLDivElement>) => {
    gsap.to(event.currentTarget, {
      y: 0,
      duration: 0.3,
      ease: "power2.out",
    });
  };

  return (
    <section
      ref={sectionRef}
      id="about"
      className="position-relative overflow-hidden py-5"
      style={{
        background:
          "linear-gradient(180deg, #090A12 0%, #0D0C19 55%, #090A12 100%)",
        color: "#FFFFFF",
      }}
    >
      {/* Background decorative glow */}
      <div
        className="position-absolute rounded-circle"
        style={{
          width: "420px",
          height: "420px",
          background: "rgba(124, 58, 237, 0.12)",
          filter: "blur(120px)",
          top: "10%",
          left: "-180px",
          pointerEvents: "none",
        }}
      />

      <div
        className="position-absolute rounded-circle"
        style={{
          width: "400px",
          height: "400px",
          background: "rgba(37, 99, 235, 0.10)",
          filter: "blur(120px)",
          bottom: "0",
          right: "-180px",
          pointerEvents: "none",
        }}
      />

      <div className="container position-relative py-lg-5 py-4">
        {/* Heading */}
        <div
          className="why-heading text-center mx-auto mb-5"
          style={{ maxWidth: "750px" }}
        >
          <div
            className="d-inline-flex align-items-center gap-2 px-3 py-2 rounded-pill mb-3"
            style={{
              background: "rgba(139, 92, 246, 0.12)",
              border: "1px solid rgba(167, 139, 250, 0.25)",
              color: "#C4B5FD",
              fontSize: "12px",
              letterSpacing: "1.5px",
              fontWeight: 700,
            }}
          >
            <Sparkles size={15} />
            THE CaRz ADVANTAGE
          </div>

          <h2
            className="fw-bold display-5 mb-3"
            style={{ letterSpacing: "-1.5px" }}
          >
            More Than Just a{" "}
            <span
              style={{
                background: "linear-gradient(90deg, #A78BFA, #60A5FA)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Car Platform.
            </span>
          </h2>

          <p
            className="mb-0 mx-auto"
            style={{
              color: "#A1A1B5",
              fontSize: "16px",
              lineHeight: 1.8,
              maxWidth: "620px",
            }}
          >
            Your automotive journey deserves a smarter experience. CaRz brings
            buying, selling, renting, and ride booking together in one
            convenient destination.
          </p>
        </div>

        {/* Benefits grid */}
        <div className="row g-4 why-grid">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <div className="col-12 col-md-6 col-lg-3" key={benefit.number}>
                <div
                  className="why-card h-100 p-4 rounded-4 position-relative overflow-hidden"
                  onMouseEnter={handleCardEnter}
                  onMouseLeave={handleCardLeave}
                  style={{
                    background:
                      "linear-gradient(145deg, rgba(30, 27, 49, 0.9), rgba(17, 18, 31, 0.95))",
                    border: "1px solid rgba(167, 139, 250, 0.14)",
                    transition: "border-color 0.3s ease",
                  }}
                >
                  <div className="d-flex align-items-center justify-content-between mb-4">
                    <div
                      className="d-flex align-items-center justify-content-center rounded-3"
                      style={{
                        width: "52px",
                        height: "52px",
                        background: `${benefit.accent}18`,
                        border: `1px solid ${benefit.accent}45`,
                        color: benefit.accent,
                      }}
                    >
                      <Icon size={25} strokeWidth={1.8} />
                    </div>

                    <span
                      className="fw-bold"
                      style={{
                        color: "rgba(255,255,255,0.22)",
                        fontSize: "24px",
                      }}
                    >
                      {benefit.number}
                    </span>
                  </div>

                  <h5 className="fw-bold mb-3">{benefit.title}</h5>

                  <p
                    className="mb-0"
                    style={{
                      color: "#A1A1B5",
                      fontSize: "13px",
                      lineHeight: 1.8,
                    }}
                  >
                    {benefit.description}
                  </p>

                  <div
                    className="position-absolute bottom-0 start-0"
                    style={{
                      width: "55px",
                      height: "3px",
                      background: benefit.accent,
                      borderRadius: "0 5px 0 0",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom content */}
        <div className="row align-items-center g-5 mt-5">
          <div className="col-lg-6">
            <div className="why-visual position-relative rounded-4 overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1200&q=85"
                alt="Premium vehicle"
                className="w-100"
                style={{
                  height: "390px",
                  objectFit: "cover",
                  filter: "brightness(0.72)",
                }}
              />

              <div
                className="position-absolute top-0 start-0 w-100 h-100"
                style={{
                  background:
                    "linear-gradient(0deg, rgba(9,10,18,0.85), transparent 65%)",
                }}
              />

              <div className="position-absolute bottom-0 start-0 p-4 p-md-5">
                <span
                  className="d-inline-block px-3 py-2 rounded-pill mb-3"
                  style={{
                    background: "rgba(139,92,246,0.2)",
                    color: "#DDD6FE",
                    fontSize: "11px",
                    fontWeight: 700,
                    letterSpacing: "1px",
                  }}
                >
                  YOUR JOURNEY STARTS HERE
                </span>

                <h3 className="fw-bold mb-0">
                  Every Drive.
                  <br />
                  Every Deal.
                  <br />
                  One Destination.
                </h3>
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="why-highlights">
              <span
                className="text-uppercase fw-bold"
                style={{
                  color: "#A78BFA",
                  fontSize: "12px",
                  letterSpacing: "2px",
                }}
              >
                Built Around Your Needs
              </span>

              <h3 className="fw-bold mt-3 mb-3 display-6">
                Everything Automotive,
                <span className="d-block" style={{ color: "#A78BFA" }}>
                  Simplified.
                </span>
              </h3>

              <p
                className="mb-4"
                style={{
                  color: "#A1A1B5",
                  lineHeight: 1.8,
                  fontSize: "14px",
                }}
              >
                Whether you are searching for your next car, looking for a
                buyer, or planning your next trip, CaRz makes the process easier
                to navigate.
              </p>

              <div className="d-flex flex-column gap-3">
                {highlights.map((item, index) => (
                  <div
                    key={index}
                    className="why-highlight d-flex align-items-center gap-3"
                  >
                    <CheckCircle2
                      size={19}
                      color="#A78BFA"
                      className="flex-shrink-0"
                    />
                    <span
                      style={{
                        color: "#D5D4E0",
                        fontSize: "14px",
                      }}
                    >
                      {item}
                    </span>
                  </div>
                ))}
              </div>

              <a
                href="#vehicles"
                className="btn rounded-pill px-4 py-3 mt-4 d-inline-flex align-items-center gap-2 fw-semibold text-white"
                style={{
                  background: "linear-gradient(100deg, #7C3AED, #2563EB)",
                  border: "none",
                  boxShadow: "0 8px 30px rgba(124,58,237,0.25)",
                }}
              >
                Explore CaRz
                <ArrowUpRight size={18} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default WhyChooseUs;
