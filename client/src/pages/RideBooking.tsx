import { useEffect, useRef } from "react";
import {
  MapPin,
  CalendarDays,
  CarFront,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Navigation,
  ShieldCheck,
  Wallet,
  Route,
  Sparkles,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const gold = "#D6AE55";
const lightGold = "#F2D58A";

const rideFeatures = [
  {
    icon: Navigation,
    title: "Choose Your Route",
    description:
      "Specify your pickup and destination locations when requesting a ride.",
  },
  {
    icon: ShieldCheck,
    title: "Connect With Providers",
    description:
      "Explore ride providers and their available vehicle information.",
  },
  {
    icon: CalendarDays,
    title: "Plan Your Journey",
    description:
      "Request rides based on your preferred travel date and time.",
  },
  {
    icon: Wallet,
    title: "Know Your Ride Details",
    description:
      "Review available booking and pricing information before confirming.",
  },
];

const rideSteps = [
  {
    number: "01",
    title: "Enter Your Journey",
    description:
      "Provide your pickup point, destination, travel date, and preferred time.",
  },
  {
    number: "02",
    title: "Find a Ride",
    description:
      "Browse available ride providers and review their vehicle details.",
  },
  {
    number: "03",
    title: "Request a Booking",
    description:
      "Submit your booking request and wait for the provider's response.",
  },
];

function RideBooking() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".ride-heading", {
        y: 40,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".ride-heading",
          start: "top 85%",
          once: true,
        },
      });

      gsap.from(".ride-booking-card", {
        x: -50,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".ride-booking-card",
          start: "top 80%",
          once: true,
        },
      });

      gsap.from(".ride-feature", {
        y: 35,
        opacity: 0,
        duration: 0.75,
        stagger: 0.13,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".ride-features",
          start: "top 85%",
          once: true,
        },
      });

      gsap.from(".ride-step", {
        y: 35,
        opacity: 0,
        duration: 0.7,
        stagger: 0.15,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".ride-steps",
          start: "top 85%",
          once: true,
        },
      });

      gsap.from(".ride-cta", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ".ride-cta",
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
      id="rides"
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
          width: "400px",
          height: "400px",
          background: "rgba(214, 174, 85, 0.07)",
          filter: "blur(120px)",
          top: "5%",
          left: "-180px",
          pointerEvents: "none",
        }}
      />

      <div
        className="position-absolute rounded-circle"
        style={{
          width: "350px",
          height: "350px",
          background: "rgba(214, 174, 85, 0.05)",
          filter: "blur(110px)",
          bottom: "0",
          right: "-150px",
          pointerEvents: "none",
        }}
      />

      <div className="container position-relative py-lg-5 py-4">
        {/* Heading */}
        <div
          className="ride-heading text-center mx-auto mb-5"
          style={{ maxWidth: "720px" }}
        >
          <span
            className="d-inline-flex align-items-center gap-2 px-3 py-2 rounded-pill mb-3"
            style={{
              background: "#17130B",
              border: "1px solid rgba(214, 174, 85, 0.35)",
              color: gold,
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "1.5px",
            }}
          >
            <Route size={15} />
            SMARTER JOURNEYS START HERE
          </span>

          <h2 className="display-5 fw-bold mb-3">
            Your Journey,
            <span className="d-block" style={{ color: gold }}>
              Your Way.
            </span>
          </h2>

          <p
            className="mx-auto mb-0"
            style={{
              maxWidth: "600px",
              color: "#A3A3A3",
              lineHeight: 1.8,
              fontSize: "15px",
            }}
          >
            Need a ride? CaRz connects passengers with ride providers, making
            it easier to discover available transport and request your next
            journey.
          </p>
        </div>

        {/* Main booking area */}
        <div className="row align-items-center g-5">
          {/* Left image */}
          <div className="col-lg-6">
            <div
              className="ride-booking-card position-relative rounded-4 overflow-hidden"
              style={{
                border: "1px solid rgba(214, 174, 85, 0.25)",
                boxShadow: "0 25px 70px rgba(0,0,0,0.4)",
              }}
            >
              <img
                src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=1400&q=85"
                alt="Comfortable car ready for a journey"
                className="w-100"
                style={{
                  height: "470px",
                  objectFit: "cover",
                  display: "block",
                }}
              />

              {/* Solid dark image overlay */}
              <div
                className="position-absolute top-0 start-0 w-100 h-100"
                style={{
                  background: "rgba(0, 0, 0, 0.4)",
                }}
              />

              {/* Floating journey badge */}
              <div
                className="position-absolute top-0 start-0 m-3 p-3 rounded-4"
                style={{
                  background: "rgba(15, 15, 15, 0.92)",
                  border: "1px solid rgba(214, 174, 85, 0.3)",
                }}
              >
                <div className="d-flex align-items-center gap-2">
                  <span
                    className="rounded-circle"
                    style={{
                      width: "8px",
                      height: "8px",
                      background: gold,
                    }}
                  />

                  <span className="small fw-semibold">
                    Your next journey awaits
                  </span>
                </div>
              </div>

              {/* Bottom text */}
              <div className="position-absolute bottom-0 start-0 p-4 p-md-5">
                <span
                  className="text-uppercase fw-bold"
                  style={{
                    color: lightGold,
                    fontSize: "11px",
                    letterSpacing: "2px",
                  }}
                >
                  MOVE WITH CaRz
                </span>

                <h3 className="display-6 fw-bold mt-2 mb-2">
                  From Here
                  <br />
                  To Anywhere.
                </h3>

                <p
                  className="mb-0"
                  style={{
                    color: "#D0D0D0",
                    fontSize: "13px",
                  }}
                >
                  Discover rides that fit your journey.
                </p>
              </div>
            </div>
          </div>

          {/* Right content */}
          <div className="col-lg-6">
            <div>
              <span
                className="text-uppercase fw-bold"
                style={{
                  color: gold,
                  fontSize: "11px",
                  letterSpacing: "2px",
                }}
              >
                DISCOVER. CONNECT. TRAVEL.
              </span>

              <h3 className="display-6 fw-bold mt-3 mb-3">
                Make Every
                <span className="d-block" style={{ color: gold }}>
                  Journey Count.
                </span>
              </h3>

              <p
                style={{
                  color: "#A3A3A3",
                  fontSize: "14px",
                  lineHeight: 1.8,
                }}
              >
                Whether you are travelling to work, visiting a different town,
                or planning a trip, CaRz helps you connect with vehicle owners
                and ride providers.
              </p>

              {/* Features */}
              <div className="ride-features d-flex flex-column gap-4 mt-4">
                {rideFeatures.map((feature, index) => {
                  const Icon = feature.icon;

                  return (
                    <div
                      key={index}
                      className="ride-feature d-flex align-items-start gap-3"
                    >
                      <div
                        className="d-flex align-items-center justify-content-center rounded-3 flex-shrink-0"
                        style={{
                          width: "46px",
                          height: "46px",
                          background: "#211B0E",
                          border: "1px solid rgba(214, 174, 85, 0.3)",
                          color: gold,
                        }}
                      >
                        <Icon size={22} />
                      </div>

                      <div>
                        <h6 className="fw-bold mb-1">{feature.title}</h6>

                        <p
                          className="mb-0"
                          style={{
                            color: "#A3A3A3",
                            fontSize: "13px",
                            lineHeight: 1.7,
                          }}
                        >
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <a
                href="/rides"
                className="btn rounded-pill px-4 py-3 mt-4 d-inline-flex align-items-center gap-2 fw-semibold"
                style={{
                  background: gold,
                  color: "#080808",
                  border: "1px solid transparent",
                  boxShadow: "0 8px 25px rgba(214, 174, 85, 0.15)",
                }}
              >
                Find a Ride
                <ArrowUpRight size={18} />
              </a>
            </div>
          </div>
        </div>

        {/* Booking process */}
        <div className="ride-steps mt-5 pt-5">
          <div className="text-center mb-4">
            <span
              className="text-uppercase fw-bold"
              style={{
                color: gold,
                fontSize: "11px",
                letterSpacing: "2px",
              }}
            >
              YOUR JOURNEY IN THREE STEPS
            </span>

            <h3 className="fw-bold mt-2">
              How Ride Booking Works
            </h3>
          </div>

          <div className="row g-4">
            {rideSteps.map((step) => (
              <div className="col-md-4" key={step.number}>
                <div
                  className="ride-step h-100 p-4 rounded-4"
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
                      {step.number === "01" && <MapPin size={23} />}
                      {step.number === "02" && <CarFront size={23} />}
                      {step.number === "03" && <CheckCircle2 size={23} />}
                    </div>

                    <span
                      className="fw-bold"
                      style={{
                        color: "rgba(214, 174, 85, 0.35)",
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
            ))}
          </div>
        </div>

        {/* Driver/provider CTA */}
        <div
          className="ride-cta mt-5 p-4 p-md-5 rounded-4 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-4"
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
                FOR DRIVERS & VEHICLE OWNERS
              </span>
            </div>

            <h4 className="fw-bold mb-2">
              Have a car? Offer rides on CaRz.
            </h4>

            <p
              className="mb-0"
              style={{
                color: "#A3A3A3",
                fontSize: "13px",
                lineHeight: 1.7,
              }}
            >
              Register your vehicle, share your availability, and connect with
              passengers looking for transport.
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
            Become a Ride Provider
            <ArrowRight size={18} />
          </a>
        </div>
      </div>
    </section>
  );
}

export default RideBooking;