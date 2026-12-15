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

const gold = "#D6AE55";
const lightGold = "#F2D58A";

const benefits = [
  {
    number: "01",
    icon: ShieldCheck,
    title: "Verified Listings",
    description:
      "Discover vehicles from verified sellers and trusted providers. We prioritize transparency and confidence in every transaction.",
  },
  {
    number: "02",
    icon: Search,
    title: "Effortless Discovery",
    description:
      "Find your ideal vehicle with convenient search and filtering options based on price, model, location, and more.",
  },
  {
    number: "03",
    icon: CarFront,
    title: "Everything in One Place",
    description:
      "Buy, sell, rent, or book a ride through one convenient automotive platform.",
  },
  {
    number: "04",
    icon: Headset,
    title: "Reliable Support",
    description:
      "Get assistance when navigating vehicle listings, communicating with providers, and managing your bookings.",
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
        background: "#080808",
        color: "#FFFFFF",
      }}
    >
      {/* Decorative gold accents */}
      <div
        className="position-absolute rounded-circle"
        style={{
          width: "300px",
          height: "300px",
          background: "rgba(214, 174, 85, 0.07)",
          filter: "blur(100px)",
          top: "5%",
          left: "-150px",
          pointerEvents: "none",
        }}
      />

      <div
        className="position-absolute rounded-circle"
        style={{
          width: "300px",
          height: "300px",
          background: "rgba(214, 174, 85, 0.06)",
          filter: "blur(100px)",
          bottom: "0",
          right: "-150px",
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
              background: "#17130B",
              border: "1px solid rgba(214, 174, 85, 0.35)",
              color: gold,
              fontSize: "12px",
              letterSpacing: "1.5px",
              fontWeight: 700,
            }}
          >
            <Sparkles size={15} color={gold} />
            THE CaRz ADVANTAGE
          </div>

          <h2
            className="fw-bold display-5 mb-3"
            style={{ letterSpacing: "-1.5px" }}
          >
            More Than Just a <span style={{ color: gold }}>Car Platform.</span>
          </h2>

          <p
            className="mb-0 mx-auto"
            style={{
              color: "#A3A3A3",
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
                    background: "#141414",
                    border: "1px solid rgba(214, 174, 85, 0.18)",
                    transition: "border-color 0.3s ease",
                  }}
                >
                  <div className="d-flex align-items-center justify-content-between mb-4">
                    <div
                      className="d-flex align-items-center justify-content-center rounded-3"
                      style={{
                        width: "52px",
                        height: "52px",
                        background: "#211B0E",
                        border: "1px solid rgba(214, 174, 85, 0.35)",
                        color: gold,
                      }}
                    >
                      <Icon size={25} strokeWidth={1.8} />
                    </div>

                    <span
                      className="fw-bold"
                      style={{
                        color: "rgba(214, 174, 85, 0.3)",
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
                      color: "#A3A3A3",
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
                      background: gold,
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
                  background: "rgba(0, 0, 0, 0.25)",
                }}
              />

              <div className="position-absolute bottom-0 start-0 p-4 p-md-5">
                <span
                  className="d-inline-block px-3 py-2 rounded-pill mb-3"
                  style={{
                    background: "#211B0E",
                    border: "1px solid rgba(214, 174, 85, 0.4)",
                    color: lightGold,
                    fontSize: "11px",
                    fontWeight: 700,
                    letterSpacing: "1px",
                  }}
                >
                  YOUR JOURNEY STARTS HERE
                </span>

                <h3 className="fw-bold mb-0 text-white">
                  Every Drive.
                  <br />
                  Every Deal.
                  <br />
                  <span style={{ color: lightGold }}>One Destination.</span>
                </h3>
              </div>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="why-highlights">
              <span
                className="text-uppercase fw-bold"
                style={{
                  color: gold,
                  fontSize: "12px",
                  letterSpacing: "2px",
                }}
              >
                Built Around Your Needs
              </span>

              <h3 className="fw-bold mt-3 mb-3 display-6">
                Everything Automotive,
                <span className="d-block" style={{ color: gold }}>
                  Simplified.
                </span>
              </h3>

              <p
                className="mb-4"
                style={{
                  color: "#A3A3A3",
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
                      color={gold}
                      className="flex-shrink-0"
                    />
                    <span
                      style={{
                        color: "#D5D5D5",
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
                className="btn rounded-pill px-4 py-3 mt-4 d-inline-flex align-items-center gap-2 fw-semibold"
                style={{
                  background: gold,
                  color: "#080808",
                  border: "1px solid transparent",
                  boxShadow: "0 8px 25px rgba(214, 174, 85, 0.15)",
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
