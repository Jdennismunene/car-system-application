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

const gold = "#D6AE55";
const lightGold = "#F2D58A";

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

      gsap.from(".sell-cta", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".sell-cta",
          start: "top 90%",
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
        background: "#080808",
        color: "#FFFFFF",
      }}
    >
      {/* Decorative gold accents */}
      <div
        className="position-absolute rounded-circle"
        style={{
          width: "350px",
          height: "350px",
          background: "rgba(214, 174, 85, 0.07)",
          filter: "blur(110px)",
          top: "10%",
          right: "-150px",
          pointerEvents: "none",
        }}
      />

      <div className="container position-relative py-lg-5 py-4">
        {/* Section heading */}
        <div className="sell-heading text-center mb-5">
          <span
            className="d-inline-flex align-items-center gap-2 rounded-pill px-3 py-2 mb-3"
            style={{
              background: "#17130B",
              border: "1px solid rgba(214, 174, 85, 0.35)",
              color: gold,
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "1.5px",
            }}
          >
            <TrendingUp size={15} />
            FOR CAR OWNERS & DEALERSHIPS
          </span>

          <h2 className="display-5 fw-bold mb-3">
            Ready to Sell Your <span style={{ color: gold }}>Car?</span>
          </h2>

          <p
            className="mx-auto mb-0"
            style={{
              maxWidth: "620px",
              color: "#A3A3A3",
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
                border: "1px solid rgba(214, 174, 85, 0.25)",
                boxShadow: "0 25px 70px rgba(0,0,0,0.4)",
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
                  background: "rgba(0, 0, 0, 0.35)",
                }}
              />

              {/* Floating listing badge */}
              <div
                className="position-absolute top-0 end-0 m-3 p-3 rounded-4"
                style={{
                  background: "rgba(15, 15, 15, 0.9)",
                  border: "1px solid rgba(214, 174, 85, 0.3)",
                }}
              >
                <div className="d-flex align-items-center gap-2">
                  <span
                    className="rounded-circle"
                    style={{
                      width: "8px",
                      height: "8px",
                      background: "#D6AE55",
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
                    color: lightGold,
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
                    color: "#D0D0D0",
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
                  color: gold,
                  fontSize: "11px",
                  letterSpacing: "2px",
                }}
              >
                SIMPLE. CONVENIENT. CONNECTED.
              </span>

              <h3 className="fw-bold display-6 mt-3 mb-3">
                Turn Your Vehicle
                <span className="d-block" style={{ color: gold }}>
                  Into An Opportunity.
                </span>
              </h3>

              <p
                style={{
                  color: "#A3A3A3",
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
                      color={gold}
                      className="flex-shrink-0 mt-1"
                    />

                    <span
                      style={{
                        color: "#D5D5D5",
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
                  className="btn rounded-pill px-4 py-3 fw-semibold d-inline-flex align-items-center gap-2"
                  style={{
                    background: gold,
                    color: "#080808",
                    border: "1px solid transparent",
                    boxShadow: "0 8px 25px rgba(214, 174, 85, 0.15)",
                  }}
                >
                  Start Selling
                  <ArrowUpRight size={18} />
                </a>

                <a
                  href="#sell-process"
                  className="btn rounded-pill px-4 py-3 fw-semibold d-inline-flex align-items-center gap-2"
                  style={{
                    border: "1px solid rgba(214, 174, 85, 0.4)",
                    color: lightGold,
                    background: "#141414",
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
                color: gold,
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
                      background: "#141414",
                      border: "1px solid rgba(214, 174, 85, 0.18)",
                    }}
                  >
                    <div className="d-flex align-items-center justify-content-between mb-4">
                      <div
                        className="d-flex align-items-center justify-content-center rounded-3"
                        style={{
                          width: "48px",
                          height: "48px",
                          background: "#211B0E",
                          border: "1px solid rgba(214, 174, 85, 0.3)",
                          color: gold,
                        }}
                      >
                        <Icon size={23} />
                      </div>

                      <span
                        className="fw-bold"
                        style={{
                          color: "rgba(214, 174, 85, 0.3)",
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
                        color: "#A3A3A3",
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
          className="sell-cta mt-5 p-4 p-md-5 rounded-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-4"
          style={{
            background: "#141414",
            border: "1px solid rgba(214, 174, 85, 0.25)",
          }}
        >
          <div>
            <div className="d-flex align-items-center gap-2 mb-2">
              <Sparkles size={17} color={gold} />
              <span
                className="fw-bold text-uppercase"
                style={{
                  color: gold,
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
                color: "#A3A3A3",
                fontSize: "13px",
              }}
            >
              Create your seller account and get started.
            </p>
          </div>

          <a
            href="/register"
            className="btn rounded-pill px-4 py-3 fw-semibold d-inline-flex align-items-center justify-content-center gap-2 flex-shrink-0"
            style={{
              background: gold,
              color: "#080808",
              border: "1px solid transparent",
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
