import { useEffect, useRef } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  ClipboardList,
  Handshake,
  TrendingUp,
  Sparkles,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const sellingSteps = [
  {
    icon: ClipboardList,
    number: "01",
    title: "Create Your Listing",
    description:
      "Provide your vehicle details, pricing, location, and description.",
  },
  {
    icon: Camera,
    number: "02",
    title: "Upload Photos",
    description: "Showcase your vehicle with clear and attractive photographs.",
  },
  {
    icon: Handshake,
    number: "03",
    title: "Connect With Buyers",
    description:
      "Receive inquiries from potential buyers interested in your vehicle.",
  },
];

const sellerBenefits = [
  "Reach potential buyers across different locations.",
  "Showcase your vehicle with photos and detailed information.",
  "Manage your vehicle listings in one place.",
  "Connect directly with interested customers.",
];

function SellYourCar() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".sell-heading", {
        y: 40,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".sell-heading",
          start: "top 85%",
          once: true,
        },
      });

      gsap.from(".sell-visual", {
        x: -60,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".sell-visual",
          start: "top 80%",
          once: true,
        },
      });

      gsap.from(".sell-content > *", {
        y: 35,
        opacity: 0,
        duration: 0.8,
        stagger: 0.13,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".sell-content",
          start: "top 80%",
          once: true,
        },
      });

      gsap.from(".sell-step", {
        y: 35,
        opacity: 0,
        duration: 0.7,
        stagger: 0.15,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".sell-steps",
          start: "top 85%",
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="sell"
      className="position-relative overflow-hidden py-5"
      style={{
        background:
          "linear-gradient(180deg, #090A12 0%, #111020 50%, #090A12 100%)",
        color: "#FFFFFF",
      }}
    >
      {/* Decorative background glow */}
      <div
        className="position-absolute rounded-circle"
        style={{
          width: "450px",
          height: "450px",
          background: "rgba(124, 58, 237, 0.13)",
          filter: "blur(130px)",
          top: "10%",
          right: "-180px",
          pointerEvents: "none",
        }}
      />

      <div className="container position-relative py-lg-5 py-4">
        {/* Section heading */}
        <div className="sell-heading text-center mb-5">
          <span
            className="d-inline-flex align-items-center gap-2 rounded-pill px-3 py-2 mb-3"
            style={{
              background: "rgba(139, 92, 246, 0.13)",
              border: "1px solid rgba(167, 139, 250, 0.25)",
              color: "#C4B5FD",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "1.5px",
            }}
          >
            <TrendingUp size={15} />
            FOR CAR OWNERS & DEALERSHIPS
          </span>

          <h2 className="display-5 fw-bold mb-3">
            Ready to Sell Your{" "}
            <span
              style={{
                background: "linear-gradient(90deg, #A78BFA, #60A5FA)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Car?
            </span>
          </h2>

          <p
            className="mx-auto mb-0"
            style={{
              maxWidth: "620px",
              color: "#A1A1B5",
              lineHeight: 1.8,
              fontSize: "15px",
            }}
          >
            Put your vehicle in front of potential buyers. Create a listing,
            showcase your car, and connect with interested customers through
            CaRz.
          </p>
        </div>

        {/* Main selling content */}
        <div className="row align-items-center g-5">
          {/* Image */}
          <div className="col-lg-6">
            <div
              className="sell-visual position-relative rounded-4 overflow-hidden"
              style={{
                border: "1px solid rgba(167, 139, 250, 0.2)",
                boxShadow: "0 25px 70px rgba(0,0,0,0.35)",
              }}
            >
              <img
                src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1400&q=85"
                alt="Premium sports car available for sale"
                className="w-100"
                style={{
                  height: "480px",
                  objectFit: "cover",
                  display: "block",
                }}
              />

              <div
                className="position-absolute top-0 start-0 w-100 h-100"
                style={{
                  background:
                    "linear-gradient(0deg, rgba(9,10,18,0.95), rgba(9,10,18,0.05) 75%)",
                }}
              />

              {/* Floating listing badge */}
              <div
                className="position-absolute top-0 end-0 m-3 p-3 rounded-4"
                style={{
                  background: "rgba(15, 15, 30, 0.8)",
                  border: "1px solid rgba(255,255,255,0.15)",
                  backdropFilter: "blur(15px)",
                }}
              >
                <div className="d-flex align-items-center gap-2">
                  <span
                    className="rounded-circle"
                    style={{
                      width: "8px",
                      height: "8px",
                      background: "#4ADE80",
                      boxShadow: "0 0 10px #4ADE80",
                    }}
                  />
                  <span
                    className="small fw-semibold"
                    style={{ color: "#FFFFFF" }}
                  >
                    Seller opportunity
                  </span>
                </div>
              </div>

              {/* Bottom image content */}
              <div className="position-absolute bottom-0 start-0 p-4 p-md-5">
                <span
                  className="text-uppercase fw-bold"
                  style={{
                    color: "#C4B5FD",
                    fontSize: "11px",
                    letterSpacing: "2px",
                  }}
                >
                  YOUR VEHICLE. YOUR DEAL.
                </span>

                <h3 className="display-6 fw-bold mt-2 mb-2">
                  Give Your Car
                  <br />A New Destination.
                </h3>

                <p
                  className="mb-0"
                  style={{
                    color: "#D1D0DF",
                    fontSize: "13px",
                  }}
                >
                  Connect with people looking for their next vehicle.
                </p>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="col-lg-6">
            <div className="sell-content">
              <span
                className="text-uppercase fw-bold"
                style={{
                  color: "#A78BFA",
                  fontSize: "11px",
                  letterSpacing: "2px",
                }}
              >
                SIMPLE. CONVENIENT. CONNECTED.
              </span>

              <h3 className="fw-bold display-6 mt-3 mb-3">
                Turn Your Vehicle
                <span className="d-block" style={{ color: "#A78BFA" }}>
                  Into An Opportunity.
                </span>
              </h3>

              <p
                style={{
                  color: "#A1A1B5",
                  lineHeight: 1.8,
                  fontSize: "14px",
                }}
              >
                Whether you are an individual car owner or a dealership, CaRz
                provides a platform to showcase available vehicles and connect
                with prospective buyers.
              </p>

              <div className="d-flex flex-column gap-3 my-4">
                {sellerBenefits.map((benefit, index) => (
                  <div key={index} className="d-flex align-items-start gap-3">
                    <CheckCircle2
                      size={19}
                      color="#A78BFA"
                      className="flex-shrink-0 mt-1"
                    />

                    <span
                      style={{
                        color: "#D5D4E0",
                        fontSize: "13px",
                        lineHeight: 1.7,
                      }}
                    >
                      {benefit}
                    </span>
                  </div>
                ))}
              </div>

              <div className="d-flex flex-wrap gap-3">
                <a
                  href="/register"
                  className="btn rounded-pill px-4 py-3 text-white fw-semibold d-inline-flex align-items-center gap-2"
                  style={{
                    background: "linear-gradient(100deg, #7C3AED, #2563EB)",
                    border: "none",
                    boxShadow: "0 8px 30px rgba(124,58,237,0.25)",
                  }}
                >
                  Start Selling
                  <ArrowUpRight size={18} />
                </a>

                <a
                  href="#sell-process"
                  className="btn rounded-pill px-4 py-3 fw-semibold d-inline-flex align-items-center gap-2"
                  style={{
                    border: "1px solid rgba(167,139,250,0.4)",
                    color: "#D8CCFF",
                    background: "rgba(139,92,246,0.06)",
                  }}
                >
                  How It Works
                  <ArrowRight size={17} />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Selling process */}
        <div id="sell-process" className="sell-steps mt-5 pt-5">
          <div className="text-center mb-4">
            <span
              className="text-uppercase fw-bold"
              style={{
                color: "#A78BFA",
                fontSize: "11px",
                letterSpacing: "2px",
              }}
            >
              THREE SIMPLE STEPS
            </span>

            <h3 className="fw-bold mt-2">How Selling on CaRz Works</h3>
          </div>

          <div className="row g-4">
            {sellingSteps.map((step) => {
              const Icon = step.icon;

              return (
                <div className="col-md-4" key={step.number}>
                  <div
                    className="sell-step h-100 p-4 rounded-4"
                    style={{
                      background:
                        "linear-gradient(145deg, rgba(30,27,49,0.85), rgba(17,18,31,0.95))",
                      border: "1px solid rgba(167,139,250,0.15)",
                    }}
                  >
                    <div className="d-flex align-items-center justify-content-between mb-4">
                      <div
                        className="d-flex align-items-center justify-content-center rounded-3"
                        style={{
                          width: "48px",
                          height: "48px",
                          background: "rgba(139,92,246,0.15)",
                          color: "#A78BFA",
                        }}
                      >
                        <Icon size={23} />
                      </div>

                      <span
                        className="fw-bold"
                        style={{
                          color: "rgba(255,255,255,0.2)",
                          fontSize: "25px",
                        }}
                      >
                        {step.number}
                      </span>
                    </div>

                    <h5 className="fw-bold mb-2">{step.title}</h5>

                    <p
                      className="mb-0"
                      style={{
                        color: "#A1A1B5",
                        fontSize: "13px",
                        lineHeight: 1.8,
                      }}
                    >
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom CTA */}
        <div
          className="mt-5 p-4 p-md-5 rounded-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-4"
          style={{
            background:
              "linear-gradient(110deg, rgba(124,58,237,0.2), rgba(37,99,235,0.13))",
            border: "1px solid rgba(167,139,250,0.22)",
          }}
        >
          <div>
            <div className="d-flex align-items-center gap-2 mb-2">
              <Sparkles size={17} color="#C4B5FD" />
              <span
                className="fw-bold text-uppercase"
                style={{
                  color: "#C4B5FD",
                  fontSize: "10px",
                  letterSpacing: "1.5px",
                }}
              >
                Ready when you are
              </span>
            </div>

            <h4 className="fw-bold mb-1">Your next buyer could be here.</h4>

            <p
              className="mb-0"
              style={{
                color: "#A1A1B5",
                fontSize: "13px",
              }}
            >
              Create your seller account and get started.
            </p>
          </div>

          <a
            href="/register"
            className="btn rounded-pill px-4 py-3 text-white fw-semibold d-inline-flex align-items-center justify-content-center gap-2 flex-shrink-0"
            style={{
              background: "linear-gradient(100deg, #7C3AED, #2563EB)",
              border: "none",
            }}
          >
            Become a Seller
            <ArrowRight size={18} />
          </a>
        </div>
      </div>
    </section>
  );
}

export default SellYourCar;
